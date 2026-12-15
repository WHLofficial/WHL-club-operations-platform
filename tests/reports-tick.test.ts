// 报告生成 tick 集成测试（RT-01..RT-11）：临时 D1 三库（club / TOUR_DB / AUTH_DB）。
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { applyMigrations, createAuthDb, createTestD1, createTestKV, sqlAll, sqlGet } from './d1.ts';
import type { Env } from '../src/worker/env.ts';
import { runReportTick } from '../src/worker/reports/tick.ts';

const TOUR_SCHEMA = `
  CREATE TABLE tournament (id INTEGER PRIMARY KEY, name TEXT, status TEXT, created_at TEXT);
  CREATE TABLE stage (id INTEGER PRIMARY KEY, tournament_id INTEGER, kind TEXT, sort_order INTEGER, name TEXT, config_json TEXT);
  CREATE TABLE entry (id INTEGER PRIMARY KEY, tournament_id INTEGER, team_id INTEGER, seed INTEGER, group_id INTEGER);
  CREATE TABLE team (id INTEGER PRIMARY KEY, name TEXT);
  CREATE TABLE player (id INTEGER PRIMARY KEY, name TEXT);
  -- 与线上 whl 库同形：match 没有 tournament_id 列，赛事归属经 stage_id → stage.tournament_id
  CREATE TABLE match (
    id INTEGER PRIMARY KEY, stage_id INTEGER, round INTEGER, slot INTEGER, leg INTEGER,
    home_entry_id INTEGER, away_entry_id INTEGER, winner_entry_id INTEGER,
    score_home INTEGER, score_away INTEGER, pen_home INTEGER, pen_away INTEGER,
    walkover_side TEXT, note TEXT, status TEXT DEFAULT 'finished', finished_at TEXT, created_at TEXT
  );
  CREATE TABLE match_event (
    id INTEGER PRIMARY KEY, match_id INTEGER, entry_id INTEGER, player_id INTEGER,
    assist_player_id INTEGER, type TEXT, minute INTEGER, created_at TEXT
  );
  CREATE TABLE injury (id INTEGER PRIMARY KEY, team_id INTEGER, player_id INTEGER, injury_name TEXT);
  CREATE TABLE injury_miss (id INTEGER PRIMARY KEY, injury_id INTEGER, match_id INTEGER);
  CREATE TABLE user (id INTEGER PRIMARY KEY, role TEXT, locked INTEGER DEFAULT 0);
`;

interface Fx {
  env: Env;
  sqlite: DatabaseSync;
  tour: DatabaseSync;
  auth: DatabaseSync;
}

function freshEnv(): Fx {
  const sqlite = new DatabaseSync(':memory:');
  applyMigrations(sqlite);
  const tour = new DatabaseSync(':memory:');
  tour.exec(TOUR_SCHEMA);
  tour.exec("INSERT INTO user (id, role, locked) VALUES (1, 'coach', 0), (2, 'viewer', 1)");
  const auth = createAuthDb();
  const env = {
    DB: createTestD1(sqlite),
    TOUR_DB: createTestD1(tour),
    AUTH_DB: auth.d1,
    SESSION_KV: createTestKV() as unknown as KVNamespace,
    MEDIA: {} as never,
    ASSETS: {} as never,
  } as unknown as Env;
  return { env, sqlite, tour, auth: auth.sqlite };
}

function markInitialized(sqlite: DatabaseSync): void {
  sqlite.exec("INSERT INTO report_meta (key, value) VALUES ('initialized', '1')");
}

