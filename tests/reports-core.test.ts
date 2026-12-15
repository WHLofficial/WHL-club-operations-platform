// 报告 builder 纯函数口径测试（RPT-01..08）。
import { describe, expect, it } from 'vitest';
import { buildTournamentReport } from '../src/core/reports/tournament.ts';
import { tieWinner, tournamentYear } from '../src/core/reports/shared.ts';
import {
  makeElim8Bundle,
  makeElimBundle,
  makeGroupBundle,
  makeSecondaryBundle,
  makeTwoLegFinalBundle,
  makeYearBundle,
} from './reports-fixtures.ts';

describe('RPT-01 赛事统计口径', () => {
  const r = buildTournamentReport(makeElimBundle());

  it('进球含点球破门、不含点球大战；助攻按事件；轮空不计', () => {
    expect(r.numbers).toMatchObject({
      goals: 10,
      matches: 4,
      goalsPerMatch: 2.5,
      penalties: 1,
      ownGoals: 0,
      cleanSheets: 2,
      yellowCards: 1,
      redCards: 1,
    });
    expect(r.numbers.biggestMargin).toEqual({ matchId: 3, label: '乙 3:1 丁', margin: 2 });
  });

  it('射手榜/助攻榜按口径累计并排序', () => {
    expect(r.topScorers.map((p) => [p.playerId, p.goals])).toEqual([
      [11, 4],
      [12, 2],
      [20, 2],
      [13, 1],
      [23, 1],
    ]);
    expect(r.topAssists.map((p) => [p.playerId, p.assists])).toEqual([
      [10, 2],
      [13, 1],
      [21, 1],
    ]);
  });

  it('纪律榜与轮次趋势', () => {
    expect(r.discipline).toHaveLength(1);
    expect(r.discipline[0]).toMatchObject({ yellow: 1, red: 1 });
    expect(r.discipline[0].team.teamId).toBe(3);
    expect(r.roundTrend).toEqual([
      { round: 1, goals: 3, matches: 2 },
      { round: 2, goals: 7, matches: 2 },
    ]);
    expect(r.bestDefense).toEqual([]); // 淘汰赛每队 2 场 < 3 场门槛
  });
});

describe('RPT-01b 乌龙球', () => {
  it('own_goal 计入总进球/乌龙数，但不给任何球员记进球', () => {
    const b = makeElimBundle();
    b.matches = [
      { ...b.matches[0], id: 1, homeEntryId: 1, awayEntryId: 2, scoreHome: 1, scoreAway: 0, winnerEntryId: 1 },
    ];
    b.events = [{ id: 1, matchId: 1, entryId: 2, playerId: 13, assistPlayerId: null, type: 'own_goal', minute: 5 }];
    const r = buildTournamentReport(b);
    expect(r.numbers.goals).toBe(1);
    expect(r.numbers.ownGoals).toBe(1);
    expect(r.topScorers).toEqual([]);
  });
});

describe('RPT-02 淘汰赛领奖台与冠军之路', () => {
  const r = buildTournamentReport(makeElimBundle());
  it('决赛胜者冠军、负方亚军、季军赛胜方季军', () => {
    expect(r.podium.champion).toMatchObject({ teamId: 1, name: '甲', clubId: 11 });
    expect(r.podium.runnerUp).toMatchObject({ teamId: 3, name: '丙', clubId: null });
    expect(r.podium.third).toMatchObject({ teamId: 2, name: '乙' });
  });
  it('championPath 按轮次给出对手与比分', () => {
    expect(r.championPath).toEqual([
      { round: 1, label: '第 1 轮', opponent: { teamId: 2, name: '乙', clubId: 12 }, score: '2:0', result: 'W' },
      { round: 2, label: '第 2 轮', opponent: { teamId: 3, name: '丙', clubId: null }, score: '2:1', result: 'W' },
    ]);
  });
});

describe('RPT-02b 两回合决赛判定', () => {
  it('总比分（次回合主队视角）定冠军：1:2 / 0:3 → 甲 5:1', () => {
    const r = buildTournamentReport(makeTwoLegFinalBundle(false));
    expect(r.podium.champion?.teamId).toBe(1);
    expect(r.podium.runnerUp?.teamId).toBe(3);
    expect(r.championPath[0]).toMatchObject({ opponent: { teamId: 3 }, score: '5:1', result: 'W' });
  });
  it('总比分平看次回合点球：4:3 → 丙夺冠', () => {
    const r = buildTournamentReport(makeTwoLegFinalBundle(true));
    expect(r.podium.champion?.teamId).toBe(3);
    expect(r.podium.runnerUp?.teamId).toBe(1);
  });
  it('两回合只完成一回合时判不出（null），不猜', () => {
    const b = makeTwoLegFinalBundle(false);
    b.matches[1] = { ...b.matches[1], status: 'live', scoreAway: null };
    expect(tieWinner(b.matches)).toBeNull();
    const r = buildTournamentReport(b);
    expect(r.podium.champion).toBeUndefined();
  });
});

