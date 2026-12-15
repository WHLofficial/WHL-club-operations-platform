import { Hono } from 'hono';
import { deleteCookie, getCookie } from 'hono/cookie';
import { sentry, withMonitor } from '@sentry/hono/cloudflare';
import type { Env } from './env.ts';
import { HttpError } from '../lib/http.ts';
import { assertCronKey, purgePublicCaches, waitUntilOf } from '../lib/guard.ts';
import { scopesForWritePath } from '../lib/cache-policy.ts';
import { getAuthUser, isOidc, isStaleOidcSession } from '../lib/session.ts';
import { OIDC_PROBE_COOKIE, OIDC_SESSION_COOKIE } from '../lib/oidc.ts';
import clubsRoutes from './routes/clubs.ts';
import playersRoutes, { countPlayers } from './routes/players.ts';
import registrationRoutes from './routes/registration.ts';
import seasonsRoutes from './routes/seasons.ts';
import marketRoutes from './routes/market.ts';
// 转会台汇总（v6.73.0 期 B）：导航角标 / 桌内待办条的轻量计数；期 C 的 transfer-panel 也落这里
import deskRoutes from './routes/desk.ts';
import offersRoutes from './routes/offers.ts';
import transfersRoutes from './routes/transfers.ts';
import negotiationRoutes from './routes/negotiations.ts';
import contractDemandRoutes from './routes/contract-demands.ts';
import growthRoutes from './routes/growth.ts';
import shopRoutes from './routes/shop.ts';
import squadsRoutes from './routes/squads.ts';
import fixturesRoutes from './routes/fixtures.ts';
import notificationsRoutes from './routes/notifications.ts';
import reportsRoutes from './routes/reports.ts';
import adminRoutes from './routes/admin/index.ts';
import authRoutes from './routes/auth.ts';
import mediaRoutes from './routes/media.ts';
import internalRoutes from './routes/internal.ts';
import { settleOverdue, type SettleSummary } from './market-settle.ts';
// 关窗冻结闸（v6.88.0 B1）：closing 期间普通非 GET/HEAD 写一律 409 window_closing
import { windowClosingGuard } from './window-guard.ts';
import { dispatchPendingNotifications } from './notify.ts';
import { autoConfirmResults, retryUnresolvedResults, type XpRetrySummary } from './results.ts';
import { expirePendingEvents, type EventTickResult } from './event-ops.ts';
import { expireDemands, ensureCurrentWindowDemands, type DemandTickResult, type TriggerDemandResult } from './demand-ops.ts';
import { runExpiryTick, type ExpirySummary } from './expiry-ops.ts';
import { openReservedPromotions } from './promotion.ts';
import { runVenueReminderTick } from './venue-reminders.ts';
import { runReportTick } from './reports/tick.ts';
import opsRoutes from './routes/ops-schedule.ts';

const app = new Hono<{ Bindings: Env }>();

// v6.1.1：cron 兜底入口必须在 sentry() **之前**挂到 app 上——withSentry 插桩时检查对象上
// 是否已有 fetch/scheduled 属性，后挂的插桩不到（scheduledTick 是函数声明，提升可用）。
Object.assign(app, { scheduled: scheduledTick });

// v6.1.1：Sentry 错误追踪。挂点必须早于一切中间件与路由。DSN 未配 = SDK 不初始化
// （完全旁路，本地与测试零网络）；默认过滤（defaultShouldHandleError）：带 status 的
// 3xx/4xx 业务错误（HttpError）不上报，其余（D1 配额类、TypeError 等非 HttpError）全收；
// 敏感字段（auth/password 等）走内置 denylist。tracesSampleRate=0 ⇒ errors-only；
// release 由 CF_VERSION_METADATA 绑定自动带出部署版本 ID。
app.use(
  sentry(app, (env) => ({
    dsn: env.SENTRY_DSN,
    environment: env.SENTRY_ENVIRONMENT ?? 'production',
    sampleRate: 1,
    tracesSampleRate: 0,
  })),
);

// 关窗冻结闸（v6.88.0 B1）：窗口进入 closing 后、落 closed 前，普通业务写必须挡住——否则
// close_all 在结算「窗口内」事实时，并发写仍在制造新事实（工资/主场/忠诚/体检口径漂移）。
// 挂在路由之前；非 GET/HEAD 且路径不在豁免子树时查 season_windows 有没有 closing 行（部分
// 索引点查，常数级），是则 409 { error, code: 'window_closing' }。GET/HEAD 与豁免路径不触达 D1。
// 豁免：/api/admin（管理员处理审核队列/谈判——否则 pending_review 没法消化，窗口卡死 closing）、
// /api/internal（机器回调）、/api/auth（登录）、/api/media（媒体上传）。
// 已知过渡面（随 docs 登记）：读触发的 settleOverdue 写不在 B1 冻结面（读端点照旧可触发惰性结算）。
app.use('/api/*', windowClosingGuard());

