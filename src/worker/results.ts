// 赛果只读同步与确认（TECH_DESIGN §11）：平台跨库（TOUR_DB）读比赛系统完赛场次 →
// 管理组确认 → 比分快照落 result_confirmations（此后比赛系统改判不影响已确认记录）。
// 确认钩子：自动 XP 事件（§10.1，growth.ts）+ 站内信派发（queueClubNotification，见下方 notify.ts）。
import type { Env } from './env.ts';
import { HttpError } from '../lib/http.ts';
import { createAuditStatement, type AuditOrigin } from '../lib/audit.ts';
import { recordGrowthEventStatements, defensivePositionsForClub, isCpuTeam, type GrowthEventInput } from './growth.ts';
import { queueClubNotification } from './notify.ts';
import { matchPrizeStatements, type KoTie, type KoTieLeg } from './prizes.ts';
import { matchAttendanceStatements } from './home.ts';
import { createConfigService } from '../core/config.ts';
import type { ConfirmedResultRow, ResultQueueRow, ResultsQueue } from '../contract/batch4.ts';

function nowSql() {
  return "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";
}

export interface TourMatchRow {
  id: number;
  status: string;
  tournament_id: number;
  stage_kind: string | null;
  home_team_id: number | null;
  away_team_id: number | null;
  round: number | null;
  stage_name: string | null;
  stage_config: string | null;
  home_team: string | null;
  away_team: string | null;
  score_home: number | null;
  score_away: number | null;
  pen_home: number | null;
  pen_away: number | null;
  walkover_side: string | null;
  winner_team: string | null;
  winner_team_id: number | null;
  finished_at: string | null;
}

// match→stage 两跳到 tournament；队名/胜者经 entry→team 解析（比赛系统只存 ID）
// v6.15.0 导出：天气预报（weather-ops.ts）按同一 SELECT 口径查该轮主队场
export const MATCH_SELECT = `
  SELECT m.id, m.status, s.tournament_id, s.kind AS stage_kind,
         eh.team_id AS home_team_id, ea.team_id AS away_team_id,
         m.round, s.name AS stage_name, s.config_json AS stage_config,
         th.name AS home_team, ta.name AS away_team,
         m.score_home, m.score_away, m.pen_home, m.pen_away,
         m.walkover_side, tw.name AS winner_team, tw.id AS winner_team_id, m.finished_at
  FROM match m
  JOIN stage s ON s.id = m.stage_id
  LEFT JOIN entry eh ON eh.id = m.home_entry_id
  LEFT JOIN entry ea ON ea.id = m.away_entry_id
  LEFT JOIN team th ON th.id = eh.team_id
  LEFT JOIN team ta ON ta.id = ea.team_id
  LEFT JOIN entry ew ON ew.id = m.winner_entry_id
  LEFT JOIN team tw ON tw.id = ew.team_id`;

function toConfirmedItem(r: {
  id: number;
  match_id: number;
  season: number;
  window_seq: number;
  competition_type: string | null;
  stage_name: string | null;
  round: number | null;
  home_team: string | null;
  away_team: string | null;
  score_home: number | null;
  score_away: number | null;
  winner_team: string | null;
  confirmed_at: string;
  needs_review: number;
  review_note: string | null;
}): ConfirmedResultRow {
  return {
    id: r.id,
    matchId: r.match_id,
    season: r.season,
    windowSeq: r.window_seq,
    competitionType: r.competition_type,
    stageName: r.stage_name,
    round: r.round,
    homeTeam: r.home_team,
    awayTeam: r.away_team,
    scoreHome: r.score_home,
    scoreAway: r.score_away,
    winnerTeam: r.winner_team,
    confirmedAt: r.confirmed_at,
    needsReview: r.needs_review === 1,
    reviewNote: r.review_note,
  };
}