describe('RPT-03 纯循环领奖台与最佳防守', () => {
  const r = buildTournamentReport(makeGroupBundle());
  it('积分榜前三进领奖台', () => {
    expect(r.podium.champion?.teamId).toBe(1);
    expect(r.podium.runnerUp?.teamId).toBe(2);
    expect(r.podium.third?.teamId).toBe(3);
  });
  it('最佳防守按失球升序（≥3 场）', () => {
    expect(r.bestDefense.map((t) => [t.team.teamId, t.goalsAgainst])).toEqual([
      [1, 1],
      [2, 1],
      [3, 3],
    ]);
  });
});

describe('RPT-04/05 次级组只进 streams、资格赛排除', () => {
  const r = buildTournamentReport(makeSecondaryBundle());
  it('次级组冠军/亚军进 streams，不进领奖台', () => {
    expect(r.streams).toEqual([
      {
        stageId: 2,
        name: '冲刺组',
        kind: 'secondary',
        champion: { teamId: 3, name: '丙', clubId: null },
        runnerUp: { teamId: 4, name: '丁', clubId: null },
      },
    ]);
    expect(r.podium.champion?.teamId).toBe(1);
    expect(r.podium.third?.teamId).toBe(3);
  });
  it('资格赛与次级组比分不计入 numbers；资格赛专属队不计入 teamCount', () => {
    expect(r.numbers.matches).toBe(6);
    expect(r.numbers.goals).toBe(12);
    expect(r.tournament.teamCount).toBe(4);
  });
});

describe('RPT-06 归年', () => {
  it('跨年赛事整体归末年', () => {
    const a = makeYearBundle({ id: 1, createdAt: '2025-01-01T00:00:00.000Z', finishedAt: '2025-12-31T23:00:00.000Z' });
    a.matches.push({ ...a.matches[0], id: 2, finishedAt: '2026-01-02T10:00:00.000Z' });
    expect(tournamentYear(a)).toEqual({ year: 2026, fallback: false });
  });
  it('finished_at 全空回退 created_at 并标 fallback', () => {
    const b = makeYearBundle({ id: 2, createdAt: '2024-03-01T00:00:00.000Z', finishedAt: null });
    expect(tournamentYear(b)).toEqual({ year: 2024, fallback: true });
  });
});

