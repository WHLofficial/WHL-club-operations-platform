// 报告读取路由与权限（API-01..08 + 弹窗端点 NTF-04..06）。
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { app } from '../src/worker/index.ts';
import type { Env } from '../src/worker/env.ts';
import { applyMigrations, createAuthDb, createTestD1, createTestKV, sqlAll } from './d1.ts';

interface Fx {
  env: Env;
  sqlite: DatabaseSync;
  tour: DatabaseSync;
}

function freshEnv(): Fx {
  const sqlite = new DatabaseSync(':memory:');
  applyMigrations(sqlite);
  const tour = new DatabaseSync(':memory:');
  tour.exec(`
    CREATE TABLE user (id INTEGER PRIMARY KEY, name TEXT, role TEXT, locked INTEGER DEFAULT 0, must_change_pw INTEGER DEFAULT 0);
    INSERT INTO user (id, name, role, locked, must_change_pw) VALUES
      (1, '管理组', 'admin', 0, 0),
      (2, '教练甲', 'coach', 0, 0),
      (3, '教练乙', 'coach', 0, 0),
      (4, '观众', 'user', 0, 0);
  `);
  const auth = createAuthDb();
  auth.sqlite.exec(`
    INSERT INTO team (id, tour_team_id, club_id, name, created_at) VALUES
      (1, 1, 11, '甲', '2026-01-01T00:00:00Z'),
      (2, 2, 12, '乙', '2026-01-01T00:00:00Z');
    INSERT INTO team_binding (account_id, team_id, bound_via, bound_at) VALUES
      (2, 1, 'code', '2026-01-01T00:00:00Z'),
      (3, 2, 'code', '2026-01-01T00:00:00Z');
  `);
  const kv = createTestKV();
  kv.put('sess:tok-admin', JSON.stringify({ userId: 1 }));
  kv.put('sess:tok-coach', JSON.stringify({ userId: 2 }));
  kv.put('sess:tok-coach2', JSON.stringify({ userId: 3 }));
  kv.put('sess:tok-viewer', JSON.stringify({ userId: 4 }));
  const env = {
    DB: createTestD1(sqlite),
    TOUR_DB: createTestD1(tour),
    AUTH_DB: auth.d1,
    SESSION_KV: kv as unknown as KVNamespace,
    MEDIA: {} as never,
    ASSETS: {} as never,
    PUBLIC_CACHE_TTL_MS: '0',
  } as unknown as Env;
  sqlite.exec(`INSERT INTO clubs (id, name, league_tier, status) VALUES (11, '甲俱乐部', 'premier', 'active'), (12, '乙俱乐部', 'premier', 'active')`);
  seedSnapshots(sqlite);
  return { env, sqlite, tour };
}

function seedSnapshots(sqlite: DatabaseSync): void {
  sqlite.exec(`
    INSERT INTO report_snapshots (kind, scope_key, year, tournament_id, title, payload, fingerprint, generated_at, notified_at) VALUES
      ('annual', 'annual:2025', 2025, NULL, '2025 年度报告', '{"schemaVersion":1,"kindMark":"annual"}', 'f1', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
      ('tournament', 'tournament:1', 2026, 1, 'S9 冠军杯 · 赛事收官报告', '{"schemaVersion":1,"kindMark":"tournament"}', 'f2', '2026-06-05T12:00:00Z', '2026-06-05T12:00:00Z'),
      ('team', 'team:1:1', 2026, 1, '甲 · S9 冠军杯 赛季复盘', '{"schemaVersion":1,"kindMark":"team1"}', 'f3', '2026-06-05T12:00:00Z', '2026-06-05T12:00:00Z'),
      ('team', 'team:1:2', 2026, 1, '乙 · S9 冠军杯 赛季复盘', '{"schemaVersion":1,"kindMark":"team2"}', 'f4', '2026-06-05T12:00:00Z', '2026-06-05T12:00:00Z'),
      ('team', 'team:1:3', 2026, 1, '丙（无 club）· 赛季复盘', '{"schemaVersion":1,"kindMark":"team3"}', 'f5', '2026-06-05T12:00:00Z', '2026-06-05T12:00:00Z');
  `);
}