// 待确认队列：绑定的全部赛事（赛季级绑定，v0.7.1 修订）→ 该赛事 finished 场次，剔除已确认；每赛事硬 LIMIT（§17）
export async function queueResults(env: Env): Promise<ResultsQueue> {
  const pending = await scanPendingMatches(env);

  const queue: (ResultQueueRow & { _sortKey: string })[] = pending.map(({ m, season, competitionType }) => ({
    matchId: m.id,
    season,
    competitionType,
    stageName: m.stage_name,
    round: m.round,
    homeTeam: m.home_team,
    awayTeam: m.away_team,
    scoreHome: m.score_home,
    scoreAway: m.score_away,
    penHome: m.pen_home,
    penAway: m.pen_away,
    walkoverSide: m.walkover_side,
    winnerTeam: m.winner_team,
    finishedAt: m.finished_at,
    _sortKey: m.finished_at ?? '',
  }));
  queue.sort((a, b) => (a._sortKey < b._sortKey ? 1 : a._sortKey > b._sortKey ? -1 : b.matchId - a.matchId));

  const confirmed = await env.DB.prepare(
    `SELECT id, match_id, season, window_seq, competition_type, stage_name, round,
            home_team, away_team, score_home, score_away, winner_team, confirmed_at,
            needs_review, review_note
     FROM result_confirmations ORDER BY id DESC LIMIT 50`,
  ).all();
  return {
    queue: queue.map(({ _sortKey: _ignored, ...item }) => item),
    confirmed: (confirmed.results as Parameters<typeof toConfirmedItem>[0][]).map(toConfirmedItem),
  };
}

/** 扫描绑定赛事的完赛未确认场次（手动队列与 cron 自动确认共用）。
 *  已确认集合只回看 500 条：更早的场次重扫进来也会在确认 INSERT 处撞 UNIQUE，调用方按幂等跳过。 */
async function scanPendingMatches(
  env: Env,
): Promise<{ m: TourMatchRow; season: number; competitionType: string | null }[]> {
  const bound = await env.DB.prepare(
    `SELECT season, tournament_id, competition_type FROM season_tournaments
     ORDER BY season DESC, tournament_id DESC LIMIT 20`,
  ).all<{ season: number; tournament_id: number; competition_type: string | null }>();

  const confirmedRows = await env.DB.prepare(
    'SELECT match_id FROM result_confirmations ORDER BY id DESC LIMIT 500',
  ).all<{ match_id: number }>();
  const confirmedSet = new Set(confirmedRows.results.map((r) => r.match_id));

  const out: { m: TourMatchRow; season: number; competitionType: string | null }[] = [];
  for (const w of bound.results) {
    const rows = await env.TOUR_DB.prepare(
      `${MATCH_SELECT} WHERE s.tournament_id = ? AND m.status = 'finished'
       ORDER BY m.finished_at DESC, m.id DESC LIMIT 50`,
    )
      .bind(w.tournament_id)
      .all<TourMatchRow>();
    for (const r of rows.results) {
      if (confirmedSet.has(r.id)) continue;
      out.push({ m: r, season: w.season, competitionType: w.competition_type });
    }
  }
  return out;
}