/** 绑定 + 授权：club 11（甲，tour team 1）有教练账号 901；club 12（乙，tour team 2）有账号 902；丙（team 3）无 club。 */
function seedWorld(fx: Fx): void {
  fx.sqlite.exec(`
    INSERT INTO clubs (id, name, league_tier, status) VALUES (11, '甲俱乐部', 'premier', 'active'), (12, '乙俱乐部', 'premier', 'active');
    INSERT INTO season_tournaments (season, tournament_id, competition_type) VALUES (1, 1, 'champions_cup');
  `);
  fx.auth.exec(`
    INSERT INTO team (id, tour_team_id, club_id, name, created_at) VALUES (1, 1, 11, '甲', '2026-01-01T00:00:00Z'), (2, 2, 12, '乙', '2026-01-01T00:00:00Z');
    INSERT INTO team_binding (account_id, team_id, bound_via, bound_at) VALUES (901, 1, 'code', '2026-01-01T00:00:00Z'), (902, 2, 'code', '2026-01-01T00:00:00Z');
  `);
  fx.tour.exec(`
    INSERT INTO tournament (id, name, status, created_at) VALUES (1, 'S9 冠军杯', 'archived', '2026-05-01T00:00:00Z');
    INSERT INTO stage (id, tournament_id, kind, sort_order, name, config_json) VALUES (1, 1, 'elim', 1, NULL, '{"legs":1}');
    INSERT INTO team (id, name) VALUES (1, '甲'), (2, '乙'), (3, '丙');
    INSERT INTO entry (id, tournament_id, team_id, seed, group_id) VALUES (1, 1, 1, 1, NULL), (2, 1, 2, 2, NULL), (3, 1, 3, 3, NULL);
    INSERT INTO player (id, name) VALUES (10, '甲锋'), (20, '丙锋');
    INSERT INTO match (id, stage_id, round, slot, leg, home_entry_id, away_entry_id, winner_entry_id, score_home, score_away, status, finished_at, created_at) VALUES
      (1, 1, 1, 1, 0, 1, 2, 1, 2, 0, 'finished', '2026-06-01T10:00:00Z', '2026-05-02T00:00:00Z'),
      (2, 1, 2, 1, 0, 1, 3, 1, 1, 0, 'finished', '2026-06-05T10:00:00Z', '2026-05-02T00:00:00Z');
    INSERT INTO match_event (id, match_id, entry_id, player_id, assist_player_id, type, minute) VALUES
      (1, 1, 1, 10, NULL, 'goal', 10),
      (2, 1, 1, 10, NULL, 'goal', 20),
      (3, 2, 1, 10, NULL, 'goal', 30);
  `);
}

const snaps = (sqlite: DatabaseSync) =>
  sqlAll<{ kind: string; scope_key: string; year: number; generated_at: string; notified_at: string | null; payload: string }>(
    sqlite,
    'SELECT kind, scope_key, year, generated_at, notified_at, payload FROM report_snapshots ORDER BY kind, scope_key',
  );
const notifCount = (sqlite: DatabaseSync): number =>
  sqlGet<{ n: number }>(sqlite, 'SELECT COUNT(*) AS n FROM notifications')?.n ?? 0;

describe('RT-01 只认 archived + 全部场次结束', () => {
  it('running 但现有比赛全结束 → 不生成、不通知', async () => {
    const fx = freshEnv();
    seedWorld(fx);
    fx.tour.exec("UPDATE tournament SET status = 'running' WHERE id = 1");
    const res = await runReportTick(fx.env);
    expect(res.generated).toBe(0);
    expect(snaps(fx.sqlite)).toHaveLength(0);
    expect(notifCount(fx.sqlite)).toBe(0);
  });

  it('archived 但还有未完赛场次 → 不生成', async () => {
    const fx = freshEnv();
    seedWorld(fx);
    fx.tour.exec("UPDATE match SET status = 'live' WHERE id = 2");
    const res = await runReportTick(fx.env);
    expect(res.generated).toBe(0);
    expect(snaps(fx.sqlite)).toHaveLength(0);
  });
});

describe('RT-03 首次上线静默回填', () => {
  it('生成全部快照、notified_at 有值、无 notification 行、写 initialized', async () => {
    const fx = freshEnv();
    seedWorld(fx);
    const res = await runReportTick(fx.env);
    expect(res.errors).toBe(0);
    expect(res.generated).toBeGreaterThanOrEqual(2);
    const rows = snaps(fx.sqlite);
    const kinds = rows.map((r) => `${r.kind}:${r.scope_key}`);
    expect(kinds).toContain('tournament:tournament:1');
    expect(kinds).toContain('team:team:1:1');
    expect(kinds).toContain('team:team:1:2');
    // 丙（team 3）无 club → 不生成球队复盘
    expect(kinds).not.toContain('team:team:1:3');
    for (const r of rows) expect(r.notified_at).not.toBeNull();
    expect(notifCount(fx.sqlite)).toBe(0);
    expect(sqlGet<{ value: string }>(fx.sqlite, "SELECT value FROM report_meta WHERE key = 'initialized'")).toEqual({ value: '1' });
  });
});