// 公开读缓存的中心化失效挂钩（v3.2.0）：**必须注册在路由之前**——Hono 的 compose 里路由
// 返回响应就结束链路，注册在后面的中间件根本不会执行。
// 不在 27 个含写语句的文件里逐个接 purge：散接必漏，而漏接的代价是「列表最长陈旧 1h、
// 名册/目录 24h」（兜底 TTL 自愈，有界但不新鲜）。判据只看「非 GET/HEAD + 响应 2xx +
// 路径前缀命中」，宁可多 purge（一次 KV 写）不可漏；失败/非 2xx 的写没改数据，不 purge。
app.use('/api/*', async (c, next) => {
  await next();
  if (c.req.method === 'GET' || c.req.method === 'HEAD') return;
  if (c.res.status < 200 || c.res.status >= 300) return;
  if (scopesForWritePath(new URL(c.req.url).pathname).length === 0) return;
  const task = purgePublicCaches(c.env).catch(() => {});
  const ctx = waitUntilOf(c);
  if (ctx) ctx.waitUntil(task);
  else await task;
});

// v6.69.0：图标子树走 Worker（wrangler.jsonc 的 run_worker_first 同步扩了 /assets/icons/*）。
// 静态资源绑定在 SPA 模式下会把「文件不存在」也答成 200 text/html —— <img> 解码失败只是静默坏图，
// 而 /assets/* 又带 immutable 一年缓存，错判会被长期记住。这里只把「命中 SPA 回落」的请求改判 404；
// 真文件原样透传，_headers 的缓存头不受影响。页面深链的回落不放宽也不收紧。
app.get('/assets/icons/*', async (c) => {
  const res = await c.env.ASSETS.fetch(c.req.raw);
  const type = res.headers.get('content-type') ?? '';
  // 404 也显式 no-store：将来补图后不能被浏览器/中间层记成「这个路径永远没有」
  if (type.includes('text/html')) return c.body(null, 404, { 'cache-control': 'no-store' });
  return res;
});

app.route('/api', clubsRoutes);
app.route('/api', playersRoutes);
app.route('/api', registrationRoutes);
app.route('/api', seasonsRoutes);
app.route('/api', marketRoutes);
// 转会台汇总（v6.73.0 期 B）：单独成文件，避免 market.ts 继续膨胀
app.route('/api', deskRoutes);
// 报价 / 议价（v6.3.0）：全部私有端点；同意即挂牌走 /api/offers 写路径，写路径 purge 已在 cache-policy 登记
app.route('/api', offersRoutes);
app.route('/api', transfersRoutes);
app.route('/api/negotiations', negotiationRoutes);
// 闹涨薪收件箱与终局（v6.54.0）：教练端合同谈判区「球员要求」的数据面，全私有端点
app.route('/api', contractDemandRoutes);
app.route('/api', growthRoutes);
// 消费中心教练端（v6.26.0）：目录 / 我的工单 / 提交工单（提交即扣费）
app.route('/api', shopRoutes);
// 全平台一线队名册（v5.0.0）：赛事系统拉取同步的契约面，只读
app.route('/api', squadsRoutes);
// 场次天气/球场/上座公开只读面（v6.15.0）：预留向赛事平台展示的契约接口
app.route('/api', fixturesRoutes);
app.route('/api', notificationsRoutes);
// 数据报告中心（v6.90.0）：公开列表/详情 + 私有球队复盘
app.route('/api', reportsRoutes);
app.route('/api', authRoutes);
// 媒体读取（v3.4.0）：镜像比赛系统的公开媒体路由，只读不写、不碰 D1（队徽/封面图同源取）
app.route('/api/media', mediaRoutes);
// 运营时刻表只读（v6.49.0）：教练侧与匿名访客都要看「这个操作现在开着吗」，不鉴权
app.route('/api', opsRoutes);
app.route('/api/admin', adminRoutes);
// 机器通道入站（v6.1.0）：赛事系统建队推过来建俱乐部行。不走会话，只认 HMAC 签名；
// 未配 TEAM_SYNC_SECRET 一律 503。写路径已在 cache-policy 登记（否则公开目录最长陈旧 24h）。
app.route('/api/internal', internalRoutes);