const get = (fx: Fx, path: string, token?: string) =>
  app.request(path, { headers: token ? { Cookie: `whl_session=${token}` } : {} }, fx.env);

describe('API-01 公开列表', () => {
  it('只含 annual + tournament，不含 team；字段完整', async () => {
    const fx = freshEnv();
    const res = await get(fx, '/api/reports');
    expect(res.status).toBe(200);
    const body = (await res.json()) as { items: { kind: string; scopeKey: string; href: string; year: number; title: string; generatedAt: string }[] };
    expect(body.items.map((i) => i.kind).sort()).toEqual(['annual', 'tournament']);
    expect(body.items.find((i) => i.kind === 'annual')?.href).toBe('/reports/annual/2025');
    expect(body.items.find((i) => i.kind === 'tournament')?.href).toBe('/reports/tournament/1');
    expect(JSON.stringify(body)).not.toContain('team1');
  });
});

describe('API-02..04 /api/reports/mine 权限', () => {
  it('未登录 401', async () => {
    const fx = freshEnv();
    const res = await get(fx, '/api/reports/mine');
    expect(res.status).toBe(401);
  });

  it('教练只看到本 club 的球队复盘，且 no-store', async () => {
    const fx = freshEnv();
    const res = await get(fx, '/api/reports/mine', 'tok-coach');
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toContain('no-store');
    const body = (await res.json()) as { items: { scopeKey: string; href: string }[] };
    expect(body.items.map((i) => i.scopeKey)).toEqual(['team:1:1']);
    expect(body.items[0].href).toBe('/reports/club/11/1');
  });

  it('admin 看到全部可映射到 club 的球队复盘（无 club 的不出现）；观众为空', async () => {
    const fx = freshEnv();
    const res = await get(fx, '/api/reports/mine', 'tok-admin');
    const body = (await res.json()) as { items: { scopeKey: string; href: string }[] };
    expect(body.items.map((i) => i.scopeKey).sort()).toEqual(['team:1:1', 'team:1:2']);
    expect(body.items.find((i) => i.scopeKey === 'team:1:2')?.href).toBe('/reports/club/12/1');

    const v = await get(fx, '/api/reports/mine', 'tok-viewer');
    expect(((await v.json()) as { items: unknown[] }).items).toEqual([]);
  });
});

describe('API-05/06 公开详情', () => {
  it('已生成 200 返回 payload + generatedAt；未生成 404；非法 id 400', async () => {
    const fx = freshEnv();
    const ok = await get(fx, '/api/reports/tournament/1');
    expect(ok.status).toBe(200);
    const body = (await ok.json()) as { generatedAt: string; payload: { kindMark: string } };
    expect(body.generatedAt).toBe('2026-06-05T12:00:00Z');
    expect(body.payload.kindMark).toBe('tournament');

    const miss = await get(fx, '/api/reports/tournament/999');
    expect(miss.status).toBe(404);
    expect(((await miss.json()) as { error: string }).error).toBe('报告尚未生成');

    const bad = await get(fx, '/api/reports/tournament/abc');
    expect(bad.status).toBe(400);

    const annual = await get(fx, '/api/reports/annual/2025');
    expect(annual.status).toBe(200);
    expect(((await annual.json()) as { payload: { kindMark: string } }).payload.kindMark).toBe('annual');
    expect((await get(fx, '/api/reports/annual/2024')).status).toBe(404);
  });
});

describe('API-07 球队复盘权限', () => {
  it('本队教练 200、他队教练 403、admin 200、未登录 401、无绑定 404', async () => {
    const fx = freshEnv();
    expect((await get(fx, '/api/reports/club/11/1')).status).toBe(401);

    const own = await get(fx, '/api/reports/club/11/1', 'tok-coach');
    expect(own.status).toBe(200);
    expect(own.headers.get('cache-control')).toContain('no-store');
    expect(((await own.json()) as { payload: { kindMark: string } }).payload.kindMark).toBe('team1');

    expect((await get(fx, '/api/reports/club/12/1', 'tok-coach')).status).toBe(403);
    const admin = await get(fx, '/api/reports/club/12/1', 'tok-admin');
    expect(admin.status).toBe(200);
    expect(((await admin.json()) as { payload: { kindMark: string } }).payload.kindMark).toBe('team2');

    // 未生成的赛事
    expect((await get(fx, '/api/reports/club/11/99', 'tok-coach')).status).toBe(404);
  });
});