// 确认一场比赛：完赛校验 → 赛季绑定解析 → 快照落库 + 审计（幂等：match_id 唯一，重复确认 409）。
// 窗口号盖确认时刻的全局开放窗口（§15 假设 25：窗口只管转会准入，赛果归属赛季不归属窗口）；
// 没有开放窗口（关窗后补确认）取最近一窗，一次窗口都没开过则记 0。
export async function confirmResult(
  env: Env,
  actor: number | null,
  matchIdInput: unknown,
  origin: AuditOrigin,
): Promise<{
  result: ConfirmedResultRow;
  xp: XpHookSummary;
  xpError: string | null;
  notifyError: string | null;
  prizeError: string | null;
  revenueError: string | null;
  needsReview: boolean;
  reviewNote: string | null;
}> {
  const matchId = Number(matchIdInput);
  if (!Number.isInteger(matchId) || matchId <= 0) throw new HttpError(400, '比赛 ID 不对');

  const m = await env.TOUR_DB.prepare(`${MATCH_SELECT} WHERE m.id = ?`).bind(matchId).first<TourMatchRow>();
  if (!m) throw new HttpError(404, '比赛系统里找不到这场比赛');
  if (m.status !== 'finished') throw new HttpError(409, '这场比赛还没完赛，只有完赛的场次能确认');

  const binding = await env.DB.prepare(
    'SELECT season, competition_type FROM season_tournaments WHERE tournament_id = ?',
  )
    .bind(m.tournament_id)
    .first<{ season: number; competition_type: string | null }>();
  if (!binding) throw new HttpError(409, '这场比赛所属赛事还没绑定到任何赛季，先到「赛季与赛事绑定」里绑');

  const win =
    (await env.DB.prepare(
      "SELECT window_seq FROM season_windows WHERE status = 'open' ORDER BY season DESC, window_seq DESC LIMIT 1",
    ).first<{ window_seq: number }>()) ??
    (await env.DB.prepare('SELECT window_seq FROM season_windows ORDER BY season DESC, window_seq DESC LIMIT 1').first<{
      window_seq: number;
    }>());
  const ctx = { season: binding.season, window_seq: win?.window_seq ?? 0, competition_type: binding.competition_type };

  const audit = createAuditStatement(env.DB);
  try {
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO result_confirmations
           (season, window_seq, tournament_id, match_id, competition_type, stage_name, stage_kind, round,
            home_team_id, away_team_id, home_team, away_team, score_home, score_away, pen_home, pen_away,
            walkover_side, winner_team, finished_at, confirmed_by, confirmed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ${nowSql()})`,
      ).bind(
        ctx.season,
        ctx.window_seq,
        m.tournament_id,
        matchId,
        binding.competition_type,
        m.stage_name,
        m.stage_kind,
        m.round,
        m.home_team_id,
        m.away_team_id,
        m.home_team,
        m.away_team,
        m.score_home,
        m.score_away,
        m.pen_home,
        m.pen_away,
        m.walkover_side,
        m.winner_team,
        m.finished_at,
        actor,
      ),
      audit({
        actor,
        action: 'result_confirm',
        targetType: 'match',
        targetId: matchId,
        origin,
        after: {
          season: ctx.season,
          windowSeq: ctx.window_seq,
          homeTeam: m.home_team,
          awayTeam: m.away_team,
          scoreHome: m.score_home,
          scoreAway: m.score_away,
        },
      }),
    ]);
  } catch (err) {
    if (String(err).includes('UNIQUE')) throw new HttpError(409, '这场比赛已经确认过了');
    throw err;
  }

  const row = await env.DB.prepare(
    `SELECT id, match_id, season, window_seq, competition_type, stage_name, round,
            home_team, away_team, score_home, score_away, winner_team, confirmed_at
     FROM result_confirmations WHERE match_id = ?`,
  )
    .bind(matchId)
    .first();
  // 确认钩子①-④（v2.7.0 起全部吞错不阻塞确认——快照已落库，钩子皆幂等可经 replay-hooks 重放）；
  // 任一异常或 XP 没解析到位 → 标人工复核
  const hooks = await runHooks(env, matchId, m, ctx);
  const review = reviewOf(hooks);
  await env.DB.prepare('UPDATE result_confirmations SET needs_review = ?, review_note = ? WHERE match_id = ?')
    .bind(review.needsReview ? 1 : 0, review.note, matchId)
    .run();
  return {
    result: toConfirmedItem({ ...(row as Parameters<typeof toConfirmedItem>[0]), needs_review: review.needsReview ? 1 : 0, review_note: review.note }),
    xp: hooks.xp,
    xpError: hooks.xpError,
    notifyError: hooks.notifyError,
    prizeError: hooks.prizeError,
    revenueError: hooks.revenueError,
    needsReview: review.needsReview,
    reviewNote: review.note,
  };
}

/** 确认钩子全集（v2.7.0）：XP / bot 通知 / 奖金 / 比赛日收入，逐个吞错收集。
 *  通知钩子无幂等锚（重复排队会扰民），重放时以 opts.notify=false 跳过。 */
interface HookOutcome {
  xp: XpHookSummary;
  xpError: string | null;
  notifyError: string | null;
  prizeError: string | null;
  revenueError: string | null;
}

async function runHooks(
  env: Env,
  matchId: number,
  m: TourMatchRow,
  binding: { season: number; window_seq: number; competition_type: string | null },
  opts: { notify?: boolean } = {},
): Promise<HookOutcome> {
  const out: HookOutcome = { xp: { granted: 0, unresolved: [] }, xpError: null, notifyError: null, prizeError: null, revenueError: null };
  try {
    out.xp = await recordAutoXpForMatch(env, matchId, m, binding);
  } catch (err) {
    out.xpError = String(err);
  }
  if (opts.notify !== false) {
    try {
      await queueResultNotifications(env, binding, m);
    } catch (err) {
      out.notifyError = String(err);
    }
  }
  try {
    const prizeStatements = await matchPrizeStatements(env, {
      matchId,
      season: binding.season,
      competitionType: binding.competition_type,
      stageKind: m.stage_kind,
      round: m.round,
      homeTeamId: m.home_team_id,
      awayTeamId: m.away_team_id,
      scoreHome: m.score_home,
      scoreAway: m.score_away,
      penHome: m.pen_home,
      penAway: m.pen_away,
      walkoverSide: m.walkover_side,
      winnerTeamId: m.winner_team_id,
      koTie: await loadKoTie(env, matchId, m.stage_kind),
    });
    if (prizeStatements.length > 0) await env.DB.batch(prizeStatements);
  } catch (err) {
    out.prizeError = String(err);
  }
  try {
    const home = await matchAttendanceStatements(env, {
      matchId,
      season: binding.season,
      windowSeq: binding.window_seq,
      homeTeamId: m.home_team_id,
      awayTeamId: m.away_team_id,
      walkoverSide: m.walkover_side,
    });
    if (home.statements.length > 0) await env.DB.batch(home.statements);
  } catch (err) {
    out.revenueError = String(err);
  }
  return out;
}

/** 人工复核判定（v2.7.0）：任一钩子异常或 XP 没解析到位 → 标复核。 */
function reviewOf(hooks: HookOutcome): { needsReview: boolean; note: string | null } {
  const parts: string[] = [];
  if (hooks.xpError) parts.push('XP 事件入账失败');
  if (hooks.notifyError) parts.push('通知发送失败');
  if (hooks.prizeError) parts.push('奖金入账失败');
  if (hooks.revenueError) parts.push('比赛日收入入账失败');
  if (hooks.xp.unresolved.length > 0) {
    parts.push(`${hooks.xp.unresolved.length} 项没解析到（${hooks.xp.unresolved.join('、')}）`);
  }
  return { needsReview: parts.length > 0, note: parts.length > 0 ? parts.join('；').slice(0, 300) : null };
}

/** cron 自动确认（v2.7.0）：完赛场次逐场入档（actor=null 系统行为，origin='cron_tick'），异常场标人工复核。 */
export interface AutoConfirmSummary {
  skipped: boolean;
  confirmed: number;
  flagged: number;
  failed: number;
}

export async function autoConfirmResults(env: Env, cap = 20): Promise<AutoConfirmSummary> {
  const config = createConfigService(env.DB);
  const flag = await config.getNumber('results_auto_confirm');
  if (flag === 0) return { skipped: true, confirmed: 0, flagged: 0, failed: 0 };
  const pending = (await scanPendingMatches(env))
    .sort((a, b) => ((a.m.finished_at ?? '') < (b.m.finished_at ?? '') ? -1 : 1))
    .slice(0, cap);
  const summary: AutoConfirmSummary = { skipped: false, confirmed: 0, flagged: 0, failed: 0 };
  for (const item of pending) {
    try {
      const out = await confirmResult(env, null, item.m.id, 'cron_tick');
      summary.confirmed++;
      if (out.needsReview) summary.flagged++;
    } catch {
      // 409（重复确认）等单场失败不挡整轮
      summary.failed++;
    }
  }
  return summary;
}

/** 重放已确认场次的三钩子（v2.7.0，幂等：XP UNIQUE 锚 / 奖金账本闸 / 上座主键），并重算复核标记。
 *  通知钩子不重放（notifications 无去重锚，重排队会重复打扰用户）；原确认时通知失败的话信号保留在复核标记里。 */
export async function replayHooksForMatch(env: Env, matchIdInput: unknown): Promise<ConfirmedResultRow> {
  const matchId = Number(matchIdInput);
  if (!Number.isInteger(matchId) || matchId <= 0) throw new HttpError(400, '比赛 ID 不对');
  const row = await env.DB.prepare(
    `SELECT id, match_id, season, window_seq, competition_type, stage_name, stage_kind, round,
            home_team_id, away_team_id, home_team, away_team, score_home, score_away, pen_home, pen_away,
            walkover_side, winner_team, finished_at, confirmed_at, review_note
     FROM result_confirmations WHERE match_id = ?`,
  )
    .bind(matchId)
    .first<{
      id: number;
      match_id: number;
      season: number;
      window_seq: number;
      competition_type: string | null;
      stage_name: string | null;
      stage_kind: string | null;
      round: number | null;
      home_team_id: number | null;
      away_team_id: number | null;
      home_team: string | null;
      away_team: string | null;
      score_home: number | null;
      score_away: number | null;
      pen_home: number | null;
      pen_away: number | null;
      walkover_side: string | null;
      winner_team: string | null;
      finished_at: string | null;
      confirmed_at: string;
      review_note: string | null;
    }>();
  if (!row) throw new HttpError(404, '这场比赛还没确认过，无可重放的钩子');

  // 钩子参数优先取比赛系统现况（stage_config/winner_team_id 只有 TOUR_DB 有），
  // 比赛系统清库等场景退回快照（此时晋级奖金/胜者定位缺位，XP 与上座不受影响）
  const fresh = await env.TOUR_DB.prepare(`${MATCH_SELECT} WHERE m.id = ?`).bind(matchId).first<TourMatchRow>();
  const m: TourMatchRow = fresh ?? { ...row, id: matchId, status: 'finished', tournament_id: 0, stage_config: null, winner_team_id: null };
  const binding = { season: row.season, window_seq: row.window_seq, competition_type: row.competition_type };

  const hooks = await runHooks(env, matchId, m, binding, { notify: false });
  const review = reviewOf(hooks);
  if ((row.review_note ?? '').includes('通知发送失败')) {
    // 原确认时通知没发出去：重放不补发，标记不能清零（否则丢修复信号）
    review.needsReview = true;
    review.note = ['通知发送失败（重放不含通知，未补发）', review.note].filter(Boolean).join('；').slice(0, 300);
  }
  await env.DB.prepare('UPDATE result_confirmations SET needs_review = ?, review_note = ? WHERE match_id = ?')
    .bind(review.needsReview ? 1 : 0, review.note, matchId)
    .run();
  return toConfirmedItem({
    id: row.id,
    match_id: matchId,
    season: row.season,
    window_seq: row.window_seq,
    competition_type: row.competition_type,
    stage_name: row.stage_name,
    round: row.round,
    home_team: row.home_team,
    away_team: row.away_team,
    score_home: row.score_home,
    score_away: row.score_away,
    winner_team: row.winner_team,
    confirmed_at: row.confirmed_at,
    needs_review: review.needsReview ? 1 : 0,
    review_note: review.note,
  });
}

/** 自动补账的重试上限：同一场连续这么多次仍没解析到就不再自动重试（残留标记交人工）。 */
const UNRESOLVED_RETRY_MAX = 3;

export interface XpRetrySummary {
  scanned: number;
  healed: number;
  failed: number;
}

/**
 * 没解析到的场次自动补账（v6.51.6）：确认钩子只在确认那一刻跑一次，当时认不到的球员
 * （典型：两库 fc_id 关联尚未落值，姓名回落又扛不住全名 vs 官方缩写名）会让这场一直挂着
 * 「N 项没解析到」，此后除非人工点重放，欠的 XP 永不补。这里把这些场逐场重放：
 * 解析通了就补齐 XP 并清标记；连续 UNRESOLVED_RETRY_MAX 次仍不通的写「自动重试已放弃」
 * 不再占位（人工修完数据后仍可从管理端重放）。重放路径本身幂等——XP 靠
 * growth_events 的 UNIQUE(player_id, match_ref, event_type)、奖金走出账账本的
 * (club, kind, ref) 闸、比赛日收入按 match_attendance 主键早退，都不会双记。
 */
export async function retryUnresolvedResults(env: Env, cap = 20): Promise<XpRetrySummary> {
  const rows = await env.DB.prepare(
    `SELECT match_id, review_note FROM result_confirmations
      WHERE needs_review = 1
        AND review_note LIKE '%没解析到%'
        AND review_note NOT LIKE '%通知发送失败%'
        AND review_note NOT LIKE '%自动重试已放弃%'
      ORDER BY match_id
      LIMIT ?`,
  )
    .bind(cap)
    .all<{ match_id: number; review_note: string | null }>();

  const out: XpRetrySummary = { scanned: rows.results.length, healed: 0, failed: 0 };
  for (const row of rows.results) {
    const prev = Number(/自动重试 (\d+) 次/.exec(row.review_note ?? '')?.[1] ?? 0);
    try {
      const item = await replayHooksForMatch(env, row.match_id);
      if (!item.needsReview) {
        out.healed += 1;
        continue;
      }
      // 还是没解析到：在重写后的 note 上记一次尝试（note 由 reviewOf 重建，计数器得自己维护）
      const attempts = prev + 1;
      const tail =
        attempts >= UNRESOLVED_RETRY_MAX
          ? `（自动重试已放弃：第 ${attempts} 次仍没解析到，修完数据后可从管理端重放）`
          : `（自动重试 ${attempts} 次）`;
      const base = (item.reviewNote ?? '').slice(0, Math.max(0, 300 - tail.length));
      await env.DB.prepare('UPDATE result_confirmations SET review_note = ? WHERE match_id = ?')
        .bind(`${base}${tail}`, row.match_id)
        .run();
      out.failed += 1;
    } catch (err) {
      out.failed += 1;
      console.warn(`[xp-retry] 重放 #${row.match_id} 失败：${err instanceof Error ? err.message : String(err)}`);
    }
  }
  return out;
}

