// 赛季管理、赛事绑定与赛果确认（附录 A〔6〕，§11）：TOUR_DB 只读同步、确认快照幂等、绑定唯一性
import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { app } from '../src/worker/index.ts';
import type { Env } from '../src/worker/env.ts';
import { createTestD1, applyMigrations, sqlGet, sqlAll } from './d1.ts';
import { resetConfigCache, createConfigService } from '../src/core/config.ts';
import { autoConfirmResults, retryUnresolvedResults } from '../src/worker/results.ts';

interface Fixture {
  env: Env;
  sqlite: DatabaseSync;
  tour: DatabaseSync;
  kv: Map<string, string>;
}

// 比赛系统库表（照 WHL-tournament-management-system 迁移裁剪：只含平台同步用到的列）
const TOUR_SCHEMA = `
  CREATE TABLE tournament (id INTEGER PRIMARY KEY, name TEXT, status TEXT);
  CREATE TABLE stage (id INTEGER PRIMARY KEY, tournament_id INTEGER, kind TEXT, sort_order INTEGER, name TEXT, config_json TEXT DEFAULT '{}');
  CREATE TABLE entry (id INTEGER PRIMARY KEY, tournament_id INTEGER, team_id INTEGER, seed INTEGER);
  CREATE TABLE team (id INTEGER PRIMARY KEY, name TEXT);
  CREATE TABLE player (id INTEGER PRIMARY KEY, team_id INTEGER, name TEXT, number INTEGER);
  CREATE TABLE match_event (id INTEGER PRIMARY KEY, match_id INTEGER, entry_id INTEGER, player_id INTEGER, assist_player_id INTEGER, type TEXT, minute INTEGER);
  CREATE TABLE match (
    id INTEGER PRIMARY KEY, stage_id INTEGER, round INTEGER, slot INTEGER, leg INTEGER, note TEXT,
    home_entry_id INTEGER, away_entry_id INTEGER,
    score_home INTEGER, score_away INTEGER, pen_home INTEGER, pen_away INTEGER,
    status TEXT, winner_entry_id INTEGER, finished_at TEXT, walkover_side TEXT DEFAULT ''
  );`;

