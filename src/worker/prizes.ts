// 赛事奖金自动入账（v1.4.0，TECH_DESIGN §9.1）。
// 分界（用户裁决 2026-09-16）：单场可定值的即时入账（联赛胜平负/超级杯胜负/冠军杯小组赛每胜平/淘汰赛晋级）；
// 赛事完结一次性项（入场奖金/资格赛止步保底/小组赛剩余池）走「赛事完结结算」端点，一次结清。
// 弃权场口径（用户裁决 2026-10-06）：胜方照发胜场奖金，**弃权方一分不发**（连败方出场补贴也没有）；
// 双弃权双方都不发。比赛日三分收入在弃权场同样不发（home.ts matchAttendanceStatements 早退）。
// 入账一律经 ledgerMovement 幂等闸（ref_type 带侧别防同场双发），AUTH_DB 目录把 tour team id 映射 club_id；
// AUTH_DB 未配置时不发奖金（与绑定派生同一回滚通道口径）。
import type { Env } from './env.ts';
import { createConfigService } from '../core/config.ts';
import { isWalkover, walkoverWinnerSide } from '../core/walkover.ts';
import { ledgerMovement } from './ledger.ts';
import { cpuClubIds } from './growth.ts';

export interface PrizeTable {
  league_premier: { entry: number; win: number; draw: number; loss: number };
  league_second: { entry: number; win: number; draw: number; loss: number };
  qualifying: { fallback: number };
  champions_group: { entry: number; pool: number; win: number; draw: number };
  champions_ko: { quarterfinal: number; semifinal: number; final: number; champion: number };
  super_cup: { win: number; loss: number };
}

/** 淘汰赛一组的单场（两回合 = leg1/leg2 两条；单场决赛 = 一条）。字段与 TOUR_DB 原值一致。 */
export interface KoTieLeg {
  matchId: number;
  leg: number | null;
  status: string | null;
  homeTeamId: number | null;
  awayTeamId: number | null;
  scoreHome: number | null;
  scoreAway: number | null;
  penHome: number | null;
  penAway: number | null;
  winnerTeamId: number | null;
}

/** 一组淘汰赛（stage+round+slot）的全部场次 + 赛制形状（首轮轮次与该轮组数）。
 *  晋级奖金只在最后一腿确认时按总比分发一次，见 koProgressPrize。 */
export interface KoTie {
  firstRound: number; // 阶段首轮（赛事库轮次从 1 起；用 min(round) 兜非 1 起的老赛制）
  bracketSize: number; // 参赛队数 = 首轮组数 × 2（镜像赛事库 roundsFor(firstRoundCount)）
  legs: KoTieLeg[];
}

// 单场赛果输入（confirmResult 已拉齐的字段）
export interface MatchPrizeInput {
  matchId: number;
  season: number;
  competitionType: string | null;
  stageKind: string | null; // tour stage.kind: elim/round_robin/group
  round: number | null;
  homeTeamId: number | null;
  awayTeamId: number | null;
  scoreHome: number | null;
  scoreAway: number | null;
  penHome: number | null;
  penAway: number | null;
  walkoverSide: string | null;
  winnerTeamId: number | null;
  koTie: KoTie | null; // elim 的一组（同 stage+round+slot 全部腿 + 阶段总轮数）；非 elim 传 null
}

interface PrizePayment {
  clubId: number;
  amount: number;
  refType: 'match_home' | 'match_away';
  memo: string;
}

export async function loadPrizeTable(db: Env['DB']): Promise<PrizeTable | null> {
  const config = createConfigService(db);
  const raw = await config.get('prize_table');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PrizeTable;
  } catch {
    return null;
  }
}