/** 淘汰赛一组（stage+round+slot）的全部腿 + 赛制形状（首轮轮次与首轮组数）：晋级奖金按两腿总比分判定用。
 *  stage_kind 非 elim 直接跳过（联赛/小组不吃这条查询，测试夹具的 match 表也可能没这些列）；
 *  季军赛（note 标注）不成组 → null，不发晋级奖金。查出空 → null，重放可补偿。 */
async function loadKoTie(env: Env, matchId: number, stageKind: string | null): Promise<KoTie | null> {
  if (stageKind !== 'elim') return null;
  const self = await env.TOUR_DB.prepare('SELECT stage_id, round, slot, note FROM match WHERE id = ?')
    .bind(matchId)
    .first<{ stage_id: number | null; round: number | null; slot: number | null; note: string | null }>();
  if (!self || self.stage_id === null || self.round === null || self.slot === null) return null;
  if ((self.note ?? '').includes('季军赛')) return null;
  const [legs, shape] = await Promise.all([
    env.TOUR_DB.prepare(
      `SELECT m.id AS matchId, m.leg, m.status,
              eh.team_id AS homeTeamId, ea.team_id AS awayTeamId,
              m.score_home AS scoreHome, m.score_away AS scoreAway,
              m.pen_home AS penHome, m.pen_away AS penAway,
              tw.id AS winnerTeamId
       FROM match m
       LEFT JOIN entry eh ON eh.id = m.home_entry_id
       LEFT JOIN entry ea ON ea.id = m.away_entry_id
       LEFT JOIN entry ew ON ew.id = m.winner_entry_id
       LEFT JOIN team tw ON tw.id = ew.team_id
       WHERE m.stage_id = ? AND m.round = ? AND m.slot = ?
       ORDER BY m.leg, m.id`,
    )
      .bind(self.stage_id, self.round, self.slot)
      .all<KoTieLeg>(),
    // 赛制形状：首轮轮次 + 首轮组数（×2 = 参赛队数）。两回合首轮每 slot 两行 → 数 slot 不数行；
    // 用首轮而不是 MAX(round)，赛程只排了前几轮时也不会把档位算低（与赛事库 roundsFor 同源）。
    env.TOUR_DB.prepare(
      `SELECT MIN(round) AS firstRound, COUNT(DISTINCT slot) AS ties FROM match
       WHERE stage_id = ? AND round = (SELECT MIN(round) FROM match WHERE stage_id = ?)`,
    )
      .bind(self.stage_id, self.stage_id)
      .first<{ firstRound: number | null; ties: number | null }>(),
  ]);
  const rows = legs.results ?? [];
  if (rows.length === 0 || shape?.firstRound == null || !shape.ties) return null;
  return { firstRound: shape.firstRound, bracketSize: shape.ties * 2, legs: rows };
}

