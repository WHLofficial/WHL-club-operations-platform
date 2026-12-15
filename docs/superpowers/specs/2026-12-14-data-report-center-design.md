# 数据报告中心设计与站内信弹窗预留（club 平台）

- 日期：2026-12-14
- 状态：待评审
- 目标版本：6.90.0（下一个 minor）
- 拍板口径（用户已定，不再回问）：
  - 只做「数据报告」，成就系统暂不做。
  - 三类报告：赛事收官报告（观众）、球队赛季复盘（教练）、跨年度报告（自然年盘点）。
  - 全部做在 club 平台（WHL-club-operations-platform），不在赛事系统里做。
  - 自动生成，后台 cron 驱动。
  - 形态：页面为主，长图作为副产物。
  - 页面组织：统一「报告中心」，从站内信可直达单份报告。
  - 球队赛季报告仅该队教练（及 admin）可见。
  - 站内信按「分层分级」预留 pop-up 通道：本轮只把机制做好、默认不生效，未来把某模板调成弹窗级即可。

## 1 背景与目标

club 平台已经通过 TOUR_DB 只读绑定拿到赛事、球员、结果确认等数据，也已有站内信（44 个模板 / 8 个类目）、5 分钟 cron 和教练身份，但数据只以「当前态」出现：公开赛事页有榜单与数据面板，教练端只有本队赛季摘要，没有「把一段范围的数据收拢成一份可读、可存档、可分享的报告」的能力。

本设计要解决：

1. 一段赛事结束后，自动产出一份「赛事收官报告」，观众可在 club 站内阅读与分享。
2. 教练能看到本队在该赛事的赛季复盘，且只有本队教练能看。
3. 每年年初自动产出上一年度的「年度报告」，跨赛事盘点。
4. 报告生成后通过站内信告知相关人，报告中心作为统一入口；分享时提供长图。
5. 站内信分级机制与弹窗通道落地（默认不生效），为后续醒目提醒留好扩展点。

非目标：

- 成就是另一议题，本设计不涉及（成就与报告共用数据层时可以后续接，不在本期）。
- 不改造赛事系统的单场战报（worker/lib/report.ts），那是赛事内产物。
- 不做实时（秒级）报告刷新；不做用户手动「一键重算」按钮（以 cron 快照为准）。
- 不做推送（QQ / 邮件）；站内信仍是唯一投递渠道。
- pop-up 本期不实际弹出任何内容（预留）。

## 2 约束与既有事实

- 只有 club 的 DB 可写；TOUR_DB、AUTH_DB 只读。D1 不能跨库 JOIN，必须分库查询后在内存拼装（既有先例：src/worker/results.ts、src/worker/player-matches.ts、src/worker/club-logos.ts）。
- 赛事系统没有真实开球日期，只有 `kickoff_week/day/time` 的虚拟时刻和 `finished_at` 真实时间戳（migrations/0006、0031）。年度报告只能按 `finished_at` 归年；个别历史场次 `finished_at` 为空，回退 `created_at`（会在报告里标注口径）。
- 自动生成走 club 既有 cron：wrangler.jsonc `"crons": ["*/5 * * * *"]`，src/worker/index.ts 的 `scheduledTick` → `runSettleTick`。报告生成在同一 tick 末尾追加，独立 try/catch，不能影响结算。
- 站内信模板集中在 src/core/notify-meta.ts（44 个），类目在 `NOTIFY_CATEGORIES`（8 类，带 tone）；渲染在 src/worker/notify.ts 的 `renderNotification`；落点映射在 web/src/lib/notify-links.ts。
- 角色只有 admin / coach / viewer（src/lib/session.ts:16）。club→tour 队映射在 AUTH_DB `team(club_id, tour_team_id)`。
- 前端契约类型唯一真源 `src/contract/`；公开 GET 走 src/lib/guard.ts；数据层统一 TanStack Query。
- 新增迁移必须追加到 tests/d1.ts 的 `MIGRATION_FILES`。
- docs/ 只本地 commit，不 push（club AGENTS.md 纪律）。