describe('RT-04/05 常规生成与幂等', () => {
  it('initialized 后的新完结赛事才发教练通知；再跑一次不重算不重发', async () => {
    const fx = freshEnv();
    seedWorld(fx);
    markInitialized(fx.sqlite);
    const t0 = new Date().toISOString();
    const res = await runReportTick(fx.env);
    expect(res.generated).toBe(3); // tournament + 2 team
    const rows = snaps(fx.sqlite);
    expect(rows.filter((r) => r.kind !== 'annual').every((r) => r.notified_at !== null)).toBe(true);
    const notifs = sqlAll<{ user_id: number; template: string; payload: string }>(
      fx.sqlite,
      'SELECT user_id, template, payload FROM notifications ORDER BY id',
    );
    expect(notifs.map((n) => `${n.user_id}:${n.template}`).sort()).toEqual([
      '901:report_team_ready',
      '901:report_tournament_ready',
      '902:report_team_ready',
      '902:report_tournament_ready',
    ]);
    const p = JSON.parse(notifs.find((n) => n.template === 'report_tournament_ready')!.payload) as { href: string; text: string };
    expect(p.href).toBe('/reports/tournament/1');
    expect(p.text).toContain('S9 冠军杯');
    expect(notifs.find((n) => n.template === 'report_team_ready')?.payload).toContain('/reports/club/11/1');

    const before = snaps(fx.sqlite).map((r) => r.generated_at);
    const again = await runReportTick(fx.env);
    expect(again.generated).toBe(0);
    expect(again.skipped).toBeGreaterThanOrEqual(3);
    expect(snaps(fx.sqlite).map((r) => r.generated_at)).toEqual(before);
    expect(notifCount(fx.sqlite)).toBe(4);
    expect(t0).toBeTruthy();
  });

  it('RT-06 比分更正：重算 payload、更新 generated_at、不重复通知', async () => {
    const fx = freshEnv();
    seedWorld(fx);
    markInitialized(fx.sqlite);
    await runReportTick(fx.env);
    const before = snaps(fx.sqlite).find((r) => r.kind === 'tournament')!;
    fx.tour.exec('UPDATE match SET score_away = 1 WHERE id = 1');
    const res = await runReportTick(fx.env);
    expect(res.generated).toBeGreaterThanOrEqual(1);
    const after = snaps(fx.sqlite).find((r) => r.kind === 'tournament')!;
    expect(after.generated_at).not.toBe(before.generated_at);
    expect(after.notified_at).toBe(before.notified_at);
    expect(JSON.parse(after.payload).numbers.biggestMargin.margin).toBe(1); // 2:1 / 1:0 都只剩 1 球分差
    expect(notifCount(fx.sqlite)).toBe(4);
  });

  it('RT-07 只改事件行（不碰比赛）也重算', async () => {
    const fx = freshEnv();
    seedWorld(fx);
    markInitialized(fx.sqlite);
    await runReportTick(fx.env);
    const before = snaps(fx.sqlite).find((r) => r.kind === 'tournament')!;
    fx.tour.exec("UPDATE match_event SET type = 'yellow' WHERE id = 3");
    const res = await runReportTick(fx.env);
    expect(res.generated).toBeGreaterThanOrEqual(1);
    const after = snaps(fx.sqlite).find((r) => r.kind === 'tournament')!;
    expect(after.generated_at).not.toBe(before.generated_at);
    const payload = JSON.parse(after.payload) as { topScorers: { playerId: number; goals: number }[] };
    expect(payload.topScorers[0]).toMatchObject({ playerId: 10, goals: 2 });
    expect(notifCount(fx.sqlite)).toBe(4);
  });
});

