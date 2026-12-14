// 测试基建（§16：内存 D1 跑迁移与断言）：把 node:sqlite 包成 D1 兼容接口。
// 只实现平台代码用到的面：prepare/bind/first/all/run + batch（隐式事务）。
import { DatabaseSync } from 'node:sqlite';
import { createHash, createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { generateCode } from '../src/lib/crypto.ts';
import { resetSettleCoalesce } from '../src/worker/market-settle.ts';

export interface TestKV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
}

export function createTestKV(seed: Map<string, string> = new Map()): TestKV {
  return {
    async get(key) {
      return seed.get(key) ?? null;
    },
    async put(key, value) {
      seed.set(key, value);
    },
    async delete(key) {
      seed.delete(key);
    },
  };
}

export function createTestD1(sqlite: DatabaseSync): D1Database {
  // v6.40.2：结算合并（settleOverdue 的 coalesceMs）是进程内模块级状态——同进程跑用例时，
  // 上一个用例 30s 窗口里的 summary 会顶掉本用例该发生的真结算（「触碰即收口」型断言全红）。
  // 所有夹具都经 createTestD1 建库 ⇒ 挂这里逐例清零，将来新用例也自动免疫（照 resetGuards 先例）。
  resetSettleCoalesce();
  const d1 = {
    prepare(sql: string) {
      let args: unknown[] = [];
      // v6.40.2：batch 里每条要像真实 D1 一样回 { results, meta }（此前只回 meta.changes，
      // SELECT 进 batch 就拿不到行——路由层合并查询需要它）。写语句的 changes 用 changes() 取，
      // 读语句按 0（真实 D1 对 SELECT 的 meta.changes 也是 0）。
      const isRead = /^\s*(select|with)\b/i.test(sql);
      const exec = () => {
        const results = sqlite.prepare(sql).all(...(args as never[]));
        if (isRead) return { results, meta: { changes: 0, last_row_id: 0 } };
        const changes = (sqlite.prepare('SELECT changes() AS c').get() as { c: number }).c;
        const lastRowId = (sqlite.prepare('SELECT last_insert_rowid() AS r').get() as { r: number }).r;
        return { results, meta: { changes, last_row_id: Number(lastRowId) } };
      };
      const stmt = {
        // 暴露 SQL 原文：Proxy 型赛跑用例要按「批里哪条语句」判别翻转时机（如 offer-intents
        // 的 finalizeOffer 终态批），没有它只能按批长度猜，扫描批长度一变判据就失效。
        sqlText: sql,
        bind(...bound: unknown[]) {
          args = bound;
          return stmt;
        },
        async first<T = Record<string, unknown>>(): Promise<T | null> {
          return (sqlite.prepare(sql).get(...(args as never[])) ?? null) as T | null;
        },
        async all<T = Record<string, unknown>>(): Promise<{ results: T[] }> {
          return { results: sqlite.prepare(sql).all(...(args as never[])) as T[] };
        },
        async run() {
          const r = sqlite.prepare(sql).run(...(args as never[]));
          return { meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } };
        },
        exec,
      };
      return stmt;
    },
    async batch(statements: { exec(): unknown }[]) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const out: unknown[] = [];
        for (const s of statements) out.push(s.exec());
        sqlite.exec('COMMIT');
        return out;
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    },
  };
  return d1 as unknown as D1Database;
}

