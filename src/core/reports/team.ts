// 球队赛季复盘 builder（纯函数，设计 §6.2）。
import type { TeamRecord, TeamReportMatch, TeamReportPayload, TeamReportPlayer } from '../../contract/reports.ts';
import { buildTournamentReport } from './tournament.ts';
import {
  computeStandings,
  entryTeamIdMap,
  groupTies,
  isBye,
  isFinished,
  isMainStage,
  isRedEvent,
  isYellowEvent,
  sortStages,
  teamRefOf,
  tieWinner,
} from './shared.ts';
import type { MatchRow, TournamentBundle } from './types.ts';

function emptyRecord(): TeamRecord {
  return { played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0 };
}

function addResult(r: TeamRecord, gf: number, ga: number): 'W' | 'D' | 'L' {
  r.played += 1;
  r.gf += gf;
  r.ga += ga;
  r.gd = r.gf - r.ga;
  if (gf > ga) {
    r.won += 1;
    return 'W';
  }
  if (gf < ga) {
    r.lost += 1;
    return 'L';
  }
  r.drawn += 1;
  return 'D';
}

/**
 * 淘汰赛名次：按出局轮次定（半决赛负者并列 3，八强负者并列 5；季军赛分出 3/4）。
 * 判不出晋级方的对局，两队都记 null——不用积分榜兜底，宁可留空不猜。
 */
function elimRankMap(bundle: TournamentBundle, entryTeamId: Map<number, number>): Map<number, number | null> {
  const out = new Map<number, number | null>();
  const elimStages = sortStages(bundle.stages).filter((s) => isMainStage(s) && s.kind === 'elim');
  if (elimStages.length === 0) return out;
  const stage = elimStages[elimStages.length - 1];
  const real = bundle.matches.filter((m) => m.stageId === stage.id && !isBye(m));
  const ties = [...groupTies(real).values()];
  if (ties.length === 0) return out;
  const isThird = (rows: MatchRow[]): boolean => rows.some((r) => r.note === '季军赛');
  const bracket = ties.filter((rows) => !isThird(rows));
  const third = ties.filter(isThird);
  const teamsOf = (rows: MatchRow[]): number[] => {
    const ids = new Set<number>();
    for (const m of rows) {
      if (m.homeEntryId !== null) ids.add(m.homeEntryId);
      if (m.awayEntryId !== null) ids.add(m.awayEntryId);
    }
    return [...ids].map((id) => entryTeamId.get(id)).filter((t): t is number => t !== undefined);
  };
  const infos = bracket.map((rows) => ({
    round: Math.max(...rows.map((m) => m.round)),
    teams: teamsOf(rows),
    winner: tieWinner(rows),
  }));
  const finalRound = Math.max(...infos.map((i) => i.round));
  const survivorsAfter = (round: number): number => {
    const set = new Set<number>();
    for (const i of infos) if (i.round > round) for (const t of i.teams) set.add(t);
    return set.size;
  };
  for (const info of infos) {
    const winnerTeam = info.winner !== null ? entryTeamId.get(info.winner) : undefined;
    if (winnerTeam === undefined) {
      for (const t of info.teams) out.set(t, null);
      continue;
    }
    if (info.round === finalRound) {
      out.set(winnerTeam, 1);
      for (const t of info.teams) if (t !== winnerTeam) out.set(t, 2);
    } else {
      for (const t of info.teams) if (t !== winnerTeam) out.set(t, 1 + survivorsAfter(info.round));
    }
  }
  for (const rows of third) {
    const teams = teamsOf(rows);
    const w = tieWinner(rows);
    const wt = w !== null ? entryTeamId.get(w) : undefined;
    if (wt === undefined) {
      for (const t of teams) if (!out.has(t)) out.set(t, null);
    } else {
      out.set(wt, 3);
      for (const t of teams) if (t !== wt) out.set(t, 4);
    }
  }
  return out;
}