describe('RT-08/09 年度报告', () => {
  it('表为空只生成上一年；无上一年赛事则不生成；重复 tick 不新增', async () => {
    const fx = freshEnv();
    seedWorld(fx);
    const targetYear = new Date().getUTCFullYear() - 1;
    fx.tour.exec(`UPDATE match SET finished_at = '${targetYear}-06-01T10:00:00Z'`);
    fx.tour.exec(`UPDATE match SET finished_at = '${targetYear}-06-05T10:00:00Z' WHERE id = 2`);
    markInitialized(fx.sqlite);
    await runReportTick(fx.env);
    const annual = snaps(fx.sqlite).filter((r) => r.kind === 'annual');
    expect(annual).toHaveLength(1);
    expect(annual[0]).toMatchObject({ scope_key: `annual:${targetYear}`, year: targetYear });
    const notif = sqlAll<{ template: string; user_id: number }>(fx.sqlite, 'SELECT template, user_id FROM notifications ORDER BY id');
    const annualNotif = notif.filter((n) => n.template === 'report_annual_ready');
    expect(annualNotif.map((n) => n.user_id).sort()).toEqual([1]); // 兼容模式取 TOUR_DB user 里 locked=0 的账号
    await runReportTick(fx.env);
    expect(snaps(fx.sqlite).filter((r) => r.kind === 'annual')).toHaveLength(1);
  });

  it('上一年没有赛事时不生成空年度报告', async () => {
    const fx = freshEnv();
    seedWorld(fx);
    const olderYear = new Date().getUTCFullYear() - 2;
    fx.tour.exec(`UPDATE match SET finished_at = '${olderYear}-06-01T10:00:00Z'`);
    markInitialized(fx.sqlite);
    await runReportTick(fx.env);
    expect(snaps(fx.sqlite).filter((r) => r.kind === 'annual')).toHaveLength(0);
  });
});

describe('RT-11 失败隔离与首启静默保持', () => {
  it('TOUR_DB 查询失败不抛出；失败的首 tick 不写 initialized，恢复后仍静默无通知', async () => {
    const fx = freshEnv();
    seedWorld(fx);
    fx.tour.exec('DROP TABLE match_event');
    const res = await runReportTick(fx.env);
    expect(res.errors).toBeGreaterThan(0);
    expect(sqlGet(fx.sqlite, "SELECT value FROM report_meta WHERE key = 'initialized'")).toBeUndefined();
    expect(snaps(fx.sqlite)).toHaveLength(0);

    fx.tour.exec(`CREATE TABLE match_event (id INTEGER PRIMARY KEY, match_id INTEGER, entry_id INTEGER, player_id INTEGER, assist_player_id INTEGER, type TEXT, minute INTEGER)`);
    fx.tour.exec(`INSERT INTO match_event (id, match_id, entry_id, player_id, assist_player_id, type, minute) VALUES (1, 1, 1, 10, NULL, 'goal', 10)`);
    const res2 = await runReportTick(fx.env);
    expect(res2.errors).toBe(0);
    expect(res2.generated).toBeGreaterThan(0);
    expect(notifCount(fx.sqlite)).toBe(0);
    for (const r of snaps(fx.sqlite)) expect(r.notified_at).not.toBeNull();
  });
});

describe('RT-12 伤停按本赛事范围加载', () => {
  it('只统计本赛事场次的缺阵；其他赛事的缺阵不出现', async () => {
    const fx = freshEnv();
    seedWorld(fx);
    fx.tour.exec(`
      INSERT INTO match (id, stage_id, round, slot, leg, home_entry_id, away_entry_id, winner_entry_id, score_home, score_away, status, finished_at, created_at) VALUES
        (99, 9, 1, 1, NULL, 1, 2, 1, 1, 0, 'finished', '2026-06-01T10:00:00Z', '2026-05-02T00:00:00Z');
      INSERT INTO injury (id, team_id, player_id, injury_name) VALUES
        (1, 1, 10, '拉伤'), (2, 1, 10, '感冒'), (3, 2, 20, '扭伤');
      INSERT INTO injury_miss (id, injury_id, match_id) VALUES
        (1, 1, 1), (2, 1, 2), (3, 2, 99), (4, 3, 99);
    `);
    await runReportTick(fx.env);
    const row = snaps(fx.sqlite).find((r) => r.kind === 'team' && r.scope_key === 'team:1:1');
    expect(row).toBeTruthy();
    const payload = JSON.parse(row!.payload) as {
      injuries: { playerName: string; injuryName: string; matchesOut: number }[];
    };
    expect(payload.injuries).toEqual([{ playerName: '甲锋', injuryName: '拉伤', matchesOut: 2 }]);
  });
});
