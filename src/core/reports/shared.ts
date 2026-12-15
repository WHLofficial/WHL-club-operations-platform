// 报告 builder 共享纯函数：阶段分类、两回合晋级、归年、TeamRef、球员/球队统计小工具。
import type { TeamRef } from '../../contract/reports.ts';
import type { EntryRow, MatchRow, StageRow, TeamRow, TournamentBundle } from './types.ts';

export function cfgOf(json: string | null): Record<string, unknown> {
  if (!json) return {};
  try {
    const v = JSON.parse(json) as unknown;
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** 次级组（冲刺组/挑战组）：round_robin 且 config.source 非空（沿用赛事系统 0039 的判据）。 */
export function isSecondaryStage(s: StageRow): boolean {
  return s.kind === 'round_robin' && cfgOf(s.configJson).source != null;
}

/** 主赛阶段：非资格赛、非次级组。 */
export function isMainStage(s: StageRow): boolean {
  return s.kind !== 'qualifier' && !isSecondaryStage(s);
}

export function sortStages(stages: StageRow[]): StageRow[] {
  return [...stages].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
}

export const isBye = (m: MatchRow): boolean => m.note === '轮空';
export const isFinished = (m: MatchRow): boolean => m.status === 'finished' && !isBye(m);

export function teamRefOf(teamId: number, teams: Map<number, TeamRow>): TeamRef {
  const t = teams.get(teamId);
  return { teamId, name: t?.name ?? `球队 ${teamId}`, clubId: t?.clubId ?? null };
}

export function entryTeamIdMap(entries: EntryRow[]): Map<number, number> {
  return new Map(entries.map((e) => [e.id, e.teamId]));
}

/** 同轮同 slot 的场次（两回合是一组）。 */
export function groupTies(matches: MatchRow[]): Map<string, MatchRow[]> {
  const out = new Map<string, MatchRow[]>();
  for (const m of matches) {
    const key = `${m.round}:${m.slot}`;
    const list = out.get(key);
    if (list) list.push(m);
    else out.set(key, [m]);
  }
  return out;
}

/**
 * 一组对局的晋级方 entryId。单场看胜者/点球；两回合按「次回合主队视角」总比分，平看次回合点球。
 * 判不出一律 null（报告宁可留空，不猜）。
 */
export function tieWinner(rows: MatchRow[]): number | null {
  const real = rows.filter((m) => !isBye(m));
  if (real.length === 0) return null;
  const leg1 = real.find((m) => m.leg === 1) ?? null;
  const leg2 = real.find((m) => m.leg === 2) ?? null;
  if (leg1 && leg2) {
    if (!isFinished(leg1) || !isFinished(leg2)) return null;
    const { scoreHome: h1, scoreAway: a1 } = leg1;
    const { scoreHome: h2, scoreAway: a2 } = leg2;
    if (h1 === null || a1 === null || h2 === null || a2 === null) return null;
    const aggHome = h2 + a1;
    const aggAway = a2 + h1;
    if (aggHome !== aggAway) return aggHome > aggAway ? leg2.homeEntryId : leg2.awayEntryId;
    if (leg2.penHome !== null && leg2.penAway !== null && leg2.penHome !== leg2.penAway) {
      return leg2.penHome > leg2.penAway ? leg2.homeEntryId : leg2.awayEntryId;
    }
    return null;
  }
  const m = leg2 ?? leg1 ?? real[0];
  if (!isFinished(m)) return null;
  if (m.penHome !== null && m.penAway !== null && m.penHome !== m.penAway) {
    return m.penHome > m.penAway ? m.homeEntryId : m.awayEntryId;
  }
  return m.winnerEntryId;
}

/**
 * 赛事归年：最后一场完赛时间所在年（末年归集）；所有完赛场次都没有 finished_at 时
 * 回退 tournament.created_at，并标 fallback=true（年度报告 coverage 用）。
 */
export function tournamentYear(bundle: TournamentBundle): { year: number; fallback: boolean } {
  let latest: string | null = null;
  for (const m of bundle.matches) {
    if (!isFinished(m) || !m.finishedAt) continue;
    if (latest === null || m.finishedAt > latest) latest = m.finishedAt;
  }
  if (latest) {
    const y = Number(latest.slice(0, 4));
    if (Number.isInteger(y) && y > 0) return { year: y, fallback: false };
  }
  const fromCreated = Number(bundle.tournament.createdAt.slice(0, 4));
  const year = Number.isInteger(fromCreated) && fromCreated > 0 ? fromCreated : new Date().getUTCFullYear();
  return { year, fallback: true };
}

// ---- 统计小工具（口径对齐赛事系统 worker/lib/topstats.ts）----

export const isGoalEvent = (t: string): boolean => t === 'goal' || t === 'pen_goal';
export const isOwnGoalEvent = (t: string): boolean => t === 'own_goal';
export const isYellowEvent = (t: string): boolean => t === 'yellow';
export const isRedEvent = (t: string): boolean => t === 'red' || t === 'red_2y';

export interface StandingRow {
  entryId: number;
  teamId: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  seed: number | null;
}

/** 循环赛积分榜：3/1/0，同分按净胜球 → 进球 → 种子 → 球队 id。 */
export function computeStandings(entries: EntryRow[], matches: MatchRow[]): StandingRow[] {
  const rows = new Map<number, StandingRow>();
  for (const e of entries) {
    rows.set(e.id, {
      entryId: e.id,
      teamId: e.teamId,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      gf: 0,
      ga: 0,
      gd: 0,
      points: 0,
      seed: e.seed,
    });
  }
  for (const m of matches) {
    if (!isFinished(m)) continue;
    if (m.homeEntryId === null || m.awayEntryId === null) continue;
    const home = rows.get(m.homeEntryId);
    const away = rows.get(m.awayEntryId);
    if (!home || !away) continue;
    let hs = m.scoreHome;
    let as = m.scoreAway;
    if ((hs === null || as === null) && m.walkoverSide) {
      hs = m.walkoverSide === 'home' ? 1 : 0;
      as = m.walkoverSide === 'away' ? 1 : 0;
    }
    if (hs === null || as === null) continue;
    home.played += 1;
    away.played += 1;
    home.gf += hs;
    home.ga += as;
    away.gf += as;
    away.ga += hs;
    if (hs > as) {
      home.won += 1;
      away.lost += 1;
      home.points += 3;
    } else if (hs < as) {
      away.won += 1;
      home.lost += 1;
      away.points += 3;
    } else {
      home.drawn += 1;
      away.drawn += 1;
      home.points += 1;
      away.points += 1;
    }
  }
  const list = [...rows.values()];
  for (const r of list) r.gd = r.gf - r.ga;
  list.sort(
    (a, b) =>
      b.points - a.points ||
      b.gd - a.gd ||
      b.gf - a.gf ||
      (a.seed ?? Number.MAX_SAFE_INTEGER) - (b.seed ?? Number.MAX_SAFE_INTEGER) ||
      a.teamId - b.teamId,
  );
  return list;
}

export function scoreLabel(homeName: string, sh: number | null, sa: number | null, awayName: string): string {
  return `${homeName} ${sh ?? '-'}:${sa ?? '-'} ${awayName}`;
}