## 3 方案取舍

- **方案 A：启动时生成 + 快照存 club 库（选定）**
  cron 在赛事完结/年度翻页后生成 payload，存入 `report_snapshots`，页面读快照。优点：页面秒开、不受 TOUR_DB 行读限制、生成与阅读解耦、天然可加「生成于 X 时」与长图；缺点：数据修正后要等下一 tick 重算（可接受，已有「改判后刷新页面」的既有约定）。
- 方案 B：请求时现算（To B 否决）
  每次打开报告都跨库扫全赛事数据，慢且贵，赛事结束后数据基本冻结，重复计算没有收益。
- 方案 C：懒生成（首次访问时生成并落库）
  实现比 A 简单一点，但「报告已生成」的站内信就失去意义，且首访会卡；用户已选自动生成，A 更贴合。

判定即 A。生成与读取分离，页面只读 `report_snapshots`。

## 4 数据模型

新增迁移 `src/db/migrations/0098_report_snapshots.sql`：

```sql
CREATE TABLE report_snapshots (
  id           INTEGER PRIMARY KEY,
  kind         TEXT NOT NULL CHECK (kind IN ('tournament', 'team', 'annual')),
  scope_key    TEXT NOT NULL,          -- tournament:<tid> / team:<tournamentId>:<tourTeamId> / annual:<year>
  year         INTEGER NOT NULL,       -- 列表按年筛选用；口径见 §5.3
  tournament_id INTEGER,               -- annual 为 NULL，便于 JOIN 与清理
  title        TEXT NOT NULL,          -- 列表页直接展示，避免解析 payload
  payload      TEXT NOT NULL,          -- JSON，见 §6
  fingerprint  TEXT NOT NULL,          -- 幂等判据，见 §5
  generated_at TEXT NOT NULL,
  notified_at  TEXT,                   -- 首次通知时间，重复生成不回填
  UNIQUE (kind, scope_key)
);
CREATE INDEX idx_report_kind_year ON report_snapshots(kind, year DESC, generated_at DESC);
```

- `payload` 一律含 `schemaVersion`，便于后续字段演进。
- 报告不存图片；长图在浏览器端按 payload 现画。
- 删除/重建赛事不级联（club 库不引用 tour 外键），生成器以 `scope_key` 覆盖写。
- 同迁移另建 `report_meta(key TEXT PRIMARY KEY, value TEXT NOT NULL)`，只存 `initialized` 标记，用于首次上线静默回填（§5.5）。

## 5 生成器

入口：`src/worker/reports/tick.ts` 的 `runReportTick(env)`，在 `scheduledTick` 内 `runSettleTick` 之后调用，独立 try/catch + console.error，不阻塞结算。

### 5.1 赛事收官报告

- 判定「已结束」**只认 `tournament.status = 'archived'`**，且该赛事没有非轮空的未结束比赛。不采用「当前所有比赛都结束」的推断——赛事场次是分阶段生成的，中途一轮打完时推断为真会产出假收官报告并误发通知。
- 扫描范围：club 库 `season_tournaments` 绑定的赛事；未绑定赛事不生成（页面无入口，也不进年度统计）。
- 生成 `kind='tournament'`，`scope_key = tournament:<tid>`，`year` = 该赛事最后一场完赛时间所在年（跨年赛事整体归末年，见 §5.3）。
- `fingerprint = sha256(全部已结束比赛的 (id, score_home, score_away, pen_home, pen_away, walkover_side, updated_at) + 全部事件的 (id, match_id, entry_id, player_id, assist_player_id, type, minute))`，按 id 排序序列化。**事件内容也在指纹里**：赛事系统改判只 `UPDATE match_event`、不碰 `created_at`，只取时间戳会让报告停在旧数据。
- 相同则跳过；不同则覆盖 payload 并更新 `generated_at`。
- 首次写入后（`notified_at IS NULL` 且已过初始化，见 §5.5）发站内信给「该赛事参赛队对应的 club 教练」（AUTH_DB team.club_id → club_bindings.user_id）；没有绑定俱乐部的队跳过。