const MIGRATION_FILES = [
  '0001_init.sql',
  '0002_club_bind_code.sql',
  '0003_players_status_index.sql',
  '0004_backfill_base_ca.sql',
  '0005_market_bid_guard.sql',
  '0006_activation_negotiation.sql',
  '0007_negotiation_settle.sql',
  '0008_activation_match.sql',
  '0009_results.sql',
  '0010_growth.sql',
  '0011_oidc_session.sql',
  '0012_oidc_claims.sql',
  '0013_binding_user_name.sql',
  '0014_season_tournaments.sql',
  '0015_initial_club.sql',
  '0016_transfer_ban.sql',
  '0017_season_settle.sql',
  '0018_home.sql',
  '0019_growth_periods.sql',
  '0020_drop_initial_club.sql',
  '0021_listing_bid_pause.sql',
  '0022_notification_read.sql',
  '0023_stadium_build_credit.sql',
  '0024_naming_contracts.sql',
  '0025_result_review.sql',
  '0026_clubs_is_cpu.sql',
  '0027_players_sort_indexes.sql',
  '0028_contract_window_ticks.sql',
  '0029_players_sort_indexes_batch2.sql',
  '0030_players_club_ca_index.sql',
  '0031_player_playstyles.sql',
  '0032_players_display_name_number.sql',
  '0033_players_name_sort_index.sql',
  '0034_players_sort_indexes_batch3.sql',
  '0035_players_sort_indexes_batch4.sql',
  '0036_players_sort_indexes_batch5.sql',
  '0037_offers.sql',
  '0038_players_sort_indexes_batch6.sql',
  '0039_audit_origin.sql',
  '0040_listing_deadline_activation_proof.sql',
  '0041_players_offer_auto.sql',
  '0042_players_marker_index.sql',
  '0043_players_sort_indexes_batch7.sql',
  '0044_players_sort_indexes_batch8.sql',
  '0045_brand_pool.sql',
  '0046_venue_bookings.sql',
  '0047_event_pool.sql',
  '0048_event_occurrences.sql',
  '0049_stadium_event_pending.sql',
  '0050_event_occurrence_reminded.sql',
  '0051_naming_satisfaction.sql',
  '0052_event_seeds_batch2.sql',
  '0053_event_drafts.sql',
  '0054_brand_tiers.sql',
  '0055_market_rounds.sql',
  '0056_event_seed_brand_visit.sql',
  '0057_match_weather.sql',
  '0058_transfers_status_time.sql',
  '0059_bid_guard_activation.sql',
  '0060_shop_orders.sql',
  '0061_players_marker_index_rebuild.sql',
  '0062_stadiums_fans_window_start.sql',
  '0063_offers_intent.sql',
  '0064_ad_board.sql',
  '0065_list_price.sql',
  '0066_negotiation_feedback.sql',
  '0067_settle_scan_indexes.sql',
  '0068_growth_tier_auto.sql',
  '0069_ops_schedule_expiry.sql',
  '0070_sea_sealed.sql',
  '0071_brand_pool_expand.sql',
  '0072_brand_venue_naming.sql',
  '0073_brand_fictionalize.sql',
  '0074_brand_profiles.sql',
  '0075_brand_style.sql',
  '0076_growth_events_match_ref_index.sql',
  '0077_growth_nongrowable_reset.sql',
  '0078_venue_slots_p0.sql',
  '0079_renewal_demand.sql',
  '0080_contract_demands_status_expires.sql',
  '0081_expected_income_credit_line.sql',
  '0082_vouchers_shortlist.sql',
  '0083_vouchers_backfill.sql',
  '0084_growth_attr_bonus.sql',
  '0085_contracts_free_rc_change.sql',
  '0086_playstyle_full_count.sql',
  '0087_activation_listing_income.sql',
  '0088_transfer_terms_after_ownership.sql',
  '0089_bids_status_index.sql',
  '0090_club_wage_baselines.sql',
  '0091_squad_audits.sql',
  '0092_players_club_number_unique.sql',
  '0093_transfer_player_snapshot.sql',
  '0094_player_playstyle_origin.sql',
  '0095_player_model_value.sql',
  '0096_window_close_runs.sql',
  '0097_window_close_notifications.sql',
  '0098_report_snapshots.sql',
];

export function applyMigrations(sqlite: DatabaseSync, upTo?: string): void {
  const dir = new URL('../src/db/migrations/', import.meta.url);
  for (const file of MIGRATION_FILES) {
    sqlite.exec(readFileSync(fileURLToPath(new URL(file, dir).href), 'utf8'));
    if (file === upTo) return;
  }
}