// 确认通知：给主客两队绑了 QQ 的教练各排一条（队名 → 平台俱乐部按名匹配，同 XP 匹配口径）
async function queueResultNotifications(
  env: Env,
  binding: { season: number; window_seq: number; competition_type: string | null },
  m: TourMatchRow,
): Promise<void> {
  const score = `${m.score_home ?? '?'}:${m.score_away ?? '?'}`;
  const data = {
    season: binding.season,
    windowSeq: binding.window_seq,
    competition: binding.competition_type,
    score,
  };
  for (const teamName of new Set([m.home_team, m.away_team])) {
    if (!teamName) continue;
    if (isCpuTeam(teamName)) continue; // CPU 队不是平台俱乐部（无绑定教练），不发通知
    const club = await env.DB.prepare('SELECT id FROM clubs WHERE name = ?').bind(teamName).first<{ id: number }>();
    if (!club) continue;
    await queueClubNotification(env, club.id, 'result_confirmed', {
      ...data,
      home: m.home_team,
      away: m.away_team,
    });
  }
}

// ---- 确认钩子：自动 XP 事件（§10.1）----

interface XpHookSummary {
  /**
   * 本次新入账的成长**事件条数**（按事件 INSERT 的 changes 计）。
   * v6.52.0：不是 XP 条数——非成长球员（growable ≠ 1）的进球/助攻/零封事件照写、XP 归零，
   * 这里同样计数；字段名与前端类型保持不变，文案统一说「成长事件」。
   */
  granted: number;
  unresolved: string[];
}

