// 淘汰赛晋级奖金口径（用户裁定 2026-12-04）：
//   「两回合晋级才发奖金，首回合没关系」→ 只在**一组晋级分出后**发一次，且按两腿总比分判（总分平 → 第二回合点球）。
// 档位按「赢下该轮后剩余队伍数」查表：8 队赛制（首轮 4 组、共 3 轮）R1 胜=进四强 semifinal 10、R2 胜=final 12.5、决赛胜=champion 5。
// 本文件钉住：首回合不发 / 两腿总分胜 / 总分平看点球 / 重放首回合不发 / R2 档位 / 决赛冠军 / CPU 队不发。
import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import type { Env } from '../src/worker/env.ts';
import { createTestD1, applyMigrations, createAuthDb } from './d1.ts';
import { resetConfigCache } from '../src/core/config.ts';
import { matchPrizeStatements, type KoTie, type KoTieLeg, type MatchPrizeInput } from '../src/worker/prizes.ts';

interface Fixture {
  env: Env;
  sqlite: DatabaseSync;
}

/** 两支俱乐部 + AUTH_DB 目录映射（tour 11 → club 1、tour 12 → club 2） */
function freshEnv(): Fixture {
  resetConfigCache();
  const sqlite = new DatabaseSync(':memory:');
  applyMigrations(sqlite);
  const { sqlite: auth, d1: authD1 } = createAuthDb();
  auth.exec(
    `INSERT INTO team (id, tour_team_id, club_id, name, created_at) VALUES
       (1, 11, 1, '队11', '2026-01-01T00:00:00Z'),
       (2, 12, 2, '队12', '2026-01-01T00:00:00Z');`,
  );
  sqlite.exec(
    `INSERT INTO clubs (id, name, league_tier, status, is_cpu) VALUES
       (1, '主队俱乐部', 'premier', 'active', 0),
       (2, '客队俱乐部', 'premier', 'active', 0);
     INSERT INTO ledger_accounts (club_id, balance, updated_at) VALUES
       (1, 10, '2026-01-01T00:00:00Z'),
       (2, 10, '2026-01-01T00:00:00Z');`,
  );
  const env = {
    DB: createTestD1(sqlite),
    AUTH_DB: authD1,
    rng: () => 0.5,
    PUBLIC_CACHE_TTL_MS: '0',
  } as unknown as Env;
  return { env, sqlite };
}

/** 一腿：默认 pending 空壳，按需覆写 */
function leg(over: Partial<KoTieLeg> = {}): KoTieLeg {
  return {
    matchId: 101,
    leg: 1,
    status: 'finished',
    homeTeamId: 11,
    awayTeamId: 12,
    scoreHome: 2,
    scoreAway: 0,
    penHome: null,
    penAway: null,
    winnerTeamId: 11,
    ...over,
  };
}

/** 单场奖金输入（默认淘汰赛第一轮；koTie 由各用例给） */
function prizeInput(over: Partial<MatchPrizeInput> = {}): MatchPrizeInput {
  return {
    matchId: 101,
    season: 9,
    competitionType: 'champions_cup',
    stageKind: 'elim',
    round: 1,
    homeTeamId: 11,
    awayTeamId: 12,
    scoreHome: 2,
    scoreAway: 0,
    penHome: null,
    penAway: null,
    walkoverSide: '',
    winnerTeamId: 11,
    koTie: null,
    ...over,
  };
}

async function runPrizes(fx: Fixture, m: MatchPrizeInput): Promise<{ clubId: number; amount: number; refType: string; memo: string }[]> {
  const statements = await matchPrizeStatements(fx.env, m);
  if (statements.length > 0) await fx.env.DB.batch(statements);
  return fx.sqlite
    .prepare('SELECT club_id AS clubId, amount, ref_type AS refType, memo FROM ledger_entries ORDER BY id')
    .all() as { clubId: number; amount: number; refType: string; memo: string }[];
}

/** 一组两回合：leg1 11(主) vs 12(客)、leg2 12(主) vs 11(客)，两腿各给比分 */
function twoLegs(leg1: KoTieLeg, leg2: KoTieLeg): KoTie {
  return { firstRound: 1, bracketSize: 8, legs: [leg1, leg2] };
}

