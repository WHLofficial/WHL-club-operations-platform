// 年度报告 builder（纯函数，设计 §6.3）：只聚合传入的绑定赛事 parts，按自然年末年归集。
import type {
  AnnualClubOfYear,
  AnnualReportPayload,
  AnnualTournamentRow,
  PlayerStat,
  TeamRef,
  TournamentReportPayload,
} from '../../contract/reports.ts';
import { entryTeamIdMap, isFinished, isMainStage, tournamentYear } from './shared.ts';
import type { TournamentBundle } from './types.ts';

export interface AnnualPart {
  report: TournamentReportPayload;
  bundle: TournamentBundle;
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

type MergedStat = PlayerStat & { tournamentName: string; _best: number };

function mergeStat(map: Map<number, MergedStat>, p: PlayerStat, tournamentName: string, field: 'goals' | 'assists'): void {
  let cur = map.get(p.playerId);
  if (!cur) {
    cur = {
      playerId: p.playerId,
      name: p.name,
      teamName: p.teamName,
      goals: 0,
      assists: 0,
      matches: 0,
      tournamentName,
      _best: 0,
    };
    map.set(p.playerId, cur);
  }
  cur.goals += p.goals;
  cur.assists += p.assists;
  cur.matches += p.matches;
  if (p.teamName) cur.teamName = p.teamName;
  const value = p[field];
  if (value > cur._best) {
    cur._best = value;
    cur.tournamentName = tournamentName;
  }
}

export function buildAnnualReport(year: number, parts: AnnualPart[]): AnnualReportPayload {
  const tournaments: AnnualTournamentRow[] = parts.map(({ report }) => ({
    id: report.tournament.id,
    name: report.tournament.name,
    ...(report.podium.champion ? { champion: report.podium.champion } : {}),
    teamCount: report.tournament.teamCount,
    matchCount: report.tournament.matchCount,
  }));

  const totals = parts.reduce(
    (acc, { report }) => {
      acc.matches += report.numbers.matches;
      acc.goals += report.numbers.goals;
      acc.penalties += report.numbers.penalties;
      acc.redCards += report.numbers.redCards;
      return acc;
    },
    { matches: 0, goals: 0, penalties: 0, redCards: 0 },
  );
  const numbers = {
    tournaments: parts.length,
    matches: totals.matches,
    goals: totals.goals,
    goalsPerMatch: totals.matches > 0 ? round2(totals.goals / totals.matches) : 0,
    penalties: totals.penalties,
    redCards: totals.redCards,
  };

  const scorerMap = new Map<number, MergedStat>();
  const assistMap = new Map<number, MergedStat>();
  for (const { report } of parts) {
    for (const p of report.topScorers) mergeStat(scorerMap, p, report.tournament.name, 'goals');
    for (const p of report.topAssists) mergeStat(assistMap, p, report.tournament.name, 'assists');
  }
  const strip = (m: MergedStat): PlayerStat & { tournamentName: string } => ({
    playerId: m.playerId,
    name: m.name,
    teamName: m.teamName,
    goals: m.goals,
    assists: m.assists,
    matches: m.matches,
    tournamentName: m.tournamentName,
  });
  const topScorers = [...scorerMap.values()]
    .sort((a, b) => b.goals - a.goals || b.assists - a.assists || a.playerId - b.playerId)
    .slice(0, 10)
    .map(strip);
  const topAssists = [...assistMap.values()]
    .sort((a, b) => b.assists - a.assists || b.goals - a.goals || a.playerId - b.playerId)
    .slice(0, 5)
    .map(strip);

  // 年度俱乐部：绑定 club 的队按 冠军数 → 胜场 → 胜率 排序
  interface ClubAgg {
    ref: TeamRef;
    titles: number;
    wins: number;
    played: number;
  }
  const clubs = new Map<number, ClubAgg>();
  const clubBucket = (clubId: number, ref: TeamRef): ClubAgg => {
    let c = clubs.get(clubId);
    if (!c) {
      c = { ref, titles: 0, wins: 0, played: 0 };
      clubs.set(clubId, c);
    }
    return c;
  };
  for (const { bundle } of parts) {
    const entryTeamId = entryTeamIdMap(bundle.entries);
    const mainIds = new Set(bundle.stages.filter(isMainStage).map((s) => s.id));
    for (const m of bundle.matches) {
      if (!mainIds.has(m.stageId) || !isFinished(m) || m.homeEntryId === null || m.awayEntryId === null) continue;
      const homeTeamId = entryTeamId.get(m.homeEntryId);
      const awayTeamId = entryTeamId.get(m.awayEntryId);
      if (homeTeamId === undefined || awayTeamId === undefined) continue;
      const home = bundle.teams.get(homeTeamId);
      const away = bundle.teams.get(awayTeamId);
      if (!home || !away) continue;
      if (home.clubId !== null) {
        const c = clubBucket(home.clubId, { teamId: home.id, name: home.name, clubId: home.clubId });
        c.played += 1;
        if (m.scoreHome !== null && m.scoreAway !== null && m.scoreHome > m.scoreAway) c.wins += 1;
      }
      if (away.clubId !== null) {
        const c = clubBucket(away.clubId, { teamId: away.id, name: away.name, clubId: away.clubId });
        c.played += 1;
        if (m.scoreHome !== null && m.scoreAway !== null && m.scoreAway > m.scoreHome) c.wins += 1;
      }
    }
  }
  for (const { report } of parts) {
    const champ = report.podium.champion;
    if (champ && champ.clubId !== null) {
      const c = clubBucket(champ.clubId, champ);
      c.titles += 1;
      c.ref = champ;
    }
  }
  const clubRows: AnnualClubOfYear[] = [...clubs.values()]
    .map((c) => ({
      club: c.ref,
      titles: c.titles,
      wins: c.wins,
      winRate: c.played > 0 ? round2(c.wins / c.played) : 0,
    }))
    .sort(
      (a, b) =>
        b.titles - a.titles ||
        b.wins - a.wins ||
        b.winRate - a.winRate ||
        (a.club.clubId ?? 0) - (b.club.clubId ?? 0),
    );
  const clubOfYear = clubRows[0] ?? null;

  const playerOfYear = topScorers[0]
    ? {
        name: topScorers[0].name,
        goals: topScorers[0].goals,
        assists: topScorers[0].assists,
        tournamentName: topScorers[0].tournamentName,
      }
    : null;

  // 年度时刻：每个赛事只取最精彩的一场（topMatches[0]），再按分差 → 总进球排序取前 5
  const marginTotal = (score: string): { margin: number; total: number } => {
    const [a, b] = score.split(':').map(Number);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return { margin: 0, total: 0 };
    return { margin: Math.abs(a - b), total: a + b };
  };
  const moments = parts
    .map(({ report }) => report.topMatches[0])
    .filter((m): m is NonNullable<typeof m> => m != null)
    .sort((a, b) => {
      const ra = marginTotal(a.score);
      const rb = marginTotal(b.score);
      return rb.margin - ra.margin || rb.total - ra.total || a.matchId - b.matchId;
    })
    .slice(0, 5);
  const coverage = {
    tournamentsWithoutDates: parts.filter(({ bundle }) => tournamentYear(bundle).fallback).length,
  };

  return {
    schemaVersion: 1,
    year,
    tournaments,
    numbers,
    topScorers,
    topAssists,
    clubOfYear,
    playerOfYear,
    moments,
    coverage,
  };
}
