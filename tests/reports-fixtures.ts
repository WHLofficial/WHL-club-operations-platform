// 报告 builder 的纯对象夹具（不碰数据库）。数值口径在 tests/reports-core.test.ts 里逐项断言。
import type {
  EntryRow,
  EventRow,
  InjuryRow,
  MatchRow,
  TeamRow,
  TournamentBundle,
} from '../src/core/reports/types.ts';

export function teamMap(list: [number, string, number | null][]): Map<number, TeamRow> {
  return new Map(list.map(([id, name, clubId]) => [id, { id, name, clubId }]));
}

export function playerMap(list: [number, string][]): Map<number, { id: number; name: string }> {
  return new Map(list.map(([id, name]) => [id, { id, name }]));
}

export function entries4(): EntryRow[] {
  return [
    { id: 1, teamId: 1, seed: 1, groupId: null },
    { id: 2, teamId: 2, seed: 2, groupId: null },
    { id: 3, teamId: 3, seed: 3, groupId: null },
    { id: 4, teamId: 4, seed: 4, groupId: null },
  ];
}

export function mkMatch(p: Partial<MatchRow> & { id: number; stageId: number; round: number; slot: number }): MatchRow {
  return {
    leg: null,
    status: 'finished',
    homeEntryId: null,
    awayEntryId: null,
    winnerEntryId: null,
    scoreHome: null,
    scoreAway: null,
    penHome: null,
    penAway: null,
    walkoverSide: null,
    note: null,
    finishedAt: '2026-06-01T10:00:00.000Z',
    createdAt: '2026-05-01T10:00:00.000Z',
    ...p,
  };
}

export function mkEvent(
  id: number,
  matchId: number,
  entryId: number,
  playerId: number | null,
  type: string,
  assistPlayerId: number | null = null,
): EventRow {
  return { id, matchId, entryId, playerId, assistPlayerId, type, minute: id };
}

/** 4 队淘汰赛：半决赛 2 场 + 季军赛 + 决赛；事件覆盖 goal/pen_goal/assist/yellow/red。 */
export function makeElimBundle(): TournamentBundle {
  const teams = teamMap([
    [1, '甲', 11],
    [2, '乙', 12],
    [3, '丙', null],
    [4, '丁', null],
  ]);
  const players = playerMap([
    [10, '甲助'],
    [11, '甲锋'],
    [12, '乙锋'],
    [13, '乙中'],
    [20, '丙锋'],
    [21, '丙腰'],
    [22, '丙卫'],
    [23, '丁锋'],
  ]);
  return {
    tournament: { id: 1, name: 'S9 冠军杯', status: 'archived', createdAt: '2026-05-01T00:00:00.000Z' },
    stages: [{ id: 1, kind: 'elim', sortOrder: 1, name: null, configJson: '{"legs":1}' }],
    teams,
    entries: entries4(),
    players,
    matches: [
      mkMatch({ id: 1, stageId: 1, round: 1, slot: 1, homeEntryId: 1, awayEntryId: 2, scoreHome: 2, scoreAway: 0, winnerEntryId: 1 }),
      mkMatch({ id: 2, stageId: 1, round: 1, slot: 2, homeEntryId: 3, awayEntryId: 4, scoreHome: 1, scoreAway: 0, winnerEntryId: 3 }),
      mkMatch({ id: 3, stageId: 1, round: 2, slot: 2, note: '季军赛', homeEntryId: 2, awayEntryId: 4, scoreHome: 3, scoreAway: 1, winnerEntryId: 2, finishedAt: '2026-06-05T10:00:00.000Z' }),
      mkMatch({ id: 4, stageId: 1, round: 2, slot: 1, homeEntryId: 1, awayEntryId: 3, scoreHome: 2, scoreAway: 1, winnerEntryId: 1, finishedAt: '2026-06-05T12:00:00.000Z' }),
    ],
    events: [
      mkEvent(101, 1, 1, 11, 'goal'),
      mkEvent(102, 1, 1, 11, 'goal', 10),
      mkEvent(103, 2, 3, 20, 'goal', 21),
      mkEvent(104, 2, 3, 21, 'yellow'),
      mkEvent(105, 3, 2, 12, 'goal', 13),
      mkEvent(106, 3, 2, 12, 'goal'),
      mkEvent(107, 3, 2, 13, 'goal'),
      mkEvent(108, 3, 4, 23, 'goal'),
      mkEvent(109, 4, 1, 11, 'goal', 10),
      mkEvent(110, 4, 1, 11, 'pen_goal'),
      mkEvent(111, 4, 3, 20, 'goal'),
      mkEvent(112, 4, 3, 22, 'red'),
    ],
    injuries: [],
  };
}

