// 赛季跟随赛事系统（Tour 0049）：公开全量/latest 赛季、绑定校验、自动绑定本赛季赛事。
// TOUR_DB 按 Tour 0049 后的最小列裁剪；Club 自己的库用真实迁移。
import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { app } from '../src/worker/index.ts';
import type { Env } from '../src/worker/env.ts';
import { applyMigrations, createTestD1, sqlAll, sqlGet } from './d1.ts';
import { resetConfigCache } from '../src/core/config.ts';

interface Fixture {
  env: Env;
  sqlite: DatabaseSync;
  tour: DatabaseSync;
  kv: Map<string, string>;
}

const TOUR_SCHEMA = `
  CREATE TABLE season (
    id INTEGER PRIMARY KEY, name TEXT, club_season INTEGER, status TEXT
  );
  CREATE TABLE tournament (
    id INTEGER PRIMARY KEY, name TEXT, status TEXT,
    season_id INTEGER, competition_type TEXT
  );
  CREATE TABLE user (
    id INTEGER PRIMARY KEY, name TEXT, role TEXT, locked INTEGER DEFAULT 0, must_change_pw INTEGER DEFAULT 0
  );
  INSERT INTO user (id, name, role, locked, must_change_pw) VALUES (1, '管理组甲', 'admin', 0, 0);
`;

function freshEnv(): Fixture {
  resetConfigCache();
  const sqlite = new DatabaseSync(':memory:');
  applyMigrations(sqlite);
  const tour = new DatabaseSync(':memory:');
  tour.exec(TOUR_SCHEMA);
  const kv = new Map<string, string>();
  const env: Env = {
    DB: createTestD1(sqlite),
    TOUR_DB: createTestD1(tour),
    SESSION_KV: {
      get: async (k: string) => kv.get(k) ?? null,
      put: async (k: string, v: string) => void kv.set(k, v),
      delete: async (k: string) => void kv.delete(k),
    } as unknown as KVNamespace,
    MEDIA: {} as never,
    ASSETS: {} as never,
  };
  kv.set('sess:tok-admin', JSON.stringify({ userId: 1 }));
  return { env, sqlite, tour, kv };
}

function get(path: string, token: string, env: Env) {
  return app.request(path, { method: 'GET', headers: { Cookie: `whl_session=${token}` } }, env);
}

function post(path: string, body: unknown, token: string, env: Env) {
  return app.request(
    path,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', Cookie: `whl_session=${token}` },
      body: JSON.stringify(body),
    },
    env,
  );
}

function seedSeason(fx: Fixture, season: number, status: string): void {
  fx.sqlite.prepare("INSERT INTO seasons (season, status, created_at) VALUES (?, ?, '2026-07-01T00:00:00Z')").run(season, status);
}

function seedTournament(
  fx: Fixture,
  id: number,
  opts: { clubSeason: number | null; type: string | null; name?: string },
): void {
  if (opts.clubSeason !== null) {
    fx.tour.prepare('INSERT OR IGNORE INTO season (id, name, club_season, status) VALUES (?, ?, ?, ?)').run(
      opts.clubSeason,
      `S${opts.clubSeason}`,
      opts.clubSeason,
      'running',
    );
  }
  const seasonId = opts.clubSeason;
  fx.tour
    .prepare('INSERT INTO tournament (id, name, status, season_id, competition_type) VALUES (?, ?, ?, ?, ?)')
    .run(id, opts.name ?? `赛事${id}`, 'running', seasonId, opts.type);
}

describe('赛季跟随：公开端点', () => {
  it('GET /api/seasons 返回全部状态升序；latest 含 settled', async () => {
    const fx = freshEnv();
    seedSeason(fx, 9, 'settled');
    seedSeason(fx, 10, 'preparing');
    const all = await get('/api/seasons', 'tok-admin', fx.env);
    expect(all.status).toBe(200);
    expect(((await all.json()) as { seasons: unknown }).seasons).toEqual([
      { season: 9, status: 'settled' },
      { season: 10, status: 'preparing' },
    ]);
    const latest = await get('/api/seasons/latest', 'tok-admin', fx.env);
    expect(latest.status).toBe(200);
    const body = (await latest.json()) as { season: unknown; tournaments: unknown };
    expect(body.season).toEqual({ season: 10, status: 'preparing' });
    expect(body.tournaments).toEqual([]);
  });

  it('没有赛季时 latest 返回 null + 空绑定', async () => {
    const fx = freshEnv();
    const latest = await get('/api/seasons/latest', 'tok-admin', fx.env);
    const body = (await latest.json()) as { season: unknown; tournaments: unknown };
    expect(body.season).toBeNull();
    expect(body.tournaments).toEqual([]);
  });
});