describe('淘汰赛晋级奖金：两回合分出晋级才发', () => {
  it('首回合确认（次回合未开）→ 不发', async () => {
    const fx = freshEnv();
    const rows = await runPrizes(
      fx,
      prizeInput({
        matchId: 101,
        koTie: twoLegs(leg(), leg({ matchId: 102, leg: 2, status: 'pending', homeTeamId: 12, awayTeamId: 11, scoreHome: null, scoreAway: null, winnerTeamId: null })),
      }),
    );
    expect(rows).toEqual([]);
  });

  it('次回合确认、总分胜 → 只发一次，档位 semifinal 10，按该腿侧别记 refType', async () => {
    const fx = freshEnv();
    // leg1: 11 2-0 12；leg2: 12 1-3 11 → 总 11: 5-1 晋级
    const koTie = twoLegs(leg(), leg({ matchId: 102, leg: 2, homeTeamId: 12, awayTeamId: 11, scoreHome: 1, scoreAway: 3, winnerTeamId: 11 }));
    const rows = await runPrizes(
      fx,
      prizeInput({ matchId: 102, homeTeamId: 12, awayTeamId: 11, scoreHome: 1, scoreAway: 3, winnerTeamId: 11, koTie }),
    );
    expect(rows.map((r) => [r.clubId, r.amount, r.refType])).toEqual([[1, 10, 'match_away']]);
    expect(rows[0].memo).toContain('晋级奖金');
    expect(rows[0].memo).toContain('#102');
  });

  it('总分平 → 第二回合点球定晋级（A 的点球记在次回合客队栏）', async () => {
    const fx = freshEnv();
    // leg1: 11 2-0；leg2: 12 2-0 → 总 2-2，次回合点球主 4 / 客 5 → 11 晋级
    const koTie = twoLegs(
      leg(),
      leg({ matchId: 102, leg: 2, homeTeamId: 12, awayTeamId: 11, scoreHome: 2, scoreAway: 0, penHome: 4, penAway: 5, winnerTeamId: 11 }),
    );
    const rows = await runPrizes(
      fx,
      prizeInput({ matchId: 102, homeTeamId: 12, awayTeamId: 11, scoreHome: 2, scoreAway: 0, penHome: 4, penAway: 5, winnerTeamId: 11, koTie }),
    );
    expect(rows.map((r) => [r.clubId, r.amount])).toEqual([[1, 10]]);
  });

  it('总分平、点球落败方拿不到奖金', async () => {
    const fx = freshEnv();
    const koTie = twoLegs(
      leg(),
      leg({ matchId: 102, leg: 2, homeTeamId: 12, awayTeamId: 11, scoreHome: 2, scoreAway: 0, penHome: 5, penAway: 4, winnerTeamId: 12 }),
    );
    const rows = await runPrizes(
      fx,
      prizeInput({ matchId: 102, homeTeamId: 12, awayTeamId: 11, scoreHome: 2, scoreAway: 0, penHome: 5, penAway: 4, winnerTeamId: 12, koTie }),
    );
    expect(rows.map((r) => [r.clubId, r.amount])).toEqual([[2, 10]]);
  });

  it('晋级已定后重放首回合 → 仍不发（同组只在最后一腿入账）', async () => {
    const fx = freshEnv();
    const koTie = twoLegs(leg(), leg({ matchId: 102, leg: 2, homeTeamId: 12, awayTeamId: 11, scoreHome: 1, scoreAway: 3, winnerTeamId: 11 }));
    expect(await runPrizes(fx, prizeInput({ matchId: 101, koTie }))).toEqual([]);
  });

  it('次回合已完但首回合未完成 → 不发（两腿都得 finished）', async () => {
    const fx = freshEnv();
    const koTie = twoLegs(
      leg({ status: 'pending', scoreHome: null, scoreAway: null, winnerTeamId: null }),
      leg({ matchId: 102, leg: 2, homeTeamId: 12, awayTeamId: 11, scoreHome: 1, scoreAway: 3, winnerTeamId: 11 }),
    );
    expect(await runPrizes(fx, prizeInput({ matchId: 102, homeTeamId: 12, awayTeamId: 11, scoreHome: 1, scoreAway: 3, koTie }))).toEqual([]);
  });

  it('第二轮晋级 = final 档 12.5', async () => {
    const fx = freshEnv();
    const koTie = twoLegs(
      leg({ matchId: 201, scoreHome: 1, scoreAway: 1, winnerTeamId: null }),
      leg({ matchId: 202, leg: 2, homeTeamId: 12, awayTeamId: 11, scoreHome: 0, scoreAway: 0, penHome: 2, penAway: 4, winnerTeamId: 11 }),
    );
    const rows = await runPrizes(
      fx,
      prizeInput({ matchId: 202, round: 2, homeTeamId: 12, awayTeamId: 11, scoreHome: 0, scoreAway: 0, penHome: 2, penAway: 4, winnerTeamId: 11, koTie }),
    );
    expect(rows.map((r) => [r.clubId, r.amount])).toEqual([[1, 12.5]]);
  });

  it('决赛单场胜 = champion 5', async () => {
    const fx = freshEnv();
    const rows = await runPrizes(
      fx,
      prizeInput({
        matchId: 294,
        round: 3,
        scoreHome: 1,
        scoreAway: 0,
        koTie: { firstRound: 1, bracketSize: 8, legs: [leg({ matchId: 294, leg: 1, homeTeamId: 11, awayTeamId: 12, scoreHome: 1, scoreAway: 0, winnerTeamId: 11 })] },
      }),
    );
    expect(rows.map((r) => [r.clubId, r.amount, r.refType])).toEqual([[1, 5, 'match_home']]);
  });

  it('CPU 队晋级不发（复用 clubIdByTourTeam 的 is_cpu 过滤）', async () => {
    const fx = freshEnv();
    fx.sqlite.exec('UPDATE clubs SET is_cpu = 1 WHERE id = 1');
    const koTie = twoLegs(leg(), leg({ matchId: 102, leg: 2, homeTeamId: 12, awayTeamId: 11, scoreHome: 1, scoreAway: 3, winnerTeamId: 11 }));
    const rows = await runPrizes(
      fx,
      prizeInput({ matchId: 102, homeTeamId: 12, awayTeamId: 11, scoreHome: 1, scoreAway: 3, winnerTeamId: 11, koTie }),
    );
    expect(rows).toEqual([]);
  });
});