/** 4 队单循环：每队 3 场（bestDefense 门槛用）；事件按比分自动补齐（无助攻/牌）。 */
export function makeGroupBundle(): TournamentBundle {
  const teams = teamMap([
    [1, '甲', 11],
    [2, '乙', 12],
    [3, '丙', null],
    [4, '丁', null],
  ]);
  const players = playerMap([]);
  const matches: MatchRow[] = [
    mkMatch({ id: 1, stageId: 1, round: 1, slot: 1, homeEntryId: 1, awayEntryId: 2, scoreHome: 1, scoreAway: 0, winnerEntryId: 1 }),
    mkMatch({ id: 2, stageId: 1, round: 1, slot: 2, homeEntryId: 3, awayEntryId: 4, scoreHome: 2, scoreAway: 2, winnerEntryId: null }),
    mkMatch({ id: 3, stageId: 1, round: 2, slot: 1, homeEntryId: 1, awayEntryId: 3, scoreHome: 0, scoreAway: 0, winnerEntryId: null }),
    mkMatch({ id: 4, stageId: 1, round: 2, slot: 2, homeEntryId: 2, awayEntryId: 4, scoreHome: 3, scoreAway: 0, winnerEntryId: 2 }),
    mkMatch({ id: 5, stageId: 1, round: 3, slot: 1, homeEntryId: 1, awayEntryId: 4, scoreHome: 2, scoreAway: 1, winnerEntryId: 1 }),
    mkMatch({ id: 6, stageId: 1, round: 3, slot: 2, homeEntryId: 2, awayEntryId: 3, scoreHome: 1, scoreAway: 0, winnerEntryId: 2 }),
  ];
  const events: EventRow[] = [];
  let eid = 1000;
  for (const m of matches) {
    for (let i = 0; i < (m.scoreHome ?? 0); i++) events.push(mkEvent(++eid, m.id, m.homeEntryId!, 500 + m.homeEntryId!, 'goal'));
    for (let i = 0; i < (m.scoreAway ?? 0); i++) events.push(mkEvent(++eid, m.id, m.awayEntryId!, 500 + m.awayEntryId!, 'goal'));
  }
  return {
    tournament: { id: 2, name: 'S9 顶级联赛', status: 'archived', createdAt: '2026-05-01T00:00:00.000Z' },
    stages: [{ id: 1, kind: 'round_robin', sortOrder: 1, name: null, configJson: '{"loops":2}' }],
    teams,
    entries: entries4(),
    players,
    matches,
    events,
    injuries: [],
  };
}

/** 主赛（循环）+ 次级组（round_robin + config.source）+ 资格赛：验证 streams 与排除规则；队 5 是资格赛专属队（RPT-05）。 */
export function makeSecondaryBundle(): TournamentBundle {
  const base = makeGroupBundle();
  const teams = new Map(base.teams);
  teams.set(5, { id: 5, name: '戊', clubId: null });
  const secondaryMatch = mkMatch({ id: 20, stageId: 2, round: 1, slot: 1, homeEntryId: 3, awayEntryId: 4, scoreHome: 2, scoreAway: 0, winnerEntryId: 3 });
  const qualifierMatch = mkMatch({ id: 30, stageId: 3, round: 1, slot: 1, homeEntryId: 5, awayEntryId: 2, scoreHome: 5, scoreAway: 0, winnerEntryId: 5 });
  return {
    ...base,
    teams,
    entries: [...base.entries, { id: 5, teamId: 5, seed: null, groupId: null }],
    stages: [
      { id: 1, kind: 'round_robin', sortOrder: 1, name: null, configJson: '{"loops":2}' },
      { id: 2, kind: 'round_robin', sortOrder: 2, name: '冲刺组', configJson: '{"source":"cross"}' },
      { id: 3, kind: 'qualifier', sortOrder: 3, name: '资格赛', configJson: '{}' },
    ],
    matches: [...base.matches, secondaryMatch, qualifierMatch],
    events: [
      ...base.events,
      mkEvent(2001, 20, 3, 501, 'goal'),
      mkEvent(2002, 20, 3, 501, 'goal'),
      mkEvent(3001, 30, 5, 502, 'goal'),
    ],
  };
}