export function buildTeamReport(
  bundle: TournamentBundle,
  teamId: number,
  club: { id: number; name: string },
): TeamReportPayload {
  const entryTeamId = entryTeamIdMap(bundle.entries);
  const myEntryIds = new Set(bundle.entries.filter((e) => e.teamId === teamId).map((e) => e.id));
  const mainIds = new Set(bundle.stages.filter(isMainStage).map((s) => s.id));
  const myMatches = bundle.matches.filter(
    (m) => mainIds.has(m.stageId) && isFinished(m) && (myEntryIds.has(m.homeEntryId ?? -1) || myEntryIds.has(m.awayEntryId ?? -1)),
  );
  const myMatchIds = new Set(myMatches.map((m) => m.id));

  // ---- 名次：领奖台前三优先；淘汰赛其余按出局轮次；循环赛按主赛积分榜；都取不到 null ----
  const report = buildTournamentReport(bundle);
  const elimRanks = elimRankMap(bundle, entryTeamId);
  let rank: number | null = null;
  if (report.podium.champion?.teamId === teamId) rank = 1;
  else if (report.podium.runnerUp?.teamId === teamId) rank = 2;
  else if (report.podium.third?.teamId === teamId) rank = 3;
  else if (elimRanks.has(teamId)) rank = elimRanks.get(teamId) ?? null;
  else {
    const standings = computeStandings(
      bundle.entries,
      bundle.matches.filter((m) => mainIds.has(m.stageId) && isFinished(m)),
    );
    const row = standings.find((r) => r.teamId === teamId);
    if (row && row.played > 0) rank = standings.indexOf(row) + 1;
  }

  // ---- 战绩 / 主客场 / 近 5 场 / 赛程列表 ----
  const record = emptyRecord();
  const splits: { home: TeamRecord; away: TeamRecord } = { home: emptyRecord(), away: emptyRecord() };
  const ordered = [...myMatches].sort((a, b) => (a.finishedAt ?? a.createdAt).localeCompare(b.finishedAt ?? b.createdAt) || a.id - b.id);
  const form: ('W' | 'D' | 'L')[] = [];
  const matches: TeamReportMatch[] = [];
  for (const m of ordered) {
    if (m.scoreHome === null || m.scoreAway === null) continue;
    const isHome = myEntryIds.has(m.homeEntryId ?? -1);
    const gf = isHome ? m.scoreHome : m.scoreAway;
    const ga = isHome ? m.scoreAway : m.scoreHome;
    const res = addResult(record, gf, ga);
    addResult(isHome ? splits.home : splits.away, gf, ga);
    form.push(res);
    const oppEntry = isHome ? m.awayEntryId : m.homeEntryId;
    const oppTeam = oppEntry !== null ? entryTeamId.get(oppEntry) : undefined;
    matches.push({
      matchId: m.id,
      round: m.round,
      label: `第 ${m.round} 轮`,
      opponent: teamRefOf(oppTeam ?? -1, bundle.teams),
      score: `${gf}:${ga}`,
      result: res,
      date: m.finishedAt,
    });
  }

  // ---- 球员 / 纪律 ----
  const playerAgg = new Map<number, TeamReportPlayer>();
  const bucket = (playerId: number): TeamReportPlayer => {
    let p = playerAgg.get(playerId);
    if (!p) {
      p = { playerId, name: bundle.players.get(playerId)?.name ?? `球员 ${playerId}`, goals: 0, assists: 0, yellow: 0, red: 0 };
      playerAgg.set(playerId, p);
    }
    return p;
  };
  let yellow = 0;
  let red = 0;
  for (const e of bundle.events) {
    if (!myMatchIds.has(e.matchId) || !myEntryIds.has(e.entryId)) continue;
    if (e.playerId !== null) {
      const p = bucket(e.playerId);
      if (e.type === 'goal' || e.type === 'pen_goal') p.goals += 1;
      else if (isYellowEvent(e.type)) {
        p.yellow += 1;
        yellow += 1;
      } else if (isRedEvent(e.type)) {
        p.red += 1;
        red += 1;
      }
    }
    if (e.assistPlayerId !== null && (e.type === 'goal' || e.type === 'pen_goal')) {
      bucket(e.assistPlayerId).assists += 1;
    }
  }
  const players = [...playerAgg.values()]
    .filter((p) => p.goals + p.assists + p.yellow + p.red > 0)
    .sort((a, b) => b.goals - a.goals || b.assists - a.assists || a.playerId - b.playerId);
  const injuries = bundle.injuries
    .filter((i) => i.teamId === teamId)
    .map((i) => ({ playerName: i.playerName, injuryName: i.injuryName, matchesOut: i.matchesOut }));

  // ---- narrative（确定性模板，无数据的分句整句省略）----
  const parts: string[] = [];
  const head =
    rank !== null
      ? `${bundle.tournament.name} 结束，${club.name} 最终获得第 ${rank} 名`
      : `${bundle.tournament.name} 结束，${club.name} 战绩`;
  parts.push(`${head}，${record.won} 胜 ${record.drawn} 平 ${record.lost} 负（进 ${record.gf} 球、失 ${record.ga} 球）。`);
  const topScorer = players.find((p) => p.goals > 0);
  if (topScorer) parts.push(`${topScorer.name} 以 ${topScorer.goals} 球成为队内最佳射手。`);
  const wins = matches.filter((m) => m.result === 'W');
  const best = wins.sort((a, b) => {
    const da = Number(a.score.split(':')[0]) - Number(a.score.split(':')[1]);
    const db = Number(b.score.split(':')[0]) - Number(b.score.split(':')[1]);
    return db - da || a.matchId - b.matchId;
  })[0];
  if (best) parts.push(`最大比分胜利是 ${best.score} 击败${best.opponent.name}。`);
  const narrative = parts.join('');

  return {
    schemaVersion: 1,
    club: { id: club.id, name: club.name },
    tournament: { id: bundle.tournament.id, name: bundle.tournament.name },
    rank,
    record,
    splits,
    form: form.slice(-5),
    players,
    matches,
    discipline: { yellow, red },
    injuries,
    narrative,
  };
}