/** tour team id → club_id（AUTH_DB team 目录；未配置或目录缺行 → 不入账；CPU 队一律不入账） */
export async function clubIdByTourTeam(env: Env, tourTeamIds: number[]): Promise<Map<number, number>> {
  const map = new Map<number, number>();
  if (!env.AUTH_DB || tourTeamIds.length === 0) return map;
  const ids = [...new Set(tourTeamIds.filter((n) => Number.isInteger(n) && n > 0))];
  if (ids.length === 0) return map;
  const { results } = await env.AUTH_DB.prepare(
    `SELECT tour_team_id, club_id FROM team WHERE tour_team_id IN (${ids.map(() => '?').join(',')})`,
  )
    .bind(...ids)
    .all<{ tour_team_id: number; club_id: number | null }>();
  // CPU 队禁止入账（v2.0.0，用户裁决）：目录里的 club_id 照样补上（赛程/展示要用），但奖金与主场收入不发。
  const cpuIds = await cpuClubIds(env.DB);
  for (const r of results) {
    if (r.club_id !== null && !cpuIds.has(r.club_id)) map.set(r.tour_team_id, r.club_id);
  }
  return map;
}

/** club_id → tour 队 id（AUTH_DB team 目录反向查；无目录行 / tour_team_id 为空 → 不入 Map）。
 *  与 clubIdByTourTeam 刻意不同：**不做 CPU 队过滤**——那是发钱闸；这里的消费方（clubFormPts 战绩口径）
 *  是描述性的，CPU 队的真实赛果照样该算。 */
export async function tourTeamIdsByClub(env: Env, clubIds: number[]): Promise<Map<number, number>> {
  const map = new Map<number, number>();
  if (!env.AUTH_DB || clubIds.length === 0) return map;
  const ids = [...new Set(clubIds.filter((n) => Number.isInteger(n) && n > 0))];
  if (ids.length === 0) return map;
  const { results } = await env.AUTH_DB.prepare(
    `SELECT club_id, tour_team_id FROM team WHERE club_id IN (${ids.map(() => '?').join(',')}) AND tour_team_id IS NOT NULL`,
  )
    .bind(...ids)
    .all<{ club_id: number; tour_team_id: number }>();
  for (const r of results) map.set(r.club_id, r.tour_team_id);
  return map;
}

/** 单场比分→胜负平（**点球胜者只作用于淘汰赛口径**——点球只决定晋级与晋级奖金；小组赛/联赛平比分即平局，
 *  与 formPtsOf / leagueStandings / betCountSql 战绩口径一致，用户裁决 2026-10-17）。
 *  弃权按**弃权方判负**定胜负（walkover_side 记的是弃权方，见 core/walkover.ts）；双弃权 → 'none'（双方都不发）。 */
function outcome(m: MatchPrizeInput): 'home' | 'away' | 'draw' | 'none' | null {
  const woWinner = walkoverWinnerSide(m.walkoverSide);
  if (woWinner) return woWinner;
  if (m.walkoverSide === 'both') return 'none';
  if (m.scoreHome === null || m.scoreAway === null) return null;
  if (m.scoreHome > m.scoreAway) return 'home';
  if (m.scoreHome < m.scoreAway) return 'away';
  // 比分相同：只有淘汰赛口径（含附加赛/单场决赛）看点球胜者定胜负；小组/联赛（有平局奖金的赛事）一律平局
  if (m.stageKind !== 'group' && m.stageKind !== 'round_robin') {
    if (m.penHome !== null && m.penAway !== null && m.penHome !== m.penAway) {
      return m.penHome > m.penAway ? 'home' : 'away';
    }
    if (m.winnerTeamId !== null && m.winnerTeamId === m.homeTeamId) return 'home';
    if (m.winnerTeamId !== null && m.winnerTeamId === m.awayTeamId) return 'away';
  }
  return 'draw';
}

/** 两回合总比分判定（镜像赛事库 buildAdvanceStmts 的 slotWinner 口径）：
 *  leg1 主队 = leg2 客队；总分相加，**总分平看第二回合点球**（A 的点球记在 leg2 客队栏）。
 *  主客未互换 / 缺队 → null（不猜）。 */
