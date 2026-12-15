# 数据报告中心 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** club 平台自动生成并在「报告中心」展示赛事收官、球队赛季复盘、自然年年度报告三类快照报告，预留站内信弹窗通道（本期不生效）。

**Architecture:** cron tick（`runReportTick`，紧随 `runSettleTick` 之后独立 try/catch）从 TOUR_DB/AUTH_DB 只读加载赛事数据，由 `src/core/reports/` 的纯函数 builder 算出 payload，写入 club 库 `report_snapshots`（`scope_key` 唯一、`fingerprint` 幂等）；公开与私有路由只读快照；站内信新增 `report` 类目与三模板，`NotifyMeta.popup` 字段与 `GET /api/notifications/popup` 把弹窗机制备好但默认没有 high 模板。

**Tech Stack:** Cloudflare Worker + Hono + D1（club 可写 / TOUR_DB、AUTH_DB 只读）+ React 19 SPA + TanStack Query + vitest（node:sqlite 模拟 D1，前端 jsdom）。无新增依赖，长图用原生 canvas。

**Spec:** `docs/superpowers/specs/2026-12-14-data-report-center-design.md`
**Test plan:** `docs/test-plans/v6.90.0-data-report-center.md`（用例编号 RPT/RT/API/NTF/UI/SMK 为本计划引用锚点）

## Global Constraints

- 只有 `env.DB` 可写；TOUR_DB、AUTH_DB 一律只读，不能跨库 JOIN。
- 契约类型唯一真源 `src/contract/reports.ts`；worker 响应必须 `c.json<契约型>` 锚定，禁止 `as` / `any` / `ts-ignore` 绕过。
- 新迁移必须追加进 `tests/d1.ts` 的 `MIGRATION_FILES`（当前末号 `0097`，本计划新增 `0098_report_snapshots.sql`）。
- 公开 GET 走 `src/lib/guard.ts`（`assertPublicRate` + `cachedJson`）；`/api/reports/mine` 与 `/api/reports/club/*` 走会话鉴权且 `Cache-Control: no-store`。
- `src/core/notify-meta.ts` 必须保持零 import（`tests/core-zero-import.test.ts` 守卫），模板集合与 `src/worker/notify.ts` 的 `renderNotification` case 双向相等（`src/core/notify-meta.test.ts` 守卫）。
- 报告只读：不做页面调参/评分/成就；不改赛事系统单场战报。
- 提交信息中文 `type(scope): 说明`；docs/ 只本地 commit（`git add -f`），不 push、不 deploy。
- 版本号 6.90.0；完成后更新 `ROADMAP.md`、`CHANGELOG.md` 与测试计划 §9。

## Review Focus

1. 两回合决赛/季军赛的冠军判定：总比分（次回合主队视角）+ 次回合点球，判不出时留空而不是猜一个队（RPT-02b）。
2. 赛事进行中（status='running'）但现有比赛恰好都完赛：不得生成「假收官」报告或通知（RT-01）。
3. 只改事件行（射手/助攻/牌型/乌龙）而不碰任何时间戳：下一 tick 必须重算 payload（RT-07）。
4. 首次上线回填：历史绑定赛事要全部静默生成（notified_at 有值、notifications 零新增），且首 tick 某赛事失败时下 tick 仍保持静默（RT-03、RT-11）。
5. 历史赛事 `finished_at` 全空：归年回退 `created_at`，年度报告不崩且 `coverage.tournamentsWithoutDates` 如实标注（RPT-06）。

---

## 文件结构（先定边界）

| 文件 | 职责 |
|---|---|
| `src/contract/reports.ts` | 三类 payload、列表项、详情响应、弹窗项 |
| `src/core/reports/types.ts` | builder 的输入形状（TournamentBundle 等，worker 侧内部） |
| `src/core/reports/shared.ts` | 共享纯函数：两回合晋级、比分文案、归年、TeamRef |
| `src/core/reports/tournament.ts` | 赛事收官报告 builder |
| `src/core/reports/team.ts` | 球队复盘 builder（含 narrative） |
| `src/core/reports/annual.ts` | 年度报告 builder |
| `src/worker/reports/load.ts` | TOUR_DB/AUTH_DB 只读加载 → TournamentBundle |
| `src/worker/reports/fingerprint.ts` | 事件+比分指纹 |
| `src/worker/reports/tick.ts` | `runReportTick`：扫描、upsert、静默、通知 |
| `src/worker/reports/notify.ts` | 教练/俱乐部/广播三档通知写入 |
| `src/worker/routes/reports.ts` | 5 个路由 |
| `src/worker/notify-popup.ts` | 弹窗候选查询 |
| `web/src/lib/reportQueries.ts` | 前端 TanStack Query hooks |
| `web/src/pages/reports/*.tsx` | 报告中心 + 三详情页 |
| `web/src/lib/report-image.ts` | canvas 长图 |
| `web/src/components/NotificationPopup.tsx` | 弹窗壳（本期恒不弹） |