describe('赛季跟随：绑定校验', () => {
  it('赛事赛季或类型不匹配时 409，不落绑定', async () => {
    const fx = freshEnv();
    seedSeason(fx, 9, 'running');
    seedSeason(fx, 10, 'preparing');
    seedTournament(fx, 10, { clubSeason: 9, type: 'league_premier' });

    const wrongSeason = await post(
      '/api/admin/seasons/10/bind-tournament',
      { tournamentId: 10, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );
    expect(wrongSeason.status).toBe(409);
    expect(await wrongSeason.text()).toContain('S9');

    const wrongType = await post(
      '/api/admin/seasons/9/bind-tournament',
      { tournamentId: 10, competitionType: 'league_second' },
      'tok-admin',
      fx.env,
    );
    expect(wrongType.status).toBe(409);
    expect(await wrongType.text()).toContain('league_premier');
    expect(sqlAll(fx.sqlite, 'SELECT * FROM season_tournaments')).toEqual([]);
  });

  it('匹配时允许绑定；赛事不存在 404；已结算赛季 409', async () => {
    const fx = freshEnv();
    seedSeason(fx, 9, 'running');
    seedSeason(fx, 10, 'settled');
    seedTournament(fx, 10, { clubSeason: 9, type: 'league_premier' });

    const ok = await post(
      '/api/admin/seasons/9/bind-tournament',
      { tournamentId: 10, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );
    expect(ok.status).toBe(200);
    expect(sqlGet<{ competition_type: string }>(fx.sqlite, 'SELECT competition_type FROM season_tournaments WHERE tournament_id = 10')?.competition_type).toBe('league_premier');

    const missing = await post(
      '/api/admin/seasons/9/bind-tournament',
      { tournamentId: 999, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );
    expect(missing.status).toBe(404);

    seedTournament(fx, 11, { clubSeason: 10, type: 'league_premier' });
    const settled = await post(
      '/api/admin/seasons/10/bind-tournament',
      { tournamentId: 11, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );
    expect(settled.status).toBe(409);
  });
});

describe('赛季跟随：自动绑定', () => {
  it('只补本赛季匹配赛事；已存在/类型冲突/未标类型分别计数', async () => {
    const fx = freshEnv();
    seedSeason(fx, 9, 'running');
    seedSeason(fx, 10, 'preparing');
    seedTournament(fx, 10, { clubSeason: 9, type: 'league_premier', name: 'S9 顶级联赛' });
    seedTournament(fx, 11, { clubSeason: 9, type: 'league_second', name: 'S9 次级联赛' });
    seedTournament(fx, 12, { clubSeason: 9, type: 'champions_cup', name: 'S9 冠军杯' });
    seedTournament(fx, 13, { clubSeason: 9, type: null, name: 'S9 未标类型' });
    seedTournament(fx, 14, { clubSeason: 9, type: 'league_premier', name: 'S9 另一座' });
    seedTournament(fx, 20, { clubSeason: 10, type: 'league_premier', name: 'S10 顶级联赛' });

    // 11 已按同类型绑定；12 已按不同类型绑定；14 已绑定到 S10（跨赛季冲突）
    fx.sqlite.prepare("INSERT INTO season_tournaments (season, tournament_id, competition_type, created_at) VALUES (9, 11, 'league_second', '2026-07-01T00:00:00Z')").run();
    fx.sqlite.prepare("INSERT INTO season_tournaments (season, tournament_id, competition_type, created_at) VALUES (9, 12, 'league_premier', '2026-07-01T00:00:00Z')").run();
    fx.sqlite.prepare("INSERT INTO season_tournaments (season, tournament_id, competition_type, created_at) VALUES (10, 14, 'league_premier', '2026-07-01T00:00:00Z')").run();

    const res = await post('/api/admin/seasons/9/sync-tournaments', {}, 'tok-admin', fx.env);
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      added: number;
      existing: number;
      mismatched: string[];
      missingType: number[];
    };
    expect(body.added).toBe(1); // 10
    expect(body.existing).toBe(1); // 11
    expect(body.mismatched).toHaveLength(2); // 12 类型冲突 + 14 跨赛季
    expect(body.missingType).toEqual([13]);
    expect(sqlAll(fx.sqlite, 'SELECT tournament_id FROM season_tournaments WHERE season = 9 ORDER BY tournament_id')).toEqual([
      { tournament_id: 10 },
      { tournament_id: 11 },
      { tournament_id: 12 },
    ]);
  });

  it('已结算赛季 409；赛季不存在 404', async () => {
    const fx = freshEnv();
    seedSeason(fx, 9, 'settled');
    const settled = await post('/api/admin/seasons/9/sync-tournaments', {}, 'tok-admin', fx.env);
    expect(settled.status).toBe(409);
    const missing = await post('/api/admin/seasons/99/sync-tournaments', {}, 'tok-admin', fx.env);
    expect(missing.status).toBe(404);
  });

  it('未知竞赛类型不插入，计入 mismatched', async () => {
    const fx = freshEnv();
    seedSeason(fx, 9, 'running');
    seedTournament(fx, 30, { clubSeason: 9, type: 'mystery_cup', name: 'S9 神秘杯' });

    const res = await post('/api/admin/seasons/9/sync-tournaments', {}, 'tok-admin', fx.env);
    const body = (await res.json()) as { added: number; mismatched: string[] };
    expect(body.added).toBe(0);
    expect(body.mismatched.join(' ')).toContain('#30');
    expect(sqlAll(fx.sqlite, 'SELECT tournament_id FROM season_tournaments')).toEqual([]);
  });

  it('第二次同步是幂等的：全部计入 existing', async () => {
    const fx = freshEnv();
    seedSeason(fx, 9, 'running');
    seedTournament(fx, 10, { clubSeason: 9, type: 'league_premier' });
    seedTournament(fx, 11, { clubSeason: 9, type: 'league_second' });

    const first = (await (await post('/api/admin/seasons/9/sync-tournaments', {}, 'tok-admin', fx.env)).json()) as {
      added: number;
    };
    expect(first.added).toBe(2);

    const second = (await (await post('/api/admin/seasons/9/sync-tournaments', {}, 'tok-admin', fx.env)).json()) as {
      added: number;
      existing: number;
    };
    expect(second).toMatchObject({ added: 0, existing: 2 });
    expect(sqlAll(fx.sqlite, 'SELECT tournament_id FROM season_tournaments ORDER BY tournament_id')).toEqual([
      { tournament_id: 10 },
      { tournament_id: 11 },
    ]);
  });

  it('Tour 未升级 0049 时同步返回 409', async () => {
    const fx = freshEnv();
    seedSeason(fx, 9, 'running');
    fx.tour.exec('DROP TABLE tournament; DROP TABLE season; CREATE TABLE tournament (id INTEGER PRIMARY KEY, name TEXT, status TEXT);');
    const res = await post('/api/admin/seasons/9/sync-tournaments', {}, 'tok-admin', fx.env);
    expect(res.status).toBe(409);
    expect(((await res.json()) as { error: string }).error).toContain('还没升级到 0049');
  });
});

describe('赛季跟随：绑定校验的未挂赛季/未标类型', () => {
  it('赛事未挂赛季或未标类型时拒绝绑定', async () => {
    const fx = freshEnv();
    seedSeason(fx, 9, 'running');

    seedTournament(fx, 30, { clubSeason: null, type: 'league_premier' });
    const noSeason = await post(
      '/api/admin/seasons/9/bind-tournament',
      { tournamentId: 30, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );
    expect(noSeason.status).toBe(409);
    expect(((await noSeason.json()) as { error: string }).error).toContain('还没对应到俱乐部赛季号');

    seedTournament(fx, 31, { clubSeason: 9, type: null });
    const noType = await post(
      '/api/admin/seasons/9/bind-tournament',
      { tournamentId: 31, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );
    expect(noType.status).toBe(409);
    expect(((await noType.json()) as { error: string }).error).toContain('还没标竞赛类型');
  });
});