app.onError((err, c) => {
  if (err instanceof HttpError) {
    const body: Record<string, string> = { error: err.message };
    if (err.code) body.code = err.code;
    return new Response(JSON.stringify(body), {
      status: err.status,
      headers: { 'content-type': 'application/json; charset=UTF-8' },
    });
  }
  console.error('[api] 未处理错误:', err);
  return c.json({ error: '服务器出了点问题，请稍后再试' }, 500);
});

// 三资源可达性（附录 A）：D1 平台库 / TOUR_DB / 共享 KV
app.get('/api/health', async (c) => {
  const checks: Record<string, 'ok' | 'error'> = {};
  try {
    await c.env.DB.prepare('SELECT 1 FROM sqlite_schema LIMIT 1').first();
    checks.d1 = 'ok';
  } catch {
    checks.d1 = 'error';
  }
  try {
    await c.env.TOUR_DB.prepare('SELECT id FROM user LIMIT 1').first();
    checks.tour_db = 'ok';
  } catch {
    checks.tour_db = 'error';
  }
  try {
    await c.env.SESSION_KV.get('health:ping');
    checks.kv = 'ok';
  } catch {
    checks.kv = 'error';
  }
  const ok = Object.values(checks).every((v) => v === 'ok');
  return c.json({ ok, checks }, ok ? 200 : 503);
});

// 登录态（附录 A）：user=null 即未登录；must_change_pw 照常返回此人，由前端引导改密。
// authMode 告知前端登录入口走哪条路（oidc=认证中心 /auth/login，shared=跳赛事系统）；
// authHome 是认证中心地址（改密横幅直链用），兼容模式为 null。
// syncProbe：匿名 + oidc 模式 + 不在探测冷却期 → 前端自动跳 /api/auth/sync 无感同步登录态
// （进站即探测；SPA 页面请求直达静态资源，探测只能由前端发起，冷却标记防循环）
app.get('/api/me', async (c) => {
  const user = await getAuthUser(c.env, c.req.raw);
  const probeCooling = Boolean(getCookie(c, OIDC_PROBE_COOKIE));
  // stale 会话 cookie（行已撤销/过期）：顺手清掉，浏览器侧同步瘦身
  if (!user && (await isStaleOidcSession(c.env, c.req.raw))) {
    deleteCookie(c, OIDC_SESSION_COOKIE, { path: '/', secure: true });
  }
  return c.json({
    user,
    authMode: isOidc(c.env) ? 'oidc' : 'shared',
    authHome: isOidc(c.env) ? c.env.OIDC_ISSUER : null,
    syncProbe: !user && isOidc(c.env) && !probeCooling ? true : undefined,
  });
});

// 手动触发惰性结算（附录 A 内部端点）：X-Cron-Key 对不上 403；本地未配 secret 时放行便于联调
app.post('/api/cron/tick', async (c) => {
  assertCronKey(c);
  return c.json(await runSettleTick(c.env));
});

// 内部计数端点（v3.2.0）：公开列表去掉 total 后（每次请求多跑一条 18,763 行的整表 COUNT），
// 这个口径留给运维/对账。守卫比 tick 更严——**未配 CRON_KEY 就拒绝**，且只认 X-Cron-Key 头
// （GET 带 ?key= 会把密钥写进访问日志）：这个端点每次调用都是整表 COUNT，放行等于公开一个读放大器。
// 不进公开缓存、不挂公开限流。生产已于 2026-09-22 配好 CRON_KEY（此前 tick 是 fail-open 的）。
app.get('/api/cron/players-count', async (c) => {
  assertCronKey(c, { allowUnset: false, queryKey: false });
  return c.json({ count: await countPlayers(c) });
});

// v6.1.1：Sentry 上报验证探针（守卫与 tick 同款 fail-open：生产配了 CRON_KEY 即受保护）。
// 真实抛一个非 HttpError ⇒ 同时压两条路径：onError 回 500 JSON + Sentry 捕获（非 HttpError
// 无 status ⇒ 默认过滤放行）。仅用于部署后核对「Sentry 控制台能看到事件」，平时无人调用。
app.post('/api/cron/sentry-probe', (c) => {
  assertCronKey(c);
  throw new Error('sentry-probe：故意抛出的验证异常（v6.1.1）');
});

app.notFound((c) => c.json({ error: '接口不存在' }, 404));

export { app };