---

### Task 1: 契约 + 迁移 + 测试基建

**Files:**
- Create: `src/contract/reports.ts`
- Create: `src/db/migrations/0098_report_snapshots.sql`
- Modify: `tests/d1.ts`（MIGRATION_FILES 追加 0098）
- Test: `tests/reports-schema.test.ts`

**Interfaces:**
- Produces（后续任务依赖，签名逐字固定）：
  ```ts
  export type ReportKind = 'tournament' | 'team' | 'annual';
  export interface TeamRef { teamId: number; name: string; clubId: number | null }
  export interface PlayerStat { playerId: number; name: string; teamName: string | null; goals: number; assists: number; matches: number }
  export interface ReportListItem { kind: ReportKind; scopeKey: string; title: string; year: number; generatedAt: string; href: string }
  export interface ReportListResponse { items: ReportListItem[] }
  export interface ReportDetailResponse<T> { generatedAt: string; payload: T }
  export interface ReportPopupItem { id: number; template: string; text: string; ref: { type: string; id: number } | null; createdAt: string }
  export interface ReportPopupResponse { item: ReportPopupItem | null }
  ```
  `TournamentReportPayload`、`TeamReportPayload`、`AnnualReportPayload` 逐字段照抄 spec §6.1–§6.3（含 `schemaVersion: 1`），额外字段只允许 `team.report.record` 的四键 `Record` 形状 `{ played: number; won: number; drawn: number; lost: number; gf: number; ga: number; gd: number }`。

- [ ] **Step 1: 写会失败的测试** `tests/reports-schema.test.ts`
  - 建全量迁移库，断言 `report_snapshots` 与 `report_meta` 存在；
  - 插入两条相同 `(kind, scope_key)` 的 `INSERT ... ON CONFLICT(kind, scope_key) DO UPDATE` 后只有 1 行且 payload 为后者；
  - 断言 `kind` CHECK 拒绝 `'foo'`。
- [ ] **Step 2: 运行确认失败**（表不存在）：`npx vitest run tests/reports-schema.test.ts`
- [ ] **Step 3: 实现**
  - 迁移照 spec §4 的建表 SQL 原样写（`report_snapshots` + `idx_report_kind_year` + `report_meta`）。
  - `tests/d1.ts` 的 MIGRATION_FILES 数组末尾加 `'0098_report_snapshots.sql'`（保持既有字符串排序风格）。
  - `src/contract/reports.ts` 写全类型；文件首注释注明「真源，worker c.json 锚定、web 只 re-export」。
- [ ] **Step 4: 通过** `npx vitest run tests/reports-schema.test.ts` → PASS。
- [ ] **Step 5: 提交** `git add src/contract/reports.ts src/db/migrations/0098_report_snapshots.sql tests/d1.ts tests/reports-schema.test.ts && git commit -m "feat(reports): 报告快照表与跨端契约类型"`

---

### Task 2: 赛事收官报告 builder

**Files:**
- Create: `src/core/reports/types.ts`、`src/core/reports/shared.ts`、`src/core/reports/tournament.ts`
- Test: `tests/reports-core.test.ts`、`tests/reports-fixtures.ts`

**Interfaces:**
- Consumes：`src/contract/reports.ts` 的 `TournamentReportPayload` 等。
- Produces：
  ```ts
  // types.ts
  export interface StageRow { id: number; kind: string; sortOrder: number; name: string | null; configJson: string | null }
  export interface TeamRow { id: number; name: string; clubId: number | null }
  export interface EntryRow { id: number; teamId: number; seed: number | null; groupId: number | null }
  export interface MatchRow { id: number; stageId: number; round: number; slot: number; leg: number | null; status: string; homeEntryId: number | null; awayEntryId: number | null; winnerEntryId: number | null; scoreHome: number | null; scoreAway: number | null; penHome: number | null; penAway: number | null; walkoverSide: string | null; note: string | null; finishedAt: string | null; createdAt: string }
  export interface EventRow { id: number; matchId: number; entryId: number; playerId: number | null; assistPlayerId: number | null; type: string; minute: number | null }
  export interface InjuryRow { teamId: number; playerName: string; injuryName: string; matchesOut: number }
  export interface TournamentBundle { tournament: { id: number; name: string; status: string; createdAt: string }; stages: StageRow[]; teams: Map<number, TeamRow>; entries: EntryRow[]; players: Map<number, { id: number; name: string }>; matches: MatchRow[]; events: EventRow[]; injuries: InjuryRow[] }
  // shared.ts
  export function tieWinner(matches: MatchRow[]): number | null   // 返回获胜方 entryId
  export function tournamentYear(bundle: TournamentBundle): { year: number; fallback: boolean }
  export function teamRef(teamId: number, teams: Map<number, TeamRow>): TeamRef
  // tournament.ts
  export function buildTournamentReport(bundle: TournamentBundle): TournamentReportPayload
  ```
