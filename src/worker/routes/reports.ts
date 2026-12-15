// 数据报告读取路由（v6.90.0）：
// - `/api/reports` 公开（guard 限流 + 缓存，只含年度 + 赛事收官，不含球队复盘私有数据）
// - `/api/reports/mine` 登录（教练本 club、admin 全部；不缓存）
// - `/api/reports/tournament/:id`、`/api/reports/annual/:year` 公开
// - `/api/reports/club/:clubId/:tournamentId` 教练本人或 admin（no-store）
import { Hono } from 'hono';
import type { Env } from '../env.ts';
import { HttpError } from '../../lib/http.ts';
import { requireUser } from '../../lib/session.ts';
import { getBoundClub } from '../binding.ts';
import { assertPublicRate, cachedJson, canonicalQuery, waitUntilOf } from '../../lib/guard.ts';
import type {
  AnnualReportPayload,
  ReportDetailResponse,
  ReportListItem,
  ReportListResponse,
  TeamReportPayload,
  TournamentReportPayload,
} from '../../contract/reports.ts';

const app = new Hono<{ Bindings: Env }>();

const REPORT_TTL_MS = 5 * 60_000; // 报告由 cron 5 分钟一跳生成，缓存同频
const NO_STORE = { 'cache-control': 'no-store' };

interface SnapshotRow {
  kind: 'tournament' | 'team' | 'annual';
  scope_key: string;
  year: number;
  tournament_id: number | null;
  title: string;
  generated_at: string;
  payload?: string;
}

function positiveInt(raw: string, label: string): number {
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) throw new HttpError(400, `${label} 不对`);
  return n;
}

/** 年度 / 赛事列表项（href 规则只在 worker 侧维护）。 */
function publicItemOf(row: SnapshotRow): ReportListItem {
  const href = row.kind === 'annual' ? `/reports/annual/${row.year}` : `/reports/tournament/${row.tournament_id}`;
  return { kind: row.kind, scopeKey: row.scope_key, title: row.title, year: row.year, generatedAt: row.generated_at, href };
}

/** team scope_key = `team:<tournamentId>:<tourTeamId>` */
function parseTeamScope(scopeKey: string): { tournamentId: number; tourTeamId: number } | null {
  const parts = scopeKey.split(':');
  if (parts.length !== 3 || parts[0] !== 'team') return null;
  const tournamentId = Number(parts[1]);
  const tourTeamId = Number(parts[2]);
  if (!Number.isInteger(tournamentId) || tournamentId <= 0 || !Number.isInteger(tourTeamId) || tourTeamId <= 0) return null;
  return { tournamentId, tourTeamId };
}

function teamItemOf(row: SnapshotRow, clubId: number): ReportListItem | null {
  const parsed = parseTeamScope(row.scope_key);
  if (!parsed) return null;
  return {
    kind: 'team',
    scopeKey: row.scope_key,
    title: row.title,
    year: row.year,
    generatedAt: row.generated_at,
    href: `/reports/club/${clubId}/${parsed.tournamentId}`,
  };
}

/** AUTH_DB：club_id → tour_team_id 与反向映射（只读）。 */
async function loadTeamClubMaps(env: Env): Promise<{ byClub: Map<number, number>; byTourTeam: Map<number, number> }> {
  const byClub = new Map<number, number>();
  const byTourTeam = new Map<number, number>();
  if (!env.AUTH_DB) return { byClub, byTourTeam };
  const r = await env.AUTH_DB.prepare('SELECT club_id, tour_team_id FROM team WHERE club_id IS NOT NULL')
    .all<{ club_id: number | null; tour_team_id: number | null }>();
  for (const row of r.results) {
    if (row.club_id !== null && row.tour_team_id !== null) {
      byClub.set(row.club_id, row.tour_team_id);
      byTourTeam.set(row.tour_team_id, row.club_id);
    }
  }
  return { byClub, byTourTeam };
}

// 公开报告列表：年度 + 赛事收官（不含 team）
app.get('/reports', async (c) => {
  assertPublicRate(c, 'reports');
  const data = await cachedJson<ReportListResponse>(
    `reports:list:${canonicalQuery(c.req.url)}`,
    REPORT_TTL_MS,
    async () => {
      const rows = await c.env.DB.prepare(
        `SELECT kind, scope_key, year, tournament_id, title, generated_at
         FROM report_snapshots WHERE kind IN ('annual', 'tournament')
         ORDER BY year DESC, generated_at DESC, id DESC LIMIT 200`,
      ).all<SnapshotRow>();
      return { items: rows.results.map(publicItemOf) };
    },
    { scope: 'reports', env: c.env, ctx: waitUntilOf(c) },
  );
  return c.json<ReportListResponse>(data);
});