// 惰性结算统一入口（§6.5）：cron 与手动 tick 共用；幂等可重入。
// origin 一律 'cron_tick'：两条入口都是机器触发（定时 cron / X-Cron-Key 手动 tick），没有人类行为人。
// v6.12.0（D3）：兜底与通知补发各自 try/catch 隔离、兜底挪到通知之后——某一环挂了（典型：迁移
// 未 apply 时 expirePendingEvents 引用新列抛 SQL 错）只影响那一环，不再连坐整个 tick 停摆。
// 失败环节在返回值里标 error 供手动 tick 排查；tickChanged 不看 error（未执行 ≠ 变更）。
async function runSettleTick(env: Env) {
  const summary = await settleOverdue(env, { origin: 'cron_tick' });
  // 赛果自动确认（v2.7.0）：完赛场次逐场入档，异常标人工；开关/上限在 results.ts
  const autoResults = await autoConfirmResults(env);
  // 没解析到的场次自动补账（v6.51.6）：确认那刻认不到球员的场（典型：fc_id 关联尚未落值）
  // 一直挂着「N 项没解析到」而永不补 XP，这里按场重放钩子补齐；幂等可重入，
  // 连续 3 次仍没解析到的写「自动重试已放弃」不再占用额度。
  const xpRetry = await retryUnresolvedResults(env);
  // 档期关窗提醒（v6.53.0 §6.2）：只给「本窗还有空档」的活跃队发一条 venue_slot_reminder，
  // 去重靠 season_windows.venue_reminder_at。只写 notifications 与那一列 ⇒ **不进 tickChanged**
  // （否则只发提醒也会白 purge 一次公开缓存）。整段吞错，绝不阻断结算。
  let venueReminder: Awaited<ReturnType<typeof runVenueReminderTick>> | { error: string };
  try {
    venueReminder = await runVenueReminderTick(env);
  } catch (err) {
    venueReminder = { error: err instanceof Error ? err.message : String(err) };
  }
  // bot 通知重试（§12）：失败留 pending，下轮再投
  const notify = await dispatchPendingNotifications(env);
  // 选择型事件兜底（v6.11.0，D2）：超时未选按净额最差结算 + 距时限 24h 提醒（D3 起在通知之后跑）
  let events: Awaited<ReturnType<typeof expirePendingEvents>> | { error: string };
  try {
    events = await expirePendingEvents(env);
  } catch (err) {
    events = { error: err instanceof Error ? err.message : String(err) };
  }
  // 闹涨薪生成幂等补跑（v6.54.0 步骤 8，设计 §8）：**当前窗还没有 demand 行**时才跑生成批——
  // 开窗成功路径已跑过一次（window-machine.openWindow），这里兜「生成批当时失败/进程中断」
  // 与「窗在旧版本代码下开的」两种漏网。已有行直接返回 null，稳态零额外查询开销。
  // 先在到期兜底之前跑：补生成的行同样要吃 expireDemands 的 TTL/关窗截止口径。
  // 不进 tickChanged：生成只写 contract_demands + notifications，不在公开缓存 scope 里。
  let demandEnsure: TriggerDemandResult | null | { error: string };
  try {
    demandEnsure = await ensureCurrentWindowDemands(env, { origin: 'cron_tick' });
  } catch (err) {
    demandEnsure = { error: err instanceof Error ? err.message : String(err) };
  }
  // 闹涨薪到期兜底（v6.54.0 步骤 5，设计 §8/§11.1）：TTL 到点置 expired（段内第 2 次终局
  // 升档走直拒三件套）+ 24h 截止提醒（reminded_at 一次性闸）。与 v6.12.0 的纪律一致：
  // 放在通知补发之后、各自 try/catch——迁移未 apply 时只坏这一环，不连坐整个 tick。
  // 不进 tickChanged：expireDemands 只写 contract_demands / transfer_requests / pending，
  // 都不在公开缓存 scope 里（球员/俱乐部公开载荷不读这三张表），算进来会白 purge。
  let demands: DemandTickResult | { error: string };
  try {
    demands = await expireDemands(env);
  } catch (err) {
    demands = { error: err instanceof Error ? err.message : String(err) };
  }
  // 统一到期引擎（v6.49.0）：报价回合时限 / 签约谈判静默超时 / 运营时刻表到点收口在途。
  // 引擎内部每个适配器各自 try/catch，一个坏不影响其余（与上面 events 同纪律）。
  let expiry: Awaited<ReturnType<typeof runExpiryTick>> | { error: string };
  try {
    expiry = await runExpiryTick(env, 'cron_tick');
  } catch (err) {
    expiry = { error: err instanceof Error ? err.message : String(err) };
  }
  // v6.64.4 上调预约开会兜底：练满预约与「建单、开会两批之间崩溃」的孤儿，闸开即开会。
  // 只写 transfers / negotiation_sessions / notifications（球员归属与状态不变）⇒ 不进 tickChanged。
  let promotionReservations: number | { error: string };
  try {
    promotionReservations = await openReservedPromotions(env, 'cron_tick');
  } catch (err) {
    promotionReservations = { error: err instanceof Error ? err.message : String(err) };
  }
  return { ok: true, ...summary, autoResults, xpRetry, venueReminder, events, demandEnsure, demands, notify, expiry, promotionReservations };
}