/**
 * 从比赛系统 match_event 生成进球/助攻/零封事件（growth_events 去重锚防重复）。
 * 限制口径（§15 假设 20-22）：仅联赛与冠军杯小组赛计 XP；弃权场不计。球员匹配先按 **fc_id**
 * （赛事系统的 player.id 就是 FC26 playerid，两库早前一起 rekey 过，实测 570/570 命中），姓名只作
 * 回落 —— tour 存完整人名、本库存官方缩写名，靠名字认人在两侧写法不同的球员上会漏；队名仍按
 * 「队名=俱乐部名」解（零封要的是当场那支队的防守位置表），解不开的进 unresolved 由管理组补录；
 * CPU 队（队名带 (CPU)）整队静默跳过，不计 XP 也不进 unresolved（用户规则 2026-09-18）。
 * v6.45.0 两处口径变更：①**出场不再走自动通道**——FC26 没有「出场」事件，靠 match_event 反推上场
 * 名单本来就残缺（没碰球的登记者一条事件都没有），改由录入台的截图识别 + 人工确认负责；
 * ②训练营球员与正式球员同口径按场次记 XP（赛季结算那份固定 trainee_xp 是另一条线，仍在跑）。
 * v6.52.0：非成长球员（growable ≠ 1）的事件仍照写（比赛 tab 要读这些数据），XP 由
 * recordGrowthEventStatements 的主闸归零；granted 只数事件条数，不改口径。
 */