### 5.2 球队赛季复盘

- 对每个已生成赛事报告的赛事，枚举其 `entry` 中 `team_id` 在 AUTH_DB `team.club_id` 非空的队。
- `kind='team'`，`scope_key = team:<tournamentId>:<tourTeamId>`，`year` 与赛事报告一致（末年归集）。
- fingerprint 复用赛事指纹加球队 id（`sha256(赛事指纹 + ':' + teamId)`），与赛事报告同源。
- 通知只发给该 club 的教练（club_bindings 中该 club 的 user）。

### 5.3 年度报告

- 范围与赛事报告一致：只统计 `season_tournaments` 绑定的赛事，避免年度数字与单赛事报告口径打架。
- 年份口径：**整赛事归年**——赛事的 `year` 取最后一场完赛时间所在年，跨年赛事整体算入末年，不按场次拆到两年。年度报告统计 `year = N` 的已结束赛事；这样 `tournaments[]` 里的冠军、场次数与单赛事报告完全一致。
- 触发：当前年份 > 已生成的最大 `annual:<year>` 时，生成「上一年」；表为空时只生成上一年，**不回填更早年份**（上线首年只有一份年度报告，之后逐年自动）。
- 上一年没有任何已结束的绑定赛事时，不生成空报告。
- 通知发给全部非 locked 用户（admin + coach + viewer）；同一自然年只生成一次；指纹变化时静默重算，不重复通知。

### 5.4 幂等与失败

- 任何一步查询失败：本 tick 跳过该报告，下一个 tick 重试；不写半份 payload。
- 并发：cron 单实例串行，无需锁；`INSERT ... ON CONFLICT(kind, scope_key) DO UPDATE` 保证唯一。

### 5.5 首次上线（静默回填）

- `report_meta` 无 `initialized` 时视为首次运行：对已绑定且已结束的历史赛事生成全部快照，并把这些行的 `notified_at` 直接写成 `generated_at`（**不发通知**），随后写入 `initialized=1`。
- 从第二个 tick 起，新生成的报告才发站内信；历史报告只在报告中心可见。
- 这样上线首 tick 不会给教练群发几十封「报告已生成」，也不会因为首批生成量大而阻塞结算（仍受 §5.4 的失败隔离保护）。

## 6 报告内容（payload）

### 6.1 赛事收官报告（tournament）

```ts
type TournamentReportPayload = {
  schemaVersion: 1;
  tournament: { id: number; name: string; status: string; teamCount: number; matchCount: number };
  podium: { champion?: TeamRef; runnerUp?: TeamRef; third?: TeamRef };  // 规则见下
  streams: { stageId: number; name: string; kind: 'main' | 'secondary'; champion?: TeamRef; runnerUp?: TeamRef }[];
  numbers: {
    goals: number; matches: number; goalsPerMatch: number;
    penalties: number; ownGoals: number; cleanSheets: number;
    yellowCards: number; redCards: number; biggestMargin: { matchId: number; label: string; margin: number } | null;
  };
  championPath: { round: number; label: string; opponent: TeamRef; score: string; result: 'W' | 'D' | 'L' }[];
  topScorers: PlayerStat[];   // 前 5
  topAssists: PlayerStat[];   // 前 5
  bestDefense: TeamStat[];    // 失球最少前 3（至少 3 场）
  topMatches: { matchId: number; label: string; score: string; reason: string }[];  // 前 5，含最大分差/进球大战
  discipline: { team: TeamRef; yellow: number; red: number }[];  // 前 5
  roundTrend: { round: number; goals: number; matches: number }[];
};
```

- **领奖台规则**（同时用于年度报告的 `champion` 与 `clubOfYear`）：只看主赛——
  - 主赛有淘汰赛阶段：冠军 = 决赛 `winner_entry_id`；亚军 = 决赛负方；季军 = 季军赛胜方（没有季军赛则留空）。
  - 主赛纯循环：冠军 = 积分榜第一，亚军/季军 = 第二/第三。
  - 次级组（冲刺组 / 挑战组等非主 stage）：各自冠军/亚军写入 `streams[]`，**不进赛事领奖台**，也不计入 `clubOfYear.titles`。
  - 资格赛不参与领奖台。