- 口径（逐条钉死）：
  - 统计只取主赛（`kind IN ('group','elim')` 中 `sortOrder` 最小者）；`kind === 'qualifier'` 不参与任何领奖台/数字；其余非主赛 stage 进 `streams[]`（冠军/亚军按该 stage 最后一轮决出，`name` 取 `stage.name ?? \`阶段 ${sortOrder}\``）。
  - 决赛：主赛 elim stage 中 `note !== '季军赛'`、`round` 最大、已 `finished` 的那组同 `(round,slot)` 场次；冠军/亚军由 `tieWinner` 判。季军：同 stage 中 `note === '季军赛'` 且 finished 的组，胜方进 `third`。
  - 主赛纯循环（无 elim stage）：按积分榜（3/1/0，同分净胜球→进球→种子/队 id 升序）取前三。
  - `tieWinner`：单场取 `winnerEntryId`；两回合（同 `slot` leg1+leg2）总比分 = `leg2.scoreHome + leg1.scoreAway : leg2.scoreAway + leg1.scoreHome`，平看 leg2 点球，仍平或判不出返回 `null`。
  - 统计：`pen_goal` 不计进球/助攻；`own_goal` 进球记对方队；`assistPlayerId` 只在 `type === 'goal'` 计助攻；`note === '轮空'` 的场不计 matches；红牌 = `red` + `red_2y`。`numbers`/`roundTrend` 只算主赛；`bestDefense` 至少 3 场。
  - `championPath`：冠军在**主赛**淘汰阶段的每轮对手与结果（取该轮同 slot 的场次集合，按两回合总比分给 W/D/L，胜者晋级）。
  - `topMatches` 前 5：按 `margin` 降序再按总进球降序，`reason` 为「最大分差」或「进球大战（总进球 N）」二选一。
- [ ] **Step 1: 写夹具** `tests/reports-fixtures.ts`：`makeElimBundle()`（4 队：半决赛 2 场 + 决赛 2 回合 + 季军赛）、`makeGroupBundle()`（4 队循环）、`makeSecondaryBundle()`（主赛 + stage 3 次级组 + qualifier）、`makeMultiYearBundle()`。导出纯对象，不碰数据库。
- [ ] **Step 2: 写会失败的测试** `tests/reports-core.test.ts` 覆盖 RPT-01、RPT-02、RPT-02b（两回合决赛 1:2 / 0:3 → 冠军是总比分 4:1 一方；点球 4:3 定冠军）、RPT-03、RPT-04、RPT-05。
- [ ] **Step 3: 运行确认失败** `npx vitest run tests/reports-core.test.ts`
- [ ] **Step 4: 实现** 按上述接口与口径实现三文件（先 `shared.ts` 再 `tournament.ts`）。
- [ ] **Step 5: 通过** 同一命令 PASS；`npx tsc --noEmit` 干净。
- [ ] **Step 6: 提交** `git add src/core/reports tests/reports-core.test.ts tests/reports-fixtures.ts && git commit -m "feat(reports): 赛事收官报告纯函数 builder"`

---

### Task 3: 球队复盘与年度报告 builder

**Files:**
- Create: `src/core/reports/team.ts`、`src/core/reports/annual.ts`
- Test: `tests/reports-core.test.ts`（追加）

**Interfaces:**
- Consumes：Task 2 的 `TournamentBundle`、`buildTournamentReport`、`tieWinner`、`tournamentYear`。
- Produces：
  ```ts
  // team.ts
  export function buildTeamReport(bundle: TournamentBundle, teamId: number, club: { id: number; name: string }): TeamReportPayload
  // annual.ts
  export function buildAnnualReport(year: number, parts: { report: TournamentReportPayload; bundle: TournamentBundle; clubs: Map<number, { id: number; name: string }> }[]): AnnualReportPayload
  ```
- 口径：
  - team：只算该队在主赛的已完赛场次（`splits.home` 看该队是 `homeEntryId` 的场次，away 同理）；`form` 取最近 5 场按 `finishedAt` 升序；`players` 含该队注册球员中上场/有事件者（无数据时为空数组）；`injuries` 取 `bundle.injuries` 中 `teamId` 匹配项；`rank` 由 Task 2 领奖台/淘汰轮次推出，取不到为 `null`。
  - `narrative`：固定模板拼接（名次 + 战绩 + 射手王（若有进球）+ 最大比分胜利（若有）），无数据分句整句省略，不出现空括号/「undefined」。
  - annual：`parts` 只含 `year` 相同的绑定赛事；按 `playerId` 合并射手/助攻（跨赛事累加，`tournamentName` 取进球最多那届）；`numbers` 累加各赛事报告；`clubOfYear` 候选为 `champion.clubId !== null` 的冠军，按 `titles`→`wins`→`winRate` 排序；`playerOfYear` = `topScorers[0]`；`moments` 取各赛事 `topMatches[0]` 再排序前 5；`coverage.tournamentsWithoutDates` 统计 `tournamentYear(...).fallback === true` 的赛事数。