// tick 是否真的动了**公开数据**（v3.2.0 的 purge 判据）：只看 settleOverdue 的
// {settled,delisted,voided,notesUpdated,healed}——挂牌结算会写 contracts / players.club_id，
// 正是列表的合同列与名册的俱乐部归属。**刻意不看 notify 与 autoResults**：前者只写 notifications、
// 后者只写 result_confirmations，都不在公开 scope 里，算进来会让每个 tick 都可能白 purge 一次，
// 而每次 purge 之后第一个名册请求就要全表扫 18301 行（288 次/天 ≈ 527 万行，单这一项就吃掉免费档）。
// tick 每 5 分钟一次、空跑占多数，空跑还 purge 等于白付一次 KV 写并让名册重新全表扫。
// v6.11.0 加 events.expired：超时兜底会落效果（死忠/影响力/建设券…），公开目录里能看到这些列；
// reminded 只写 notifications 与 event_occurrences.reminded_at，不算进来。
// v6.49.0 加 expiry.closed：到期收口会改 offers/fund_holds/listings/players/transfers（公开目录看得到
// 归属与挂牌状态）；reminded 只写 notifications 与 reminded_at，不算进来。
// v6.51.6 加 xpRetry.healed：补账会写 players.growth_xp，而 growthXp 就在公开球员载荷里 ⇒ 真要 purge；
// 只有真补到账的 tick 才付这次 KV 写，稳态（无欠账）恒为 0。
function tickChanged(
  summary: SettleSummary,
  events: EventTickResult,
  expiry: ExpirySummary | { error: string },
  xpRetry: XpRetrySummary,
): boolean {
  return (
    summary.settled > 0 ||
    summary.delisted > 0 ||
    summary.voided > 0 ||
    summary.notesUpdated > 0 ||
    summary.healed > 0 ||
    events.expired > 0 ||
    xpRetry.healed > 0 ||
    ('closed' in expiry && expiry.closed > 0)
  );
}

// v6.1.1：cron 兜底入口（wrangler.jsonc triggers */5）。**await 而非 ctx.waitUntil**：
// withSentry 的 scheduled 包装只 await 函数体本体——waitUntil 里的后台拒绝既躲过它的
// captureException 也躲过收尾 flush（事件会丢）；await 让整个 tick 处于插桩上下文内
// （5 分钟一跳、tick 秒级，不亏）。withMonitor 附带 check-in 监控（Sentry Crons：漏跑/
// 超时可见；免费档若不含 crons，check-in 被静默丢弃，错误上报不受影响）。tick 抛错
// 无需手动 captureException——外层包装器（instrumentScheduled）已捕获并收尾 flush，
// 手动再发一遍只会产出重复事件白耗免费额度。
// 回滚 = 撤 sentry 中间件与 nodejs_compat、本函数还原 waitUntil 版。
async function scheduledTick(_event: unknown, env: Env, _ctx: { waitUntil(p: Promise<unknown>): void }) {
  await withMonitor(
    'club-settle-tick',
    async () => {
      const tick = await runSettleTick(env);
      // v6.90.0 数据报告中心：独立 try/catch，失败不阻塞结算也不触发公开缓存 purge
      await runReportTick(env);
      if (!('expired' in tick.events) || !tickChanged(tick, tick.events, tick.expiry, tick.xpRetry)) return;
      await purgePublicCaches(env).catch(() => {});
    },
    { schedule: { type: 'crontab', value: '*/5 * * * *' }, checkinMargin: 2, maxRuntime: 5 },
  );
}

// 默认导出即 app 本体（scheduled 已 Object.assign 上去、fetch 已被 withSentry 原地包装）
export default app;

// 测试可见（v6.53.0 §6.2 第 7 条）：tickChanged 的判据必须不含 venueReminder——
// 只发档期提醒不能触发公开缓存 purge。runSettleTick 是私有函数，这里只把判据露出来锁住契约。
export { tickChanged };