// 我的球队复盘列表：登录后按角色过滤（admin 全部 / coach 本 club），不缓存
app.get('/reports/mine', async (c) => {
  const user = await requireUser(c.env, c.req.raw);
  if (user.role === 'viewer') return c.json<ReportListResponse>({ items: [] }, 200, NO_STORE);
  const rows = await c.env.DB.prepare(
    `SELECT kind, scope_key, year, tournament_id, title, generated_at
     FROM report_snapshots WHERE kind = 'team' ORDER BY year DESC, generated_at DESC, id DESC LIMIT 200`,
  ).all<SnapshotRow>();
  const maps = await loadTeamClubMaps(c.env);
  let items: ReportListItem[] = [];
  if (user.role === 'admin') {
    items = rows.results.flatMap((row) => {
      const parsed = parseTeamScope(row.scope_key);
      if (!parsed) return [];
      const clubId = maps.byTourTeam.get(parsed.tourTeamId);
      if (clubId === undefined) return [];
      const item = teamItemOf(row, clubId);
      return item ? [item] : [];
    });
  } else {
    const bound = await getBoundClub(c.env, user.id, c.req.raw);
    const tourTeamId = bound ? maps.byClub.get(bound.id) : undefined;
    if (bound && tourTeamId !== undefined) {
      items = rows.results.flatMap((row) => {
        const parsed = parseTeamScope(row.scope_key);
        if (!parsed || parsed.tourTeamId !== tourTeamId) return [];
        const item = teamItemOf(row, bound.id);
        return item ? [item] : [];
      });
    }
  }
  return c.json<ReportListResponse>({ items }, 200, NO_STORE);
});

async function loadSnapshot(env: Env, kind: SnapshotRow['kind'], scopeKey: string): Promise<ReportDetailResponse<unknown>> {
  const row = await env.DB.prepare(
    `SELECT payload, generated_at FROM report_snapshots WHERE kind = ? AND scope_key = ?`,
  )
    .bind(kind, scopeKey)
    .first<{ payload: string; generated_at: string }>();
  if (!row) throw new HttpError(404, '报告尚未生成');
  let payload: unknown;
  try {
    payload = JSON.parse(row.payload);
  } catch {
    throw new HttpError(500, '报告数据损坏');
  }
  return { generatedAt: row.generated_at, payload };
}

// 赛事收官报告（公开）
app.get('/reports/tournament/:id', async (c) => {
  const id = positiveInt(c.req.param('id'), '赛事 id');
  assertPublicRate(c, 'reports');
  const data = await cachedJson<ReportDetailResponse<TournamentReportPayload>>(
    `reports:tournament:${id}`,
    REPORT_TTL_MS,
    async () => (await loadSnapshot(c.env, 'tournament', `tournament:${id}`)) as ReportDetailResponse<TournamentReportPayload>,
    { scope: 'reports', env: c.env, ctx: waitUntilOf(c) },
  );
  return c.json<ReportDetailResponse<TournamentReportPayload>>(data);
});

// 年度报告（公开）
app.get('/reports/annual/:year', async (c) => {
  const year = positiveInt(c.req.param('year'), '年份');
  assertPublicRate(c, 'reports');
  const data = await cachedJson<ReportDetailResponse<AnnualReportPayload>>(
    `reports:annual:${year}`,
    REPORT_TTL_MS,
    async () => (await loadSnapshot(c.env, 'annual', `annual:${year}`)) as ReportDetailResponse<AnnualReportPayload>,
    { scope: 'reports', env: c.env, ctx: waitUntilOf(c) },
  );
  return c.json<ReportDetailResponse<AnnualReportPayload>>(data);
});

// 球队赛季复盘（教练本人或 admin；私有数据不缓存）
app.get('/reports/club/:clubId/:tournamentId', async (c) => {
  const clubId = positiveInt(c.req.param('clubId'), '俱乐部 id');
  const tournamentId = positiveInt(c.req.param('tournamentId'), '赛事 id');
  const user = await requireUser(c.env, c.req.raw);
  if (user.role !== 'admin') {
    const bound = await getBoundClub(c.env, user.id, c.req.raw);
    if (!bound || bound.id !== clubId) throw new HttpError(403, '只能查看本俱乐部的球队报告');
  }
  const maps = await loadTeamClubMaps(c.env);
  const tourTeamId = maps.byClub.get(clubId);
  if (tourTeamId === undefined) throw new HttpError(404, '报告尚未生成');
  const data = (await loadSnapshot(c.env, 'team', `team:${tournamentId}:${tourTeamId}`)) as ReportDetailResponse<TeamReportPayload>;
  return c.json<ReportDetailResponse<TeamReportPayload>>(data, 200, NO_STORE);
});

export default app;
