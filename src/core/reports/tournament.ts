// 赛事收官报告 builder（纯函数，设计 §6.1）。
// 口径：主赛 = 非资格赛、非次级组（round_robin + config.source）；点球破门计入进球并单列，点球大战不计；
// 乌龙记对方并计入总进球；助攻统计带 assist_player_id 的事件；轮空不计场次。
import type {
  ChampionPathStep,
  DisciplineRow,
  PlayerStat,
  RoundTrendPoint,
  StreamResult,
  TeamStat,
  TopMatch,
  TournamentNumbers,
  TournamentPodium,
  TournamentReportPayload,
} from '../../contract/reports.ts';
import type { EventRow, MatchRow, TournamentBundle } from './types.ts';
import {
  computeStandings,
  entryTeamIdMap,
  groupTies,
  isFinished,
  isGoalEvent,
  isMainStage,
  isOwnGoalEvent,
  isRedEvent,
  isSecondaryStage,
  isYellowEvent,
  scoreLabel,
  sortStages,
  teamRefOf,
  tieWinner,
} from './shared.ts';

const round2 = (n: number): number => Math.round(n * 100) / 100;

function tieEntries(rows: MatchRow[]): number[] {
  const ids = new Set<number>();
  for (const m of rows) {
    if (m.homeEntryId !== null) ids.add(m.homeEntryId);
    if (m.awayEntryId !== null) ids.add(m.awayEntryId);
  }
  return [...ids];
}

function maxRound(rows: MatchRow[]): number {
  return rows.reduce((n, m) => Math.max(n, m.round), 0);
}

/** 一组对局的胜者/负方 entryId；判不出返回 null。 */
function podiumOfTie(rows: MatchRow[]): { winner: number; loser: number } | null {
  const ids = tieEntries(rows);
  if (ids.length !== 2) return null;
  const w = tieWinner(rows);
  if (w === null || !ids.includes(w)) return null;
  return { winner: w, loser: ids[0] === w ? ids[1] : ids[0] };
}

function championPathSteps(
  championEntry: number,
  finishedElim: MatchRow[],
  teams: Map<number, { id: number; name: string; clubId: number | null }>,
  entryTeamId: Map<number, number>,
): ChampionPathStep[] {
  const steps: ChampionPathStep[] = [];
  const ties = [...groupTies(finishedElim.filter((m) => m.note !== '季军赛')).values()];
  const rounds = [...new Set(ties.flat().map((m) => m.round))].sort((a, b) => a - b);
  for (const round of rounds) {
    const tie = ties.find((rows) => rows.some((m) => m.round === round) && tieEntries(rows).includes(championEntry));
    if (!tie) continue;
    const ids = tieEntries(tie);
    const oppEntry = ids.find((id) => id !== championEntry);
    if (oppEntry === undefined) continue;
    const w = tieWinner(tie);
    if (w === null) continue;
    const leg1 = tie.find((m) => m.leg === 1) ?? null;
    const leg2 = tie.find((m) => m.leg === 2) ?? null;
    let score = '';
    if (leg1 && leg2) {
      const h1 = leg1.scoreHome ?? 0;
      const a1 = leg1.scoreAway ?? 0;
      const h2 = leg2.scoreHome ?? 0;
      const a2 = leg2.scoreAway ?? 0;
      const aggHome = h2 + a1;
      const aggAway = a2 + h1;
      const champIsLeg2Home = leg2.homeEntryId === championEntry;
      score = champIsLeg2Home ? `${aggHome}:${aggAway}` : `${aggAway}:${aggHome}`;
    } else {
      const m = tie[0];
      const champIsHome = m.homeEntryId === championEntry;
      const gf = champIsHome ? m.scoreHome : m.scoreAway;
      const ga = champIsHome ? m.scoreAway : m.scoreHome;
      score = `${gf ?? '-'}:${ga ?? '-'}`;
    }
    const oppTeamId = entryTeamId.get(oppEntry);
    steps.push({
      round,
      label: `第 ${round} 轮`,
      opponent: teamRefOf(oppTeamId ?? -1, teams),
      score,
      result: w === championEntry ? 'W' : 'L',
    });
  }
  return steps;
}