describe('NTF-04..06 弹窗端点预留', () => {
  it('无 high 模板时恒返回 {item:null}，未登录 401', async () => {
    const fx = freshEnv();
    fx.sqlite.exec(`
      INSERT INTO notifications (club_id, user_id, channel, template, payload, status, created_at)
      VALUES (11, 2, 'web', 'report_tournament_ready', '{"text":"x","ref":{"type":"report","id":1},"href":"/reports/tournament/1"}', 'sent', '2026-06-05T12:00:00Z');
    `);
    const res = await get(fx, '/api/notifications/popup', 'tok-coach');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ item: null });
    expect((await get(fx, '/api/notifications/popup')).status).toBe(401);
  });

  it('findPopupCandidate：注入 high 模板时返回最早未读一条，标已读后不再返回；只取本人 web 行', async () => {
    const { findPopupCandidate } = await import('../src/worker/notify-popup.ts');
    const fx = freshEnv();
    fx.sqlite.exec(`
      INSERT INTO notifications (id, club_id, user_id, channel, template, payload, status, created_at, read_at) VALUES
        (1, 11, 2, 'web', 'offer_received', '{"text":"最早","ref":{"type":"offer","id":7},"href":"/reports/tournament/1"}', 'sent', '2026-06-01T00:00:00Z', NULL),
        (2, 11, 2, 'web', 'offer_received', '{"text":"第二条"}', 'sent', '2026-06-02T00:00:00Z', NULL),
        (3, 11, 2, 'web', 'offer_received', '{"text":"别人"}', 'sent', '2026-06-03T00:00:00Z', NULL);
      UPDATE notifications SET user_id = 3 WHERE id = 3;
    `);
    const first = await findPopupCandidate(fx.env.DB, 2, ['offer_received']);
    expect(first).toMatchObject({ id: 1, text: '最早', ref: { type: 'offer', id: 7 }, href: '/reports/tournament/1' });
    fx.sqlite.exec("UPDATE notifications SET read_at = '2026-06-04T00:00:00Z' WHERE id = 1");
    const second = await findPopupCandidate(fx.env.DB, 2, ['offer_received']);
    expect(second?.id).toBe(2);
    expect(second?.href).toBeNull();
    expect(await findPopupCandidate(fx.env.DB, 2, [])).toBeNull();
    const rows = sqlAll<{ n: number }>(fx.sqlite, 'SELECT COUNT(*) AS n FROM notifications WHERE read_at IS NULL');
    expect(rows[0].n).toBe(2);
  });
});

describe('API-08 通知列表带 href 字段', () => {
  it('报告类通知行返回解析后的 href；老行/坏 payload 为 null', async () => {
    const fx = freshEnv();
    fx.sqlite.exec(`
      INSERT INTO notifications (id, club_id, user_id, channel, template, payload, status, created_at) VALUES
        (1, 11, 2, 'web', 'report_tournament_ready', '{"text":"已生成","ref":{"type":"report","id":1},"href":"/reports/tournament/1"}', 'sent', '2026-06-05T12:00:00Z'),
        (2, 11, 2, 'web', 'result_confirmed', '{"text":"老行"}', 'sent', '2026-06-04T12:00:00Z'),
        (3, 11, 2, 'web', 'result_confirmed', 'not-json', 'sent', '2026-06-03T12:00:00Z');
    `);
    const res = await get(fx, '/api/notifications', 'tok-coach');
    expect(res.status).toBe(200);
    const body = (await res.json()) as { items: { id: number; href: string | null; ref: unknown }[] };
    const byId = new Map(body.items.map((i) => [i.id, i]));
    expect(byId.get(1)?.href).toBe('/reports/tournament/1');
    expect(byId.get(1)?.ref).toEqual({ type: 'report', id: 1 });
    expect(byId.get(2)?.href).toBeNull();
    expect(byId.get(3)?.href).toBeNull();
  });
});