- [ ] **Step 1: 追加失败测试** 覆盖 RPT-06（跨年赛事归末年、finishedAt 全空回退 createdAt）、RPT-07（年度去重、coverage）、RPT-08（narrative 无空括号）。
- [ ] **Step 2: 运行确认失败** `npx vitest run tests/reports-core.test.ts`
- [ ] **Step 3: 实现** 两个文件。
- [ ] **Step 4: 通过** 同一命令 PASS。
- [ ] **Step 5: 提交** `git add src/core/reports/team.ts src/core/reports/annual.ts tests/reports-core.test.ts && git commit -m "feat(reports): 球队复盘与年度报告 builder"`

---

### Task 4: 生成 tick（加载 / 指纹 / 幂等 / 静默 / 通知）

**Files:**
- Create: `src/worker/reports/load.ts`、`src/worker/reports/fingerprint.ts`、`src/worker/reports/tick.ts`、`src/worker/reports/notify.ts`
- Modify: `src/worker/index.ts`（`scheduledTick` 内、`runSettleTick` 之后调用 `await runReportTick(env)`）
- Test: `tests/reports-tick.test.ts`

**Interfaces:**
- Produces：
  ```ts
  // load.ts
  export async function loadBoundTournamentIds(env: Env): Promise<number[]>        // SELECT DISTINCT tournament_id FROM season_tournaments
  export async function loadTournamentBundle(env: Env, tournamentId: number): Promise<TournamentBundle | null>
  // fingerprint.ts
  export async function fingerprintOf(bundle: TournamentBundle, teamId?: number): Promise<string>
  // tick.ts
  export async function runReportTick(env: Env): Promise<{ generated: number; skipped: number; errors: number }>
  ```
- `loadTournamentBundle` 查询（只读 TOUR_DB，全部按赛事 id 绑定、LIMIT 纪律）：
  - `tournament`：`SELECT id, name, status, created_at FROM tournament WHERE id = ?`
  - `stage`：`SELECT id, kind, sort_order, name, config_json FROM stage WHERE tournament_id = ? ORDER BY sort_order, id`
  - `entry`：`SELECT id, team_id, seed, group_id FROM entry WHERE tournament_id = ?`
  - `match`：`SELECT id, stage_id, round, slot, leg, status, home_entry_id, away_entry_id, winner_entry_id, score_home, score_away, pen_home, pen_away, walkover_side, note, finished_at, created_at FROM match WHERE tournament_id = ?`
  - `team`：按 entry 的 team_id IN 查 `SELECT id, name FROM team`
  - `player`：按事件 player_id/assist_player_id IN 查 `SELECT id, name FROM player`
  - `match_event`：`SELECT id, match_id, entry_id, player_id, assist_player_id, type, minute FROM match_event WHERE match_id IN (…)`（按 50 切片）
  - `injury` / `injury_miss`：`SELECT e.team_id, p.name AS player_name, i.name AS injury_name, COUNT(im.id) AS matches_out FROM injury i JOIN injury_miss im ON im.injury_id = i.id JOIN player p ON p.id = i.player_id JOIN player_team_history pth ON pth.player_id = i.player_id AND pth.left_at IS NULL JOIN entry e ON e.team_id = pth.team_id AND e.tournament_id = ? GROUP BY i.id`（列名以真实库为准，先查 `injury` 表结构再写；查不到该表时 injuries 返回 [] 不抛）
  - `clubs`：AUTH_DB `SELECT club_id, tour_team_id FROM team WHERE club_id IS NOT NULL` → 填 `TeamRow.clubId`。
- tick 流程（钉死）：
  1. `firstRun = report_meta 无 initialized 行`；`hadError = false`。
  2. 对每个绑定赛事：`loadBoundTournamentIds` → `generateForTournament(env, tid, silent = firstRun)`；单赛事 try/catch，失败 `console.error` 且 `hadError = true`。
  3. `generateAnnualIfNeeded(env, silent = firstRun)`，失败同类处理。
  4. 仅当 `firstRun && !hadError` 时写 `report_meta('initialized','1')`（保证首 tick 失败的下 tick 仍静默）。