- 「主赛」判定：`sort_order` 最小的 `elim`/`group` stage 为主赛；stream 概念沿用赛事系统 0031/0039 迁移里的 stage 3/4 划分（实现时按 stage.config_json 的既有标签识别，不在本设计里重定义分区规则）。
- 口径沿用赛事系统 `worker/lib/topstats.ts` 的统计方式（点球大战不计入进球、乌龙记对方、助攻只统计 goal 的 assist），保证与赛事页榜单一致；在报告页脚注明统计口径。
- `numbers` 与 `roundTrend` 只统计主赛，`streams[]` 只出冠军信息，避免次级组把主赛数字冲淡。

### 6.2 球队赛季复盘（team）

```ts
type TeamReportPayload = {
  schemaVersion: 1;
  club: { id: number; name: string };
  tournament: { id: number; name: string };
  rank: number | null;
  record: { played: number; won: number; drawn: number; lost: number; gf: number; ga: number; gd: number };
  splits: { home: Record; away: Record };
  form: ('W' | 'D' | 'L')[];                  // 最近 5 场，时间正序
  players: { playerId: number; name: string; goals: number; assists: number; yellow: number; red: number }[];
  matches: { matchId: number; round: number; label: string; opponent: TeamRef; score: string; result: 'W' | 'D' | 'L'; date: string | null }[];
  discipline: { yellow: number; red: number };
  injuries: { playerName: string; injuryName: string; matchesOut: number }[];  // 可空，来自 tour 伤停表
  narrative: string;                          // 2-3 句模板生成，不做 LLM
};
```

- 名次：该队最终排名（淘汰赛按出局轮次，循环赛按积分榜），复用赛事系统的排名逻辑；取不到则 `null` 并显示「—」。
- `narrative` 只做确定性模板拼接（名次、战绩、射手王、最大比分），避免生成式不确定性。

### 6.3 年度报告（annual）

```ts
type AnnualReportPayload = {
  schemaVersion: 1;
  year: number;
  tournaments: { id: number; name: string; champion?: TeamRef; teamCount: number; matchCount: number }[];
  numbers: { tournaments: number; matches: number; goals: number; goalsPerMatch: number; penalties: number; redCards: number };
  topScorers: (PlayerStat & { tournamentName: string })[];  // 前 10
  topAssists: (PlayerStat & { tournamentName: string })[];  // 前 5
  clubOfYear: { club: TeamRef; titles: number; wins: number; winRate: number } | null;
  playerOfYear: { name: string; goals: number; assists: number; tournamentName: string } | null;
  moments: { matchId: number; label: string; score: string; reason: string }[];  // 前 5
  coverage: { tournamentsWithoutDates: number };  // 无 finished_at、只能按 created_at 归年的赛事数
};
```

- 年度内的赛事按 §5.3 的「末年归集」处理，不做跨年拆分；`tournaments[]` 与单赛事报告一一对应。
- 年度跨赛事去重按 `tourTeamId`；同一球员跨赛事合并用 playerId（赛事系统内唯一）。
- `clubOfYear` 以「绑定到 club 的队」为候选，按主赛冠军数 → 胜场数 → 胜率排序；无绑定时 `null`。

## 7 接口与页面

### 7.1 接口（契约类型 `src/contract/reports.ts`）

| 方法 | 路径 | 可见性 | 说明 |
| --- | --- | --- | --- |
| GET | `/api/reports` | 公开（guard 限流+缓存） | 公开报告列表：年度报告 + 赛事收官，按 `kind`、`year` 分组；只返回标题/类型/scope/生成时间，不带 payload |
| GET | `/api/reports/mine` | 需登录，不缓存 | 我的球队复盘列表：教练返回自己 club 的，admin 返回全部；不塞进公开缓存 |
| GET | `/api/reports/tournament/:id` | 公开 | 赛事收官报告 payload |
| GET | `/api/reports/annual/:year` | 公开 | 年度报告 payload |
| GET | `/api/reports/club/:clubId/:tournamentId` | 教练本人或 admin | 球队复盘 payload；教练只能取自己 club |