function twoLegWinner(leg1: KoTieLeg, leg2: KoTieLeg): number | null {
  const a = leg1.homeTeamId;
  const b = leg1.awayTeamId;
  if (a === null || b === null) return null;
  if (leg2.homeTeamId !== b || leg2.awayTeamId !== a) return null;
  const aAgg = (leg1.scoreHome ?? 0) + (leg2.scoreAway ?? 0);
  const bAgg = (leg1.scoreAway ?? 0) + (leg2.scoreHome ?? 0);
  if (aAgg !== bAgg) return aAgg > bAgg ? a : b;
  if (leg2.penAway !== null && leg2.penHome !== null && leg2.penAway !== leg2.penHome) {
    return leg2.penAway > leg2.penHome ? a : b;
  }
  return null;
}

/** 单场制（决赛/单场淘汰）胜者：沿用 outcome（含弃权、点球口径），比分缺失时退回赛事库胜者。 */
function singleLegWinner(m: MatchPrizeInput): number | null {
  const side = outcome(m);
  if (side === 'home') return m.homeTeamId;
  if (side === 'away') return m.awayTeamId;
  if (side === 'draw' || side === 'none') return null;
  return m.winnerTeamId;
}

/** 淘汰赛晋级奖金（用户口径 2026-12-04）：一组**晋级分出后**才发，且只发一次。
 *  两回合制 → 最后一腿确认且两腿都 finished 时按总比分判；首回合（或另一腿未完）一律不发。
 *  档位按「赢下该轮后剩余队伍数」查表：8 队赛制 R1 胜=进四强 semifinal 10、R2 胜=final 12.5、决赛胜=champion 5。
 *  「可累加」指整个征程逐轮各领各档（10+12.5+5），不是单场累加。 */
function koProgressPrize(m: MatchPrizeInput, table: PrizeTable): { teamId: number; amount: number } | null {
  if (m.stageKind !== 'elim' || m.round === null || !m.koTie) return null;
  const { firstRound, bracketSize, legs } = m.koTie;
  const ordered = [...legs].sort((x, y) => (x.leg ?? 1) - (y.leg ?? 1) || x.matchId - y.matchId);
  if (ordered.length !== 1 && ordered.length !== 2) return null;
  const decider = ordered[ordered.length - 1];
  if (decider.matchId !== m.matchId) return null; // 首回合（或重放首回合）：晋级未定，不发
  if (ordered.some((l) => l.status !== 'finished')) return null;
  const winnerTeamId = ordered.length === 2 ? twoLegWinner(ordered[0], ordered[1]) : singleLegWinner(m);
  if (winnerTeamId === null) return null;
  const before = bracketSize / 2 ** (m.round - firstRound); // 该轮开打时的队伍数
  if (!(before >= 2)) return null;
  const after = before / 2;
  const amount =
    after === 8 ? table.champions_ko.quarterfinal
    : after === 4 ? table.champions_ko.semifinal
    : after === 2 ? table.champions_ko.final
    : after === 1 ? table.champions_ko.champion
    : null;
  return amount === null ? null : { teamId: winnerTeamId, amount };
}

/**
 * 赛果确认即时奖金：返回该场的 ledger 语句（含幂等闸，重复确认/重放安全）。
 * 弃权场只发胜方（弃权方无任何款项）；双弃权双方都不发。
 * 无可发项（类型不适用/无绑定俱乐部）→ 空数组；不发主通知（确认通知已有）。
 */