// 单独补跑某个迁移（测存量回填时：先 applyMigrations(sqlite, 前一个文件) → 造存量数据 → 再跑这个）
export function runMigration(sqlite: DatabaseSync, file: string): void {
  const dir = new URL('../src/db/migrations/', import.meta.url);
  sqlite.exec(readFileSync(fileURLToPath(new URL(file, dir).href), 'utf8'));
}

export function createTestDb(): { sqlite: DatabaseSync; db: D1Database } {
  const sqlite = new DatabaseSync(':memory:');
  applyMigrations(sqlite);
  return { sqlite, db: createTestD1(sqlite) };
}

// node:sqlite StatementSync 的 get/all 不带泛型，包一层方便断言取行
type SqlParam = string | number | bigint | Uint8Array | null;

export function sqlGet<T>(sqlite: DatabaseSync, sql: string, ...params: SqlParam[]): T | undefined {
  return sqlite.prepare(sql).get(...params) as T | undefined;
}

export function sqlAll<T>(sqlite: DatabaseSync, sql: string, ...params: SqlParam[]): T[] {
  return sqlite.prepare(sql).all(...params) as T[];
}

// v1.0.0：auth 库测试镜像（auth 仓 0001 account + 0008 team/team_bind_code/team_binding
// 的最小列集）；机器端点仿真直接 SQL 读写，派生读路径用 createTestD1 包出来
export function createAuthDb(): { sqlite: DatabaseSync; d1: D1Database } {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(`
    CREATE TABLE account (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      email TEXT,
      locked INTEGER NOT NULL DEFAULT 0,
      must_change_pw INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE team (
      id INTEGER PRIMARY KEY,
      tour_team_id INTEGER UNIQUE,
      club_id INTEGER UNIQUE,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX idx_team_club ON team(club_id);
    CREATE TABLE team_bind_code (
      id INTEGER PRIMARY KEY,
      team_id INTEGER NOT NULL,
      code_hash TEXT NOT NULL UNIQUE,
      via TEXT NOT NULL,
      expires_at TEXT,
      used_by INTEGER,
      used_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX idx_team_bind_code_team ON team_bind_code(team_id, id DESC);
    CREATE TABLE team_binding (
      account_id INTEGER NOT NULL,
      team_id INTEGER NOT NULL,
      bound_via TEXT NOT NULL,
      bound_at TEXT NOT NULL,
      PRIMARY KEY (account_id, team_id)
    );
    CREATE UNIQUE INDEX idx_team_binding_account ON team_binding(account_id);
    CREATE INDEX idx_team_binding_team ON team_binding(team_id);
  `);
  return { sqlite, d1: createTestD1(sqlite) };
}

// ---- v1.0.0：auth 机器通道测试台（绑定类测试文件共用） ----
// 与 routes.test.ts 的 withAuth 同构：挂 AUTH_DB 镜像 + 配置（只配 OIDC_ISSUER 作机器 API
// 基地址，不配 CLIENT_ID 保持兼容模式）+ fetch 端点仿真（HMAC 契约断言）。
export const AUTH_TEST_SECRET = 'test-bind-secret';
export const AUTH_TEST_BASE = 'http://auth.test';