- `generateForTournament` 规则：
  - 只处理 `status === 'archived'` 且不存在 `status !== 'finished' && note !== '轮空'` 的场次；否则跳过。
  - 赛事指纹 = `sha256Hex` 覆盖：已结束比赛按 `id` 升序的 `(id,scoreHome,scoreAway,penHome,penAway,walkoverSide,updatedAt\|finishedAt)` + 事件按 `id` 升序的 `(id,matchId,entryId,playerId,assistPlayerId,type,minute)`；`updatedAt` 取不到用 `finishedAt ?? createdAt`（先查 `match` 真实列名，没有 updated_at 就不放）。
  - upsert：读旧行 `(fingerprint, notified_at)`；指纹相同 → 跳过（不更新 generated_at、不通知）。不同或不存在 → `INSERT ... ON CONFLICT(kind,scope_key) DO UPDATE`，新插入时 `notified_at`：silent → 写 `generated_at`；非 silent 且旧行 `notified_at IS NULL` → 写 `generated_at` 并调 `queueReportNotify`。
  - 球队报告：枚举 `entry` 中 `TeamRow.clubId !== null` 的 teamId，逐队 `buildTeamReport`，scope `team:<tid>:<teamId>`，指纹 `sha256Hex(赛事指纹 + ':' + teamId)`，通知只发该 club（`queueReportNotify(env, club.id, 'report_team_ready', {...})`）。
- `notify.ts`：
  ```ts
  export async function queueReportNotify(env: Env, clubId: number, template: string, data: Record<string, unknown>): Promise<void>
  export async function queueAnnualBroadcast(env: Env, data: Record<string, unknown>): Promise<void>
  ```
  - 前者薄壳调既有 `queueClubNotificationEx`（失败 console.error 不抛）。
  - 后者：OIDC 模式（`isOidc(env)`）取 AUTH_DB `SELECT DISTINCT account_id FROM team_binding LIMIT 1000`；兼容模式取 TOUR_DB `SELECT id FROM user WHERE locked = 0 LIMIT 1000`；逐人写 `INSERT INTO notifications (club_id,user_id,channel,template,payload,status,created_at) VALUES (NULL,?,'web',?,?,'sent',nowSql())`，payload `{text, ref:{type:'report',id}}`。
- 年度：`target = 当前 UTC 年份 - 1`；收集 `tournamentYear === target` 且已生成赛事快照的 bundle；无 → 跳过；指纹 = `sha256Hex(各赛事指纹按 tid 排序拼接)`；已有同指纹 annual → 跳过；不同 → upsert（已通知过的静默重算，`notified_at` 不变）；新生成且非 silent → `queueAnnualBroadcast`。
- [ ] **Step 1: 写失败测试** `tests/reports-tick.test.ts` 覆盖 RT-01..RT-11（夹具在 `tests/reports-fixtures.ts` 增加 `makeTickEnv()`：club 全迁移库 + TOUR_DB/AUTH_DB 假 D1 建表插行；`report_meta` 由用例按需设置）。
- [ ] **Step 2: 运行确认失败** `npx vitest run tests/reports-tick.test.ts`
- [ ] **Step 3: 实现** 四文件 + `index.ts` 接线（`runSettleTick` 返回值后、`withMonitor` 回调内，独立 `await runReportTick(env)`，不参与 tickChanged/purge 判定）。
- [ ] **Step 4: 通过** 同一命令 PASS；`npx vitest run tests/notify-meta.test.ts tests/core-zero-import.test.ts` 仍 PASS。
- [ ] **Step 5: 提交** `git add src/worker/reports src/worker/index.ts tests/reports-tick.test.ts tests/reports-fixtures.ts && git commit -m "feat(reports): 定时生成快照、静默首启与幂等重算"`

---

### Task 5: 报告路由与权限

**Files:**
- Create: `src/worker/routes/reports.ts`
- Modify: `src/worker/index.ts`（挂 `app.route('/api', reportsRoutes)`，放在 notificationsRoutes 之后）
- Test: `tests/reports-routes.test.ts`

**Interfaces:**
- Consumes：`src/contract/reports.ts` 全部类型、`guard.ts` 的 `assertPublicRate/cachedJson/canonicalQuery/waitUntilOf`、`getBoundClub`、`requireUser/requireAdmin`。
- Produces（5 端点，响应泛型锚定契约）：
  - `GET /api/reports`：公开；`assertPublicRate(c,'reports')`；`cachedJson('reports:list:' + canonicalQuery(c.req.url), 5*60_000, loader, {scope:'reports', env:c.env, ctx:waitUntilOf(c)})`；只查 `kind IN ('annual','tournament')`，按 `year DESC, generated_at DESC, id DESC`；`href`：annual → `/reports/annual/${year}`，tournament → `/reports/tournament/${tournament_id}`（不含 team）。
  - `GET /api/reports/mine`：`requireUser`；admin 返回全部 team 行，教练取 `getBoundClub(env,user.id,request)?.id` 后按 club 的 tour_team_id 过滤（AUTH_DB `team` 表）；`Cache-Control: no-store`；返回 `ReportListResponse`，href `/reports/club/${clubId}/${tournamentId}`。
  - `GET /api/reports/tournament/:id`：公开；`assertPublicRate` + `cachedJson`；查 `kind='tournament' AND scope_key='tournament:'+id`；无 → `HttpError(404,'报告尚未生成')`；返回 `ReportDetailResponse<TournamentReportPayload>`。
  - `GET /api/reports/annual/:year`：同上，scope `annual:<year>`。
  - `GET /api/reports/club/:clubId/:tournamentId`：`requireUser`；非 admin 且 `getBoundClub(clubId) !== clubId` → 403；查 AUTH_DB clubId→tourTeamId，缺 → 404；scope `team:<tid>:<tourTeamId>`；`no-store`；返回 `ReportDetailResponse<TeamReportPayload>`。
  - `id`/`year` 非正整数 → 400。