- 列表项 `ReportListItem = { kind, scopeKey, title, year, generatedAt, href }`，`href` 由 worker 生成（前端不拼规则）。
- **公开列表与私有列表分开**：`guard.ts` 的缓存键没有用户维度，把「本队复盘」塞进公开列表会同时造成访客泄漏和写后陈旧（src/worker/routes/contract-demands.ts:99-104 已有同类评注）。
- 未生成时返回 404 `{ error: "报告尚未生成" }`，页面显示空态而不是报错。
- 公开 GET 全部走 `guard.ts`；`/api/reports/mine` 走会话鉴权、`Cache-Control: no-store`。

### 7.2 页面（web/src/pages/reports/）

- `/reports`：报告中心。顶部年度切换（自然年），三组卡片：年度报告、赛事收官、球队复盘。年度/赛事两组查 `/api/reports`，球队组查 `/api/reports/mine`（未登录不显示球队组；admin 可见全部）。
- `/reports/tournament/:id`：封面（赛事名/冠军/关键数字）→ 冠军之路 → 射手/助攻/防守 → 之最与趋势 → 页脚口径说明。
- `/reports/club/:clubId/:tournamentId`：球队复盘，未授权返回 403 页。
- `/reports/annual/:year`：年度盘点。
- 顶部导航加「报告」入口（TopBar 菜单）。
- 每页右上「保存长图」按钮：`web/src/lib/report-image.ts` 用 canvas 画 1080×1920 竖版摘要（标题、关键 4 数字、冠军/名次、Top3 射手、站点名 + 报告路径文字），下载 PNG；不引入第三方库（无短链/二维码服务）。
- 空态：未生成 → 「报告生成中，稍后刷新」；年度未到 → 「该年度暂无已结束赛事」。

## 8 站内信：新类目、分层与弹窗预留

### 8.1 新模板与类目

- `NOTIFY_CATEGORIES` 新增 `report`（tone 与 `result` 同族的正向色）。
- 新增模板（src/core/notify-meta.ts）：
  - `report_tournament_ready`：`{tournament}` 的赛事报告已生成
  - `report_team_ready`：`{tournament}` 的本队复盘已生成
  - `report_annual_ready`：`{year}` 年度报告已生成
- 落点（web/src/lib/notify-links.ts）：分别到 `/reports/tournament/:id`、`/reports/club/:clubId/:tournamentId`、`/reports/annual/:year`。
- ref 类型扩展：`REF_TYPES` 增 `report`（ref_id = report_snapshots.id）。

### 8.2 分层分级（机制）

- `NotifyMeta` 增字段 `popup: 'high' | 'normal' | 'silent'`，所有现有模板默认 `normal`，行为完全不变。
- `report_*` 三个模板也默认 `normal`（本期不弹）。
- 新增 `GET /api/notifications/popup`：返回当前用户最早一条未读、且模板 `popup === 'high'` 的站内信；没有则 `{ item: null }`。
- 前端 `web/src/components/NotificationPopup.tsx` 挂在 Shell：每次会话请求一次，有值则弹一张卡片（标题/正文/「查看」/「关闭」），查看跳转并标已读，关闭仅标已读；不阻塞导航，不重复弹同一条。
- 将来把某个模板改成 `popup: 'high'` 即生效，只改一处配置。

## 9 测试计划要点（交 qa-test-planner 生成正式文档）

- 单元（纯函数 builder，fixtures 来自 TOUR_DB 形状）：
  - 赛事统计口径：点球大战不计、乌龙记对方、助攻只配 goal、轮空不计场次。
  - 领奖台：淘汰赛决赛胜者/负方；纯循环积分榜前三；次级组只进 `streams[]`；资格赛不参与。
  - 归年：赛事末年归集（跨年赛事整体算末年）；`finished_at` 为空回退 `created_at`。
  - 年度去重：同队跨赛事按 tourTeamId、同球员按 playerId；年度只统计绑定赛事。
  - narrative 模板：无射手/无伤停时不出现空括号。