describe('RPT-07 球队复盘与年度报告', () => {
  it('球队战绩/主客/近况/球员/伤停/narrative', async () => {
    const { buildTeamReport } = await import('../src/core/reports/team.ts');
    const b = makeElimBundle();
    b.injuries = [{ teamId: 1, playerName: '甲伤', injuryName: '拉伤', matchesOut: 2 }];
    const t = buildTeamReport(b, 1, { id: 11, name: '甲俱乐部' });
    expect(t.rank).toBe(1);
    expect(t.record).toEqual({ played: 2, won: 2, drawn: 0, lost: 0, gf: 4, ga: 1, gd: 3 });
    expect(t.splits.home).toEqual({ played: 2, won: 2, drawn: 0, lost: 0, gf: 4, ga: 1, gd: 3 });
    expect(t.splits.away).toEqual({ played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0 });
    expect(t.form).toEqual(['W', 'W']);
    expect(t.players.find((p) => p.playerId === 11)?.goals).toBe(4);
    expect(t.players.find((p) => p.playerId === 10)?.assists).toBe(2);
    expect(t.matches).toHaveLength(2);
    expect(t.matches[0]).toMatchObject({ opponent: { teamId: 2 }, score: '2:0', result: 'W', label: '第 1 轮' });
    expect(t.injuries).toEqual([{ playerName: '甲伤', injuryName: '拉伤', matchesOut: 2 }]);
    expect(t.narrative).toContain('第 1 名');
    expect(t.narrative).toContain('2 胜 0 平 0 负');
    expect(t.narrative).toContain('甲锋');
    expect(t.narrative).toContain('甲俱乐部');
  });

  it('RPT-08 无事件/无伤停时 narrative 不出现空括号或 undefined', async () => {
    const { buildTeamReport } = await import('../src/core/reports/team.ts');
    const t = buildTeamReport(makeTwoLegFinalBundle(false), 1, { id: 11, name: '甲俱乐部' });
    expect(t.players).toEqual([]);
    expect(t.injuries).toEqual([]);
    expect(t.narrative).not.toMatch(/undefined|null|（）/);
    expect(t.narrative).toContain('第 1 名');
  });

  it('年度报告：跨赛事合并球员、clubOfYear 与 coverage', async () => {
    const { buildAnnualReport } = await import('../src/core/reports/annual.ts');
    const { mkEvent } = await import('./reports-fixtures.ts');
    const b1 = makeElimBundle();
    const b2 = makeElimBundle();
    b2.tournament = { ...b2.tournament, id: 9, name: 'S9 超级杯' };
    b2.events.push(mkEvent(999, 4, 1, 11, 'goal'));
    const r1 = buildTournamentReport(b1);
    const r2 = buildTournamentReport(b2);
    const a = buildAnnualReport(2026, [
      { report: r1, bundle: b1 },
      { report: r2, bundle: b2 },
    ]);
    expect(a.tournaments).toHaveLength(2);
    expect(a.numbers).toEqual({
      tournaments: 2,
      matches: 8,
      goals: 21,
      goalsPerMatch: 2.63,
      penalties: 2,
      redCards: 2,
    });
    expect(a.topScorers[0]).toMatchObject({ playerId: 11, goals: 9 });
    expect(a.clubOfYear).toMatchObject({ titles: 2, wins: 4, winRate: 1 });
    expect(a.clubOfYear?.club.name).toBe('甲');
    expect(a.playerOfYear).toMatchObject({ name: '甲锋', goals: 9 });
    expect(a.coverage.tournamentsWithoutDates).toBe(0);

    const b3 = makeYearBundle({ id: 5, createdAt: '2026-02-01T00:00:00.000Z', finishedAt: null });
    const a3 = buildAnnualReport(2026, [{ report: buildTournamentReport(b3), bundle: b3 }]);
    expect(a3.coverage.tournamentsWithoutDates).toBe(1);
  });
});

describe('RPT-07b 淘汰赛名次按出局轮次', () => {
  it('8 队纯淘汰：半决赛负者并列第 3、八强负者并列第 5，不按积分榜', async () => {
    const { buildTeamReport } = await import('../src/core/reports/team.ts');
    const b = makeElim8Bundle();
    const rank = (teamId: number) => buildTeamReport(b, teamId, { id: teamId, name: `俱乐部 ${teamId}` }).rank;
    expect(rank(1)).toBe(1);
    expect(rank(5)).toBe(2);
    expect(rank(3)).toBe(3);
    expect(rank(7)).toBe(3);
    expect(rank(2)).toBe(5);
    expect(rank(4)).toBe(5);
    expect(rank(6)).toBe(5);
    expect(rank(8)).toBe(5);
  });

  it('半决赛未决出晋级方时名次为 null，不用积分榜兜底', async () => {
    const { buildTeamReport } = await import('../src/core/reports/team.ts');
    const b = makeElim8Bundle();
    b.matches = b.matches.map((m) =>
      m.id === 6 || m.id === 7 ? { ...m, status: 'scheduled', scoreHome: null, scoreAway: null, winnerEntryId: null } : m,
    );
    expect(buildTeamReport(b, 7, { id: 7, name: '俱乐部 7' }).rank).toBeNull();
  });
});

describe('RPT-07c 年度时刻', () => {
  it('取各赛事最精彩一场后按分差/总进球排序，不再平铺各赛事 top5', async () => {
    const { buildAnnualReport } = await import('../src/core/reports/annual.ts');
    const b1 = makeGroupBundle();
    const b2 = makeElimBundle();
    const r1 = buildTournamentReport(b1);
    const r2 = buildTournamentReport(b2);
    r1.topMatches = [
      { matchId: 11, label: 'A', score: '1:0', reason: '' },
      { matchId: 12, label: 'B', score: '9:0', reason: '' },
    ];
    r2.topMatches = [
      { matchId: 21, label: 'C', score: '7:0', reason: '' },
      { matchId: 22, label: 'D', score: '1:1', reason: '' },
    ];
    const a = buildAnnualReport(2026, [
      { report: r1, bundle: b1 },
      { report: r2, bundle: b2 },
    ]);
    expect(a.moments.map((m) => m.matchId)).toEqual([21, 11]);
  });
});