- [ ] **Step 1: 写失败测试** `tests/reports-routes.test.ts` 覆盖 API-01..API-08；常量 `no-store` 断言同时检查响应头；用 `app.request()` 直打（会话 cookie 夹具照 `tests/notifications.test.ts`）。
- [ ] **Step 2: 运行确认失败** `npx vitest run tests/reports-routes.test.ts`
- [ ] **Step 3: 实现** 路由文件 + 挂载；所有 `c.json<...>` 带契约泛型；`Cache-Control` 私有路由显式设置。
- [ ] **Step 4: 通过** 同一命令 PASS。
- [ ] **Step 5: 提交** `git add src/worker/routes/reports.ts src/worker/index.ts tests/reports-routes.test.ts && git commit -m "feat(reports): 公开与私有报告读取路由"`

---

### Task 6: 站内信模板、类目、落点与弹窗预留

**Files:**
- Modify: `src/core/notify-meta.ts`（`report` 类目、3 模板、`NotifyMeta.popup?`、`templatesWithPopup`）
- Modify: `src/worker/notify.ts`（3 个 `renderNotification` case）
- Modify: `src/worker/routes/notifications.ts`（`REF_TYPES` 加 `'report'`；`GET /notifications/popup`）
- Create: `src/worker/notify-popup.ts`
- Modify: `web/src/lib/notify-links.ts`（report 模板落点）
- Test: `tests/reports-notify.test.ts`、`web/src/lib/notify-links.test.ts`（追加）

**Interfaces:**
- Produces：
  ```ts
  // notify-meta.ts
  export type NotifyPopupLevel = 'high' | 'normal' | 'silent';
  // NotifyMeta 增可选字段 popup?: NotifyPopupLevel（缺省视为 'normal'；44 个既有条目零改动）
  export function templatesWithPopup(level: NotifyPopupLevel): string[];
  // notify-popup.ts
  export async function findPopupCandidate(db: D1Database, userId: number, highTemplates: string[]): Promise<ReportPopupItem | null>;
  ```
- 模板文案（逐字固定）：
  - `report_tournament_ready`：`📊 ${data.tournament} 的赛事收官报告已生成，去报告中心查看。`
  - `report_team_ready`：`📈 ${data.tournament} 的本队赛季复盘已生成，去报告中心查看。`
  - `report_annual_ready`：`🗓️ ${data.year} 年度报告已生成，去报告中心查看。`
  - 徽章：`报告`（三模板同 label），类目 `report`（`name: '报告'`, `tone: 'green'`），插在 `window` 之前。
- 落点 `notificationLink`：模板 `href` 由 worker 生成并持久化在通知 payload 里（`{ text, ref: { type: 'report', id: snapshotId }, href }`），因为 `report_team_ready` 需要 `clubId` + `tournamentId` 才能组出 `/reports/club/:clubId/:tournamentId`，光靠 `ref.id` 拼不出。对应接口：
  ```ts
  // web/src/lib/notify-links.ts：NotifyLinkItem 增可选字段 href?: string | null
  export function notificationLink(item: NotifyLinkItem): string | null  // href 以 /reports/ 开头时直接返回它
  ```
  `notifications.ts` 的列表 SELECT 解析 payload 后，响应项在 `ref` 旁增 `href: string | null`（老行/坏 payload 返回 null，回落既有逻辑）。三个模板的 href 分别：`/reports/tournament/${tid}`、`/reports/club/${clubId}/${tid}`、`/reports/annual/${year}`。