/** 两回合决赛：默认 2:1 / 0:3（总比分 5:1，主队甲夺冠）；pen=true 时两回合 1:1 + 次回合点球 4:3（丙夺冠）。 */
export function makeTwoLegFinalBundle(pen = false): TournamentBundle {
  const teams = teamMap([
    [1, '甲', 11],
    [3, '丙', null],
  ]);
  const entries: EntryRow[] = [
    { id: 1, teamId: 1, seed: 1, groupId: null },
    { id: 3, teamId: 3, seed: 2, groupId: null },
  ];
  const leg1 = pen
    ? mkMatch({ id: 101, stageId: 1, round: 1, slot: 1, leg: 1, homeEntryId: 1, awayEntryId: 3, scoreHome: 1, scoreAway: 1, winnerEntryId: null })
    : mkMatch({ id: 101, stageId: 1, round: 1, slot: 1, leg: 1, homeEntryId: 1, awayEntryId: 3, scoreHome: 2, scoreAway: 1, winnerEntryId: 1 });
  const leg2 = pen
    ? mkMatch({ id: 102, stageId: 1, round: 1, slot: 1, leg: 2, homeEntryId: 3, awayEntryId: 1, scoreHome: 1, scoreAway: 1, penHome: 4, penAway: 3, winnerEntryId: 3, finishedAt: '2026-06-10T12:00:00.000Z' })
    : mkMatch({ id: 102, stageId: 1, round: 1, slot: 1, leg: 2, homeEntryId: 3, awayEntryId: 1, scoreHome: 0, scoreAway: 3, winnerEntryId: 1, finishedAt: '2026-06-10T12:00:00.000Z' });
  return {
    tournament: { id: 3, name: 'S9 总决赛', status: 'archived', createdAt: '2026-05-01T00:00:00.000Z' },
    stages: [{ id: 1, kind: 'elim', sortOrder: 1, name: null, configJson: '{"legs":2}' }],
    teams,
    entries,
    players: playerMap([]),
    matches: [leg1, leg2],
    events: [],
    injuries: [],
  };
}

/** 跨年 / 无 finished_at 的归年夹具。 */
export function makeYearBundle(opts: { id: number; createdAt: string; finishedAt: string | null }): TournamentBundle {
  return {
    tournament: { id: opts.id, name: `T${opts.id}`, status: 'archived', createdAt: opts.createdAt },
    stages: [{ id: 1, kind: 'elim', sortOrder: 1, name: null, configJson: '{}' }],
    teams: teamMap([[1, '甲', 11]]),
    entries: [{ id: 1, teamId: 1, seed: 1, groupId: null }],
    players: playerMap([]),
    matches: [
      mkMatch({ id: opts.id * 10 + 1, stageId: 1, round: 1, slot: 1, homeEntryId: 1, awayEntryId: null, status: 'finished', scoreHome: 1, scoreAway: 0, finishedAt: opts.finishedAt }),
    ],
    events: [],
    injuries: [] as InjuryRow[],
  };
}

/** 8 队纯淘汰赛（无季军赛）：验证名次按出局轮次而非积分榜（半决赛负者并列第 3、八强负者并列第 5）。 */
export function makeElim8Bundle(): TournamentBundle {
  const teams = teamMap([1, 2, 3, 4, 5, 6, 7, 8].map((n): [number, string, number | null] => [n, `队${n}`, null]));
  const entries: EntryRow[] = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: n, teamId: n, seed: n, groupId: null }));
  const matches: MatchRow[] = [
    mkMatch({ id: 1, stageId: 1, round: 1, slot: 1, homeEntryId: 1, awayEntryId: 2, scoreHome: 3, scoreAway: 0, winnerEntryId: 1 }),
    mkMatch({ id: 2, stageId: 1, round: 1, slot: 2, homeEntryId: 3, awayEntryId: 4, scoreHome: 3, scoreAway: 0, winnerEntryId: 3 }),
    mkMatch({ id: 3, stageId: 1, round: 1, slot: 3, homeEntryId: 5, awayEntryId: 6, scoreHome: 3, scoreAway: 0, winnerEntryId: 5 }),
    mkMatch({ id: 4, stageId: 1, round: 1, slot: 4, homeEntryId: 7, awayEntryId: 8, scoreHome: 3, scoreAway: 0, winnerEntryId: 7 }),
    mkMatch({ id: 5, stageId: 1, round: 2, slot: 1, homeEntryId: 1, awayEntryId: 3, scoreHome: 1, scoreAway: 0, winnerEntryId: 1 }),
    mkMatch({ id: 6, stageId: 1, round: 2, slot: 2, homeEntryId: 5, awayEntryId: 7, scoreHome: 10, scoreAway: 0, winnerEntryId: 5 }),
    mkMatch({ id: 7, stageId: 1, round: 3, slot: 1, homeEntryId: 1, awayEntryId: 5, scoreHome: 2, scoreAway: 1, winnerEntryId: 1 }),
  ];
  return {
    tournament: { id: 4, name: 'S9 金杯', status: 'archived', createdAt: '2026-05-01T00:00:00.000Z' },
    stages: [{ id: 1, kind: 'elim', sortOrder: 1, name: null, configJson: '{"legs":1}' }],
    teams,
    entries,
    players: playerMap([]),
    matches,
    events: [],
    injuries: [],
  };
}