async function recordAutoXpForMatch(
  env: Env,
  matchId: number,
  m: TourMatchRow,
  binding: { season: number; window_seq: number; competition_type: string | null },
): Promise<XpHookSummary> {
  const comp = binding.competition_type;
  const xpEligible = comp === 'league_premier' || comp === 'league_second' || (comp === 'champions_cup' && m.stage_kind === 'group');
  const walkover = !!m.walkover_side && m.walkover_side !== '';
  const unresolved: string[] = [];
  if (!xpEligible || walkover) return { granted: 0, unresolved };

  const events = await env.TOUR_DB.prepare(
    `SELECT me.type, me.player_id, me.assist_player_id,
            p.name AS player_name, e.team_id AS player_team_id, et.name AS player_team_name,
            ap.name AS assist_name, e.team_id AS assist_team_id, et.name AS assist_team_name
     FROM match_event me
     LEFT JOIN entry e ON e.id = me.entry_id
     LEFT JOIN team et ON et.id = e.team_id
     LEFT JOIN player p ON p.id = me.player_id
     LEFT JOIN player ap ON ap.id = me.assist_player_id
     WHERE me.match_id = ?`,
  )
    .bind(matchId)
    .all<{
      type: string;
      player_id: number | null;
      assist_player_id: number | null;
      player_name: string | null;
      player_team_id: number | null;
      player_team_name: string | null;
      assist_name: string | null;
      assist_team_id: number | null;
      assist_team_name: string | null;
    }>();

  // 出场名单 = 有事件记录的球员 + 助攻者（都必然登过场）
  const seen = new Map<number, { name: string | null; teamId: number | null; teamName: string | null }>();
  for (const ev of events.results) {
    if (ev.player_id !== null) seen.set(ev.player_id, { name: ev.player_name, teamId: ev.player_team_id, teamName: ev.player_team_name });
    if (ev.assist_player_id !== null) seen.set(ev.assist_player_id, { name: ev.assist_name, teamId: ev.assist_team_id, teamName: ev.assist_team_name });
  }

  // 队名 → 平台俱乐部 → 名单内球员（带 position 供零封位置判定）
  const clubCache = new Map<string, { clubId: number; defensive: Set<string> } | null>();
  const rosterCache = new Map<string, { id: number; position: string | null } | null>();
  // tourPlayerId 是赛事系统 player.id，等于本库 players.fc_id —— 认人先用它。
  // 姓名回落只在 fc_id 查不到时用：tour 存完整人名（`Anan Khalaili`），本库存官方缩写名
  // （`A. Khalaili`），按名字等值匹配本来就只在两侧写法恰好相同时才成立。
  async function resolve(teamName: string | null, playerName: string | null, tourPlayerId: number) {
    if (!teamName || !playerName) return null;
    // CPU 队（队名带 (CPU)）球员无成长：整队静默跳过，不进 unresolved 提示（用户规则 2026-09-18）
    if (isCpuTeam(teamName)) return null;
    let club = clubCache.get(teamName);
    if (club === undefined) {
      const row = await env.DB.prepare('SELECT id FROM clubs WHERE name = ?').bind(teamName).first<{ id: number }>();
      club = row ? { clubId: row.id, defensive: await defensivePositionsForClub(env.DB, row.id) } : null;
      clubCache.set(teamName, club);
    }
    if (!club) {
      if (!unresolved.includes(`俱乐部「${teamName}」`)) unresolved.push(`俱乐部「${teamName}」`);
      return null;
    }
    const key = `${club.clubId}:${tourPlayerId}`;
    let player = rosterCache.get(key);
    if (player === undefined) {
      player =
        // 不按 club_id 过滤：事件归属的是「这个人」，转会后旧比赛仍算他的成长
        (await env.DB.prepare('SELECT id, position FROM players WHERE fc_id = ?')
          .bind(tourPlayerId)
          .first<{ id: number; position: string | null }>()) ??
        (await env.DB.prepare('SELECT id, position FROM players WHERE club_id = ? AND name = ? ORDER BY id LIMIT 1')
          .bind(club.clubId, playerName)
          .first<{ id: number; position: string | null }>()) ??
        null;
      rosterCache.set(key, player);
    }
    if (!player) {
      const label = `${teamName}·${playerName}`;
      if (!unresolved.includes(label)) unresolved.push(label);
      return null;
    }
    return { club, player };
  }

  const statements: D1PreparedStatement[] = [];
  function push(e: Omit<GrowthEventInput, 'source' | 'season' | 'windowSeq'>) {
    statements.push(
      ...recordGrowthEventStatements(env.DB, {
        ...e,
        season: binding.season,
        windowSeq: binding.window_seq,
        source: 'auto',
      }),
    );
  }

  // 出场名单（有事件球员 + 助攻者）只用来解人：进球/助攻/零封都要 resolved 里的人。
  // v6.45.0：出场事件改由录入台（截图识别 + 人工确认）负责，这里不再 push appearance。
  const resolved = new Map<number, Awaited<ReturnType<typeof resolve>>>();
  for (const [tourPlayerId, info] of seen) {
    resolved.set(tourPlayerId, await resolve(info.teamName, info.name, tourPlayerId));
  }
  // 进球/助攻按「球员×类型」聚合成一条事件：growth_events 去重锚是
  // UNIQUE(player_id, match_ref, event_type)，一场一类型只容一行，value 记球/助攻数
  const goalCount = new Map<number, number>();
  const assistCount = new Map<number, number>();
  for (const ev of events.results) {
    if (ev.type !== 'goal' && ev.type !== 'pen_goal') continue; // own_goal/牌/伤停不记 XP（§15 假设）
    if (ev.player_id !== null) goalCount.set(ev.player_id, (goalCount.get(ev.player_id) ?? 0) + 1);
    if (ev.assist_player_id !== null) assistCount.set(ev.assist_player_id, (assistCount.get(ev.assist_player_id) ?? 0) + 1);
  }
  for (const [tourPlayerId, count] of goalCount) {
    const r = resolved.get(tourPlayerId);
    if (!r) continue;
    push({ playerId: r.player.id, matchRef: String(matchId), eventType: 'goal', value: count, xp: 0.5 * count, recordedBy: null });
  }
  for (const [tourPlayerId, count] of assistCount) {
    const r = resolved.get(tourPlayerId);
    if (!r) continue;
    push({ playerId: r.player.id, matchRef: String(matchId), eventType: 'assist', value: count, xp: 0.5 * count, recordedBy: null });
  }
  // 零封：一侧净吞 0 蛋 → 该侧登场的防守位置球员各 0.5（位置宽松链见 defensivePositionsForClub）
  if (m.score_away === 0 && m.home_team_id !== null) {
    await pushCleanSheets(m.home_team_id);
  }
  if (m.score_home === 0 && m.away_team_id !== null) {
    await pushCleanSheets(m.away_team_id);
  }

  async function pushCleanSheets(sideTeamId: number) {
    for (const [tourPlayerId, info] of seen) {
      if (info.teamId !== sideTeamId) continue;
      const r = resolved.get(tourPlayerId);
      if (!r) continue;
      if (!r.club.defensive.has(r.player.position ?? '')) continue;
      push({ playerId: r.player.id, matchRef: String(matchId), eventType: 'clean_sheet', value: 1, xp: 0.5, recordedBy: null });
    }
  }

  let granted = 0;
  if (statements.length > 0) {
    const results = await env.DB.batch(statements);
    // 每条事件两条语句（先 UPDATE 后 INSERT），奇数位 changes=1 表示新入账。
    // v6.52.0：口径 = 新入账的**事件条数**（非成长球员 XP 语句恒 0 行，但事件照写，这里同样计数），
    // 不再宣称「XP 条数」；XP 是否真的累加由主闸按 growable 决定。
    for (let i = 0; i < statements.length; i += 2) {
      if ((results[i + 1]?.meta.changes ?? 0) === 1) granted++;
    }
  }
  return { granted, unresolved };
}