- popup：`NOTIFY_META` 全部默认 `popup` 未设（= normal）；`GET /api/notifications/popup` 在 `notifications.ts` 里 `requireUser` 后调 `findPopupCandidate(env.DB, user.id, templatesWithPopup('high'))`，返回 `ReportPopupResponse`；无 high 模板时直接 `{ item: null }` 不查库。`findPopupCandidate` SQL：`SELECT id, template, payload, created_at FROM notifications WHERE channel='web' AND user_id=? AND read_at IS NULL AND template IN (…) ORDER BY id ASC LIMIT 1`（模板集合为空直接返回 null），payload 解析出 text 与 ref。
- [ ] **Step 1: 写失败测试** `tests/reports-notify.test.ts` 覆盖 NTF-01..NTF-06（NTF-05 用注入 high 模板数组 `['offer_received']` 调 `findPopupCandidate`）；`web/src/lib/notify-links.test.ts` 追加 report 三类落点断言。
- [ ] **Step 2: 运行确认失败** `npx vitest run tests/reports-notify.test.ts web/src/lib/notify-links.test.ts tests/notify-meta.test.ts tests/core-zero-import.test.ts`
- [ ] **Step 3: 实现** 上述文件；注意 `notify-meta.ts` 仍零 import；`notifications.ts` 响应项加 `href` 字段（老行返回 null）。
- [ ] **Step 4: 通过** 同一命令 PASS（含既有守卫测试）。
- [ ] **Step 5: 提交** `git add src/core/notify-meta.ts src/worker/notify.ts src/worker/routes/notifications.ts src/worker/notify-popup.ts web/src/lib/notify-links.ts tests/reports-notify.test.ts web/src/lib/notify-links.test.ts && git commit -m "feat(notify): 报告类目、三模板与弹窗通道预留"`

---

### Task 7: 前端报告中心与三类页面

**Files:**
- Create: `web/src/pages/reports/ReportCenter.tsx`、`ReportTournament.tsx`、`ReportTeam.tsx`、`ReportAnnual.tsx`
- Create: `web/src/lib/reportQueries.ts`
- Modify: `web/src/lib/api.ts`（re-export `src/contract/reports.ts` 类型）
- Modify: `web/src/App.tsx`（4 条路由：`/reports`、`/reports/tournament/:id`、`/reports/annual/:year` 公开；`/reports/club/:clubId/:tournamentId` 包 `RequireUser`）
- Modify: `web/src/components/TopBar.tsx`（nav 加「报告」→ `/reports`）
- Test: `web/src/pages/reports/reports.test.tsx`（`// @vitest-environment jsdom`）

**Interfaces:**
- Consumes：Task 5 的 5 个端点 + Task 1 契约类型。
- Produces：
  ```ts
  // reportQueries.ts
  export function useReportList(): UseQueryResult<ReportListResponse>
  export function useMineReports(enabled: boolean): UseQueryResult<ReportListResponse>
  export function useTournamentReport(id: number): UseQueryResult<ReportDetailResponse<TournamentReportPayload>>
  export function useAnnualReport(year: number): UseQueryResult<ReportDetailResponse<AnnualReportPayload>>
  export function useTeamReport(clubId: number, tournamentId: number): UseQueryResult<ReportDetailResponse<TeamReportPayload>>
  ```
  queryKey 分别 `['reports','list']` / `['reports','mine']` / `['reports','tournament',id]` / `['reports','annual',year]` / `['reports','team',clubId,tournamentId]`；公开数据 `staleTime: 5*60_000`。
- 页面要求：
  - ReportCenter：年份选择器（当前年及以前，默认当前年）；三组卡片（年度报告 / 赛事收官 / 球队复盘）；球队组仅登录可见（用 `useAuth`），未登录不渲染该组；无数据 → EmptyState「该年度暂无报告」；卡片整卡 `Link`。
  - ReportTournament：封面（赛事名、冠军、4 个关键数字）→ 冠军之路 → 射手/助攻/防守 → 之最 + 趋势 → 页脚口径说明（「点球大战不计入进球、乌龙记对方、助攻仅统计进球」+「按最后一场完赛时间归年」）；右上「保存长图」。
  - ReportTeam：403 时渲染「无权查看」；正常渲染名次/战绩/主客场/近 5 场/球员/赛程/伤停/narrative；右上「保存长图」。
  - ReportAnnual：年度数字、赛事列表、最佳射手/助攻、年度俱乐部/球员、时刻、coverage 提示（有 `tournamentsWithoutDates > 0` 时显示）；右上「保存长图」。
  - 404 处理：`ApiError.status === 404` → EmptyState「报告生成中，稍后刷新」。
- 报告页可由 `loading/error` 三态渲染；不新增全局样式框架，复用既有 `box`/`table`/`badge` 类，新增样式追加到 `web/src/styles.css`（如 `.report-*`）。
- [ ] **Step 1: 写失败测试** `web/src/pages/reports/reports.test.tsx` 覆盖 UI-01（三组渲染 + 空态 + 年份切换）、UI-02（教练视角只看到自己的球队卡；admin 看全部）、UI-03（赛事报告页字段与 404 空态）、UI-04（年度页 coverage 提示）、UI-05（球队页 403）。数据用 `mock fetch`（沿用 web 既有测试范式，无匹配 URL 时 `throw`）。
- [ ] **Step 2: 运行确认失败** `npx vitest run web/src/pages/reports/reports.test.tsx`
- [ ] **Step 3: 实现** 页面 + queries + 路由 + TopBar + api re-export + 样式。
- [ ] **Step 4: 通过** 同一命令 PASS；`npx vitest run tests/build-target.test.ts` 仍 PASS。
- [ ] **Step 5: 提交** `git add web/src/pages/reports web/src/lib/reportQueries.ts web/src/lib/api.ts web/src/App.tsx web/src/components/TopBar.tsx web/src/styles.css web/src/pages/reports/reports.test.tsx && git commit -m "feat(reports): 报告中心与三类报告页面"`

