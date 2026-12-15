// 报告生成的数据加载（只读 TOUR_DB / AUTH_DB，v6.90.0）。
// 跨库不能 JOIN：各表分趟查回来在内存拼成 TournamentBundle，交给 src/core/reports 的纯函数 builder。
import type { Env } from '../env.ts';
import type { EntryRow, EventRow, InjuryRow, MatchRow, StageRow, TeamRow, TournamentBundle } from '../../core/reports/types.ts';

/** D1 绑定参数上限 100：IN 列表统一按 50 切片。 */
const ID_CHUNK = 50;

function slices<T>(list: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

/** club 库绑定的赛事 id（season_tournaments 是唯一绑定真源）。 */
export async function loadBoundTournamentIds(env: Env): Promise<number[]> {
  const rows = await env.DB.prepare(
    'SELECT DISTINCT tournament_id AS tid FROM season_tournaments ORDER BY tournament_id',
  ).all<{ tid: number }>();
  return rows.results.map((r) => r.tid).filter((n) => Number.isInteger(n) && n > 0);
}

interface TourTournamentRow {
  id: number;
  name: string;
  status: string;
  created_at: string | null;
}

export async function loadTournamentBundle(env: Env, tournamentId: number): Promise<TournamentBundle | null> {
  const t = await env.TOUR_DB.prepare('SELECT id, name, status, created_at FROM tournament WHERE id = ?')
    .bind(tournamentId)
    .first<TourTournamentRow>();
  if (!t) return null;

  const stageRows = await env.TOUR_DB.prepare(
    'SELECT id, kind, sort_order, name, config_json FROM stage WHERE tournament_id = ? ORDER BY sort_order, id',
  )
    .bind(tournamentId)
    .all<{ id: number; kind: string; sort_order: number; name: string | null; config_json: string | null }>();
  const stages: StageRow[] = stageRows.results.map((s) => ({
    id: s.id,
    kind: s.kind,
    sortOrder: s.sort_order,
    name: s.name,
    configJson: s.config_json,
  }));

  const entryRows = await env.TOUR_DB.prepare('SELECT id, team_id, seed, group_id FROM entry WHERE tournament_id = ?')
    .bind(tournamentId)
    .all<{ id: number; team_id: number; seed: number | null; group_id: number | null }>();
  const entries: EntryRow[] = entryRows.results.map((e) => ({
    id: e.id,
    teamId: e.team_id,
    seed: e.seed,
    groupId: e.group_id,
  }));

  // 线上 whl 库的 match 没有 tournament_id 列：赛事归属经 stage_id → stage.tournament_id，
  // 所以按本赛事已加载的 stage 切片查（D1 绑定参数上限 100，与上面 IN 列表同口径）
  const stageIds = stages.map((s) => s.id);
  type RawMatch = {
    id: number;
    stage_id: number;
    round: number | null;
    slot: number | null;
    leg: number | null;
    status: string;
    home_entry_id: number | null;
    away_entry_id: number | null;
    winner_entry_id: number | null;
    score_home: number | null;
    score_away: number | null;
    pen_home: number | null;
    pen_away: number | null;
    walkover_side: string | null;
    note: string | null;
    finished_at: string | null;
    created_at: string | null;
  };
  const matchRows: RawMatch[] = [];
  for (const chunk of slices(stageIds, ID_CHUNK)) {
    const r = await env.TOUR_DB.prepare(
      `SELECT id, stage_id, round, slot, leg, status, home_entry_id, away_entry_id, winner_entry_id,
              score_home, score_away, pen_home, pen_away, walkover_side, note, finished_at, created_at
       FROM match WHERE stage_id IN (${chunk.map(() => '?').join(', ')})`,
    )
      .bind(...chunk)
      .all<RawMatch>();
    matchRows.push(...r.results);
  }
  const matches: MatchRow[] = matchRows
    // 跨库拼装需要稳定的 stage 归属：脏行（round/slot 空）按 0 兜底不丢场次
    .map((m) => ({
      id: m.id,
      stageId: m.stage_id,
      round: m.round ?? 0,
      slot: m.slot ?? 0,
      leg: m.leg,
      status: m.status,
      homeEntryId: m.home_entry_id,
      awayEntryId: m.away_entry_id,
      winnerEntryId: m.winner_entry_id,
      scoreHome: m.score_home,
      scoreAway: m.score_away,
      penHome: m.pen_home,
      penAway: m.pen_away,
      walkoverSide: m.walkover_side,
      note: m.note,
      finishedAt: m.finished_at,
      createdAt: m.created_at ?? '',
    }));

  // 队名（+ club 映射来自 AUTH_DB）
  const teamIds = [...new Set(entries.map((e) => e.teamId).filter((n) => n > 0))];
  const teamRows: { id: number; name: string }[] = [];
  for (const chunk of slices(teamIds, ID_CHUNK)) {
    const r = await env.TOUR_DB.prepare(`SELECT id, name FROM team WHERE id IN (${chunk.map(() => '?').join(', ')})`)
      .bind(...chunk)
      .all<{ id: number; name: string }>();
    teamRows.push(...r.results);
  }
  const clubByTeam = new Map<number, number>();
  if (teamIds.length > 0 && env.AUTH_DB) {
    const r = await env.AUTH_DB.prepare('SELECT club_id, tour_team_id FROM team WHERE club_id IS NOT NULL')
      .all<{ club_id: number | null; tour_team_id: number | null }>();
    for (const row of r.results) {
      if (row.club_id !== null && row.tour_team_id !== null) clubByTeam.set(row.tour_team_id, row.club_id);
    }
  }
  const teams = new Map<number, TeamRow>(
    teamRows.map((row) => [row.id, { id: row.id, name: row.name, clubId: clubByTeam.get(row.id) ?? null }]),
  );

  // 事件（按场次 id 切片查；轮空/未完赛也查回来，由 builder 决定口径）
  const matchIds = matches.map((m) => m.id);
  const rawEvents: EventRow[] = [];
  for (const chunk of slices(matchIds, ID_CHUNK)) {
    const r = await env.TOUR_DB.prepare(
      `SELECT id, match_id, entry_id, player_id, assist_player_id, type, minute
       FROM match_event WHERE match_id IN (${chunk.map(() => '?').join(', ')})`,
    )
      .bind(...chunk)
      .all<{
        id: number;
        match_id: number;
        entry_id: number;
        player_id: number | null;
        assist_player_id: number | null;
        type: string;
        minute: number | null;
      }>();
    for (const e of r.results) {
      rawEvents.push({
        id: e.id,
        matchId: e.match_id,
        entryId: e.entry_id,
        playerId: e.player_id,
        assistPlayerId: e.assist_player_id,
        type: e.type,
        minute: e.minute,
      });
    }
  }
  const playerIds = [
    ...new Set(
      rawEvents.flatMap((e) => [e.playerId, e.assistPlayerId]).filter((v): v is number => typeof v === 'number' && v > 0),
    ),
  ];
  const players = new Map<number, { id: number; name: string }>();
  for (const chunk of slices(playerIds, ID_CHUNK)) {
    const r = await env.TOUR_DB.prepare(`SELECT id, name FROM player WHERE id IN (${chunk.map(() => '?').join(', ')})`)
      .bind(...chunk)
      .all<{ id: number; name: string }>();
    for (const p of r.results) players.set(p.id, { id: p.id, name: p.name });
  }

  // 伤停（injury + injury_miss）：按本赛事阶段的场次范围化，只统计在本赛事缺阵的场数
  const injuries: InjuryRow[] = [];
  for (const chunk of slices(stageIds, ID_CHUNK)) {
    const r = await env.TOUR_DB.prepare(
      `SELECT i.team_id AS team_id, p.name AS player_name, i.injury_name AS injury_name, COUNT(im.id) AS matches_out
       FROM injury i
       JOIN injury_miss im ON im.injury_id = i.id
       JOIN match m ON m.id = im.match_id
       JOIN player p ON p.id = i.player_id
       WHERE m.stage_id IN (${chunk.map(() => '?').join(', ')})
       GROUP BY i.id`,
    )
      .bind(...chunk)
      .all<{ team_id: number | null; player_name: string; injury_name: string | null; matches_out: number }>();
    for (const row of r.results) {
      if (row.team_id === null) continue;
      injuries.push({
        teamId: row.team_id,
        playerName: row.player_name,
        injuryName: row.injury_name ?? '',
        matchesOut: row.matches_out,
      });
    }
  }

  return {
    tournament: { id: t.id, name: t.name, status: t.status, createdAt: t.created_at ?? '' },
    stages,
    teams,
    entries,
    players,
    matches,
    events: rawEvents,
    injuries,
  };
}