export async function matchPrizeStatements(env: Env, m: MatchPrizeInput): Promise<ReturnType<Env['DB']['prepare']>[]> {
  if (m.competitionType === null || m.homeTeamId === null || m.awayTeamId === null) return [];
  const table = await loadPrizeTable(env.DB);
  if (!table) return [];

  const sideByTeam = new Map<number, 'home' | 'away'>([
    [m.homeTeamId, 'home'],
    [m.awayTeamId, 'away'],
  ]);
  const clubMap = await clubIdByTourTeam(env, [m.homeTeamId, m.awayTeamId]);
  const clubOf = (teamId: number): { clubId: number; refType: 'match_home' | 'match_away' } | null => {
    const side = sideByTeam.get(teamId);
    const clubId = clubMap.get(teamId);
    if (!side || clubId === undefined) return null;
    return { clubId, refType: side === 'home' ? 'match_home' : 'match_away' };
  };

  const payments: PrizePayment[] = [];
  const res = outcome(m);

  if (m.competitionType === 'league_premier' || m.competitionType === 'league_second') {
    const p = m.competitionType === 'league_premier' ? table.league_premier : table.league_second;
    if (res === 'home' || res === 'away') {
      const winner = clubOf(res === 'home' ? m.homeTeamId : m.awayTeamId);
      const loser = clubOf(res === 'home' ? m.awayTeamId : m.homeTeamId);
      if (winner) payments.push({ clubId: winner.clubId, amount: p.win, refType: winner.refType, memo: `联赛胜场奖金（比赛 #${m.matchId}）` });
      // 弃权场：弃权方一分不发（连败方出场补贴也没有，用户裁决 2026-10-06）；胜方照发。
      if (loser && !isWalkover(m.walkoverSide)) payments.push({ clubId: loser.clubId, amount: p.loss, refType: loser.refType, memo: `联赛出场补贴（比赛 #${m.matchId}）` });
    } else if (res === 'draw') {
      for (const side of ['home', 'away'] as const) {
        const c = clubOf(side === 'home' ? m.homeTeamId : m.awayTeamId);
        if (c) payments.push({ clubId: c.clubId, amount: p.draw, refType: c.refType, memo: `联赛平局奖金（比赛 #${m.matchId}）` });
      }
    }
  } else if (m.competitionType === 'super_cup') {
    if (res === 'home' || res === 'away') {
      const winner = clubOf(res === 'home' ? m.homeTeamId : m.awayTeamId);
      const loser = clubOf(res === 'home' ? m.awayTeamId : m.homeTeamId);
      if (winner) payments.push({ clubId: winner.clubId, amount: table.super_cup.win, refType: winner.refType, memo: `超级杯胜方奖金（比赛 #${m.matchId}）` });
      if (loser && !isWalkover(m.walkoverSide)) payments.push({ clubId: loser.clubId, amount: table.super_cup.loss, refType: loser.refType, memo: `超级杯出场补贴（比赛 #${m.matchId}）` });
    }
  } else if (m.competitionType === 'champions_cup') {
    if (m.stageKind === 'group' || m.stageKind === 'round_robin') {
      // 小组赛每胜/平即时入账（每胜 7.0/平 2.5）；剩余池完结时按胜场占比分
      const winnerSide = res === 'home' ? 'home' : res === 'away' ? 'away' : null;
      if (winnerSide) {
        const c = clubOf(winnerSide === 'home' ? m.homeTeamId : m.awayTeamId);
        if (c) payments.push({ clubId: c.clubId, amount: table.champions_group.win, refType: c.refType, memo: `冠军杯小组赛胜场奖金（比赛 #${m.matchId}）` });
      } else if (res === 'draw') {
        for (const side of ['home', 'away'] as const) {
          const c = clubOf(side === 'home' ? m.homeTeamId : m.awayTeamId);
          if (c) payments.push({ clubId: c.clubId, amount: table.champions_group.draw, refType: c.refType, memo: `冠军杯小组赛平局奖金（比赛 #${m.matchId}）` });
        }
      }
    } else if (m.stageKind === 'elim') {
      const prize = koProgressPrize(m, table);
      if (prize !== null) {
        const winner = clubOf(prize.teamId);
        if (winner) payments.push({ clubId: winner.clubId, amount: prize.amount, refType: winner.refType, memo: `冠军杯淘汰赛晋级奖金（比赛 #${m.matchId}）` });
      }
    }
  }

  return payments.flatMap((p) =>
    ledgerMovement(env.DB, {
      clubId: p.clubId,
      delta: p.amount,
      kind: 'prize',
      refType: p.refType,
      refId: m.matchId,
      memo: p.memo,
    }),
  );
}