---

### Task 8: 长图、弹窗壳（不生效）、版本文档与全量验证

**Files:**
- Create: `web/src/lib/report-image.ts`、`web/src/components/NotificationPopup.tsx`
- Test: `web/src/lib/report-image.test.ts`
- Modify: `ROADMAP.md`、`CHANGELOG.md`、`docs/test-plans/v6.90.0-data-report-center.md`（§9 回填）

**Interfaces:**
- Produces：
  ```ts
  // report-image.ts
  export interface ReportImageInput { kind: ReportKind; title: string; subtitle: string; numbers: { label: string; value: string }[]; lines: string[]; path: string }
  export async function renderReportImage(input: ReportImageInput): Promise<Blob>
  export function downloadImage(blob: Blob, filename: string): void
  // NotificationPopup.tsx：default export，挂到 App 的 Shell（TopBar 之后）
  ```
  - canvas 1080×1920，深底 + 站点名「WHL Club」+ 标题/副标题 + 4 个关键数字 + Top3/要点行 + 报告路径文字 + 「数据报告由 WHL Club 自动生成」；字体用系统无衬线；`toBlob('image/png')`。
  - `NotificationPopup`：每次会话 `GET /api/notifications/popup` 一次；`item === null` 渲染 `null`（当前恒为 null）；非 null 渲染卡片（标题、正文、「查看」跳 `href` 并 `POST /notifications/read`、「关闭」仅标已读），用 `sessionStorage` 记住已弹 id 防重复。
- [ ] **Step 1: 写失败测试** `web/src/lib/report-image.test.ts` 覆盖 UI-06：spy `HTMLCanvasElement.prototype.getContext` 与 `toBlob`，断言 `renderReportImage` 调用了 draw 文本且包含输入的关键数字。
- [ ] **Step 2: 运行确认失败** `npx vitest run web/src/lib/report-image.test.ts`
- [ ] **Step 3: 实现** 长图 + 三详情页「保存长图」按钮接 `renderReportImage` + `downloadImage`（分别传三类摘要）；NotificationPopup 挂 Shell。
- [ ] **Step 4: 版本行与测试计划回填**：`ROADMAP.md` 加 6.90.0 数据报告中心条目（含实现要点）；`CHANGELOG.md` 加 6.90.0；测试计划 §9 写「实施后回填：见 CI 结果」并列出实际用例文件映射。
- [ ] **Step 5: 全量验证**
  - `npm run typecheck` → 干净
  - `npx vitest run` → 全量通过（新增用例计入）
  - `npm run build` → 成功
- [ ] **Step 6: 提交** `git add web/src/lib/report-image.ts web/src/lib/report-image.test.ts web/src/components/NotificationPopup.tsx web/src/pages/reports web/src/styles.css ROADMAP.md CHANGELOG.md docs/test-plans/v6.90.0-data-report-center.md && git commit -m "feat(reports): 长图导出、弹窗壳与 6.90.0 文档"`（docs 若被忽略用 `git add -f` 单独一个 `docs:` 提交）

---

## 自检记录

- **Spec 覆盖**：§4 数据模型→Task 1；§5.1–5.2 赛事/球队生成→Task 4 + Task 2/3；§5.3 年度→Task 4 + Task 3；§5.4 幂等失败→Task 4（RT-05/06/07/11）；§5.5 静默回填→Task 4（RT-03/11）；§6 payload→Task 2/3；§7.1 接口→Task 5；§7.2 页面→Task 7 + Task 8；§8 站内信→Task 6 + Task 8；§9 测试→各任务测试与测试计划；§10 风险→RT-11/RPT-06/API-01。
- **类型一致性**：`TournamentBundle`/`TeamRow`/`MatchRow` 在 Task 2 定义，Task 3/4 只引用；`ReportDetailResponse<T>` 在 Task 1 定稿，Task 5/7 使用同名。
- **Review Focus 落点**：1→RPT-02b（Task 2）；2→RT-01（Task 4）；3→RT-07（Task 4）；4→RT-03/RT-11（Task 4）；5→RPT-06（Task 3）。
- **实现待核**：`match` 表是否有 `updated_at` 列——Task 4 写指纹前先查真实迁移；没有则以 `finished_at ?? created_at` 代替并在计划注释里记一句。