function freshEnv(): Fixture {
  resetConfigCache();
  const sqlite = new DatabaseSync(':memory:');
  applyMigrations(sqlite);
  const tour = new DatabaseSync(':memory:');
  tour.exec(
    `${TOUR_SCHEMA}
     CREATE TABLE user (id INTEGER PRIMARY KEY, name TEXT, role TEXT, locked INTEGER DEFAULT 0, must_change_pw INTEGER DEFAULT 0);
     INSERT INTO user (id, name, role, locked, must_change_pw) VALUES (1, '管理组甲', 'admin', 0, 0);`,
  );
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

function seedTournament(fx: Fixture): void {
  fx.tour.exec(`
    INSERT INTO tournament (id, name, status) VALUES (5, 'S3 顶级联赛', 'running'), (6, 'S3 冠军杯', 'running');
    INSERT INTO stage (id, tournament_id, kind, sort_order, name) VALUES (50, 5, 'round_robin', 1, '常规赛'), (60, 6, 'elim', 1, NULL);
    INSERT INTO team (id, name) VALUES (1, '阿森纳'), (2, '曼城'), (3, '切尔西');
    INSERT INTO entry (id, tournament_id, team_id, seed) VALUES
      (11, 5, 1, 1), (12, 5, 2, 2), (13, 6, 3, 1);
    INSERT INTO match (id, stage_id, round, slot, home_entry_id, away_entry_id, score_home, score_away, status, winner_entry_id, finished_at)
      VALUES (900, 50, 1, 1, 11, 12, 2, 1, 'finished', 11, '2026-07-03T21:00:00Z'),
             (901, 50, 1, 2, 12, 11, 0, 3, 'finished', 11, '2026-07-04T21:00:00Z'),
             (902, 50, 2, 1, 11, 12, NULL, NULL, 'pending', NULL, NULL);
    INSERT INTO match (id, stage_id, round, slot, home_entry_id, away_entry_id, score_home, score_away, status, walkover_side, winner_entry_id, finished_at)
      VALUES (903, 60, 1, 1, 13, NULL, 0, 3, 'finished', 'home', NULL, '2026-07-05T21:00:00Z');
  `);
}

async function openWindowFor(fx: Fixture, season: number, windowSeq: number): Promise<void> {
  const res = await post('/api/admin/windows/open', { season, windowSeq }, 'tok-admin', fx.env);
  expect(res.status).toBe(201);
}

describe('赛季与赛事绑定（§11，v0.7.1 层级修订：赛事绑赛季、窗口只管转会准入）', () => {
  it('建赛季 → 开窗 → 绑赛事 → 公开端点可见；开窗把备赛期推进到进行中', async () => {
    const fx = freshEnv();
    seedTournament(fx);
    const created = await post('/api/admin/seasons', { season: 3 }, 'tok-admin', fx.env);
    expect(created.status).toBe(201);
    expect(sqlGet<{ status: string }>(fx.sqlite, 'SELECT status FROM seasons WHERE season = 3')?.status).toBe('preparing');

    await openWindowFor(fx, 3, 1);
    expect(sqlGet<{ status: string }>(fx.sqlite, 'SELECT status FROM seasons WHERE season = 3')?.status).toBe('running');

    const bind = await post(
      '/api/admin/seasons/3/bind-tournament',
      { tournamentId: 5, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );
    expect(bind.status).toBe(200);
    expect(((await bind.json()) as { tournament: { name: string } }).tournament.name).toBe('S3 顶级联赛');

    const current = await get('/api/seasons/current', 'tok-admin', fx.env);
    expect(current.status).toBe(200);
    const body = (await current.json()) as {
      season: { season: number; status: string } | null;
      window: { season: number; windowSeq: number; status: string } | null;
      tournaments: { id: number; tournamentId: number; competitionType: string }[];
    };
    expect(body.season).toEqual({ season: 3, status: 'running' });
    expect(body.window).toMatchObject({ season: 3, windowSeq: 1 });
    expect(body.tournaments).toEqual([{ id: 1, tournamentId: 5, competitionType: 'league_premier' }]);
  });

  it('不用先开窗就能绑赛事（绑定不再依赖窗口）', async () => {
    const fx = freshEnv();
    seedTournament(fx);
    await post('/api/admin/seasons', { season: 3 }, 'tok-admin', fx.env);
    const bind = await post(
      '/api/admin/seasons/3/bind-tournament',
      { tournamentId: 5, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );
    expect(bind.status).toBe(200);
  });

  it('重复建赛季 409；一座赛事绑两次 409；类型/赛事/赛季非法 400/404；解绑后可重绑', async () => {
    const fx = freshEnv();
    seedTournament(fx);
    await post('/api/admin/seasons', { season: 3 }, 'tok-admin', fx.env);
    const dup = await post('/api/admin/seasons', { season: 3 }, 'tok-admin', fx.env);
    expect(dup.status).toBe(409);

    const ok = await post(
      '/api/admin/seasons/3/bind-tournament',
      { tournamentId: 5, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );
    expect(ok.status).toBe(200);
    const doubleBind = await post(
      '/api/admin/seasons/3/bind-tournament',
      { tournamentId: 5, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );
    expect(doubleBind.status).toBe(409);

    const badType = await post(
      '/api/admin/seasons/3/bind-tournament',
      { tournamentId: 5, competitionType: 'fa_cup' },
      'tok-admin',
      fx.env,
    );
    expect(badType.status).toBe(400);
    const noTour = await post(
      '/api/admin/seasons/3/bind-tournament',
      { tournamentId: 777, competitionType: 'super_cup' },
      'tok-admin',
      fx.env,
    );
    expect(noTour.status).toBe(404);
    const noSeason = await post(
      '/api/admin/seasons/9/bind-tournament',
      { tournamentId: 6, competitionType: 'super_cup' },
      'tok-admin',
      fx.env,
    );
    expect(noSeason.status).toBe(404);

    const list1 = (await (await get('/api/admin/seasons/3/tournaments', 'tok-admin', fx.env)).json()) as {
      bindings: { tournamentId: number }[];
    };
    expect(list1.bindings.map((b) => b.tournamentId)).toEqual([5]);
    const unbind = await post('/api/admin/seasons/3/unbind-tournament', { tournamentId: 5 }, 'tok-admin', fx.env);
    expect(unbind.status).toBe(200);
    const unbindAgain = await post('/api/admin/seasons/3/unbind-tournament', { tournamentId: 5 }, 'tok-admin', fx.env);
    expect(unbindAgain.status).toBe(404);
    const list2 = (await (await get('/api/admin/seasons/3/tournaments', 'tok-admin', fx.env)).json()) as {
      bindings: { tournamentId: number }[];
    };
    expect(list2.bindings).toEqual([]);
    const rebind = await post(
      '/api/admin/seasons/3/bind-tournament',
      { tournamentId: 5, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );
    expect(rebind.status).toBe(200);
  });
});

describe('赛果只读同步与确认（附录 A〔6〕）', () => {
  it('队列只出绑定赛事的完赛场次；确认落快照+审计；重复确认 409', async () => {
    const fx = freshEnv();
    seedTournament(fx);
    await post('/api/admin/seasons', { season: 3 }, 'tok-admin', fx.env);
    await openWindowFor(fx, 3, 1);
    await post(
      '/api/admin/seasons/3/bind-tournament',
      { tournamentId: 5, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );

    const q1 = (await (await get('/api/admin/results/queue', 'tok-admin', fx.env)).json()) as {
      queue: { matchId: number; homeTeam: string; scoreHome: number | null }[];
      confirmed: unknown[];
    };
    // tournament 5 的 900/901 完赛在列，902 未完赛不在；tournament 6 未绑定不出现
    expect(q1.queue.map((r) => r.matchId).sort()).toEqual([900, 901]);
    expect(q1.confirmed).toEqual([]);

    const confirm = await post('/api/admin/results/900/confirm', {}, 'tok-admin', fx.env);
    expect(confirm.status).toBe(201);
    const snapshot = ((await confirm.json()) as { result: { homeTeam: string; scoreHome: number; scoreAway: number; season: number; windowSeq: number } }).result;
    expect(snapshot).toMatchObject({ homeTeam: '阿森纳', scoreHome: 2, scoreAway: 1, season: 3, windowSeq: 1 });

    const again = await post('/api/admin/results/900/confirm', {}, 'tok-admin', fx.env);
    expect(again.status).toBe(409);

    const q2 = (await (await get('/api/admin/results/queue', 'tok-admin', fx.env)).json()) as {
      queue: { matchId: number }[];
      confirmed: { matchId: number; winnerTeam: string | null }[];
    };
    expect(q2.queue.map((r) => r.matchId)).toEqual([901]);
    expect(q2.confirmed).toHaveLength(1);
    expect(q2.confirmed[0]).toMatchObject({ matchId: 900, winnerTeam: '阿森纳' });
    expect(sqlGet<{ action: string }>(fx.sqlite, "SELECT action FROM audit_log WHERE action = 'result_confirm'")?.action).toBe('result_confirm');
  });

  it('多赛事绑定：队列聚合全部绑定赛事；有确认赛果的赛事不能解绑', async () => {
    const fx = freshEnv();
    seedTournament(fx);
    await post('/api/admin/seasons', { season: 3 }, 'tok-admin', fx.env);
    await post('/api/admin/seasons/3/bind-tournament', { tournamentId: 5, competitionType: 'league_premier' }, 'tok-admin', fx.env);
    await post('/api/admin/seasons/3/bind-tournament', { tournamentId: 6, competitionType: 'champions_cup' }, 'tok-admin', fx.env);

    const q1 = (await (await get('/api/admin/results/queue', 'tok-admin', fx.env)).json()) as {
      queue: { matchId: number }[];
    };
    // tournament 5 的 900/901 + tournament 6 的 903（弃权场也进队列，确认时才不计 XP）
    expect(q1.queue.map((r) => r.matchId).sort()).toEqual([900, 901, 903]);

    await openWindowFor(fx, 3, 1);
    const confirm = await post('/api/admin/results/900/confirm', {}, 'tok-admin', fx.env);
    expect(confirm.status).toBe(201);
    const unbind = await post('/api/admin/seasons/3/unbind-tournament', { tournamentId: 5 }, 'tok-admin', fx.env);
    expect(unbind.status).toBe(409);
  });

  it('未完赛不能确认；未绑定赛事不能确认；找不到比赛 404', async () => {
    const fx = freshEnv();
    seedTournament(fx);
    await post('/api/admin/seasons', { season: 3 }, 'tok-admin', fx.env);
    await openWindowFor(fx, 3, 1);
    await post(
      '/api/admin/seasons/3/bind-tournament',
      { tournamentId: 5, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );

    const pending = await post('/api/admin/results/902/confirm', {}, 'tok-admin', fx.env);
    expect(pending.status).toBe(409);
    const unbound = await post('/api/admin/results/903/confirm', {}, 'tok-admin', fx.env);
    expect(unbound.status).toBe(409);
    const missing = await post('/api/admin/results/999/confirm', {}, 'tok-admin', fx.env);
    expect(missing.status).toBe(404);
  });

  it('赛季结算后不得再绑赛事（防结算后改判入账）', async () => {
    const fx = freshEnv();
    seedTournament(fx);
    fx.sqlite.exec("INSERT INTO seasons (season, status, created_at) VALUES (3, 'settled', '2026-01-01T00:00:00Z')");
    await openWindowFor(fx, 3, 1);
    const res = await post(
      '/api/admin/seasons/3/bind-tournament',
      { tournamentId: 5, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );
    expect(res.status).toBe(409);
  });
});

describe('赛果自动确认（v2.7.0）：cron 扫完赛场次 + 异常标人工 + 钩子重放', () => {
  async function bindTournament5(fx: Fixture): Promise<void> {
    await post('/api/admin/seasons', { season: 3 }, 'tok-admin', fx.env);
    await openWindowFor(fx, 3, 1);
    await post(
      '/api/admin/seasons/3/bind-tournament',
      { tournamentId: 5, competitionType: 'league_premier' },
      'tok-admin',
      fx.env,
    );
  }

  it('无事件的干净场自动入档（confirmed_by=null 系统留痕）；开关 off 跳过', async () => {
    const fx = freshEnv();
    seedTournament(fx);
    await bindTournament5(fx);

    const out = await autoConfirmResults(fx.env);
    expect(out).toEqual({ skipped: false, confirmed: 2, flagged: 0, failed: 0 });
    const rows = sqlAll<{ confirmed_by: number | null; needs_review: number }>(fx.sqlite, 'SELECT confirmed_by, needs_review FROM result_confirmations');
    expect(rows).toEqual([
      { confirmed_by: null, needs_review: 0 },
      { confirmed_by: null, needs_review: 0 },
    ]);
    // 自动确认的审计 actor=null（机器，不是某个人的行为）、origin='cron_tick'（哪条入口触发的），确认端点 409 语义不受影响
    expect(sqlGet<{ actor: number | null; origin: string }>(fx.sqlite, "SELECT actor, origin FROM audit_log WHERE action = 'result_confirm' ORDER BY id LIMIT 1")).toMatchObject({ actor: null, origin: 'cron_tick' });
    const again = await post('/api/admin/results/900/confirm', {}, 'tok-admin', fx.env);
    expect(again.status).toBe(409);

    // 开关 off：不再自动确认（902 仍未完赛，重种一场完赛来验证）
    const config = createConfigService(fx.env.DB);
    await config.set('results_auto_confirm', '0');
    resetConfigCache();
    fx.tour.exec(`INSERT INTO match (id, stage_id, round, slot, home_entry_id, away_entry_id, score_home, score_away, status, winner_entry_id, finished_at)
      VALUES (904, 50, 2, 1, 11, 12, 1, 0, 'finished', 11, '2026-07-06T21:00:00Z')`);
    const skipped = await autoConfirmResults(fx.env);
    expect(skipped).toEqual({ skipped: true, confirmed: 0, flagged: 0, failed: 0 });
  });

  it('球员匹配优先走 fc_id：两侧名字写法不同也能对上（v4.0.0）', async () => {
    const fx = freshEnv();
    seedTournament(fx);
    await bindTournament5(fx);
    // 赛事系统存完整人名（`Erling Haaland`），平台存 FC26 官方缩写名（`E. Haaland`）——
    // 按姓名等值匹配必然解不开，只有 fc_id（tour 的 player.id = 本库 players.fc_id）能认人
    fx.tour.exec(`INSERT INTO player (id, team_id, name) VALUES (21, 2, 'Erling Haaland');
      INSERT INTO match_event (id, match_id, entry_id, player_id, assist_player_id, type, minute) VALUES (1, 900, 12, 21, NULL, 'goal', 10)`);
    fx.sqlite.exec(`
      INSERT INTO clubs (id, name, league_tier, status) VALUES (2, '曼城', 'premier', 'active');
      INSERT INTO players (id, uid, name, fc_id, club_id, position, age, ca, pa, market_value, status)
        VALUES (31, 'm31', 'E. Haaland', 21, 2, 'ST', 26, 150, 180, 99, 'first_team');
    `);

    const out = await autoConfirmResults(fx.env);
    // 解开了 ⇒ 不标人工
    expect(out).toEqual({ skipped: false, confirmed: 2, flagged: 0, failed: 0 });
    const xpRows = sqlAll<{ event_type: string; player_id: number }>(
      fx.sqlite,
      "SELECT event_type, player_id FROM growth_events WHERE match_ref = '900' ORDER BY event_type",
    );
    expect(xpRows).toEqual([{ event_type: 'goal', player_id: 31 }]); // v6.45.0 起出场不再自动记
  });

  it('XP 没解析到位 → needs_review=1 带 note；补录后 replay-hooks 清标记且幂等不双记', async () => {
    const fx = freshEnv();
    seedTournament(fx);
    await bindTournament5(fx);
    // 900 有进球事件，但平台侧还没有俱乐部/球员可解析
    fx.tour.exec(`INSERT INTO player (id, team_id, name) VALUES (21, 2, '哈兰德');
      INSERT INTO match_event (id, match_id, entry_id, player_id, assist_player_id, type, minute) VALUES (1, 900, 12, 21, NULL, 'goal', 10)`);

    const out = await autoConfirmResults(fx.env);
    expect(out).toEqual({ skipped: false, confirmed: 2, flagged: 1, failed: 0 });
    expect(sqlGet<{ needs_review: number }>(fx.sqlite, 'SELECT needs_review FROM result_confirmations WHERE match_id = 900')).toMatchObject({ needs_review: 1 });
    const note = sqlGet<{ review_note: string }>(fx.sqlite, 'SELECT review_note FROM result_confirmations WHERE match_id = 900')?.review_note ?? '';
    expect(note).toContain('没解析到');

    // 补录俱乐部与球员后重放：标记清零，XP 事件只记一次；
    // 通知钩子无幂等锚，重放直接跳过——绑了账号也不得排队（重复排会扰民）
    fx.sqlite.exec(`
      INSERT INTO clubs (id, name, league_tier, status) VALUES (2, '曼城', 'premier', 'active');
      INSERT INTO players (id, uid, name, club_id, position, age, ca, pa, market_value, status)
        VALUES (31, 'm31', '哈兰德', 2, 'ST', 26, 150, 180, 99, 'first_team');
      INSERT INTO club_bindings (club_id, user_id, user_name, bound_at) VALUES (2, 2, '教练乙', '2026-01-01T00:00:00Z');
    `);
    const replay = await post('/api/admin/results/900/replay-hooks', {}, 'tok-admin', fx.env);
    expect(replay.status).toBe(201);
    const item = ((await replay.json()) as { result: { needsReview: boolean; reviewNote: string | null } }).result;
    expect(item.needsReview).toBe(false);
    const xpRows = sqlAll<{ event_type: string; player_id: number }>(fx.sqlite, "SELECT event_type, player_id FROM growth_events WHERE match_ref = '900'");
    expect(xpRows.map((r) => r.event_type).sort()).toEqual(['goal']); // 只有进球一条（v6.45.0 起无自动出场），不双记

    await post('/api/admin/results/900/replay-hooks', {}, 'tok-admin', fx.env);
    expect(sqlGet<{ n: number }>(fx.sqlite, "SELECT COUNT(*) AS n FROM growth_events WHERE match_ref = '900'")?.n).toBe(1);
    expect(sqlGet<{ n: number }>(fx.sqlite, 'SELECT COUNT(*) AS n FROM notifications')?.n).toBe(0);
  });

  it('没解析到的场次由 retryUnresolvedResults 自动补账：补齐 XP、清标记、幂等不双记（v6.51.6）', async () => {
    const fx = freshEnv();
    seedTournament(fx);
    await bindTournament5(fx);
    // 900 有进球事件，但平台侧还没有俱乐部/球员可解析 ⇒ 确认那刻标人工
    fx.tour.exec(`INSERT INTO player (id, team_id, name) VALUES (21, 2, '哈兰德');
      INSERT INTO match_event (id, match_id, entry_id, player_id, assist_player_id, type, minute) VALUES (1, 900, 12, 21, NULL, 'goal', 10)`);
    expect(await autoConfirmResults(fx.env)).toEqual({ skipped: false, confirmed: 2, flagged: 1, failed: 0 });

    // 数据补齐（fc_id 关联落值后姓名也认得到）⇒ 下一跳自动收敛，不用人工点重放
    fx.sqlite.exec(`
      INSERT INTO clubs (id, name, league_tier, status) VALUES (2, '曼城', 'premier', 'active');
      INSERT INTO players (id, uid, name, club_id, position, age, ca, pa, market_value, status)
        VALUES (31, 'm31', '哈兰德', 2, 'ST', 26, 150, 180, 99, 'first_team');
    `);
    expect(await retryUnresolvedResults(fx.env)).toEqual({ scanned: 1, healed: 1, failed: 0 });
    expect(
      sqlGet<{ needs_review: number; review_note: string | null }>(
        fx.sqlite,
        'SELECT needs_review, review_note FROM result_confirmations WHERE match_id = 900',
      ),
    ).toMatchObject({ needs_review: 0, review_note: null });
    expect(
      sqlAll<{ event_type: string }>(fx.sqlite, "SELECT event_type FROM growth_events WHERE match_ref = '900'").map((r) => r.event_type),
    ).toEqual(['goal']);
    expect(sqlGet<{ growth_xp: number }>(fx.sqlite, 'SELECT growth_xp FROM players WHERE id = 31')?.growth_xp).toBe(0.5);

    // 幂等：账已清 ⇒ 再跑不扫任何场次，也不双记
    expect(await retryUnresolvedResults(fx.env)).toEqual({ scanned: 0, healed: 0, failed: 0 });
    expect(sqlGet<{ n: number }>(fx.sqlite, "SELECT COUNT(*) AS n FROM growth_events WHERE match_ref = '900'")?.n).toBe(1);
  });

  it('一直解析不到：三次后写「已放弃」不再占位；通知类标记不碰（v6.51.6）', async () => {
    const fx = freshEnv();
    seedTournament(fx);
    await bindTournament5(fx);
    fx.tour.exec(`INSERT INTO player (id, team_id, name) VALUES (21, 2, '哈兰德');
      INSERT INTO match_event (id, match_id, entry_id, player_id, assist_player_id, type, minute) VALUES (1, 900, 12, 21, NULL, 'goal', 10)`);
    await autoConfirmResults(fx.env);
    const noteOf = () =>
      sqlGet<{ review_note: string | null }>(fx.sqlite, 'SELECT review_note FROM result_confirmations WHERE match_id = 900')?.review_note ?? '';

    expect(await retryUnresolvedResults(fx.env)).toEqual({ scanned: 1, healed: 0, failed: 1 });
    expect(noteOf()).toContain('自动重试 1 次');
    expect(await retryUnresolvedResults(fx.env)).toEqual({ scanned: 1, healed: 0, failed: 1 });
    expect(noteOf()).toContain('自动重试 2 次');
    expect(await retryUnresolvedResults(fx.env)).toEqual({ scanned: 1, healed: 0, failed: 1 });
    expect(noteOf()).toContain('自动重试已放弃');
    // 到顶后不再占每跳额度（LIKE 过滤掉），残留标记交人工
    expect(await retryUnresolvedResults(fx.env)).toEqual({ scanned: 0, healed: 0, failed: 0 });

    // 通知发送失败要人工补发，重放清不掉 ⇒ 自动补账必须绕开这类标记
    fx.sqlite.exec(
      "UPDATE result_confirmations SET needs_review = 1, review_note = '1 项没解析到（曼城·X）；通知发送失败' WHERE match_id = 900",
    );
    expect(await retryUnresolvedResults(fx.env)).toEqual({ scanned: 0, healed: 0, failed: 0 });
  });
});