export function stubAuthMachine(auth: DatabaseSync, secret = AUTH_TEST_SECRET, base = AUTH_TEST_BASE): void {
  const impl = async (url: unknown, init?: { headers?: Record<string, string>; body?: string }) => {
    const u = String(url);
    if (!u.startsWith(`${base}/api/team/`)) {
      return new Response(JSON.stringify({ error: 'not_found' }), { status: 404 });
    }
    const path = u.slice(base.length);
    const raw = init?.body ?? '';
    const ts = init?.headers?.['x-timestamp'] ?? '';
    const sign = createHmac('sha256', secret).update(`POST|${path}|${ts}|${raw}`).digest('hex');
    if (init?.headers?.['x-sign'] !== sign) {
      return new Response(JSON.stringify({ error: 'bad_signature' }), { status: 401 });
    }
    const body = JSON.parse(raw) as Record<string, unknown>;
    const now = new Date().toISOString();
    if (path === '/api/team/bindcode') {
      const team = auth.prepare('SELECT id FROM team WHERE club_id = ?').get(Number(body.club_id)) as
        | { id: number }
        | undefined;
      if (!team) return new Response(JSON.stringify({ error: 'team_not_found' }), { status: 404 });
      const code = generateCode(8);
      const expiresAt = new Date(Date.now() + Number(body.ttl_hours ?? 24) * 3600_000).toISOString();
      auth
        .prepare("INSERT INTO team_bind_code (team_id, code_hash, via, expires_at, created_at) VALUES (?, ?, 'club', ?, ?)")
        .run(team.id, createHash('sha256').update(code).digest('hex'), expiresAt, now);
      return new Response(JSON.stringify({ ok: true, code, expires_at: expiresAt }), { status: 200 });
    }
    if (path === '/api/team/bind') {
      const code = String(body.code ?? '').trim().toUpperCase();
      const row = auth.prepare('SELECT id, team_id, expires_at, used_by FROM team_bind_code WHERE code_hash = ?')
        .get(createHash('sha256').update(code).digest('hex')) as
        | { id: number; team_id: number; expires_at: string | null; used_by: number | null }
        | undefined;
      if (!row || row.used_by !== null || (row.expires_at !== null && row.expires_at <= now)) {
        return new Response(JSON.stringify({ error: 'invalid_code' }), { status: 400 });
      }
      const accountId = Number(body.account_id);
      if (auth.prepare('SELECT team_id FROM team_binding WHERE account_id = ?').get(accountId)) {
        return new Response(JSON.stringify({ error: 'already_bound' }), { status: 409 });
      }
      auth.prepare("INSERT INTO team_binding (account_id, team_id, bound_via, bound_at) VALUES (?, ?, 'club', ?)")
        .run(accountId, row.team_id, now);
      auth.prepare('UPDATE team_bind_code SET used_by = ?, used_at = ? WHERE id = ?').run(accountId, now, row.id);
      return new Response(JSON.stringify({ ok: true, teamId: row.team_id }), { status: 200 });
    }
    if (path === '/api/team/unbind') {
      const accountId = Number(body.account_id);
      const row = auth.prepare('SELECT team_id FROM team_binding WHERE account_id = ?').get(accountId) as
        | { team_id: number }
        | undefined;
      if (!row) return new Response(JSON.stringify({ error: 'not_bound' }), { status: 404 });
      auth.prepare('DELETE FROM team_binding WHERE account_id = ?').run(accountId);
      return new Response(JSON.stringify({ ok: true, teamId: row.team_id }), { status: 200 });
    }
    return new Response(JSON.stringify({ error: 'not_found' }), { status: 404 });
  };
  (globalThis as { fetch: unknown }).fetch = impl;
}

// 发码前目录登记（生产端点 team_not_found → 引导先登记；测试里显式建行）
export function authRegisterClubTeam(auth: DatabaseSync, tourTeamId: number, clubId: number, name: string): void {
  auth.prepare('INSERT INTO team (tour_team_id, club_id, name, created_at) VALUES (?, ?, ?, ?)')
    .run(tourTeamId, clubId, name, '2026-01-01T00:00:00Z');
}

// 一步挂好机器通道；返回 auth sqlite 供目录登记与断言
export function attachAuthChannel(env: import('../src/worker/env.ts').Env): DatabaseSync {
  const { sqlite: auth, d1 } = createAuthDb();
  auth.exec(`INSERT INTO account (id, name, created_at) VALUES
    (1, '管理组甲', '2026-01-01T00:00:00Z'), (2, '教练乙', '2026-01-01T00:00:00Z'),
    (3, '丙丙', '2026-01-01T00:00:00Z'), (4, '教练丁', '2026-01-01T00:00:00Z'),
    (5, '教练戊', '2026-01-01T00:00:00Z');`);
  env.AUTH_DB = d1;
  env.AUTH_BIND_SECRET = AUTH_TEST_SECRET;
  env.OIDC_ISSUER = AUTH_TEST_BASE;
  stubAuthMachine(auth);
  return auth;
}