export function buildTournamentReport(bundle: TournamentBundle): TournamentReportPayload {
  const stages = sortStages(bundle.stages);
  const mainStages = stages.filter(isMainStage);
  const secondaryStages = stages.filter(isSecondaryStage);
  const mainIds = new Set(mainStages.map((s) => s.id));
  const finishedMain = bundle.matches.filter((m) => mainIds.has(m.stageId) && isFinished(m));
  const entryTeamId = entryTeamIdMap(bundle.entries);

  // ---- 领奖台 ----
  let podium: TournamentPodium = {};
  let championEntry: number | null = null;
  const elimStages = mainStages.filter((s) => s.kind === 'elim');
  let finishedElim: MatchRow[] = [];
  if (elimStages.length > 0) {
    const elim = elimStages[elimStages.length - 1];
    finishedElim = finishedMain.filter((m) => m.stageId === elim.id);
    // 领奖台按「全部非轮空场次」成组：次回合还没踢完时 tieWinner 判不出返回 null，
    // 不能只拿已完赛的首回合按单场淘汰赛算冠军。
    const allElim = bundle.matches.filter((m) => m.stageId === elim.id && m.note !== '轮空');
    const ties = [...groupTies(allElim).values()];
    const finalTie = ties
      .filter((rows) => !rows.some((r) => r.note === '季军赛'))
      .sort((a, b) => maxRound(b) - maxRound(a) || Math.min(...a.map((m) => m.slot)) - Math.min(...b.map((m) => m.slot)))[0];
    const finalRes = finalTie ? podiumOfTie(finalTie) : null;
    if (finalRes) {
      championEntry = finalRes.winner;
      const champTeam = entryTeamId.get(finalRes.winner);
      const runnerTeam = entryTeamId.get(finalRes.loser);
      podium = {
        ...(champTeam !== undefined ? { champion: teamRefOf(champTeam, bundle.teams) } : {}),
        ...(runnerTeam !== undefined ? { runnerUp: teamRefOf(runnerTeam, bundle.teams) } : {}),
      };
    }
    const thirdRows = allElim.filter((m) => m.note === '季军赛');
    const thirdRes = thirdRows.length > 0 ? podiumOfTie(thirdRows) : null;
    const thirdTeam = thirdRes ? entryTeamId.get(thirdRes.winner) : undefined;
    if (thirdTeam !== undefined) podium = { ...podium, third: teamRefOf(thirdTeam, bundle.teams) };
  } else if (mainStages.length > 0) {
    const standings = computeStandings(bundle.entries, finishedMain).filter((r) => r.played > 0);
    if (standings[0]) podium = { ...podium, champion: teamRefOf(standings[0].teamId, bundle.teams) };
    if (standings[1]) podium = { ...podium, runnerUp: teamRefOf(standings[1].teamId, bundle.teams) };
    if (standings[2]) podium = { ...podium, third: teamRefOf(standings[2].teamId, bundle.teams) };
  }

  // ---- 次级组 streams ----
  const streams: StreamResult[] = secondaryStages.map((s) => {
    const ms = bundle.matches.filter((m) => m.stageId === s.id && isFinished(m));
    const standings = computeStandings(bundle.entries, ms).filter((r) => r.played > 0);
    const name = s.name ?? `阶段 ${s.sortOrder}`;
    const row: StreamResult = { stageId: s.id, name, kind: 'secondary' };
    if (standings[0]) row.champion = teamRefOf(standings[0].teamId, bundle.teams);
    if (standings[1]) row.runnerUp = teamRefOf(standings[1].teamId, bundle.teams);
    return row;
  });

  // ---- 事件统计（只算主赛已完赛场次）----
  const finishedIds = new Set(finishedMain.map((m) => m.id));
  const evs = bundle.events.filter((e) => finishedIds.has(e.matchId));
  const goalsEv = evs.filter((e) => isGoalEvent(e.type) || isOwnGoalEvent(e.type));
  const yellowEv = evs.filter((e) => isYellowEvent(e.type));
  const redEv = evs.filter((e) => isRedEvent(e.type));

  const teamOfEvent = (e: EventRow): number | null => entryTeamId.get(e.entryId) ?? null;

  // 球员统计：进球 / 助攻 / 黄红牌 / 出场（有事件的场次）
  interface PlayerAgg {
    playerId: number;
    goals: number;
    assists: number;
    yellow: number;
    red: number;
    matches: Set<number>;
    teamName: string | null;
  }
  const players = new Map<number, PlayerAgg>();
  const bucket = (playerId: number, teamId: number | null): PlayerAgg => {
    let b = players.get(playerId);
    if (!b) {
      b = {
        playerId,
        goals: 0,
        assists: 0,
        yellow: 0,
        red: 0,
        matches: new Set<number>(),
        teamName: teamId === null ? null : (bundle.teams.get(teamId)?.name ?? null),
      };
      players.set(playerId, b);
    }
    return b;
  };
  for (const e of evs) {
    const teamId = teamOfEvent(e);
    if (e.playerId !== null) {
      const b = bucket(e.playerId, teamId);
      b.matches.add(e.matchId);
      if (e.type === 'goal' || e.type === 'pen_goal') b.goals += 1;
      else if (isYellowEvent(e.type)) b.yellow += 1;
      else if (isRedEvent(e.type)) b.red += 1;
    }
    if (e.assistPlayerId !== null) {
      const b = bucket(e.assistPlayerId, teamId);
      b.matches.add(e.matchId);
      b.assists += 1;
    }
  }
  const statOf = (b: PlayerAgg): PlayerStat => ({
    playerId: b.playerId,
    name: bundle.players.get(b.playerId)?.name ?? `球员 ${b.playerId}`,
    teamName: b.teamName,
    goals: b.goals,
    assists: b.assists,
    matches: b.matches.size,
  });
  const all = [...players.values()];
  const topScorers = all
    .filter((b) => b.goals > 0)
    .sort((a, b) => b.goals - a.goals || b.assists - a.assists || a.playerId - b.playerId)
    .slice(0, 5)
    .map(statOf);
  const topAssists = all
    .filter((b) => b.assists > 0)
    .sort((a, b) => b.assists - a.assists || b.goals - a.goals || a.playerId - b.playerId)
    .slice(0, 5)
    .map(statOf);

  // 球队统计（失球、零封、纪律）
  interface TeamAgg {
    teamId: number;
    matches: number;
    gf: number;
    ga: number;
    cleanSheets: number;
  }
  const teamAgg = new Map<number, TeamAgg>();
  const teamBucket = (teamId: number): TeamAgg => {
    let t = teamAgg.get(teamId);
    if (!t) {
      t = { teamId, matches: 0, gf: 0, ga: 0, cleanSheets: 0 };
      teamAgg.set(teamId, t);
    }
    return t;
  };
  const scored = finishedMain.filter(
    (m): m is MatchRow & { scoreHome: number; scoreAway: number } =>
      m.scoreHome !== null && m.scoreAway !== null && m.homeEntryId !== null && m.awayEntryId !== null,
  );
  for (const m of scored) {
    const ht = entryTeamId.get(m.homeEntryId as number);
    const at = entryTeamId.get(m.awayEntryId as number);
    if (ht === undefined || at === undefined) continue;
    const h = teamBucket(ht);
    h.matches += 1;
    h.gf += m.scoreHome;
    h.ga += m.scoreAway;
    if (m.scoreAway === 0) h.cleanSheets += 1;
    const a = teamBucket(at);
    a.matches += 1;
    a.gf += m.scoreAway;
    a.ga += m.scoreHome;
    if (m.scoreHome === 0) a.cleanSheets += 1;
  }
  const cleanSheets = [...teamAgg.values()].reduce((n, t) => n + t.cleanSheets, 0);
  const bestDefense: TeamStat[] = [...teamAgg.values()]
    .filter((t) => t.matches >= 3)
    .sort((a, b) => a.ga - b.ga || b.matches - a.matches || a.teamId - b.teamId)
    .slice(0, 3)
    .map((t) => ({
      team: teamRefOf(t.teamId, bundle.teams),
      matches: t.matches,
      goalsFor: t.gf,
      goalsAgainst: t.ga,
      goalDiff: t.gf - t.ga,
    }));

  // 最大分差 / 之最
  let biggest: { matchId: number; label: string; margin: number; total: number } | null = null;
  const matchSummaries = scored.map((m) => {
    const ht = entryTeamId.get(m.homeEntryId as number);
    const at = entryTeamId.get(m.awayEntryId as number);
    const margin = Math.abs(m.scoreHome - m.scoreAway);
    const total = m.scoreHome + m.scoreAway;
    return {
      matchId: m.id,
      label: scoreLabel(ht !== undefined ? bundle.teams.get(ht)?.name ?? `球队 ${ht}` : '主队', m.scoreHome, m.scoreAway, at !== undefined ? bundle.teams.get(at)?.name ?? `球队 ${at}` : '客队'),
      score: `${m.scoreHome}:${m.scoreAway}`,
      margin,
      total,
    };
  });
  for (const s of matchSummaries) {
    if (
      !biggest ||
      s.margin > biggest.margin ||
      (s.margin === biggest.margin && s.total > biggest.total) ||
      (s.margin === biggest.margin && s.total === biggest.total && s.matchId < biggest.matchId)
    ) {
      biggest = s;
    }
  }
  const topMatches: TopMatch[] = [...matchSummaries]
    .sort((a, b) => b.margin - a.margin || b.total - a.total || a.matchId - b.matchId)
    .slice(0, 5)
    .map((s) => ({
      matchId: s.matchId,
      label: s.label,
      score: s.score,
      reason: s.margin >= 3 ? `大胜（分差 ${s.margin}）` : s.total >= 5 ? `进球大战（共 ${s.total} 球）` : `分差 ${s.margin}`,
    }));

  const numbers: TournamentNumbers = {
    goals: goalsEv.length,
    matches: finishedMain.length,
    goalsPerMatch: finishedMain.length > 0 ? round2(goalsEv.length / finishedMain.length) : 0,
    penalties: evs.filter((e) => e.type === 'pen_goal').length,
    ownGoals: evs.filter((e) => isOwnGoalEvent(e.type)).length,
    cleanSheets,
    yellowCards: yellowEv.length,
    redCards: redEv.length,
    biggestMargin: biggest ? { matchId: biggest.matchId, label: biggest.label, margin: biggest.margin } : null,
  };

  // 纪律榜
  const discMap = new Map<number, { yellow: number; red: number }>();
  const discBucket = (teamId: number) => {
    let d = discMap.get(teamId);
    if (!d) {
      d = { yellow: 0, red: 0 };
      discMap.set(teamId, d);
    }
    return d;
  };
  for (const e of yellowEv) {
    const t = teamOfEvent(e);
    if (t !== null) discBucket(t).yellow += 1;
  }
  for (const e of redEv) {
    const t = teamOfEvent(e);
    if (t !== null) discBucket(t).red += 1;
  }
  const discipline: DisciplineRow[] = [...discMap.entries()]
    .filter(([, d]) => d.yellow + d.red > 0)
    .sort((a, b) => b[1].yellow + b[1].red - (a[1].yellow + a[1].red) || b[1].yellow - a[1].yellow || a[0] - b[0])
    .slice(0, 5)
    .map(([teamId, d]) => ({ team: teamRefOf(teamId, bundle.teams), yellow: d.yellow, red: d.red }));

  // 轮次趋势
  const trendMap = new Map<number, { round: number; goals: number; matches: number }>();
  const matchRound = new Map(finishedMain.map((m) => [m.id, m.round]));
  for (const m of finishedMain) {
    const t = trendMap.get(m.round) ?? { round: m.round, goals: 0, matches: 0 };
    t.matches += 1;
    trendMap.set(m.round, t);
  }
  for (const e of goalsEv) {
    const r = matchRound.get(e.matchId);
    if (r === undefined) continue;
    const t = trendMap.get(r);
    if (t) t.goals += 1;
  }
  const roundTrend: RoundTrendPoint[] = [...trendMap.values()].sort((a, b) => a.round - b.round);

  // teamCount 只算主赛上过场的队（资格赛专属队、次级组专属队不计）
  const mainEntryIds = new Set<number>();
  for (const m of bundle.matches) {
    if (!mainIds.has(m.stageId)) continue;
    if (m.homeEntryId !== null) mainEntryIds.add(m.homeEntryId);
    if (m.awayEntryId !== null) mainEntryIds.add(m.awayEntryId);
  }
  const teamIds = new Set<number>();
  for (const entryId of mainEntryIds) {
    const teamId = entryTeamId.get(entryId);
    if (teamId !== undefined) teamIds.add(teamId);
  }
  const championPath =
    championEntry !== null && finishedElim.length > 0
      ? championPathSteps(championEntry, finishedElim, bundle.teams, entryTeamId)
      : [];

  return {
    schemaVersion: 1,
    tournament: {
      id: bundle.tournament.id,
      name: bundle.tournament.name,
      status: bundle.tournament.status,
      teamCount: teamIds.size,
      matchCount: finishedMain.length,
    },
    podium,
    streams,
    numbers,
    championPath,
    topScorers,
    topAssists,
    bestDefense,
    topMatches,
    discipline,
    roundTrend,
  };
}