- 集成（worker 路由 + 临时 D1）：
  - 可见性：公开三类 GET 200；`/api/reports/mine` 未登录 401、教练只看到本 club、admin 全量；`/api/reports` 不含球队复盘。
  - 生成时机：未 archived 但所有现有比赛已结束的赛事不生成（防半程假收官）。
  - 幂等：同 fingerprint 第二次 tick 不写、不发通知；比分更正后 fingerprint 变、重算但 `notified_at` 不变；**只改事件（射手/助攻/牌型）fingerprint 也变**。
  - 首次上线：历史赛事静默生成（notified_at 有值、无 notification 行）；随后新完结赛事才发通知。
  - 年度首次：表为空时只生成上一年；上一年无赛事则不生成。
  - popup：无 high 模板时返回 null；临时把模板改 high 时返回最早未读一条，标已读后不再返回。
- UI（jsdom）：
  - 报告中心三组渲染、空态、年度切换。
  - 教练只看到自己的球队报告入口。
  - 长图按钮调用 canvas（以 spy 断言导出函数被调用，不校验像素）。
- 最坏情况：
  - 20 队 / 100 场赛事生成耗时与 payload 大小（目标 < 1s、payload < 200KB）。
  - `finished_at` 全空的历史数据仍能出年度报告（coverage 标注）。
  - 某库查询超时/报错时 tick 不中断、下一 tick 重试。

## 10 风险与取舍

- **TOUR_DB 行读上限**：生成器一次扫全赛事事件，100 场约数千行事件，D1 单次查询行数上限内可控；必要时按赛事分批 `LIMIT/OFFSET`，不做全表扫描。
- **快照过期**：页面可能显示上一 tick 的比分；赛事结束后数据冻结，影响可忽略；报告页显示「生成于 X」。
- **自然年口径的先天缺陷**：赛事系统无真实开赛日期，只能按完赛时间归年；跨年赛事整体归末年（不拆分），报告页脚说明「按最后一场完赛时间归年」。
- **通知噪音**：赛事报告只发参赛队教练、年度报告发全体；如仍嫌多，后续在 §8.2 的分级里调低或加订阅开关（本期不做）。
- **长图维护成本**：canvas 手绘排版，样式改动要同步两处（页面 + 长图）；本期只画摘要，不追求像素级一致。

## 11 builder check 回收与待评审

builder check 提出的 8 个问题已在本稿定稿（不再回问作者，若与预期不符请在评审时指出）：

1. 联赛/多阶段领奖台 → 主赛制规则 + `streams[]` 单列次级组（§6.1）。
2. 赛事结束判定 → 只认 `archived`（§5.1），杜绝半程假收官。
3. 公开缓存承载本队复盘 → 拆 `/api/reports`（公开）与 `/api/reports/mine`（私有、不缓存）（§7.1）。
4. 列表年份 → `report_snapshots.year` 列，赛事末年归集（§4/§5.3）。
5. 年度统计范围 → 与赛事报告一致，只算绑定赛事（§5.3）。
6. 上线回填 → 首次 tick 静默生成、不发通知（§5.5）。
7. 年度首次生成 → 只生成上一年，不补更早年份（§5.3）。
8. 事件改判指纹 → 指纹纳入全部事件字段，不只时间戳（§5.1）。

仍留给实现/评审的小项：

1. 未绑定的历史赛事不生成报告、不进年度统计（如需补，另起需求）。
2. 球队报告名次的循环赛/小组赛取法复用赛事系统排名逻辑，实现时定。
3. 站内信 `popup` 是否支持用户级订阅：本期不做，机制只到模板级。
4. 次级组的 `streams[]` 名称取自 stage.config_json 的既有标签，若历史数据缺标签则回退「阶段 N」。
