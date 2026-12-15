# WHL 俱乐部运营平台 · 开发增量计划

| 项 | 内容 |
|---|---|
| 版本 | v1.0（2026-09-12，开发就绪评审产物） |
| 口径 | 每个增量独立可验收；增量内先服务端后前端；全部实现受 TECH_DESIGN 规约约束（§6.10 保密 / §17 D1 rows read） |
| 配套 | [PRD.md](./PRD.md)（做什么） · [TECH_DESIGN.md](./TECH_DESIGN.md)（怎么建） · [UI_DESIGN.md](./UI_DESIGN.md)（长什么样） |

---

## 版本口径（各仓语义化版本 · 2026-09-25 起）

2026-09-25 起废止「全项目共享增量号」，改用**各仓自己的语义化版本**（赛事仓、认证中心、活动系统各有一套，互不占号）。判级口径：

- **major**：破坏兼容 —— ①外部/跨仓契约或 URL 不兼容 ②生产数据真源或口径重定义、需重导 ③写入口下线、或必须多仓同轮上线
- **minor**：新增用户可见能力（新域 / 新页面 / 新端点 / 新规则），向后兼容
- **patch**：无新增能力 —— 缺陷修补、性能与读量治理、文档、内部重构、纯展示微调

本文件的章节标题与代码注释里的旧增量号已按下表回填成版本号；**历史 commit message、`scripts/prod-*-incrementNN/` 目录名、迁移文件名保留原编号**，靠下表桥接。

| 原增量 | 版本 | 判级依据 |
|---|---|---|
| 0 | v0.1.0 | 起点（地基，无生产数据） |
| 1 | v0.2.0 | 球队与球员主数据 |
| 2 | v0.3.0 | 阵容注册与合规 |
| 3 | v0.4.0 | 转会市场（挂牌竞价链） |
| 4 | v0.5.0 | 签约谈判（signing） |
| 5 | v0.6.0 | 旁路操作 + 激活匹配 + 窗口 |
| 6 | v0.7.0 | 财政、赛季与通知（MVP 收口） |
| 6.1 | v0.7.1 | 走查修复与球员库（无新能力） |
| 7 | **v1.0.0** | 破坏：账号绑定真源上收认证中心，auth + tour + club 三仓同轮 |
| 8 | v1.1.0 | 球员库统一 + FC26 ID 对齐 |
| 9 | v1.2.0 | 分级派生（报名定级） |
| 10 | v1.3.0 | 异常告警 + 管理介入 + 批量维护 |
| 11 | v1.4.0 | 赛季结算域 |
| 12 | v1.5.0 | 主场收入域 |
| 13 | v1.6.0 | 成长域校准 |
| 14 | **v2.0.0** | 破坏：CPU 队与队籍口径重定义 + 生产数据重导 |
| 15 | v2.1.0 | 管理端重构 |
| 16 | v2.2.0 | 用户端重构（页面重组，契约未破） |
| 17 | v2.3.0 | 体验修缮 + 俱乐部目录工具 |
| 18 | v2.4.0 | 站内信 web 收件篮 |
| 19 | v2.5.0 | 设施经营（球场 / 档位 / 子设施 + 建设券） |
| 20 | v2.6.0 | 冠名市场 |
| 21 | v2.7.0 | 赛果自动化 |
| 22 | v2.8.0 | 换版机制与导入加固 |
| 23 | v2.8.1 | 性能与守护（无新能力） |
| 24 | v2.8.2 | 文档收口（无新能力） |
| 25 | **v3.0.0** | 破坏：合同期 / 解约费 / 税 / 忠诚奖金口径重定义 |
| 26 | v3.1.0 | 球员库筛选搬进左栏 |
| 27 | v3.1.1 | 球员库左栏 UI 收口 |
| 28 | v3.2.0 | 球员库 D1 读消耗量化与治理 |
| 29 | v3.2.1 | 球员库 UI 缺陷收口 |
| 30 | v3.3.0 | 球员面板专项整改 |
| 31 | v3.4.0 | 球队页（公开列表 + 登录详情 + 自家队中心） |
| 32 | **v4.0.0** | 破坏：档案页改按 `fc_id` 寻址 + 球衣号归属转移 |
| 33 | **v5.0.0** | 破坏：球员写入口下线 + 名册真源归位（跨仓） |
| 34 | v5.0.1 | apex 域名收口 + 边缘 504 归因（配置修正，无新能力） |
| 35 | **v6.0.0** | 破坏：号码真源迁 FC26 存档表 + 生产落库 |
| 36 | — | **tour 单仓增量，不占本仓版本号**（赛事仓错误契约收口 + 账号投影对账，2026-09-23；本文件正文与 CHANGELOG 称「tour 侧增量」） |
| 37 | v6.1.0 | 球队与俱乐部双向建档同步（tour + club） |

**当前版本 v6.25.0**（显示时区偏好化：内部 UTC 达标、外部显示可调默认北京；零迁移零生产写）——**已上线**（2026-10-03 发布，与 v6.24.1 同批：用户下令「push」，push `3842154..b75cff5`（7 枚 = v6.24.1 两枚 + v6.25.0 五枚）触发 CF Workers Builds 自动部署，生产 Version **`cfb72cf3-b23d-45fa-82a0-256110468917`** @2026-10-03T16:36:14Z；上线回读 health/players/clubs/squads/market-listings 全 200、线上入口资产 `index-C9tweD-5.js` / `index-CVbmy9gz.css` 与本地 6.25.0 构建 sha256 逐字节一致（`58879836…`）、线上 JS 版本串 `6.25.0`）：新增 `web/src/lib/datetime.ts` 共享时区层（偏好三档 `asia/shanghai` 默认 / `utc` / `system`，localStorage 键 `whl.tz` 非法值回落，`whl:tz-change` 自定义事件 + `storage` 事件双同步，Intl zh-CN `formatToParts` 自拼短横线格式，formatter 按 pref+opts 缓存，null/非法 ISO 统一 `'—'`）；TopBar 时钟图标下拉（未登录也可见）+ 收件篮信封图标化（红点沿用 `.inbox-unread-dot` 锚图标右上）；全站时间消费点收敛 `useTimeFmt()`——裸切片 18 处 + 纯日期切片 4 处 + 浏览器本地 `getHours` 2 处 + CoachPanel 硬编码「（UTC）」标注改随档 label，静态锁 `tests/datetime-display.test.ts` 全仓扫描锁死（Intl/timeZone 单点化 + 裸切片清零）；倒计时 `use-countdown` 不动（绝对时刻差与时区无关）。测试计划 `docs/test-plans/v6.25.0-timezone-display.md`（qa-test-planner）。验收：typecheck 三份全清、vitest **74 文件 / 1271 例**全绿（v6.24.0 基线 72/1259，净 +2 文件 / +12 例）、build 成功、e2e **20/20**（新增 ⑰：时钟下拉切 UTC 账本时间串即变 + 收件篮图标化 + Esc 关闭 + 红点 aria 条数播报）、单测含 TC-A10 跨日进位（`15:59:00Z`→`23:59` / `16:01:00Z`→次日 `00:01`）。code-review-skill 评审修 4 处（ClubsPage 过期时间 `?? '长期'` 死分支 + 带 T 切片、SeasonsPage/PlayersPage 纯日期切片）。判级 minor（新增用户可见能力；纯展示层，服务端判定/触发器/`deadline_at` 语义零改动）。细节见下文 v6.25.0 节。
**上一版本 v6.24.1**（强制拍卖并入统一截止规则；零迁移）——**已上线**（2026-10-03 发布，与 v6.25.0 同批 push `3842154..b75cff5`，生产 Version `cfb72cf3-…` @2026-10-03T16:36:14Z；上线回读全过，见 v6.25.0 状态行）：用户裁决「除激活首价窗外都遵循统一截止规则，强制拍卖也是」，反转 v6.24.0 评审 P0-2 的豁免口径——`bypass.ts` createForcedAuction 创建即 `bidDeadline({lastBidAt:null})` 首算落 `deadline_at`（第四条创建路径对齐）、`routes/market.ts` 列表/详情展示条件 `type==='normal'` → `type!=='activation'`、`market-settle.ts` active 循环跳过收窄为仅 activation（到期无人出价 → 提前下架 + 10% 下架费；窗尾收口与管理方取消出口保留；`ledgerMovement` 幂等闸防双扣费）。顺带订正 dev 种子 2 条 listed_day 错位（101 顺势被惰性结算按新规则收口）。判级 minor（同仓语义闭环）。零迁移，push 即上线；细节见下文 v6.24.1 节。
**上一版本 v6.24.0**（转会市场改版：三入口统一竞价 + 卡片浮层改版；迁移 `0059`）——**已上线**（2026-10-03 发布，用户下令「先push」：push `147b170..3842154`（12 枚提交：`3a5a37b` 测试计划 → `60ac752`/`0a6422f` 批次 A → `f5ee8c3`/`e7743df` 批次 B → `e6d8296` 批次 C → `c01702f` e2e 判据 → `57224c3`/`947847d` 评审修复 → `3842154` 收口 docs）触发 CF Workers Builds 自动部署，生产 Version **`ba28a32d-5e4d-4032-bf7b-4e0be2dfb9e4`** @2026-10-03T11:14:52Z；**迁移 0059 随后按用户指令 apply**（`Executed 3 commands in 1.01ms`，触发器 SQL 与文件逐字一致、`d1_migrations` 末条 0059；本轮顺序「先 push 后 apply」——用户明令先 push，旧触发器下预检层不受影响仅缺并发兜底）；上线回读 health/listings 200、线上版本串 `6.24.0`、线上资产 `index-uOuErfsj.js`/`index-CsDft1P4.css` 与本地重构建 sha256 逐字节一致；code-review-skill **P0 2 / P1 4 全修** + P2 4 修 / P3 3 登记、变异 M1–M10 全红）：激活不再跳过竞价（首价窗 5min 落价转 bidding 公开竞价）、matched_pending 创建点从出价处理器挪到结算期（正式合同才进匹配窗、基准=竞价最终最高价）、挂牌即落 deadline_at + listed 提前收口（activation 除外；forced 豁免已被 v6.24.1 反转）、出价仅整数（激活首价=激活价豁免）+ nextMinBid ceil 预填、归零即拒三层、卡片 rail 骨架 A + 浮层 + hh:mm:ss 读秒（use-countdown 单例）、转会台 tab mine→bids 删挂牌表单（?tab=mine alias）+ 激活独立页 /market/activation + MarketNav 五项、暗黑修复 + 375 防折行；细节见下文 v6.24.0 节。
**上一版本 v6.23.0**（转会中心：市场 / 报价 / 谈判三域前端合并；零迁移零生产写）——**已上线**（2026-10-03 发布，用户下令「push」：零迁移直接 push `4b8acc3..147b170`（3 枚提交 = v6.22.0 发布记录 docs 枚 + `3c05181` feat + `147b170` docs 收口）触发 CF Workers Builds 自动部署，生产 Version **`0b2a6b83-cf28-46eb-8ba8-44de771b3c75`** @2026-10-03T02:29:32Z；上线回读 health/rumors/deals/listings 全 200，`/offers` `/negotiations` `/market/desk` `/market/mine` 四路径 SPA 入口全 200（换址与软提示为浏览器侧行为，e2e ⑤b/⑤d 已锁）；线上入口资产 `index-CIMWGMJC.js` / `index-DiRIIjvz.css` 与本地 6.23.0 重构建 sha256 逐字节一致、线上版本串 `6.23.0`）：feature 提交 `feat(market): v6.23.0 转会中心`，新页 `/market/desk`「我的转会台」聚合流水线说明条 + 待办速览三计数 + 谈判区 / 报价区 / 挂牌出价区，旧 `Offers.tsx` / `Negotiations.tsx` / `MarketMinePage.tsx` 三页删除搬进 `market/desk/`（git rename 86–88%），`/offers`、`/negotiations` 换址重定向（box 参数映射）、`/market/mine` 退役，TopBar 三入口合一「转会中心」，转会流水线 UI 显式呈现 + 逐条阶段徽标。评审 P0 1 / P1 1 已修（滚动对齐时间闸挡不住 effect 重跑的单次对齐、club 拉取失败误诊未绑定）+ 顺手修旧谈判子组件 toast 不显示。typecheck 三份全清、vitest **69 文件 / 1228 例**全绿（v6.22.0 基线 69/1225，净 +3 例）、e2e **19/19**（基线 16 + 换址 / 转会台结构 / 匿名软提示三例）、测试计划 `docs/test-plans/v6.23.0-transfer-hub.md`（变异 V1–V8 全红）。判级 minor（纯前端 IA，无跨仓消费）。细节见下文 v6.23.0 节。
**中间三版（其他会话窄屏整治三批，均已上线）**：v6.20.0 管理壳抽屉骨架 + 全站保底横扫、v6.21.0 编辑面板卡片化 + 品牌卡 + 教练台粘性列、v6.22.0 公开阅读页（球员页事件卡 + 参考型宽表粘列 + 顶栏渐隐提档），各自节见下文。
**上一版本 v6.19.0**（球员库移动端卡片化 + 全仓数值五档分段配色；零迁移零生产写）——**已上线**（2026-10-02 发布，用户下令「推送」：零迁移直接 push `368a1e0..7e14248`（4 枚提交）触发 CF Workers Builds 自动部署，生产 Version **`9e371144-5756-44fe-b452-38bd0096ea03`** @2026-10-02T09:59:15Z，Source `Unknown (deployment)`；上线回读 health/players/clubs/squads/market-listings 全 200，线上入口资产 `index-gyQ30RMW.js`（619.01 kB / gzip 195.55 kB，sha256 `6961002f…`）与本地 6.19.0 重构建 sha256 逐字节一致、线上版本串 `6.19.0`）：≤900px（与筛选抽屉同断点）整表换铭牌卡网格（竖轨位置药丸 + CA/PA 五档色 + 姓名/标记/TeamLogo/状态徽章 + 固定行序属性列表 + 透镜受筛行 + 窄屏排序行）；桌面零变化——唯一例外：标记列从可选列提为固定第二列（UID 后）、CA/PA/初始 CA 列字色随五档。配色 = sofifa.com 实测五档（≤50 红 `#e03131` / ≤60 橙 `#fd7e14` / ≤70 琥珀金 `#b7892b`（唯一替换档）/ ≤80 榈绿 `#66a80f` / ≥81 绿 `#2b8a3e`），`attrClass` 收归 `web/src/lib/players-library.ts` 共享，落点面板头部 CA/PA、雷达轴数值、属性页签、球员库表格、移动端卡片。设计 spec `docs/superpowers/specs/2026-10-02-players-library-mobile-cards-design.md`。typecheck 三份全清、vitest **68 文件 / 1209 例**全绿（v6.18.0 基线 67/1194，净 +1 文件 / +15 例 = 新建 `web/src/lib/players-lens.test.ts` 15 例）、build 成功、e2e **11/11**（⑧ 窄视口适配卡片列）、测试计划 `docs/test-plans/v6.19.0-players-mobile-cards.md`（19 TC，变异 V1–V5 全命中）、code-review-skill 评审 **P0 0 / P1 0** / nit 三条登记。判级 minor（新增用户可见能力；后端 / 迁移零改动）。细节见下文 v6.19.0 节。

**上一版本 v6.18.0**（市场信息架构改版：在售市场 / 海捞区 / 激活球员 / 市场情报；含迁移 `0058`）——**已上线**（2026-10-02 发布，迁移 0058 先 apply 生产再 push `376ad12..368a1e0`，生产 Version `42129131`，上线回读全过，见 v6.18.0 节状态行）：feature 提交 `c71b7ee`（29 文件 +2862/−676）市场 nav 四项：在售市场（改名）/ 海捞（成交动态与 CPU 榜撤，改海捞区搜索信息条 + 激活球员表格带模式切换）/ 市场情报（新第四 tab 匿名可读：传闻真真假假 + 已达成交易全 type）/ 我的。typecheck 三份全清、vitest **67 文件 / 1194 例**全绿（v6.17.0 基线 65/1169，净 +2 文件 / +25 例 = 新建 `tests/market-intel.test.ts` 26 例 + `tests/market-activatable.test.ts` 11 例 − 退役段 12 例）、e2e **11/11**、测试计划 `docs/test-plans/v6.18.0-market-ia.md`（变异 V1–V15 全命中）、code-review-skill 评审 **P0 0 / P1 2 已修**（激活证据链路断裂必 400、真料模板视角错配）/ P2-P3 登记。判级 minor（新增用户可见能力；退役三端点均同仓 web 同批替换、无跨仓消费）。细节见下文 v6.18.0 节。

**上一版本 v6.17.0**（海捞情报台：成交动态 + CPU 捞人榜 + 球员页海捞判定与定价参照；零迁移零生产写）——**已上线**（2026-10-02 发布，用户下令「push」；零迁移直接 push `b9ecda1..376ad12`（2 枚提交：`26ccde0` feat + `376ad12` docs 收口）触发 CF Workers Builds 自动部署，生产 Version **`e500cbd9-3da8-4b3e-92ef-8cba9cff1671`** @2026-10-01T16:15:38Z（UTC，≈本地 10-02 00:15）；线上入口资产 `index-6f54a0fz.js` / `index-C0o4lDhx.css` 与本地 6.17.0 重构建产物 sha256 逐字节一致、线上 JS 版本串 `6.17.0`；上线回读 `/api/health` `/api/clubs` `/api/players?limit=1` `/api/squads` `/api/market/listings` 全 200，`/api/market/sea-signs` 与 `/api/market/cpu-board` 匿名 401（教练门控 + 挂载生效），`/api/market/free-agents` 404（退役生效），公开详情实测出 `"seaSign":{"eligible":false,"reason":"转会窗口没开，现在不能海捞"}` 与 `"seaComps":{"scope":"none","rows":[]}`——新字段在线且被拦时不白算参照）。市场「海捞」tab 从自由球员名单改版为教练决策情报页（free-agents 端点退役，原实测 36,274 行/次为全站最大读放大器）：成交动态倒序 30 条本窗高亮 / CPU 捞人榜 CA 降序 + 行内 30% 试算 / 训练营激活原样；球员详情新增 `seaSign`（`checkSeaSignEligible` 与 `createFreeAgent` 守卫链同源）与 `seaComps`（CA±5 同档 ≤5 笔回落全局 ≤3，仅 ok 才算）。typecheck 三份全清、vitest **65 文件 / 1169 例**全绿（v6.16.0 基线 64/1140，净 +1 文件 / +29 例 = 新建 `tests/sea-sign-intel.test.ts`）、e2e **11/11**、测试计划 `docs/test-plans/v6.17.0-sea-sign-intel.md`（30 TC，8 变异全命中 + P1 修正后 V7 反向回验）、code-review-skill 独立评审 P0 0 / **P1 1 已修**（公开详情面白算参照，一行修 `compsSkip = verdict.stage !== 'ok'`）/ P2 2 / P3 3 登记。判级 minor（新增用户可见能力；`GET /api/market/free-agents` 退役为同仓 web 客户端同批替换，无跨仓消费）。细节见下文 v6.17.0 节。⚠️ v6.18.0 起本节的 sea-signs/cpu-board 端点与 CPU 捞人榜、成交动态段已按用户裁决退役/迁移（sea-signs 数据被 deals 覆盖），`seaSign`/`seaComps` 详情判定与定价参照保留。

**此前批次 v6.16.0 / v6.15.0**（均 2026-10-01 发布上线——顶部段落链当时漏更两版，随 v6.17.0 收口补记；细节见下文同名节）：v6.16.0 管理端成长批量补录台（Version `5cddbf5b-…`，零迁移）；v6.15.0 场次天气预报 + 预留 tour 展示接口（迁移 `0057`，Version `20c24c71-…`）。**生产迁移现状：已到 `0057`**。

**上一版本 v6.63.0**（徽章 × PlayStyle 全面合并：台账全量派生 + 跨段发放规则 + 位置资格 + 可逆抑制；含迁移 `0086`）——**已上线（2026-10-31）**：迁移 `0086` 于 push 前 apply 生产（`Executed 5 commands in 303.32ms`；只读核验：`d1_migrations` 末条 0086、247 发放银 24 已删保金台账 7/2、557 零数据变更且 FC 槽原貌保留台账 3/2、`idx_players_sort_ps` 消失、config 两键清零、**全表台账与迁移同源表达式对账 silver_drift=0 / gold_drift=0（18,301 行）**）；随后 push `56d00fd..f412485`（7 个提交）触发 CF Workers Builds 两轮自动部署——`f24537fa`（04:09:15Z，功能代码）→ **`310624e6`（04:10:31Z，生效 100%）**。发布轮插曲两枚：评审轮端到端用例超出 `ListBody17` 类型声明（发布复验 typecheck 抓出，`1f252a5` 补字段）；收口时 package.json 漏 bump（首轮部署版本串仍 6.62.0），随 `f412485` 订正重部署。上线探针：`/api/health` 200、线上首页资产 `index-d2h1BMYI.js` 与本地 6.63.0 构建逐字同名、线上版本串 `6.63.0`；`?ps=1` 不含 557（FC 银 1 被发放金 1 派生抑制）、`?ps=101` 命中 557、`?ps=124` 命中 247（发放金以基础 ID 筛中）；列表响应带 `playstyles` 合并清单（`source` 字段在场）、557 详情 `playstyles` = FC 银 16/41/32 + 发放金 101/131（被抑制银 1/31 消失）、`badges 3/2`；`sort=ps` 与 `sort=badges` 均 200。发布前复验 vitest **175 文件 / 2837 例**全绿（较收口 2836 多 1 例为工作区另一会话在途 oidc 用例）。判级 minor（口径重定义但存储形状不变、契约字段名不变、tour 零代码自愈）。typecheck 三份全清、e2e **29/29**、变异验证 4 靶全命中、code-review 🔴×1 已修。**生产迁移现状：已到 `0086`**。细节见下文 v6.63.0 节。

**本版本 v6.86.0**（worker 响应锚点收口：契约真源 + 全部装配点编译期锚定；type-only，零迁移零生产写）——**已上线 Version `aa1a7e04-875a-4e5b-a6a8-dda7b58defe9`** @2026-11-15T15:22:43Z（HEAD `4305f5a`，增量七枚 `88023d3..4305f5a`；push `cab2081..4305f5a`）：23 项已落地锚点（negotiations 五型 / results 三型 / growth-tier / registration 主链 / sea-sealed 四路 / players 既有锚）+ 两枚新 spec——① `ReplayHooksResult`（batch4:543 + seasons.ts:205 泛型 + api.ts re-export）、② `SquadNumberUpdateResponse { ok: true; id: number; number: string | null }`（batch2 补型 + registration.ts:474 挂泛型 + api.ts re-export + Player.tsx / NegotiationsSection.tsx 两调用点换契约型，手抄错型 `{ ok: boolean; number: number }` 退役）；`tests/contract-anchor-lock.test.ts` 两态锁切终态分支 + 探针改钉特征串。验收：typecheck 三份清、vitest **214 文件 / 3301 例**全绿（tests/ 唯一改动 lock test）、build 产物 36 资产 hash 前后逐文件一致、变异 10 式逐式弄坏即还原（M1–M6 与 M9 红点随收口材料在案，M2/M4/M5 预期按实测订正；M7/M8/M10 补跑记录见测试计划 §9.3）。测试计划 `docs/test-plans/v6.86.0-anchor-closeout.md`（43 TC + 十式变异，§9 已回填 + §10 实际交付对照）。e2e 24/29：5 个失败均为本地夹具/既有断言漂移（④ v6.67.0 双翻页条 strict mode、⑤c/⑲/⑪/⑳ 依赖本地会话与数据），本版 type-only 无运行时面。细节见下文 v6.86.0 节。
**上一版本 v6.85.2**（冠名首窗在签约/接班时即发；零迁移）——**已上线 Version `4553fb98-f5ee-4cfc-9bb2-47d8ac1f14dd`** @2026-11-14T06:02:28Z：push `aad4602..61f27c8`，线上 `/api/health` 200、入口 `assets/index-Cm3GI6vT.js`、包内版本串 `6.85.2`。存量里昂合同（id=1，club 66）补首窗：`windows_remaining 6→5`、`naming_fee +9.251`（`ref_type='offer'`、`ref_id=2`）、审计 1 条。`acceptOffer` 判断起始窗是否已结算、当前是否开窗：无 active 且起始窗非当前开窗时，首窗 `naming_fee` 立即入账、`windows_remaining` 减 1；有开窗仍等关窗收，有 active 的换签不补。`activateQueuedStatements` 新增 `firstFeeClubIds`，关窗批先收旧约、再转正 queued，本窗没有旧合同收费的队当批补发首窗。首窗流水 `kind='naming_fee'`、`ref_type='offer'`、`idempotent=true`，并用 `changes()>0` 防合同未落库仍收费。验收：`tests/market-rounds.test.ts` 78/78、typecheck 三份清、`npm test` **213 文件 / 3,290 例**、build 4.63s。细节见下文 v6.85.2 节。
**上一版本 v6.85.1**（冠名签约不再依赖转会窗；操作反馈可见；零迁移）——**已上线**：push `4952e51..aad4602`，CF Workers Builds 自动部署 Version `e1644782-5d9c-4216-b605-4291b5ea700f` @2026-11-14T05:14:00Z；线上 `/api/health` 200、入口 `assets/index-vVbT3a-e.js`、包内版本串 `6.85.1`。`acceptOffer` 以报价所属轮的 `opened_season/opened_window` 作为合同起始窗与对赌兜底 seed，删除「转会窗口没开」409；`renewNaming`/`terminateNaming` 改用 `namingClock()`（当前开窗优先，关窗取最近赛季窗）；`NamingCard`/`FacilityOpsCard` 补渲染 `toastNode`，签约成功/失败提示不再被吞。验收：typecheck 三份清、`npm test` **213 文件 / 3,288 例**、build 5.34s。细节见下文 v6.85.1 节。
**再上一版本 v6.85.0**（冠名档位底价：弱队保底收入；零迁移）——**已上线**：push `f5988db..4952e51`，CF Workers Builds 自动部署 Version `41ed402c-4a7c-488a-9722-016143842cc4` @2026-11-14T02:39:22Z；线上 `/api/health` 200、入口 `assets/index-CDWvC9Bt.js` 与本地 6.85.0 构建 sha256 逐字节一致（`0835395a…`）、包内版本串 `6.85.0`。`naming_params` 新增 `tierFloor`（头部 `9` / 新兴 `6` / 口碑 `4`，每窗保底），`NAMING_TIER_FLOOR` 为默认；报价改为 `baseFee = tierFloor + namingBaseFee × industryFactor`，`buildPackages` 每套餐 `max(tierFloor, baseFee × factor)` 兜底，对赌奖金按兜底后费用计算；招商轮批量报价、品牌上门、续约同口径，已签合同与既有报价快照不追溯。生产 81 条 S9 W2 pending 报价原地重算（`tierFloorApplied=1`）：每窗 `96.827 → 461.936`、合同 `425.432 → 1,982.466`，19 条触发兜底，审计 `4823`；备份/回滚脚本在 `.tmp/`（回滚未执行）。验收：`tests/naming-ops.test.ts` 27/27、`tests/naming-tiers.test.ts` 26/26、`tests/naming-brand-profile.test.ts` 11/11、`tests/naming-bet-scale.test.ts` 8/8、`tests/market-rounds.test.ts` 76/76、typecheck 三份清、`npm test` **213 文件 / 3,286 例**、build 通过。
**上一版本 v6.84.5**（冠名卡文案：套餐名、企业档、奖金金额；零迁移）——**已上线**：push `492624d..f5988db`，CF Workers Builds 自动部署 Version `36670d19-aea7-4add-9caa-3a62d6bde26f` @2026-11-13T15:11:05Z；线上 `/api/health` 200、入口 `assets/index-CZQywQOT.js` 版本串 6.84.5。`ClubOffer`/`offerDto` 下发 `pkgName`、`baseFee`，报价卡不再显示 `套餐 3`，改 `对赌套餐`；档位统一 `头部企业/新兴企业/口碑企业`；删除品牌 `prefer` 偏向括号；对赌奖金按 `min(0.25,1/windows) × baseFee` 算出现金额，文案「每项达线得额外25%奖金（约0.26M）」，报价卡与现约同口径；合同区改「报价期已抽定，合同期内不重抽」。验收：venueCards 9/9、market-rounds 76/76、naming-brand-profile 11/11、typecheck 三份清、`npm test` **213 文件 / 3,284 例**、build 4.42s。
**上一版本 v6.84.4**（冠名报价卡片化、对赌条款报价期抽定、存量补抽；零迁移）——**已上线**：push `ee005d2..492624d`，CF Workers Builds 自动部署 Version `6cdf293c-8c52-4eea-82da-3040eb452d12` @2026-11-13T12:28:34Z；线上 `/api/health` 200、入口 `assets/index-CNK-FZzb.js` 版本串 6.84.4。`offerRow` 改为卡片结构，品牌/价格/条款/操作分行；对赌 `betTerms` 在 `buildRoundStatements` 与 `spawnVisitOffer` 生成报价时抽定并写入 `package_json`，`offerDto` 下发，`acceptOffer`/`activateQueuedStatements` 读快照不重抽；新增 `POST /api/admin/market/backfill-bet-terms` 给存量 pending/queued 对赌报价补快照（只改 `package_json`，幂等+审计）。验收：`tests/market-rounds.test.ts` 76/76、`venueCards.test.tsx` 8/8、typecheck 三份清、`npm test` **213 文件 / 3,283 例**、build 4.26s。存量 21 条已补写 `betTerms`（逐条核对 0 mismatch，审计 21 条，剩余无条款 0 条）。
**上一版本 v6.84.3**（转 CPU：负余额清零、CPU 队不再扣忠诚支出、队名后缀无空格；零迁移）——**随 v6.84.4 上线**：`ledgerReclaimAll` 账户条件从 `balance > 0` 改为 `balance <> 0`，负余额写正数流水（债务结清）并归零；`loyaltyMovements` join `clubs` 排除 `is_cpu=1`，CPU 队关窗不再扣忠诚支出；`cpuSuffixName` 生成 `待转队(CPU)` 无空格，两个改名端点归一化输入。验收：`tests/cpu-detach.test.ts` 30/30、`tests/season-settle.test.ts` 23/23、typecheck 三份清、`npm test` **213 文件 / 3,278 例**、build 4.47s。
**上一版本 v6.84.2**（冠名市场与消费中心时段解耦、站内信落点修正；零迁移）——**已上线（2026-11-13，Version `ac58a768`）**：删除冠名签约/续约/退约三处 `assertOpOpen('consumption')`，只保留转会窗口闸；`NamingCard` 去掉消费中心 gate 与提示，`ShopPage` 球场与冠名页签不再显示全局消费中心结束提示（设施经营仍按自身时段）；冠名类站内信统一改 `/shop?tab=venue`。验收：`tests/naming-ops.test.ts` 25/25、`web/src/lib/notify-links.test.ts` 13/13、typecheck 三份清、`npm test` **213 文件 / 3,276 例**、build 4.22s；push `6f9f7ec..ee005d2` → Version `ac58a768-bf4e-4db5-8142-52ab06d48f02` @2026-11-13T04:33:36Z；线上 `/api/health` 200、入口 `assets/index-H24efdpT.js` 版本串 `6.84.2`、`/shop?tab=venue` 200。
**上一版本 v6.84.1**（转 CPU 预检：已生效合同诉求不再阻断；零迁移）——**已上线（2026-11-13，Version `1c5b247f`）**：`contract_demands` 阻断条件改为 `status IN ('pending','countered') OR (status='accepted' AND applied_at IS NULL)`，避免关窗批生效后 `status='accepted'` 历史行永久挡住转换；新增 1 例（未生效阻断 / 已生效不阻断）。验收：`tests/cpu-detach.test.ts` 29/29、typecheck 三份清、`npm test` **213 文件 / 3,274 例**、build 4.92s；push `46f1dc7..01221b5` → Version `1c5b247f-4aa2-4bad-aba5-a36cae11a383` @2026-11-13T02:28:42Z。设计稿/测试计划同步。
**上一版本 v6.84.0**（玩家队 → CPU 队反向转换：五步向导 + P0 教练守卫 + 账本/券回收 + CPU 不入账；零迁移）——**已上线（2026-11-12，Version `87949e3b-937a-4d2d-8086-bb68a50640db`）**：新增 `GET /api/admin/clubs/:id/to-cpu` 预检、`POST /to-cpu/rename-tour`、`POST /to-cpu/rename-local`、`POST /to-cpu/unbind-all`；`requireCoach` 对 CPU 队绑定一律 403（OIDC 管理员兼绑也不放行）；`/clubs/bind` 绑定后直查 AUTH_DB，CPU 队回滚 409（顺带修 OIDC 绑定 502）；`ledgerReclaimAll`/`voucherReclaimAll` 批内读实际余额、负数流水归零，审计记 `balanceBefore/balanceReclaimed/vouchersBefore/vouchersReclaimed`；`home.ts` 关窗批维护费/冠名/档期对 CPU 置 0，`triggerEventBatch` 排除 CPU，`market-ops` queued 报价不转正；预检 12 类阻断（含 pending 事件/消费工单、active 冠名、当前 open 窗档期）；复核六项（含 `funds`）。验收：typecheck 三份清、`npm test` **213 文件 / 3,273 例**全绿、`npm run build` 4.86s 通过；push `8a07066..46f1dc7` 触发 CF Workers Builds 自动部署 Version `87949e3b-937a-4d2d-8086-bb68a50640db` @2026-11-12T15:09:11Z；线上 `/api/health` 200、`/api/admin/clubs/2/to-cpu` 匿名 401、`ToCpuPage-EeDUQCcW.js` 200。设计稿同步 v6.84.0，测试计划 `docs/test-plans/v6.84.0-cpu-detach.md`。首次真实转换（佛罗伦萨 110374、阿斯顿维拉 2）待用户单独下令。
**上一版本 v6.78.0**（PlayStyle 来源覆盖：S8→S9 继承 + 消费所得；训练营 XP 自动整季/半季；迁移 0094 + 读路径来源覆盖）——**已上线（2026-11-07，Version `947eeb96-988b-44e2-8304-5992b967b6aa`）**：新增 `player_playstyle_origin`（迁移 0094；70 条 growth + 7 条 shop 标记预留），`mergedPlaystyleList` 第三参把命中 `(kind,基础 psid)` 的 FC 项 source 覆盖为标记的 `source`（growth 角标「成长」、shop 角标「商店」，槽位/计数/筛选/导出不变），列表/详情按当前展示赛季批量查来源行、`meta` 不查；训练营赛季 XP 去掉 `half` 勾选，改由 `traineeSeasonTier` 按签入时点自动判定整季 40 / 半季 15 / 迟到不补。验收：typecheck 三份清、`npm test` **202 文件 / 3,150 例**全绿、`npm run build` 通过；数据 SQL（70 growth + 7 shop + 27 补发 + 2 回退）在本地 node:sqlite 合成库验证 growth=70/shop=7、15 人台账 0 mismatch；**生产已写**（0094 apply；revert/grants/markers/shop-markers/liberali-fix/recount/verify 全绿；`cache:epoch:public` 3171→3172）。push `d2583c4..fb2972b` 触发 CF Workers Builds 自动部署 Version `947eeb96-988b-44e2-8304-5992b967b6aa` @2026-11-07T03:24:44Z；线上回读 `/api/health` 200、Endrick psid31 `source='growth'`、Diogo Costa 52/53/56 `source='shop'`、训练营半季文案在场。细节见下文 v6.78.0 节。
**上一版本 v6.77.0**（机器通道：Bot 批量身份查询端点；零迁移、零生产写）——**已上线（2026-11-05）**：push `4ceb81e..49a989f`（3 枚：v6.76.0 / v6.76.1 docs 收口 + 本功能）触发 CF Workers Builds 自动部署，生产 Version **`83d6ac6b-19ea-4c05-9771-bbd594aeff27`** @2026-11-05T00:29:26Z（100%）；线上回读 `/api/health` 200、匿名 / 错签 `POST /api/internal/bot/bindings` 403、签名请求 200（`1101587110` → clubId 21 拜仁慕尼黑；未请求的 `999999999` 只回 `bound:false`）、201 个 QQ 400；`BOT_IDENTITY_SECRET` 已 `wrangler secret put` 写入（写入前该端点为 503 `unconfigured`，fail-closed 符合设计）。新增 `POST /api/internal/bot/bindings`：只读、HMAC 签名（`X-Timestamp` / `X-Sign`，±300s）、单请求 ≤200 个 QQ，响应 `{ok, bindings[{qq, bound, clubId, clubName, teamName, isCpu}]}`，只回请求中出现过的 QQ，不返回 `account_id` / 财务 / 合同；`BOT_IDENTITY_SECRET` 未配 503、验签失败与重放 403、形状不合法 400。数据源改为 `AUTH_DB.identity(provider='qq')` 主源 → `team_binding` / `team`，未命中回落 `qq_links`，`AUTH_DB` 未配回落本地 `club_bindings`，本地 `clubs` 补 `clubName` / `isCpu`——生产实测 `qq_links` **0 行**、`identity provider='qq'` **11 行（10 行有球队绑定）**，照设计文档原口径实现会全员 `bound:false`，设计文档 §4.7 已同步。公开面零改动、零迁移。验收：typecheck 三份清、`npm test` **202 文件 / 3,125 例**全绿（本端点 16 例）、code-review-skill 评审 5 条（4 条 low 已修、1 条登记）、工作流独立复核验收 8/8。**待办：`wrangler secret put BOT_IDENTITY_SECRET`（插件侧配同一值）后端点才从 503 变为可用**。判级 minor（跨仓只读契约、无用户可见面改动）。
**上一版本 v6.76.1**（审核队列新增「俱乐部」列；零迁移）——**已上线（2026-11-05）**：push `b205a3f..4ceb81e`（1 枚 feat）触发 CF Workers Builds 自动部署，生产 Version **`a8730e3e-cc67-4470-b3be-ccc2ddf5923f`** @2026-11-04T23:41:07Z；线上入口 `assets/index-CFECAamV.js`，管理端懒加载块 `assets/MarketPage-D_7NpK5U.js` 含 `activatorClubId` / `fromClubId` /「原队」，包内版本串 `6.76.1`；`/api/health` 200，`/admin`、`/playstyles` 200。审核队列在「球员」后新增独立「俱乐部」列：普通 / 激活 / 强拍 `from → to`（空端 `—`），海捞签入方 +「原队 X」第二行，解约 / 续约 / 留队取操作方，激活举报取激活方，队名后挂 `IdTag kind="俱乐部"`；API 加性字段 `transfer.fromClubId` / `toClubId`、`report.activatorClubId`；取义抽 `reviewClubDisplay()` 纯函数 + 11 例单测；零迁移、旧字段全留、前后端可独立回滚。code-review-skill 复核 P0/P1 0；两条 low（`part()` 未兜 undefined、测试夹具同 key）已修。验收：typecheck 三份清、`npm test` **202 文件 / 3,124 例**全绿。基于 v6.76.0。判级 minor（新增用户可见信息）。
**上一版本 v6.76.0**（一线队号码分配：批量改 / 清 / 对调；迁移 `0092`）——**已上线（2026-11-04）**：迁移 `0092` 先 apply 生产（`Executed 2 commands`；同队重复 0），push `a1e8689..61f1ee9`（4 枚，含既有纯文档 `b173695`）触发 CF Workers Builds 自动部署；线上入口 `index-IpCOlsNz.js` / `index-CW2YvtML.css` 与本地构建 sha256 逐字节一致，包内版本串 `6.76.0`；`/api/health` 200，`PUT /api/club/squad/numbers` 匿名 401、未知子路径 404。新增 `PUT /api/club/squad/numbers`（最终态 assignments ≤100；同 batch 先置 NULL 再写最终值，支持对调/链式；只写变动行；409 结构化冲突；每人一条审计）；迁移 `0092` 部分唯一索引兜底并发；`SquadNumbersDialog`（桌面浮层 / ≤760px 底部抽屉，草稿对调、清除、撤销、脏关闭确认、409 保留草稿）；阵容页与球员页两处入口；保存后乐观回写并失效名单/球员缓存。**移动端 360/390px 选中条被 flex 压缩、按钮与号码格标题重叠已修复并二次上线（push `61f1ee9..b205a3f`，线上 `index-Duw4iyAT.js` / `index-C059s3ns.css`）**。基于 v6.75.0。验收：typecheck 三份清、`npm test` **200 文件 / 3,095 例**全绿、`npm run build` 通过。测试计划 `docs/test-plans/v6.76.0-squad-numbers.md`。判级 minor。细节见下文 v6.76.0 节。

**上一版本 v6.74.0**（转会台改版期 C：球员页状态条、转会浮层与 `transfer-panel`；零迁移）——**本地完成，未 push 未部署**。新增 `GET /api/players/:id/transfer-panel`（active 优先/否则最新 delisted；挂牌字段复用 `listingDetailOf` 与详情端点同口径；bids 50 笔、myBids 跨挂牌 20 笔、offers in/out 各 20、买方最新谈判、最近换队成交；未绑队 200；`private, no-store`；惰性结算 `waitUntil`）；`useTransferPanel`（30s stale，写后失效）；`PlayerTransferPanel` / `PlayerTransferDialog` 六段浮层（桌面 560px / ≤760px 底部抽屉）；`SideOps` 三态状态条与已结束分态（已售出/已签下/未中标/未成交），「去转会区」改深链。验收：typecheck 三份清、`npm test` **197 文件 / 3,062 例**全绿、`npm run build` 通过。测试计划 `docs/test-plans/v6.74.0-transfer-desk-phase-c.md`。判级 minor。细节见下文 v6.74.0 节。

**上一版本 v6.73.1**（修复：关窗页看板工资改按关窗后口径，含本窗到期的续约/涨薪；零迁移）——**已上线（2026-11-03 18:18 CST / 10:18Z，与 v6.73.0 期 B 同批 push）**：push `67916ca..a44e280` → CF Workers Builds 自动部署 Version `57f73b8c-dee6-4a91-b673-d4651a95324b`（100%）；生产入口 `assets/index-D3i-9jo6.js` 与本地构建 sha256 逐字节一致（`a206151f…`，包内版本串 `6.73.1`、管理端懒加载块 `MarketPage-IVjsww4y.js` 含 `wageAfter`）；`/` 200、`/api/health` 200、`/api/market/desk/summary` 与 `/api/admin/windows/overview` 匿名 401、`/market/desk?tab=bids&player=248` 200。`loadWindowOverview` / `squadAuditStatements` 过去只 `SUM(contracts.wage)`，而关窗批同批会把 `contract_pending_changes.wage_new` 写进合同（`applyPendingContractChanges`），于是「关窗前体检通过、关窗后超帽」，站内信与 `squad_audits` 存档也存着旧数字。**修法**：`src/worker/squad-audit.ts` 新增 `loadPendingWages`（判据与 apply 段逐字一致：`status='pending' AND effective_window_seq <= 当前窗序号` 且合同仍在原队），`SquadAuditRow` 加 `wageAfter`，超帽、`wage_cap` 体检、站内信、存档全改关窗后；管理端看板「工资」列显示 `wageAfter`（hover 显示现行值）。回归两条（`tests/squad-audit.test.ts`）：本窗到期才计入 / 下一窗的不提前算，以及站内信与存档数字。生产现状：S9 第 2 窗 13 队 51 条待生效，最大 +2.97m（诺丁汉森林 47.87→50.84），皇马 −8.98m。验收：typecheck 三份清、`npm test` **195 文件 / 3,040 例**全绿、`npm run build` 通过、本地浏览器看板 Baseline Utd 工资列显示 16.10（现行 8.60 + 待生效 7.50）。判级 patch。

**上一版本 v6.73.0**（转会台改版期 B：入口与角标；零迁移）——**已上线（2026-11-03 18:18 CST / 10:18Z，与 v6.73.1 同批 push）**：Version `57f73b8c-…`、入口 `assets/index-D3i-9jo6.js`（730.79 kB / gzip 230.57 kB，版本串 `6.73.1`，两版同产物）；`/api/market/desk/summary` 匿名 401。新增 `GET /api/market/desk/summary`（谈判 / 报价 / 出价三域待办 COUNT，一次 `db.batch`，未绑队全 0，`Cache-Control: private, no-store`，**不跑 `settleOverdue`**）；`useDeskSummary`（60s 轮询、回前台补一枪、失败静默）为顶栏「我的转会台」小入口 + 转会中心红点、MarketNav 第 2 位数字、桌内页签数字与 `待办 N · 进行中 M` 条共用；`/market/desk?player=` 深链展开目标球员行、目标不在本页签时给提示条。验收：typecheck 三份清、`npm test` **195 文件 / 3,038 例**全绿、build 入口 `assets/index-DxrUk2fh.js`（730.79 kB / gzip 230.57 kB，版本串 `6.73.0`）、变异验证 5 靶全命中。判级 minor。细节见下文 v6.73.0 节。

**上一版本 v6.72.2**（修复：转会台「我的出价」展开任意一行整页白屏；零迁移零契约变更）——**已上线（2026-11-03 14:57 CST / 06:57Z）**：push `b7cbb0e..67916ca` 到 `main`，CF Workers Builds 自动部署 Version `b6aa3ff7-0a01-4d06-a8b2-5d18a674ed38`（100%）；生产入口 `assets/index-BlKyrTi1.js` 与本地构建 sha256 逐字节一致（`b7775563…`，版本串 `6.72.2`）；`/` 200、`/api/health` 200；生产实数据复核挂牌 41 详情回 `highestBid 20 / 巴黎圣日耳曼`（与板面一致，忽略 superseded），无出价挂牌回显式 `null`。详情端点 `GET /api/market/listings/:id` 一直没回 `highestBid` / `highestBidder`，而前端 `MarketListingDetail` 复用 `MarketListing` 的类型声明、面板按 `highestBidder !== null` 判真后读 `.name` ⇒ `TypeError`（undefined.name），`web/src` 无 ErrorBoundary 于是整页白屏。**修法**：详情端点由已有的 `MAX(amount)` 与出价历史算回两字段（零额外 D1 往返）；面板改按 `== null` 判。回归两条（详情有出价回最高价+领先方、无出价两字段显式 `null`），旧代码恰红、新代码全绿。验收：typecheck 三份清、`npm test` **193 文件 / 3,020 例**全绿、`npm run build` 通过、本地 Playwright 修前 `pageerror`+白屏、修后正常渲染。判级 patch。

**上一版本 v6.72.1**（修复：已结算的上调会话把签约谈判列表打成 409；零迁移零契约变更）——**已上线（2026-11-03）**：push `bf728aa..b7cbb0e` 到 `main`，CF Workers Builds 自动部署 Version `504b1d89-9b31-4cb9-8a03-2fc18e83cf32`（100%）；生产入口 `assets/index-X-L78Gaf.js` 与本地构建 sha256 逐字节一致（`c5572ff2…`，版本串 `6.72.1`×1）；`/api/health` 200、`/` 200、匿名 `/api/negotiations?mine=1` 401。生产 club 66 在 2026-11-03 13:35 CST 报「签约谈判区看不到球员」，实为页签整个空掉 —— `listMySessions` 的自愈扫描逐条 `healSettlement` 已结束行，`applyContractTerms` 又先把上调拦截排在 `terms_applied` 幂等闸之前，于是 Talbi 那笔已成品的上调会话（transfer 188）让每次 `GET /api/negotiations?mine=1` 都抛 409，前端 `sessions` 恒 null、页签计数 0，两笔在谈上调单（Jacquet / Mawissa）不可见。**修法**：自愈扫描跳过 `promotion + completed` 行并给每行包 try/catch；`terms_applied` 幂等闸提到上调拦截之前。回归两条（`tests/negotiation-routes.test.ts` / `tests/apply-contract-terms.test.ts`），旧代码恰红、新代码全绿。验收：typecheck 三份清、`npm test` **193 文件 / 3,020 例**全绿（+2 例）、本地复刻生产形态从 `409` 转 `200`。判级 patch。

**上一版本 v6.72.0**（转会台按球员聚合 · 期 A；零迁移零新端点）——**已上线（2026-11-03）**：push `915db6e..b5836a8` 到 `main`，CF Workers Builds 自动部署 Version `d5741771-4237-43e8-8643-d41e6decd9fa`（100%）；生产入口 `assets/index-DobnR3oB.js` 与本地构建 sha256 一致（`a9f60df9…`），版本串 `6.72.0`×1、无 `6.71.0` 残留；`/api/health` 200、`/market/desk` 200、匿名 `/api/me/bids` 与 `/api/negotiations?mine=1` 401。**交付**：报价 / 出价 / 签约谈判三页签按球员聚合，桌面行内展开、≤760px 抽屉；新增 `status.ts` / `desk-rows.ts` / `DeskPlayerRow.tsx`，`GET /api/me/bids` 与 `GET /api/negotiations?mine=1` 补 30s coalesce 惰性结算。验收：typecheck 三份清、`npm test` 193 文件 / 3,018 例全绿、build 通过。细节见 CHANGELOG v6.72.0 与设计稿 `docs/superpowers/specs/2026-11-02-transfer-desk-redesign-design.md`。

**本版本 v6.71.0**（下放名额可配置 + 训练营硬拦 + 自愈地板；零迁移）——**已上线（2026-11-03）**：`npm run deploy` 生效 Version `99b7169e-9acd-4adf-b33e-82f378603088`；随后 push `615dd2e..915db6e`，CF Workers Builds 自动部署 Version `39184915-3978-4189-8bce-8682c5487e94`（同产物）。生产入口 `assets/index-De3yG08v.js` 版本串 `6.71.0`、`/api/health` 200、匿名 `POST /api/transfers/demote` 401。`demote_quota` 已 upsert 为 `{"default":2,"by_window":{"9:2":{"243":7,"14":7,"112172":7}}}`，只读回读 243/14/112172 = 7、default = 2。**缘起**：owner 要求「上调下放从入口到出口校验」，并给皇家马德里 / RB 莱比锡 / 诺丁汉森林本窗各 7 个下放名额（不受默认 2 个限制）。**交付**：`demote_quota` 配置与 `demoteQuotaFor` / `traineeMaxFor` / `traineeCountFor`；下放 INSERT 原子名额/训练营守卫 + `settledGuard`；下放同批作废 `contract_demands` / `contract_pending_changes`（`void_reason='demoted'`）；`healSettlement` 补训练营 5m 地板；`completeTransfer` 成约置 `terms_applied=1`；合同导入按合同类型同步 `players.status`；前端文案去硬编码。**生产数据修复（2026-11-03）**：切尔西 671/1331→trainee、915/1148/1157→normal，Virgili 2292 RC→5。验收：typecheck 三份清、`npm test` **192 文件 / 3,007 例**全绿（+8 例）、build 通过；code-review-skill 无阻塞项。判级 **minor**。细节见下文 v6.71.0 节。

**本版本 v6.70.0**（名单镜像与窗口期薪资可视化；迁移 `0090` / `0091`）——**已上线（2026-11-03）**：push `c37e8dd..615dd2e`（4 枚功能提交 + `chore(release)` 合入 PlayStyles 主线），生效 Version `009487d6-7e35-44b0-98a4-143177843425` @2026-11-03T01:49:18Z。上线前 `wrangler d1 migrations apply whl-club --remote` 先落 `0090_club_wage_baselines.sql` / `0091_squad_audits.sql`（`sqlite_master` 回读两表齐备）。上线回读：`/api/health` 200；生产入口 `assets/index-D1_mw3fi.js` 与本地构建逐字同名、包内版本串 `6.70.0`×1，新增文案「阵容与注册」「窗初」「未签约」「忠诚支出」在包内；管理端懒加载块 `assets/MarketPage-skDj_QjA.js` 200 且含 `windows/overview` 与「免检」。**交付**：名单改 `players ⋈ contracts` 纯推导（新模块 `src/worker/squad-view.ts`），`POST /api/club/registrations` 下线；`GET /club/squad` 新增 `unsigned` / `wages` 九字段 / `loyalty`；开窗批写 `club_wage_baselines`、关窗批写 `registrations` 快照与 `squad_audits`；CapBar 三段；管理端 `GET /api/admin/windows/overview` 实时看板；关窗给不通过真人队发 `squad_audit_failed` 站内信。验收：typecheck 三份清、`npm test` **192 文件 / 2,999 例**全绿、build 通过、期二/期三变异各三靶全红。判级 **minor**。测试计划 `docs/test-plans/v6.70.0-squad-mirror.md`。细节见下文 v6.70.0 节。

**本版本 v6.69.0**（PlayStyles 图标 / 说明 / 图鉴 / 静态资源 404 修复；零迁移零生产写）——**已上线（2026-11-02）**：push `bfdae7c..d78d120` 4 枚（feat / test / docs / 文案收口），生效 Version `3b1cb1ba-728a-43eb-bf82-27615a91c60d` @2026-11-02T15:39:26Z（100%）。上线回读：生产入口 `assets/index-C4675Bf3.js` 与本地构建逐字同名，包内版本串 `6.69.0`×1，新增文案「远距离扑救 / 一对一出击 / 门将扩大扑救范围」均在包内、`预览线` 0 处；`/assets/icons/playstyles/1.webp` 200 `image/webp` 1,222 B、`101.webp` 200 2,422 B、`9999.webp` **404 空体**（不再回落 SPA HTML）；`/playstyles` 200 `text/html`、`/api/health` 200。**缘起**：owner 要求「从 futbin 里看看能不能获取 playstyles 的图标」，随后追加「把 playstyle 描述介绍等工作做了」，并拍板四入口全做、图鉴入口放右上角 ≡。**交付**：72 枚 64×64 WebP（36 银 + 36 金，共 136 KB）落 `web/public/assets/icons/playstyles/`；`web/assets/ref/playstyle-desc.json` 36 条中文（定位句 + 银/金两档，底稿取自 FUTBIN `26/playstyles`、中文重写）；新页 `/playstyles` 六类图鉴 + ≡ 菜单入口；徽章桌面 `title` / 窄屏底部说明层；商店徽章卡行内说明；`run_worker_first` 扩 `/assets/icons/*`，Worker 把 SPA 回落改判 404（`no-store`）。验收：typecheck 三份清、`npm test` **191 文件 / 3,008 例**全绿（新增 3 文件 19 例）、build 通过、变异 M1–M7 全红。判级 **minor**。测试计划 `docs/test-plans/v6.69.0-playstyles.md`。细节见下文 v6.69.0 节。

**上一版本 v6.66.1**（消费中心候选放开到本队全部球员，含训练营；零迁移零生产写）——**已上线（2026-11-02）**：push `3b4af50..0f1d706` 3 枚（feat / test / docs，本版从 `origin/main` 新开分支 `feat/v6.66.1-shop-all-players` 落地，未夹带 v6.66.0 的两枚记录 docs），生效 Version `befe1fbd-29a9-41e5-b5db-2af25ce35182` @2026-11-01T17:35:07Z（100% 流量，前版 `b4dbecfd`）。上线回读（2026-11-01T17:36Z）：生产入口 `assets/index-CP-WPN7s.js` 与本地 `web/dist/index.html` 逐字同名，包内版本串 `6.66.1`×1、无 `6.66.0` 残留，三分组文案「一线队 / 训练营 / 挂牌中 / 其他」均在包内；`/api/health` 200、`/api/shop/squad-state` 匿名 401（门控未被放宽）、`/` 仍 `cache-control: no-store`。**缘起**：owner 要求「消费中心里，本队所有球员（包括训练营）都应该能买」，经 grilling 两轮定案（版本 6.66.1——6.65.5 号段已被越过；三分组不 join contracts；挂牌中仍可消费；不校验合同）。交付：`GET /api/shop/squad-state` 去掉唯一 status 白名单（`src/worker/routes/shop.ts:36-41` 的 `status IN ('normal','listed')`）改裸 `club_id = ?`，行类型与 `SquadStatePlayer` / `ShopSquadStatePlayer` 补 `status`，`web/src/pages/shop/ShopPage.tsx` 的 `PlayerSelect` 改 `<optgroup>` 三分组「一线队 / 训练营 / 挂牌中」+ 未知状态「其他」+ 空组不渲染。服务端 `loadPlayer` 与五类商品守卫本就不看 status，消费资格与审批语义零改动。验收：typecheck 三份全清、定向 2 文件 / 60 例全绿、全量 vitest **184 文件 / 2,960 例**全绿（v6.66.0 基线 184 / 2,952，+8）、build 通过、变异 M1–M5（SQL 回白名单 / DTO 去 status / 分组恒一线队 / loadPlayer 加白名单 / 删训练营组）全红。判级 **minor**（新增用户可见能力）。测试计划 `docs/test-plans/v6.66.1-shop-all-players.md`。**生产迁移现状：已到 `0088`（本版零迁移）**。细节见下文 v6.66.1 节。

**上一版本 v6.66.0**（审核通过即过户：成交挂单收口 → 谈判在途判据替换 → 顺序翻转 + 交易撤销）——**已上线（2026-11-01）**：push `e011986..3b4af50`（4 枚 = v6.65.4 上线记录 `6cda6a6` + 三期 `18507fd` / `5ad6a45` / `3b4af50`），生效 Version `b4dbecfd-9e81-4e43-834d-d643b4b55130` @2026-11-01T14:51:47Z；迁移 `0088_transfer_terms_after_ownership.sql` 于 push 前 apply 生产；25 条历史 `pending_review` 挂单已收口（`still_blocking=0`，余 4 条仍在谈判）。细节见下文 v6.66.0 节。

**上一版本 v6.65.4**（谈判桌收口：已结束的谈判折叠区 + 球员要求单卡可折叠；入口 HTML 不缓存修 iPhone Safari 白屏；零迁移零生产写）——**已上线（2026-11-01）**（push `ce56d79..e011986` 4 枚 = v6.65.3 上线记录 docs 枚 `c7320fd` + 谈判桌收口 `c2517d8` + v6.65.0 上线记录 docs 枚 `6e1012c` + 入口 HTML 不缓存 `e011986`；末枚由 `c474b43` cherry-pick 而来，两个同名 `v6.65.4` 文档节已合并为一节。生效 Version `18d0f224-f438-4d0e-a256-d674b5934b3f` @2026-11-01T10:42:15Z（100% 流量，前版 `082307c8`））：owner 先提出「签约谈判区内每一个谈判可折叠」（v6.65.2 已上线），随后追加「球员要求部分也要可折叠」并明确「Q1-②，其余遵循推荐」，最后下令「按 6.65.4 版本号开工」。交付三块：**A 已结束谈判区**——`listMySessions` 拆成「进行中全量」与「已结束分页」两条查询（`endedBefore` 游标 + `endedLimit` 默认 10 / 上限 50），DTO 补 `endedAt` / `outcome` / `voidReason`，作废原因从 `audit_log` 四类 action 批量派生成人话（不新增迁移），前端换 `useInfiniteQuery` 并在页签底部加默认收起的「已结束的谈判 · N 场」区块，「查看更多」按游标续拉；**B 球员要求单卡折叠**——`DemandCard` 卡头整行可点 + chevron 真按钮，待处理/还价中默认展开、其余默认收起，记录 `whl-demand-fold-v1`，`?demand=<id>` 深链强制展开，正文 `hidden` 不卸载以保住还价草稿与两段式确认；**C 入口 HTML 不缓存**——owner 报「苹果 14 的 Safari 访问 club.whleague.win 一直卡在空白页」，查证代码无崩溃（iPhone 13 模拟访问生产 v6.65.3 正常渲染 2,883 字符、零 console error），白屏来自旧版 `index.html` 被浏览器/边缘缓存——当天 4 次部署每次替换带哈希的入口 JS 并删除旧文件，旧 HTML 请求已删除的 `assets/index-HK_qSiFW.js` 命中 SPA fallback 返回 `text/html` + `nosniff`，module script 被拒执行，React 永不挂载；交付 `web/public/_headers`：`/` 与 `/index.html` → `no-store`、`/assets/*` → `immutable` 长缓存、`/fonts/*` → 7 天，本地 `wrangler dev` 实测发现规则是**追加**不是覆盖，故不写 `/*` 通配。验收：typecheck 三份全清、全量 vitest **180 文件 / 2,937 例**全绿（基线 2,927）、build 通过且 `web/dist/_headers` 随产物生成、本地 `wrangler dev` 四类路径响应头逐条实测符合预期。判级 **minor**（A/B 为新增可见能力；C 为 patch 级修补，随同一版本上线）。测试计划 `docs/test-plans/v6.65.4-desk-collapse.md`。**生产迁移现状：已到 `0087`**。细节见下文 v6.65.4 节。上线回读（2026-11-01T10:44Z）：`/api/health` 200、`/api/clubs` 200、`/api/negotiations?mine=1` 匿名 401（新参数 `endedLimit` 未破坏门控）、入口 `assets/index-DtDW9CKD.js` 与本地构建逐字同名（版本串 `6.65.4`×1、无 `6.65.3` 残留）、生产首页 HTML 与本地 `web/dist/index.html` 仅差 Cloudflare 注入的 challenge 脚本（内容即当前构建）；响应头逐条实测：`/` → `cache-control: no-store`、`/assets/index-*.js` → `public, max-age=31536000, immutable`、`/fonts/inter-latin.woff2` → `public, max-age=604800`、SPA 深路径（`/market/board` 与不存在路径）→ `public, max-age=0, must-revalidate`；三处仍带 `cf-cache-status: HIT` 但**无 `age` 头**，属 Workers Assets 边缘资产库命中而非 CDN 缓存副本（故 `no-store` 已生效）。

**上一版本 v6.65.3**（消费中心资金口径统一为可支配 + 券：商品六类与球场施工同批；零迁移零生产写）——**已上线（2026-11-01）**：push `a18b214..ce56d79`（6 枚，含攒下的 v6.65.2 上线记录 docs 枚 `f83add5`），生效 Version `082307c8-1218-4528-933e-41c477dc2c5a` @2026-11-01T05:24:20Z（100% 流量，前版 `77daa2c2`）；上线回读 `/api/health` 200、入口 `assets/index-DJaekzN5.js` 与本地构建逐字同名（版本串 `6.65.3`×1）。起因是 RB 莱比锡（club 112172）「徽章提交没反应」：该队现金 0.35m + 券 0.45m、在途收入额度 44m，而消费域守卫只看裸现金（转会域看 `availableBalance`）⇒ 消费中心事实死亡。交付：`shop-ops.ts` 预检 + 批内守卫改「余额 − 冻结 + 授信」且统一 `ROUND(…,2)`、球场域同口径、`/api/me/club` 下发 `funds` 拆解、商品区拆解条与券抵文案、冠名退约/换约确认弹窗亮赔款。验收：typecheck 三份全清、全量 vitest **180 文件 / 2,927 例**全绿、build 通过、变异 10 靶（M9 等价变异）。判级 **minor**。测试计划 `docs/test-plans/v6.65.3-shop-funds-caliber.md`。**生产迁移现状：已到 `0087`**。细节见下文 v6.65.3 节。

**上一版本 v6.65.2**（签约谈判区每条会话可折叠；零迁移零生产写）——**已上线（2026-10-31）**：push `eaaa3e0..a18b214`，生效 Version `77daa2c2-cb76-4275-b47a-46bdcffae23a` @2026-10-31T15:42:26Z；回读 health 200、入口 `index-CvIvlf9d.js` 版本串 `6.65.2`×1、谈判分包 `MarketDeskPage-DZWzntg-.js` 含「上次报价 / 静默还剩 / 有新反馈 / 即将作废 / whl-nego-fold-v1」。玩家建议「签约谈判区内每一个谈判可折叠」，owner 定口径（m02355）「B 的交互 + C 的信息密度，默认多张全收起」并追加「已结算折叠区有必要单开一版」。grilling 六问裁决：静默倒计时做且每分钟重算（后端给 `expiresAt`）/ 摘要行只放三段（上次报价·预期工资·静默剩 Xh）/ 卡头整行可点（链接、输入、按钮除外）/ 「有新反馈」只做最小小字（本地 `lastSeenAt` 判定）/ localStorage 读取时按进行中会话裁剪并设 100 条上限 / 已结算折叠区另开一版。交付：`NegotiationsSection.tsx` 卡头-正文两层（正文 `hidden` 不卸载，保住 `OfferStep` 的工资草稿与两段式确认）、`useMinuteTick` 每分钟重算、`loadMySessions` 增 `expiresAt` 派生字段（复用 `SILENT_ANCHOR_SQL`）、`styles.css` 四段卡片样式；`NegotiationsSection.test.tsx` +6 例（含「收起再展开草稿还在」「本地 closed 优先于默认值」「残留 id 被裁剪」「有新反馈」）。验收：typecheck 三份全清、该文件 21 例全绿、变异验证（默认值改恒展开 ⇒ 首例必红）、全量 vitest **180 文件 / 2,912 例**全绿、build 通过。判级 **patch**。测试计划 `docs/test-plans/v6.65.2-nego-collapse.md`。**生产迁移现状：已到 `0087`**。细节见下文 v6.65.2 节。
**上一版本 v6.64.5**（撤回「出价当日不判定」；零迁移，含三行生产数据订正）——**已上线（2026-10-31）**：owner 要求「只部署本次改的代码，其他会话的先别管」，因此在 `origin/main`（`533b12f`）之上单独 cherry-pick 本版一枚后 push（`533b12f..c4a7729`），**未随行另一会话的 v6.64.4 五枚提交**；生效 Version `29581a52-2914-4d3c-bdb3-7369eab48e58` @2026-10-31T11:50:27Z，线上入口 `index-XxoOfqQw.js` 含 `6.64.5`×1、`6.64.4`×0。owner 报障「曼联 18:43 出价，应该是 21:43 截止，不是顺延一天」。根因是 v6.64.3 在 `bidDeadline` 里加的 `if (dayStr <= bidDayStr) continue;`——它跳过的是**出价当日**，而规则 4.4.7 的判定起点本来是**挂牌日次日**（`minOffsetDays = 1`，强拍 2），挂牌当天出价本来就进不了当天。owner 澄清该行初衷是「防止当天 18 点挂牌 21 点成交」，但这件事由 N+1 就管住了：生产反查两层无例外——没有任何挂牌的 `deadline_at` 落在自己的 `listed_day` 上，历史上也没有任何 `transfers` 在对应 listing 的 `listed_day` 当天生成。于是删掉那行，恢复「静默段装得进 18:00-23:00 时段就当日判定」：18:43 → 当晚 21:43、19:11 → 22:11，20:00 之后出价仍顺延次日 21:00。生产实拍 B. Mbeumo（listing 14）落库 11-01 21:00 系旧逻辑所致，连同 Kerkez（listing 10）、Diomande（listing 2）三行 `deadline_at` 一并订正为当晚 21:43:30 / 21:43:07 / 22:11:01（owner 授权写库）。验收：typecheck 三份全清、`tests/market-rules.test.ts` 22 例全绿（新增 18:43 回归锚 + 挂牌当天护栏）、全量 2,887 例中 2 例失败属 v6.64.4 在途工作且在干净 HEAD 上同样失败。判级 **patch**。测试计划 `docs/test-plans/v6.64.5-bid-deadline-same-day.md`。**生产迁移现状：已到 `0087`**。细节见下文 v6.64.5 节。
**上一版本 v6.64.2**（广告板白屏急救 + 名单自动下架口径；零迁移零生产写）——**已上线（2026-10-31）**：随 v6.64.3 同批 push `42931e1..533b12f`，生效 Version `e35a2355-e42b-4002-bab1-95e8eb6b21e0` @10:27:09Z；上线回读广告板 `total 30`、null 队名 0 行、player 90 已不在板。owner 报障「`/market/board` 一进去就白屏」，随后要求「应该在某些情况下，广告板就自动下掉，比如已挂牌已解约等」。根因链：生产 player 90 在 10-31 04:54Z 解约（`transfers id=36`，`from_club_id=33`）后成了自由身，但解约完成语句只清 `club_id` / 合同 / 成长，**没清旧东家的挂牌标记**（`players.transfer_listed` 仍 1）⇒ 广告板按 `transfer_listed = 1` 捞出这行，`clubName` 为 null ⇒ `TeamLogo.colorOf()` 对 null 做 `for..of` 抛 `TypeError: t is not iterable`，React 无错误边界整棵树卸载 ⇒ 整页白屏。四处修：`TeamLogo` 的 `name` 改可空并按空队名兜底；广告板副标题 `clubName ?? '—'`；`TransferBoardRow` 类型照真实载荷改 `clubId / clubName` 可空（旧类型写死 `string` 骗过 typecheck）；解约完成语句补清 `transfer_listed` / `list_price` / `min_offer_price` / `transfer_listed_at` / `offer_auto` / `not_for_sale`。另按 owner 要求把「自动下架」一次收口：广告板 WHERE 现在要求 `club_id IS NOT NULL`、`status NOT IN ('listed','retired','trainee')`、`not_for_sale = 0`、无 `pending_review`/`signing` 在途单据——挂牌中的球员（转会区已有要价与截止）、退役、训练营、非卖品、已被人买定在走流程的一律不上板；球员换队成约时也清掉旧东家的报价设置。验收：typecheck 三份全清、vitest **177 文件 / 2,860 例**全绿（v6.64.1 基线 2,856，+4 例）、build 通过。判级 **patch**（零迁移、零新端点；公开端点名单口径收紧）。测试计划 `docs/test-plans/v6.64.2-board-clubless.md`。**生产迁移现状：已到 `0087`**。细节见下文 v6.64.2 节。

**本版本 v6.65.0**（转会区提速 + 热刷新按钮；零迁移零生产写）——**已上线（2026-10-31）**：owner「希望整治『转会区』加载慢的问题；转会区加一个热刷新按钮（优先级高）」。基线实测 listings TTFB **12–16s**（health/clubs 基线 1–2s），根因坐实 = 结算对每张在售单（现网 35 张）逐行串行 `UPDATE deadline_note` ≈12s、且 30s 合并窗跨 isolate 无效每请求全付；grilling 六问裁决（读侧结算挪 waitUntil 的显示延迟接受 / 热刷新三样一起刷 / 不加自动轮询 / 骨架卡做 offers 不做 / 合一个版本号 / 保留基线测量）。交付四件后端（note 批量化 / ctx 11 键合一 / 聚合折进主查询 + 并行 / 读端点 waitUntil）+ 前端按钮与骨架卡，响应路径 ~40 趟往返 → 1–2 趟；变异三靶恰红。push `5b5ab66..c98da95`（4 枚，rebase 追平 origin/main 前移的 v6.64.4/v6.64.5 共 11 枚后重整哈希），生产 Version **`2029e9cd`** @13:35:52Z；**生产复测：listings TTFB×5 1.29–2.69s（提速 ~7–10 倍）+ 响应字段逐格核对通过**。判级 **minor**。细节见下文 v6.65.0 节。

**上一版本 v6.64.1**（海捞资格链补「在签约谈判」一关；零迁移零生产写）——**已上线（2026-10-31）**：owner 口述「海捞已经进入签约谈判的球员，应当阻止教练提出海捞申请，海捞资格查询也应该是无法海捞」。根因：海捞单审核通过后单据进 `signing`（签约谈判），球员此时还没过户、`players.club_id` 仍为空，而旧的在途判定 `findInFlight` 只认 `pending_review` ⇒ 同一名球员还能被第二家（或原队）再提一张单。改法：`checkSeaSignEligible`（`src/worker/bypass.ts`）在 pending 之后加 `signing` 关（`stage='signing'`、`errCode='sea_signing'`、400「这名球员的海捞单已经进入签约谈判，等它成约或作废再操作」），明标提交 / 暗标出标 / 开标重判共用一处生效；`GET /api/market/sea-lookup` 的快照副本同步改口径（`status IN ('pending_review','signing')` 一条查询、按状态分两个集合），球员页与情报台不会互相打脸；已作废/已成约不误伤（后者由归属关接手）。验收：typecheck 三份全清、vitest **177 文件 / 2,856 例**全绿（v6.64.0 基线 177/2,854，+2 例）、build 通过（`index-D9OFJQ2i.js` 717.91 kB / gzip 226.77 kB）。判级 **patch**（零迁移、零新端点、零契约变更）。测试计划 `docs/test-plans/v6.64.1-sea-signing-gate.md`。**生产迁移现状：已到 `0087`**。细节见下文 v6.64.1 节。

**上一版本 v6.64.0**（被激活挂牌的在途收入纳入预期收入 + 财政页单列数额；含迁移 `0087`）——**已上线（2026-10-31）**：grilling Q1-Q4 裁决定案（激活价保底计入 / 连资金闸一起变宽 / 统一乘 k / 财政页 Z 与 Y 同口径 ×k 后真部分和）。迁移 `0087` 于 push 前 apply 生产（重放三资金触发器，零数据写入，`Executed 7 commands in 2.20ms`；只读核验 `d1_migrations` 末条 0087、三触发器 SQL 均含源③ `activated_by IS NOT NULL` 语句）；push `d5f9224..8b189cc`（7 提交 = 另一会话 v6.63.3 两枚 + 本版本五枚）触发 CF Workers Builds 自动部署，生产 Version **`a102024c-b5db-4f7f-a979-db708bed2268`** @2026-10-31T06:25:08Z（100%）。上线回读：`/api/health` 200、线上首页资产 `index-Jec9N4rn.js`（717.91 kB / gzip 226.77 kB，sha256 `013b9c6a…`）与本地 6.64.0 重构建逐字节一致、线上版本串 `6.64.0`、`/api/club/balance` 匿名 401（教练门控 + 挂载生效）。发布前复验 vitest **177 文件 / 2,854 例**全绿。实施要点：源③毛额 = MAX(最高 active 出价, 激活价)——实施中抓掉 SQLite 两参 `MAX(NULL, ask)` 传播 NULL 的真缺陷（出价缺失时源③整行被静默跳过，COALESCE 0 修掉）；`balanceSnapshot` 改 CTE 物化明细一次（`pickedRowsSql` 裸子查询共用，文本锁证明触发器内嵌文本逐字不变）；`activationIncome`（未乘 k）+ `activationCredit`（×k）两字段同源派生。typecheck 三份全清、e2e **29/29**、变异三靶恰红（删源③ 4 红 / 去 COALESCE 4 红 / matched_pending 不退场 2 红）、code-review 🟡×1 已修（TC-M02 幂等重放用例）。判级 minor（资金闸口径变更 + 新增展示字段；`/api/club/balance` 契约向后兼容——新字段可选）。**生产迁移现状：已到 `0087`**。细节见下文 v6.64.0 节。

**上一版本 v6.14.0**（C3 招商轮：品牌报价制 + 主动签约退役；含迁移 `0055`/`0056`）——**已上线**（2026-09-29 发布，用户下令「发布」）：本地 7 枚提交 `ec3fa98..8cf8f12` 已 push（`07f050c..8cf8f12`，v6.14.0 六枚 + docs 收口枚随行）；迁移 `0055`/`0056` 于 push 前 apply 生产（`Executed 2 commands in 0.70ms`，只读核验两表 + 3 条 offer 索引含两个部分唯一 + `brand_visit` 种子 + `claim_token` 列在场，`d1_migrations` 56 条），CF Workers Builds 自动部署生产 Version **`df0640af-60c2-43c1-a5ba-c25b38a57e02`**（2026-09-29T10:09:11Z，Source `Unknown (deployment)`）。上线回读：`/api/health` / `/api/players?limit=1` / `/api/clubs` / `/api/squads` / `/api/market/listings` 全 200；匿名探针 `/api/admin/brands/market-round` / `/api/club/naming/quote` / `POST /api/club/naming/offers/1/accept` 均 401（挂载且守卫生效）；旧 `POST /api/club/naming/sign` 404（已下线）；线上入口资产 `index-BbEaJ6rg.js`（611.86 kB / gzip 193.68 kB，sha256 `630cd160…`）与本地构建逐字节一致、线上 JS 版本串 `6.14.0`。**生产迁移现状：已到 `0056`**。typecheck 三份全清、vitest **60 文件 / 1062 例**全绿（v6.13.0 基线 59/990，净 +1 文件 / +72 例 = 新建 `tests/market-rounds.test.ts`）、e2e **11/11**、变异验证 17 处 + 评审修复后 2 处全命中、code-review-skill 评审 P0 1 / P1 3 / P2 4 / P3 6（除登记不改外全修）。判级 minor（新增用户可见能力；`POST /club/naming/sign` 退役为同仓 web 客户端同批替换、无跨仓消费）。细节见下文 v6.14.0 节。

**上一版本 v6.13.0**（C2 冠名深度：档位性格 + 情绪演化 + 品牌主动解约 + 联赛冠军加成；含迁移 `0054`）——**已上线**（2026-09-28 发布批次）：迁移 `0054` 已于 push 前 apply 到生产（`Executed 5 commands in 3.56ms`，只读核验 `brand_pool` 3 头部 / 2 新兴 / 2 口碑、`d1_migrations` 末条 `0054_brand_tiers.sql`），随后 push `77f6eea..07f050c`（14 个提交）触发 CF Workers Builds 自动部署，生产 Version **`1e3cc95a-7f43-41ee-8fd4-93fe69169774`**（2026-09-28T15:50:43Z，Source `Unknown (deployment)`）。上线回读：`/api/health` / `/api/clubs` / `/api/players?limit=1` / `/api/squads` / `/api/market/listings` 全 200；`/api/cron/players-count` 403（CRON_KEY fail-closed 符合预期）；匿名探针 `/api/admin/brands` / `/api/club/naming/quote` / `/api/club/events` / `POST /api/admin/seasons/1/settle-season` 均 401（挂载且守卫生效）；线上入口资产 `index-nK5xirMD.js` + `index-BY0ef8kg.css` 与本地 6.13.0 重构建产物 sha256 逐字节一致（线上 JS 版本串 `6.13.0`）。**生产迁移现状：已到 `0054`**。测试计划首次按 qa-test-planner 约定设计（`docs/test-plans/v6.13.0-c2.md`）。插件只当参照系、可玩性偏离留痕（Q5 裁决），细节见下文 v6.13.0 节。

**更早版本 v6.12.0**（D3 随机事件域第三块：满意度与经营信号消费端 + LLM 草稿工坊 + 种子扩池；含迁移 `0051`/`0052`/`0053` 并直接编辑了未 apply 的 `0047`）——**已随 2026-09-28 发布批次上线**：迁移 `0045`–`0053` 共 9 枚已于 push 前 apply 到生产（`npm run db:migrate:remote` 一次全过，只读核验 `brand_pool` 7 行 / `event_pool` 30 条种子 / `d1_migrations` 53 / `satisfaction`·`reminded_at`·`next_attendance_mod`·`next_weather` 列全在场，待应用清单归零），随后 push `68fc154..77f6eea`（20 个提交，覆盖 A / B / C1 / E / D1 / D2 / D3 七块）触发 CF Workers Builds 自动部署，生产 Version **`55a54d84-9ca6-4b7d-999f-27064197238d`**（2026-09-28T10:02:19Z，Source `Unknown (deployment)`）。上线回读：`/api/health` / `/api/players?limit=1` / `/api/market/listings` / `/api/clubs` / `/api/squads` 全 200；D3 端点匿名探针 `/api/admin/events/pool` / `/api/admin/events/drafts` / `/api/admin/events/llm-status` / `/api/club/events` 均 401（挂载且守卫生效）；线上入口资产 `index-CF1Lyhhj.js` + `index-BY0ef8kg.css` 与本地 v6.12.0 重构建产物 sha256 逐字节一致（线上 JS 版本串 `6.12.0`；首次比对不一致是本地 dist 构建于 bump 版本号之前，重构建后一致）。同批上线的还有：上一版本 v6.11.0（D2 随机事件域第二块：选择型事件 + 玩家互动 + 超时兜底；含迁移 `0050`）、v6.10.0（D1 随机事件域第一块：`event_pool` 24 条种子 + `event_occurrences` + 管理端触发 + 11 键效果即时结算；含迁移 `0047`/`0048`/`0049`）、v6.9.0（E 块球场档期：`venue_bookings` + 5 类活动预订 + 关窗结算入账；含迁移 `0046`）、v6.8.0（C1 冠名活化：品牌池落库 + 行业系数 + 续约 + 热度动态；含迁移 `0045`）、v6.7.0（B 块可见性：近期主场战报 + 窗口财务汇总；零迁移零生产写，本地 `51a2380` + `5327b27`）与 v6.6.3（fix 订正：青训等级接入死忠演化 + 战绩查询按 tour 队 id 认人，本地 `1dd3924`）——各版本细节见下文同名节。**生产迁移现状：已到 `0054`**（v6.13.0 发布批次 apply）。再上一版本 v6.6.2（迁移 `0044` 已于 2026-09-27 apply 到生产；本批只加两条索引与测试锁、无 `src/` 运行时改动 ⇒ 收益即时生效；**已 push `6925cbd..68fc154` 并随 CF 自动部署上线**，Version `c15bb1ea-5d3c-4619-9730-687e99fbeaae`，2026-09-27T16:25:37Z，同批带上 v6.6.1 上线记录与另一会话的 e2e 修复 `68fc154`；生产迁移已到 `0044`）。v6.6.2 = 排序索引 batch 8（`fc_id` 排序侧 + `view=initial` 的 `pa` 变体）+ `fc_id` 筛选保持裸列的实测例外，见下文同名节；v6.6.1（已 push `49e6802..6925cbd` 并随 CF 自动部署上线，Version `1f5498c5-569e-41e9-8544-7901c1beae65`，2026-09-27T08:11:24Z）= 排序索引 batch 7（`china_plan` / `agent_tier` / `growth_gap` 两个视图口径）+ 成长空间筛选同源；同一次 push 还带上了 v6.6.0（球员库按角色筛选）与一份文档纪律说明。v6.3.0 设计定稿见记忆目录 `design-v6.3.0-offer-negotiation.md`；v6.3.1 是财政域留痕补齐 + 一笔线上订正（生产库已订正）；v6.3.2 给 `audit_log` 加 `origin` 列（来源通道）并把 `actor` 契约统一为「人类行为人 id，机器一律 NULL」（含迁移 `0039`，部署有顺序约束；历史 100 行 `origin` 回填已于 2026-09-26 执行，`null_origin = 0`）。v6.2.0 / v6.3.0 / v6.3.1 均已上线（v6.2.0 与 v6.3.0 收口时误记为「未 push 未部署」，2026-09-26 订正）；v6.4.0（报价子系统）/ v6.4.1（筛选侧同源化）/ v6.5.0（球员「标记」属性 + 队徽修复）/ v6.6.0（角色筛选）见下文各节。

---

## v6.90.0 · 数据报告中心：赛事收官 / 球队复盘 / 年度报告 + 站内信弹窗预留（2026-12-14，未上线）

**缘起**：club 平台已能用 TOUR_DB 只读数据展示当前态榜单与赛季摘要，但没有「把一段范围的数据收拢成一份可读、可存档、可分享的报告」的能力。本版新增由 cron 自动生成的三类快照报告（赛事收官、球队赛季复盘、自然年年度报告）与统一「报告中心」，并落地站内信分层分级与弹窗通道的机制（本期默认不生效）。

**裁决（用户已定）**：只做数据报告，成就系统暂不做；三类报告全做在 club 平台；自动生成（5 分钟 cron）；自然年口径、跨年赛事整赛事归末年（最后一场完赛时间）；球队复盘仅本队教练与 admin 可见；页面为主、长图为副产物；报告页只读（筛选/切换/展开，不做可调参评分）；pop-up 只预留机制，默认没有 high 模板。

**交付**：
- 迁移 `0098_report_snapshots.sql`：`report_snapshots`（kind/scope_key 唯一、fingerprint、generated_at、notified_at）+ `report_meta`（首启静默标记）；`tests/d1.ts` 迁移清单同步。
- 契约 `src/contract/reports.ts`（三类 payload、列表项、详情、弹窗项）；`web/src/lib/api.ts` 只 re-export。
- 纯函数 builder `src/core/reports/`：赛事收官（主赛/次级组/资格赛分层、淘汰赛/纯循环领奖台、两回合总比分+次回合点球、射手/助攻/纪律/之最/轮次趋势）、球队复盘（战绩/主客/近 5 场/球员/伤停/narrative）、年度报告（跨赛事按 playerId 合并、clubOfYear、coverage）。
- 生成 tick `src/worker/reports/`（`runReportTick`，接在 `scheduledTick` 的 `runSettleTick` 之后）：只认 `archived` + 全部场次结束；指纹含全部事件字段（改判可重算）；首启静默回填（`report_meta.initialized`，首 tick 有错不落标记）；年度只生成上一年；失败按赛事隔离。
- 路由 `src/worker/routes/reports.ts`：公开 `GET /api/reports`、`/api/reports/tournament/:id`、`/api/reports/annual/:year`（guard 限流+缓存）；私有 `GET /api/reports/mine`、`/api/reports/club/:clubId/:tournamentId`（教练本人/admin，no-store）；新增缓存 scope `reports`。
- 站内信：`report` 类目（第 9 类）+ 三模板 `report_tournament_ready` / `report_team_ready` / `report_annual_ready`；`NotifyMeta.popup` 分级字段（缺省 normal）+ `templatesWithPopup`；`GET /api/notifications/popup` + `findPopupCandidate`（本期无 high 模板 → 恒 `{item:null}`）；通知行 payload 持久化 `href` 并透传到列表响应；`web/src/components/NotificationPopup.tsx` 挂在 Shell（恒不渲染）。
- 前端 `web/src/pages/reports/`：报告中心（年度切换、三组卡片、登录后显示球队复盘组）、赛事/球队/年度三详情页（404/403/空态）；`web/src/lib/report-image.ts` 原生 canvas 1080×1920 长图（无第三方库）；TopBar 加「报告中心」入口。
- 测试计划 `docs/test-plans/v6.90.0-data-report-center.md`；设计/实施计划 `docs/superpowers/{specs,plans}/2026-12-14-data-report-center*.md`（本地提交，不 push）。

**验收（实测）**：见 CHANGELOG v6.90.0「Verified」。

**评审（superpowers-reviewer，整分支 `5a44314..d508c54`）**：Spec 载荷口径全部 ✅；0 Critical / 5 Important / 9 Minor。5 条 Important 已修（`0d3bd83`，先写失败测试再修）：① 淘汰赛名次改按出局轮次（`elimRankMap`：半决赛负者并列 3、八强负者并列 5、季军赛分 3/4，判不出晋级方记 null，不用积分榜兜底）；② 年度 `moments` 改为各赛事只取 `topMatches[0]` 后按分差→总进球排序取前 5；③ `teamCount` 只计主赛上过场的队（排除资格赛/次级组专属队，夹具补资格赛专属队）；④ 两个时间炸弹测试（tick 年度、web 报告中心默认年）改为按 `new Date().getUTCFullYear()-1` 动态取年；⑤ 伤停加载核对真实 TOUR_DB schema 后恢复按本赛事阶段范围化查询（`injury`/`injury_miss`/`match` JOIN，去掉全表查询与静默 catch）。Minor 9 条只登记不改（外层 try/catch 缺失、首次通知入队失败不重试、快照 as 强转无 schemaVersion 校验、私有组无 loading、clubOfYear 标签、陈旧文案、0 场次空报告、助攻口径与 RT-12 测试缺口、UI 测试 mock hooks）。

**待办**：未 push、未 deploy；上线前需对生产 apply 迁移 `0098`（顺序：迁移 → push → 部署 → 等下一 tick 静默回填 → 回读 `/api/reports`）。

---

## v6.89.0 · 赛季跟随赛事系统：公开赛季状态 + 自动绑定本赛季赛事（2026-12-12，未上线）

**缘起**：赛事系统（Tour）新增 0049 赛季归属后，Club 的赛季/赛事绑定仍要管理员手工逐条建；Tour 的每小时同步又需要 Club 提供「全部赛季状态」和「最新赛季绑定」。本次把 Club 定为赛季真源，Tour 跟随；Club 侧补齐机器可读的公开赛季端点、绑定校验和自动绑定入口。

**裁决**：赛季生命周期由 Club 管，Tour 只跟随；绑定键为 Tour `tournament.id = season_tournaments.tournament_id`，并要求 `tournament.season_id` 指向的 Tour season 的 `club_season` 等于 Club 赛季号、`competition_type` 一致。只自动绑定本 Club 赛季的 Tour 赛事；跨赛季、类型冲突、未标类型只报告不写库。未知 `competition_type` 拒绝。

**交付**：
- `src/worker/routes/seasons.ts`：公开 `GET /api/seasons`（全部状态升序）、`GET /api/seasons/latest`（最新一季含 settled + 绑定）。
- `src/worker/routes/admin/seasons.ts`：`bind-tournament` 增加跨赛季/未标类型/类型不符校验；新增 `POST /api/admin/seasons/:id/sync-tournaments`（幂等；已存在同类型计数、跨赛季/类型冲突/未标类型分类；UNIQUE 竞态不 500；Tour 0049 前返回 409；空赛季回 note）。
- `src/contract/batch4.ts` + `web/src/lib/api.ts`：`SeasonLatestResponse`、`SyncTournamentsResponse`（含可选 `note`）。
- `web/src/pages/admin/SeasonsPage.tsx`：未结算赛季显示「同步本赛季赛事」，回显新增/已存在/冲突；绑定/解绑/同步后清空旧结算体检结论。
- `tests/season-follow.test.ts` 10 例 + `web/src/pages/admin/SeasonsPage.sync.test.tsx` 2 例。

**验收（实测）**：`npx vitest run tests/season-follow.test.ts web/src/pages/admin/SeasonsPage.sync.test.tsx` = 2 文件 / 12 例全绿；`npm run typecheck` 三份全清；`npm run build` 成功（仅既有 chunk 大小 warning）。Club 全量 220 文件 / 3446 例通过，6 例既有源码锁/格式锁失败（contract-anchor-lock、contract-source-lock、market-rounds、naming-tiers、playstyles），主 checkout 同样复现，不属本增量。

**待办**：Tour 分支 `feat/season-follow-calendar`（HEAD `2f05480`）尚未 push、远程 D1 未应用 0049；Club 本分支未 push。上线顺序：Tour 0049 远程迁移 → Tour push → Club push → 冒烟 `GET /api/seasons/latest` 与 Tour 同步。

---

## v6.88.4 · 淘汰赛晋级奖金两回合口径 + 档位重算（2026-12-04，已上线 Version 7b2aeb85）
**缘起**：S9 赛季奖金对账发现冠军杯淘汰赛晋级奖金全库 0 条流水。诊断到两个独立缺陷：① 旧实现从 `stage.config_json` 找 `entry_count`/`entryCount`/`bracket_size`/`bracketSize`/`size`，而生产淘汰赛 stage 的 `config_json` = `{"legs":2,"third_place":false,"source":{"from":1,"to":8,"fromStage":6},"final_legs":1}`，五个键都不在 ⇒ 解析 null ⇒ 静默不发且不留复核标记；② `before = entry / 2 ** round` 对 1 起轮次差一档（8 队首轮算成 4 队 → 发 final 12.5，应 semifinal 10），两回合制按单场确认还会两腿各发一次。

**裁决**（用户 2026-12-04）：「A应该是两回合晋级才发奖金，首回合没关系。」→ 晋级奖金只在一组**晋级分出后**发一次；另确认「按 winner」应镜像比赛系统的晋级器而非读下一轮席位（决赛无下一轮可读）。赛事库口径见 `whl-tournament-management-system/worker/lib/standings.ts:482 buildAdvanceStmts` / `:507 slotWinner`：按 `round:slot` 分组、要求全组 finished，两回合 `aggTwoLegs` 总分相加、总分平看第二回合点球（A 的点球数记在第二回合客队栏）、主客未互换返回 null。

**交付**：`src/worker/prizes.ts` 删 `MatchPrizeInput.stageEntryCount`、加 `KoTie`/`KoTieLeg` 与 `twoLegWinner`/`singleLegWinner`，`koProgressPrize` 返回「胜方 + 金额」且只在排序后最后一腿（`decider.matchId === m.matchId`）且两腿全 finished 时判定；档位改 `bracketSize / 2^(round-firstRound) / 2` 查表（bracketSize = 首轮组数 × 2；8 队赛制 R1 胜 10、R2 胜 12.5、决赛胜 5）。`src/worker/results.ts` 删 `stageEntryCount()`、加 `loadKoTie()`（`stage_kind !== 'elim'` 直接返回 null，故天气/联赛路径零影响；同 stage+round+slot 取腿 + 首轮形状 `MIN(round)`/`COUNT(DISTINCT slot)`；`note` 含「季军赛」或 slot 空 → 不成组不发）。幂等锚不变（`ref_id` = 第二回合 matchId）。`TECH_DESIGN.md` §9.1 实现状态段同步口径。

**验收（实测）**：`npm run typecheck` 三份全清；`npm test` **223 文件 / 3,444 例**，新增 `tests/ko-progression-prize.test.ts` 9 例全绿，`season-settle`（23）/`results`（12）/`growth`（34）全绿；夹具 `match` 表补 `slot`/`leg`/`note` 列以贴生产 schema（`results.test.ts:26`、`growth.test.ts:27`、`season-settle.test.ts:32`）。**如实留痕**：全量仍余 3 例红灯在 `tests/contract-anchor-lock.test.ts`（registration 响应金样）与 `tests/contract-source-lock.test.ts`（`src/contract/batch2.ts` 缺 `SquadNumberUpdateResponse`），属本增量之前的既有漂移、本增量未改这些文件，未处理。

**上线**：push `0065ab7..80b8cec`（1 枚）触发 CF Workers Builds；生效 Version **`7b2aeb85-3e07-45f8-944c-d7c5bb7e0c8d`**（2026-12-04T01:00:17Z）。回读：`/api/health` 200（`d1`/`tour_db`/`kv` 全 ok）、线上入口 `assets/index-ChzZxUHK.js` 版本串 `6.88.4`。零迁移。

**待办**：① 生产 4 组 1/4 决赛首回合已完赛、次回合 #310/#312/#314/#316 待赛 ⇒ 次回合确认后自动入账，无需补发脚本；② 历史多付 53.2（弃权订正 32.2 + 点球订正 21）与 match 61 比赛日收入补账，用户 2026-12-04 裁决「忽略」，不再处理。

## v6.88.3 · 构建目标降级：兼容国产浏览器旧内核（2026-11-21，已上线 Version 327aee19）

**缘起**：用户报告红米手机上百度 / QQ 浏览器打开 `club.whleague.win` 只有背景色。诊断：线上 HTML 只有一个 `<script type="module">`（无 `nomodule` 回退），Vite 6.4.3 未设 `build.target`、默认 `es2020`，主包含 474 处 `??`（Chrome 80+ 才支持）⇒ 旧内核（Chromium 66–79）在解析期直接 SyntaxError，整个 bundle 一行不执行，`#root` 为空、只剩 CSS 背景色。CSS 单独 200 排除了网络 / 404 / 缓存。

**交付**：`vite.config.ts` 设 `build.target: ["chrome79", "safari13"]`；新增 `tests/build-target.test.ts` 3 例静态锁；测试计划 `docs/test-plans/v6.88.3-legacy-browser-target.md`。

**验收**：typecheck 三份全清、`npm test` 222 文件 / 3435 例全绿、build 成功；主包 `??` 语法 474 → **0**（`xlsx` chunk 内 108 处是字符串 `# ??/??`，非语法），gzip 234.70 → 239.75 KB（+5.05 KB）；esbuild 按 chrome79 复核无待转换项。

**上线**：本地还压着 v6.88.1/v6.88.2 且迁移 `0097` 未 apply，本轮从 `origin/main` 单独 cherry-pick（`hotfix/build-target` 分支，`40bcbe5`）只推这一枚，push `ed61dc5..40bcbe5` ⇒ CF 自动部署 Version **`327aee19-47d4-4fbf-b7e3-8a630a7be87e`**（2026-11-21T13:02:03Z）。回读：线上 `assets/index-CXnEKRfz.js` 与 hotfix 构建逐字同名、线上 JS 版本串 `6.88.3`、`??` 语法 0、`/api/health` 200（d1 / tour_db / kv 全 ok）。

**未验证**：真机复测（红米 + 百度 / QQ 浏览器）。**边界**：只保 Chromium 79+，更低内核需 `@vitejs/plugin-legacy`（未做）；`:has()` 等 CSS 特性在旧内核仍会被丢弃，只影响样式细节、不白屏。

---

## v6.88.1 · 关窗通知 outbox 化：三段落库 + post_close 统一投递 + 管理端状态与重投（2026-11-21，已上线 Version 404f404e）

**上线**：2026-11-21 与 v6.88.2 一起 push（`40bcbe5..26654f0`，merge `26654f0`）；push 前先 apply `0097`。部署 Version `404f404e-1be9-4141-9ab7-a0f1805d9f51`（2026-11-21T14:57:06Z）；回读 5 端点全 200，线上入口 `assets/index-CqlCVxuX.js` 与本地构建逐字一致。

**缘起**：v6.88.0 B2 的 post_close 段把三类关窗通知（promotion_forced / home 段四模板 naming_* / squad_audit_failed）在 finalize 之后**直发**——崩在「段 done 与 post_close 之间」或 resume 跳过已 done 段时通知永久丢失（B2 自认注释原文「resume 跳过段的产出……数据不可得（B4 恢复范围）」）；且 `notifications.payload` 只落 `{text,...}` 渲染文本、查不到 season/windowSeq，squad_audit_failed 的 LIKE 查重恒不命中。B3 按施工表把三类通知改 **outbox 化**；测试计划 `docs/test-plans/v6.88.1-window-close-b3.md`（qa-test-planner，评审版 2/3），本地提交三枚 `a595c62`（主施工）→ `8e40a26` → `1f11b7e`（评审修复）。

**交付（六件）**：
- 迁移 `0097_window_close_notifications.sql`：`window_close_notifications`（`PRIMARY KEY(run_id, dedup_key)` 复合主键兼作 UNIQUE、`status` 紧枚举 CHECK、`attempt`/`last_error`/`created_at`/`sent_at`、`(run_id, status)` 索引；FK 裸引用照 0096 惯例；created_at/sent_at 不落 DDL DEFAULT、由语句构造器注入 NOW_SQL 同款 UTC ISO）。`dedup_key` 三族 = `promotion:{sessionId}` / `home:{clubId}:{template}:{序号}` / `squad:{clubId}`；`tests/d1.ts` 的 `MIGRATION_FILES` 追加。
- `src/worker/window-close-outbox.ts`（新）：`stageCloseNotificationStatements`（段内落库语句构造，`INSERT OR IGNORE` 与所在段收口批同批原子）+ `deliverCloseNotifications` / `retryCloseNotifications`（pending/failed 逐行投递，ok 才 sent，failed 记 `last_error` + attempt+1，坏 payload 直接标 failed 防每轮空转，单行独立 try/catch）。
- `src/worker/notify.ts`：抽 `queueClubNotificationEx` 严格返回 `{ok, count, error?}`（无收件人 `ok:true count:0` = 完成态）；旧 `queueClubNotification` 改薄壳、「吞错、失败返 0」旧行为逐字保留。
- `src/worker/window-machine.ts`：三段 staging——`promotion:{sessionId}` 并 preflight 收口批、`home:*` 并 home 段批、`squad:*` 并 squad_audit 段批；post_close 两个直发块删除改 `deliverCloseNotifications` 接线（失败只标 step failed + warnings，run 保持 completed）。
- `src/worker/routes/admin/market.ts` + `src/contract/batch4.ts`：`GET /api/admin/windows/close/status` 与 `POST /api/admin/windows/close/notifications/retry`（权限键均 `club.registrations.manage`；retry 只认最新 run 且非 completed 409、写审计 `window_close_notify_retry`）；契约两型 `WindowCloseStatus` / `WindowCloseNotifyRetryResult` 落 batch4.ts，`web/src/lib/api.ts` 只 re-export。
- `web/src/pages/admin/MarketPage.tsx`：`CloseStatusPanel`（7 段进度表 / warnings / 通知三计数 / 重试关窗 / 重试通知；`WINDOW_STATUS_LABEL` 补 `closing` 键）。

**评审修复（`1f11b7e`，计划同步修订版 3）**：
- finding 1+2（假绿面）：`forceSettleAtExpected` boolean → 三态 `ForceSettleOutcome`（settled-now / already-forced / skipped）；preflight `promoSessions` 反查「本 run 窗位内已强约成约」的会话（窗位圈定 + `settled_at >= run.started_at` + `settle_source='forced'`）——修复前 resume 只查 active，「强约成功 + 收口批失败 + resume」的会话凭空消失、通知永久丢；TC-B3-02 追加断言 5 钉死（修复前必红）；到期引擎两调用点适配（`already-forced` 不再直发防双份）。
- finding 3（at-least-once 并发面）：`markNotificationSent` / `markNotificationFailed` 加 `status IN ('pending','failed')` 前置抢占——收口只由抢到行的一方写（changes=0 计 skipped）；skipped 从「恒 0 防御值」改「被并发投递者抢先收口的行」，契约注释与 outbox 头注同步如实登记「投递动作本身拦不住，重复条数 = 并发投递者数 − 1」。
- finding 5：UI「重试关窗」出现条件收紧为 `run.status === 'failed'`（running 可能是另一管理员正在推进、点击必撞 409；进程硬崩留下的 running run 走父级「关闭当前窗口」resume，入口不丢）。
- finding 6：retry 端点较 ask 字面收紧（只认最新 run、非 completed 409、不回落更早 completed run）在端点注释注明理由。
- 变异矩阵补 MB3-09（三态退化回归）并执行命中、逐字还原。

**投递语义（四条，如实口径）**：① at-least-once 非 exactly-once，重复面两类（崩溃面 / 并发面）如实登记，TC-B3-05 按「多 1 行而非 0 行」诚实锁；② 通知失败不阻断关窗（run 保持 completed，post_close step failed + warnings，管理端可重试）；③ 无绑定 count=0 = 终态 sent，补绑不补发；④ B4 恢复范围 = cron 自动兜底投递不做（管理端 retry 人工兜底）+ resume 重建后段 parity（B2 遗留）+ 并发/崩溃 × 租约交错矩阵。

**验收（2026-11-21 于 HEAD = `1f11b7e` 实测）**：
- typecheck 三份全清；vitest **220 文件 / 3413 例全过**（118.75s；v6.88.0 B2 基线 219/3392，本批净 +1 文件 / +21 例 = 新建 `tests/window-close-outbox.test.ts` 21 例，TC-B3-01…12）；build 成功（入口 `index-CkrSjAwF.js` 755.59 kB / gzip 236.92 kB）。
- B3 子集 5 文件 164 例全绿：outbox 21 / window-close-runs 29（含 T05b 改造）/ parity 3（TC-B3-13 金样重捕获 + `expectB2Structure` 扩 outbox 行集 + B1 死数据清除）/ market-rounds 78（含 TC-ROUTE-07 源码锁改锁 `deliverCloseNotifications` 接线点）/ weather-forecast 33（迁移清单锁）。
- 变异：MB3-09 命中并还原；**MB3-01…08 执行产物未在工作区留存**（scratch/、.tmp/ 无变异轮日志），本收口不复述其结果——详见测试计划 §7.3。

**未覆盖与部署前置**：e2e 未在本批执行；UI 真浏览器人工复核无留存记录；firstError 诊断缺口未采纳（status/retry 响应不带投递失败原因，管理员查 failed 原因须直连 D1）；生产 apply 与上线回读未做。**部署铁律：迁移 `0097` 先 apply 再 push**（CF Workers Builds 无迁移步骤；新代码在无表生产上任何关窗段批 INSERT 即炸、关窗全断）。

---

## v6.88.2 · B4 关窗并发围栏与恢复 parity：段级租约围栏 + 让位零写入 + 洞校验（2026-11-21，已上线 Version 404f404e）

**上线**：2026-11-21 与 v6.88.1 一起 push（`40bcbe5..26654f0`）；push 前先 apply `0097`（3 commands，三表确认存在）。部署 Version `404f404e-1be9-4141-9ab7-a0f1805d9f51`；回读 5 端点全 200，线上入口与本地 `index-CqlCVxuX.js` 逐字一致。

**缘起**：v6.88.0 B2 的七段阶段机留下两个并发/恢复缺口——① 租约只在开始时 acquire（TTL 5 分钟），关窗跑得久或卡住时对手须等 TTL 过期才能接管，接管交错下旧持有者仍可把已 done 段覆写（attempt 虚增 / summary_json 污染——summary 是 finalize 回读源）、旧持有者的失败收口会清新持有者租约并翻 run；② `nextPendingStep` 对「非前缀 done」的洞态 steps 静默跳段推进。B4 按施工表 F1–F7 落地围栏；测试计划 `docs/test-plans/v6.88.2-window-close-b4.md`（TC-B4-01…18 + M1…M6，§7 为施工轮执行记录）。

**交付（六件，全部本地、零迁移零生产写）**：
- `src/worker/window-close-runs.ts`：F1——`completeCloseStep` 两分支与 `completeCloseRun` step 语句各加 `AND status <> 'done'`（SQL 层挡 done 覆写，attempt 不虚增、summary 不被污染）；F2——`markCloseStepFailed` 加第 5 参 `owner`，run 语句加 `AND lease_owner = ?`（旧持有者失败收口不清新持有者租约、不翻 run）；F3——新原语 `renewCloseLease(db, runId, owner, ttlMs)`（CAS 续租语句，批尾追加与业务同批原子）、`assertCloseLeaseHeld(run, owner)`（失配抛导出的 `CloseLeaseLostError extends HttpError(409, '关窗租约已易主，本次请求让位')`）；F6——`completeCloseRun` run 语句加 `AND status <> 'completed'`（末道围栏：接管交错下旧持有者 finalize 批不得覆写 completed run 的 summary_json/attempt；签名保持 4 参——TC-ROUTE-07 源码锁锚定该调用形状，「清新持有者租约」面由批尾续租 + 批前围栏承担，详见测试计划 §7.4-8）。
- `src/worker/window-machine.ts`：F4——六个段提交点（preflight 收口 / payroll / home / loyalty / squad_audit / finalize）批前 `assertCloseLeaseHeld(await loadCloseRun(...), owner)` 内联围栏、五个业务段批尾 `renewCloseLease` 续租（finalize 批除外——completeCloseRun 完成即清租）；外层 catch 对 `CloseLeaseLostError` **跳过 markCloseStepFailed 直接 rethrow**（让位 = 零写入：不标段 failed、不清新租约、不翻 run）；`markCloseStepFailed` 两调用点与 `completeCloseRun` 调用点传 owner。F5——`loadCloseSteps` 后洞校验：steps 必须「前缀 done」形状（∃ i<j 使 steps[i] 未 done 且 steps[j] done 即洞），破则 409「关窗步骤状态异常（存在跳段），拒绝推进」。效果：无锁窗口从「TTL 5 分钟」缩到「单段构建期」——跑得久的关窗不再被过期接管，接管交错下旧持有者至多损失一个已围栏段。
- `tests/window-close-recovery.test.ts`（新）：18 例——TC-B4-01 并发 claim 双局对账 / TC-B4-03 偷租围栏端到端（temp 窗 + 偷租触发器 + 对照局）/ TC-B4-04 三相（围栏先手 + F2 直接面 + owner 匹配对照）/ TC-B4-06 loyalty 段失败 / TC-B4-07+13 洞 409 两形态 / TC-B4-08 死亡跳段 completed 回放零写 + outbox 保持 + deliver 直调恢复 / TC-B4-09 冻结中间态 / TC-B4-10 F1 no-op 与 renew CAS 单元 / TC-B4-12 assert 原语 / TC-B4-14 偷租态第三方 POST / TC-B4-15 resume 摘要回读防御 500 / TC-B4-16 源码文本锁 / TC-B4-17 renew 边界 / TC-B4-18 登记面 + M5 载体。
- `tests/window-close-parity.test.ts`：追加 TC-B4-05 恢复 parity A/B 对照（B 份 loyalty 段炸后 resume，漂移按计划 §10.8 第 1 条登记口径锁死：allowlist 六项之外 A/B 逐格全等；GOLD 三局一字未动）。
- `package.json` 6.88.1 → 6.88.2。
- `docs/test-plans/v6.88.2-window-close-b4.md` §7 回填执行记录。

**验收（2026-11-21 实测）**：4 文件套件 `node node_modules/vitest/vitest.mjs run tests/window-close-runs.test.ts tests/window-close-outbox.test.ts tests/window-close-parity.test.ts tests/window-close-recovery.test.ts` → **4 files / 72 passed**（runs 29 + outbox 21 + parity 4 + recovery 18；runs/outbox 一字未改）；`npm run typecheck` 三份 EXIT=0；`npm test` 全量 221 文件 / **3431 passed + 1 failed**（净 +19 例 = recovery 18 + parity 1）。变异矩阵 M1…M6 逐条注入全部命中并逐字还原（`git status` 对 `ledger.ts` 零输出）：M1→TC-B4-10 红、M2→TC-B4-04 红、M3→恰 4 红（03/04/14/16）、M4→恰 3 红（07/13/18 登记面，载体保持绿）、M5→TC-B4-18 红（wage 双记）且 T05 等 runs 29 例全绿（§3 预判实测证实）、M6→TC-B4-05 红（GOLD 与 runs 全绿；「attempt=2」预判被 F1 守卫反转，按实测登记）。

**执行轮对计划的三处裁决登记**（详见计划 §7.4）：① TC-B4-18 拨步列改写——计划原稿的「finalize/post_close 保持 done」在 F5 下是后缀洞态必被 409 拒，载体改前缀形状（payroll..post_close 全 pending）、M5 红面改 wage（seedWindow 无 stadiums 行，maintenance 本就 0 行），原拨步列改为 F5 语义登记面用例；② 「squad_audits 行数翻倍」预判不成立——体检存档是 `INSERT OR REPLACE`（squad-audit.ts:244）幂等覆写；③ TC-B4-01 败者 409 文案按三分支集合口径（交错时点决定）。

**修复轮（2026-11-21，脚本指令「目标测失败，修复」）**：首版 F6 的第 5 参 `owner` 打破 `tests/market-rounds.test.ts` TC-ROUTE-07 源码锁（锚点逐字 `...completeCloseRun(db, run.id, CLOSE_STEP_FINALIZE, summary),`，:1857-1859）⇒ 全量恒 1 红；修复指令允许清单仍不含该测试文件 ⇒ 改在实现侧兼容：`completeCloseRun` 回 4 参签名、run 语句守卫换 `AND status <> 'completed'`（F6 why 字面目标由此完整达成；「不清接管者租约」面由每段批尾续租承担——续租后租约在 TTL 内，对手在 finalize 批提交窗口内无法 acquire——加批前围栏，纵深防御取舍登记在 `completeCloseRun` JSDoc 与计划 §7.4-8）。修复后：`node node_modules/vitest/vitest.mjs run tests/market-rounds.test.ts -t "TC-ROUTE-07"` → 1 passed；5 文件套件（4 关窗文件 + market-rounds）→ **5 files / 150 passed**；`npm run typecheck` EXIT=0。

**待办（deferred）**：~~`npm run build` 未跑~~ 与 ~~全量 `npm test` 1 红（TC-ROUTE-07）~~ 均已于续跑轮销项（见下方独立评审与终验段）；未 push、未部署（实现与文档已随 `d06da8a` 提交）。

**独立评审与终验（2026-11-21 续跑，HEAD `f33fd6f`，v6.88.3 并行提交 `6067686`/`f33fd6f` 叠入之上）**：续跑工作流对已提交实现做独立只读整体评审——**5 条 findings 全部 low、无 medium/high ⇒ 修复阶段跳过、零代码改动**。① `completeCloseRun` run 语句无 owner CAS（「围栏读→批提交」亚秒窗 + 租约先过期双重病态才可达、终态自洽，`completeCloseRun` JSDoc 与测试计划 §7.4-8 已登记；留未来批次收进 market-rounds 允许清单后加 CAS 并同步 TC-ROUTE-07 锚）；② 洞校验注释把洞态成因写成「进程死亡」（D1 batch 原子性下造不出非前缀 done，真实成因是手工拨步/跨版本残留；逻辑正确且被 TC-B4-07/13/18 三例锁死，注释订正留后续批次）；③ TC-B4-06 补位 B2-06 用 S1W1 首窗夹具——loyalty 批业务语句为 0，「loyalty 流水在场回滚」资金面未被见证（后续批次克隆到 seedMid 夹具）；④ ROADMAP B2 边界行「B2-06/B2-12 未落」半失效——本轮已订正（B2-06 标已补位 + 夹具降级注记，B2-12 保持开放）；⑤ TC-B4-05 的 resume 忠诚金额路径分歧（A 1.00 / B 2.00）是真实资金面行为，登记留产品裁决。评审员自跑核验：4 文件套件 72 passed、TC-ROUTE-07 单例 1 passed、typecheck 三份 EXIT=0（逐条发现与处置见测试计划 §7.6）。**终验（订正轮亲跑）**：`npm run typecheck` 三份 EXIT=0；`npm test` **222 文件 / 3435 例全绿**（TC-ROUTE-07 已绿；+1 文件 / +3 例为 v6.88.3 `tests/build-target.test.ts` 叠入）；`npm run build` 成功（入口 `index-CqlCVxuX.js` 762.69 kB / gzip 239.75 kB）。

## v6.88.0 · 关窗持久化阶段机 B1+B2：closing/claim/租约/冻结 + 七段拆分与 parity（2026-11-21，已上线 Version dc2c29a2）

**缘起**：D1 `batch()` 的 `meta.changes=0` 是成功结果、不会中止后续语句——现有 `closeWindow` 批后 409「窗口刚被关过了」只是**事后报错**，并发后到者仍会提交工资/主场/忠诚/体检；`naming-ops.ts:1130-1140` 无本窗结算守卫，会多减合同期。用户裁决走 **B 持久化阶段机**，并定：closing 期间冻结全部俱乐部写操作、失败只前进重试、B1 先落 7 段中的单 step 骨架（B2 拆段）。

**交付**：
- 迁移 `0096_window_close_runs.sql`：`window_close_runs`（`UNIQUE(season, window_seq)`、lease、`summary_json`、status CHECK）+ `window_close_steps`（`PRIMARY KEY(run_id, step)`、attempt、status CHECK）。
- `src/worker/window-close-runs.ts`：`claimCloseStatements`（open→closing + INSERT run/step 小批，唯一认领闸；导出给测试直跑生产同文 SQL）、`claimCloseRun`（open 时全部业务校验前置，closing 按 run resume/completed 回放）、`acquireCloseLease`（TTL 5 分钟 CAS）、`completeCloseRun`。
- `src/worker/window-guard.ts` + `index.ts`：`/api/*` 路由前中间件，closing 时非 GET 一律 409 `window_closing`；豁免 `/api/admin`、`/api/internal`、`/api/auth`、`/api/media`、`/api/cron`，GET 放行。
- `src/worker/window-machine.ts`：preflight（open 状态下、业务校验前）→ claim → 租约 → 二次结算/强约/builders → 单批 close_all（`closing→closed` + 审计 + 业务语句 + step done + run completed）→ 批后 best-effort（失败只记 warnings）。批内不再用 changes=0 挡并发。`openWindow`/`checkSeasonSettle` 计数改 `IN ('open','closing')`；`settleOverdue`/`settleListingForReview` 加显式窗口回退。
- `tests/window-close-runs.test.ts` T01–T17（25 例）；`docs/test-plans/v6.88.0-window-close-pipeline.md`。

**B2（同日）· 七段拆分 + parity 金样**：
- `window-machine.ts` 的 `closeWindow` 拆为 `preflight → payroll → home → loyalty → squad_audit → finalize → post_close` 七个持久化 step；每段业务语句 + step done + `current_step` 推进同批原子；`claimCloseStatements` 一次插 7 行 step。
- **parity 硬口径**：四个 builder 在任何业务段提交前全部构建完（调用顺序与 B1 一致），再逐段提交；正常路径与 B1 金样逐字段一致。resume 跳过 done 段，重建后段读到已提交状态的漂移归 B4。
- 新增 `tests/window-close-parity.test.ts`（常规/临时/中期三组，三层 parity）；`window-close-runs.test.ts` 扩到 29 例（B2-03/05/07/08、T17 post_close step failed、T04/T05/T05b/T06 七段语义）。
- **验收**：全量 **219 文件 / 3392 例全过**（183s）；typecheck 三份清；build 成功（`index-OOZhcDWI.js` 755.59 kB，哈希与 B1 同，无 web 改动）；MB2-01/02/04/05/06/07 命中，MB2-03 未命中（三组夹具无余额敏感输出；B2-12 richFixture 未落），已登记。

**验收**：typecheck 三份全清；vitest **218 文件 / 3385 例全过**（139.5s；+25 例）；build 成功（`index-OOZhcDWI.js` 755.59 kB / gzip 236.93 kB）；MV-01…MV-08 全命中并还原（MV-01 由 T16 覆盖、MV-06 靠补 guardSql 后置观测，详见测试计划 §9）。

**B2 边界（后续批次）**：通知未走 outbox（B3）；resume 重建后段 parity、并发/崩溃矩阵与租约交错在 B4。~~B2-06 loyalty 失败与 B2-12 richFixture 未落~~（2026-11-21 v6.88.2 续跑评审 finding 4 订正）：**B2-06 已由 v6.88.2 的 TC-B4-06 补位**——S1W1 首窗夹具只锁失败形状（500 / loyalty failed / 前三段不连坐 / 失败收口 / 窗留 closing），loyalty 批业务语句为 0，「loyalty 流水在场且随段整回滚」的资金面留后续批次克隆 seedMid 夹具补齐；**B2-12 richFixture 未落、保持开放**（v6.88.0 计划 §10.10 登记未动）。迁移 `0096` 必须先 apply 再 push（CF Workers Builds 无迁移步骤）。

**上线记录（2026-11-21）**：`0096_window_close_runs.sql` 先 apply 到生产（`window_close_runs`/`window_close_steps` 已建）；push `b337760..ed61dc5`；CF 自动部署 Version `dc2c29a2-47ae-44d0-b6c3-949d8ef6f227`（2026-11-21T03:34:40Z）；5 端点回读全 200、线上入口 `assets/index-OOZhcDWI.js` 与本地一致。

## v6.87.1 · 测试补锁批：挂牌缺口与契约源码锁（2026-11-20，已上线 Version d687506b）

- **范围**：v6.83 测试计划 §9.2 未落地 7 例中的 6 例 + M5–M11；v6.82 契约锁 TC-LOCK-01…08 + MV-01…10。纯测试增量，零 `src/`/`web/` 运行时改动。
- **A 组**：`tests/listing-state.test.ts` +6 例（TC-MX-10 / ORD-02 / SRC-04 / TRG-01 / TRG-02 / TRG-04②）；`tests/market-routes.test.ts` +2 例（TC-TRG-04①/③）。TC-TRG-04① 用 `matched_pending` + 未来 `match_deadline` 隔离 `settleOverdue` 抢先；③ 按 batch 分组断言批内下标 4。
- **B 组**：新增 `tests/contract-source-lock.test.ts` 14 例，锁 273 声明 + 7 core 转发 = 280 与 api.ts 0 差、43 锚点、AGENTS 纪律行、web 零手抄、core 单源三型、六联合与漂移处置。
- **变异**：M5–M11 全命中；MV-01…10 全命中，其中 MV-04（`TransferBoardRow.ca`）与 MV-06（AGENTS「唯一真源」）初跑假绿，分别加固为目标接口体逐字段断言与契约纪律行四词逐行断言后命中。
- **验收**：typecheck 三份全清；vitest **217 文件 / 3360 例全过**（+22 例）。
- **登记**：TC-ORD-03 历史五表金样因前态不可回溯未实施（当前态六链金样亦未写），详见 `docs/test-plans/v6.87.1-test-backfill.md` §5；需严格历史等价应在临时 worktree 检出 `81c3f4d^` 取基线。

## v6.87.0 · players.status 写侧收编：转移表 + advanceStatement 唯一入口（2026-11-16，已上线 Version 7e2fc367）

**判级与缘起**：patch 等价 + 三处定向修复——18 处字面 `UPDATE players SET status` 写点（9 文件，2026-11-16 基线 grep 实测）收编为 `src/worker/player-ops.ts` 唯一入口 + `src/core/player-state.ts` 纯转移表 / resolveTarget（镜像 v6.83.0 listing 双件套分层：core = 语义真源零 IO、worker = SQL 构造器）。10 个 pure cause 的 SQL 文本、批内下标、批序契约、changes 后验逐字不变；行为变化仅限 B1/B2/B3 三处同源潜伏 bug 修正（见 Fixed）+ 两处运行时不可达的防御 free 分支 + 还原句新增 EXISTS delisted 守卫（delistUnbid P1-1 同款防幻影）。零迁移、零生产写、零 UI、零新增端点。例外 3 cause 登记不收编：revert_snapshot（快照驱动、零守卫、信任批外三闸）/ admin_set（动态白名单列拼接，retired 唯一写通道）/ retire（无生命周期写点，I4 后台手工态）。

**交付**（四枚提交：批 1 `1b96dd6` feat 转移表与入口 + 批 2 `99732f9` refactor pure 写点迁移 + 锁 `12f0bf0` test 源码锁 + 评审修复 `8ee8af8` fix；批次文件清单按 `git show --stat` 实测）：
- **批 1（`1b96dd6`，12 文件）**：`src/core/player-state.ts`、`src/worker/player-ops.ts`、`src/worker/market-settle.ts`、`src/worker/market-intervene.ts`、`src/worker/negotiations.ts`、`src/worker/transfers.ts`、`src/worker/activations.ts`、`tests/player-state.test.ts`、`tests/activation-match.test.ts`、`tests/market-routes.test.ts`、`package.json`、`AGENTS.md`——B1/B2/B3 红测先行与修复随批 1 落地。
- **批 2（`99732f9`，7 文件）**：`src/worker/routes/market.ts`、`src/worker/offers.ts`、`src/worker/activations.ts`、`src/worker/bypass.ts`、`src/worker/promotion.ts`、`src/worker/transfers.ts`、`src/worker/contracts-import.ts`——10 个 pure cause 写点全部迁移至唯一入口。
- **锁（`12f0bf0`，1 文件）**：`tests/player-source-lock.test.ts`（191 行）。
- **评审修复（`8ee8af8`，6 文件）**：`tests/player-state.test.ts`（+14 例）、`src/core/player-state.ts`（TransferCompleteCtx JSDoc 文档化）、`AGENTS.md`、`CHANGELOG.md`、`ROADMAP.md`、`docs/test-plans/v6.87.0-player-ops-state.md`。
- `src/core/player-state.ts`：PlayerStatus 五值词汇表、PLAYER_PURE_CAUSES(10) / PLAYER_RESTORE_CAUSES(6) / PLAYER_TRANSITIONS(18 键)、resolveTarget（terminate 恒 free；transfer_complete dealTerms 优先、否则现行合同；还原类 club_id 优先于合同判定——母本 `market-settle.ts:184-190` 同判据）。
- `src/worker/player-ops.ts`：`advanceStatement(db, playerId, cause, params)` 单条语句构造器（批内下标不容平移）/ `advance` / `restoreAfterListing`（listingId=null 透传不加 EXISTS）/ `restoreAfterNegotiation`（无守卫等价形态）；13 条 SQL 写点 + 1 处头注释同串，全仓唯一命中。
- 九文件调用点收编（routes/market、offers、activations、bypass、market-settle、negotiations、promotion、transfers、contracts-import）：10 个 pure cause 写点全部改走 `advancePlayerStatement`（收编后调用点 11 处——match_terms 两处共用同一构造器，forced_auction_list / forced_auction_cancel 原 :754/:757 与 :832/:835 三元各收编为单调用点）+ 还原 6 写点全部走 `restoreAfterListing`（`playerRestoreSql` 本体删除）+ compound 2 处仅 status 目标值改走 `resolveTarget`；统一别名 `import { advanceStatement as advancePlayerStatement } from './player-ops.ts'` 7 文件全文一致（其中 routes/market / activations / bypass / transfers 4 文件与 listing-ops 同名符号并存、别名消歧必需），listing-ops 现存调用点 11 处不受影响。
- 测试：`tests/player-state.test.ts`（批 1：转移矩阵 81 执行 / 21 合法格、还原上下文六组合 + EXISTS 三态 + CASE 文本锁、resolveTarget 直测，11 例；评审修复轮补齐：TC-ORD-02 十二站点批内下标锁 + TC-CMP-01/02 compound 整行断言，Proxy 包 env.DB 记录批内 sqlText，+14 例）+ `tests/player-source-lock.test.ts`（写点唯一性 + 21 cause 台账 + 例外写点在场锁，9 例）+ 既有域三处红测（B1 → activation-match、B2/B3 → market-routes）。

**21 cause 收编表**（行号为收编后调用点，2026-11-16 收口 grep 复核实测；守卫 / params / 批内下标 / 后验全表见测试计划 §1.1）：

| # | cause | kind | 转移（from → to） | 收编后落点 |
| --- | --- | --- | --- | --- |
| 1 | `market_list` | pure | normal → listed | `routes/market.ts:338` |
| 2 | `offer_accepted_list` | pure | normal → listed（not_for_sale=0） | `offers.ts:468` |
| 3 | `activation_list` | pure | normal\|trainee → listed | `activations.ts:123` |
| 4 | `forced_auction_list` | pure | free\|normal → listed（clubId 双分支） | `bypass.ts:754` |
| 5 | `forced_auction_cancel` | pure | listed → free\|normal（双分支） | `bypass.ts:828` |
| 6 | `listing_expire_unbid` | restore | listed → CASE 三分支（母本） | `market-settle.ts:183`（delistUnbid） |
| 7 | `activation_price_expired` | restore | listed → CASE（补 free，防御） | `market-settle.ts:278` |
| 8 | `demote` | pure | normal → trainee（settledGuard 字符串透传） | `promotion.ts:264` |
| 9 | `promotion_complete` | pure | trainee → normal | `transfers.ts:633` |
| 10 | `match_terms` | pure | trainee → normal（同一构造器两调用点） | `transfers.ts:673` / `:1084` |
| 11 | `transfer_terms` | pure | normal\|trainee → to 参数（不挂 gate） | `transfers.ts:1123` |
| 12 | `import_sync` | pure | normal\|trainee → to（反向自限） | `contracts-import.ts:195` |
| 13 | `admin_void_restore` | restore | listed → CASE（**B2**：自由身强拍作废还原 free + EXISTS 守卫） | `market-intervene.ts:96` |
| 14 | `negotiation_void_restore` | restore | listed → CASE（补 free 防御；listingId=null 透传不加 EXISTS） | `negotiations.ts:962` |
| 15 | `review_reject_restore` | restore | listed → CASE（**B3**：驳回还原 free；删 JS 合同预读，少一次 D1 SELECT） | `transfers.ts:1295` |
| 16 | `activation_matched_kept` | restore | listed → CASE（**B1**：按合同还原 trainee，原固定 normal） | `activations.ts:299` |
| 17 | `transfer_complete` | compound | 无 status 守卫（归属闸）→ `resolveTarget('transfer_complete', ctx)` | `transfers.ts:373` + `:486` |
| 18 | `terminate` | compound | 无 status 守卫（club_id 闸）→ `resolveTarget('terminate')` 恒 free | `transfers.ts:1202` |
| 19 | `revert_snapshot` | **例外登记** | 快照 JSON 的 club_id+status 两列、零守卫、信任批外三闸 | `deal-revert.ts:114`（不收编） |
| 20 | `admin_set` | **例外登记** | 动态白名单列拼接、status 可与 club_id 矛盾（有意设计）、retired 唯一写通道 | `routes/admin/players.ts:135` / `:220`（不收编） |
| 21 | `retire` | **例外登记** | 无生命周期写点（grep 证实 retired 仅读侧），I4 后台手工态 | 无写点（唯一通道 = admin_set） |

**运行时零变化自查（施工轮逐条比对 + 收口复核）**：12 条 builder SQL 与原句逐字一致（nowSql 同串；import_sync 原跨行模板收单行，SQLite 语义等价、执行计划相同）；各写点 bind 序逐一比对一致；全部后验判据 / 批序契约原位（offers INSERT 在前、demote INSERT 在前、EXISTS 同批可见链）；未新增 as/any/@ts-ignore/非空断言（import 别名 as 非类型断言）；compound 2 处九列 / 十二列 SET 原样（terminate 的 status 字面量改内插 `resolveTarget('terminate')` 恒 free ⇒ 运行时 SQL 文本逐字不变）。

**评审修复（第 1 轮，5 条全处置）**：① §3 承诺 32 例中 TC-ORD/CMP/PRM/SRC-03/04 未随批 1 交付且无偏差登记（medium）——按 fixHint「最小补齐」补 TC-ORD-02 + TC-CMP-01/02 共 14 例，剩余 TC 清单与落点登记进测试计划 §8 条目 10；② AGENTS.md:66 括注「pure 类写点迁移随后续批补齐」与 `99732f9` 交付事实矛盾——订正为「18 收编 cause 全部经此入口」；③ 测试计划 §4 M1 变异预期不准——修复轮重放 M1 实测恰红 4 例（TC-CTX-01/03 + TC-RED-B2/B3；TC-MX-01 因矩阵还原格固定「有归属 + formal 合同」不红，属预期内盲区），订正进计划 §4 M1 行；④ `resolveTarget('transfer_complete')` 对「属性在场但值为 undefined」回落现行合同、与「dealTerms 优先」字面读法有暗坑——按 fixHint 第二式在 `TransferCompleteCtx` JSDoc 文档化（唯一调用点 `ContractTerms.contractType` 非可选，`transfers.ts:94`，分歧现状不可达、逐值等价），实现语义不变；⑤ 测试文件名与计划不一致（`player-ops-state` → `player-state`、`player-ops-source-lock` → `player-source-lock`）补进计划 §8 条目 9 + 本节与 CHANGELOG 补 v6.87.0 条目。

**验收**：typecheck 三份全清（施工轮口径；收口复核自跑 `node node_modules/typescript/bin/tsc -p tsconfig.worker.json --noEmit` exit 0）；vitest 批 1 收口移交实测 **216 文件 / 3324 例（1 failed / 3323 passed，失败文件未随移交输出；评审 finding 1 记「全套绿」口径并存）**——评审修复 +14 例后的全套复跑未随移交、收口未复跑全套（全套由脚本统一跑）；变异逐式——施工轮六式（移交实测）：M1 删 PLAYER_TRANSITIONS market_list 行 → 红 1 例（TC-MX-03 表驱动锁，其余 10 例 SQL 行为面保持绿）；M3 删 resolveTarget free 分支（= 计划 §4 M1）→ 红 2 例（TC-CTX-01 + TC-GRD-02，红点精确落 free 分支）；M4 player-ops market_list 构造器删 status 守卫 → 红 5 例（TC-MX-01/02、TC-MX-04、TC-MX-06、TC-MX-07、TC-GRD-01；TC-MX-05 不存在 id 保持绿）；M5 transfers.ts 内插裸写（构造即弃）→ 源码锁红 2 例（两道独立锁各自翻红）+ worker tsc 绿（= 计划 §4 M6）；M2 / M6 resolveTarget 加 promotion_complete / transfer_terms 分支 → 未命中（grep 证实 resolveTarget 定义域不含 pure cause、分支为运行时死代码——pure cause 目标态防线在转移表 TC-MX-03 与 SQL 构造器 TC-GRD-01/MX 两层）；六式均弄坏即还原、还原后全绿。修复轮重放计划 §4 M1 恰红 4 例（TC-CTX-01/03 + TC-RED-B2/B3）/ M2 3 红（评审移交口径「变异 M1/M2 实测 4红/3红」）；修复轮新锁 M-A（adminForceVoid 还原句平移到批内 [1]）恰红站点例⑩、M-B（`resolveTarget('terminate')` 改 normal）恰红 TC-CMP-02 + TC-GRD-02。红测先行 B1/B2/B3：改码前 `npx vitest run tests/activation-match.test.ts tests/market-routes.test.ts` 实测 3 failed（各一，红的都是 status 断言本身）+ 53 既有用例保持绿，修复后同命令 56/56 全绿（收口复核复跑：activation-match 12 + market-routes 44 = 56，`tests/player-state.test.ts` 25/25、`tests/player-source-lock.test.ts` 9/9，四文件合计 90 例全绿）；判据 grep 收口复核：src 下 `UPDATE players SET status` 仅剩 player-ops.ts 14 处命中、原 9 文件归零。测试计划 `docs/test-plans/v6.87.0-player-ops-state.md`（§8 偏差登记 10 条 + §10 评审修复记录 + 末尾「实际交付对照」）。**上线**：收口复跑 vitest **216 文件 / 3338 例全绿**（162s；批 1 移交 3324 例 + 评审修复 14 例，先前 1 failed 未复现）；e2e **24/29**（失败 5 项与 v6.86.0 逐项一致，均本地夹具/断言漂移，本版零 web 运行时改动、无新增失败）；`git push origin HEAD:main` → `4305f5a..e86ddb2`，CF 部署 **Version `7e2fc367-b577-4d4e-a938-adbb71cf4341`**（2026-11-15T23:53:23Z）；生产回读 `/api/health` + players/listings/clubs/squads 五端点全 200，线上入口 `assets/index-BS46rYEw.js` 与本地 dist 一致（含 6.87.0 版本串）。

**待办（后续批）**：TC-ORD-01/03/04、TC-CMP-03/04/05、TC-PRM-01..04、TC-SRC-03/04（清单与落点见测试计划 §8 条目 10；其中 TC-CMP-03/04 的语句形态在场断言已由 `tests/player-source-lock.test.ts` 例外写点锁先行覆盖）；盘点缺口 N1–N8 不在本批施工范围——N1（transfer_complete 换队落 trainee 断言）已随修复轮 TC-CMP-01 顺带钉住，N3/N4（admin_set 枚举负例与逃生口行为锚）归 admin_set 例外域另行处理，其余登记后续批；生产存量幽灵行（B1 错位 / B2/B3 幽灵 normal）规模未探——存量订正需单独授权的只读探针 + 数据批；`src/core/player-state.ts` 与 `src/core/listing-state.ts` 并列独立、两表不合并（listings 状态机 v6.83.0 已收口，12 cause 不动）；resolveTarget 扩域到 pure cause 的假想重构无对应锁（施工轮 M2/M6 未命中实证），届时需先补锁再动。

## v6.86.0 · worker 响应锚点收口（contract anchor closeout，type-only）（2026-11-15，已上线 Version aa1a7e04）

**判级与缘起**：type-only patch——运行时零变化（响应字段不增删、不改值、不改文案），零迁移、零生产写、零新增端点。锚点判据 = 「契约改一个字段 ⇒ worker tsc 必红」：把六组 worker 响应装配点全部钉到 `src/contract/` 契约真源（`c.json<契约型>` 泛型 / 函数返回标注 / 删本地重复定义改 import）。契约真源判据由 `tests/contract-anchor-lock.test.ts` 源码锁（readFileSync + 空白归一化逐字断言 + 防假绿计数，13 个受锁文件）在 vitest 层钉住形态不回退。

**锚点表**（六组；行号为施工前实测，spec 落点为施工后平移值，判据一律以内容为准）：

| 组 | 锚点形态 | 落点 |
| --- | --- | --- |
| negotiations | 五型换源 batch1/batch5（`WageForecast`/`NegotiationSession`/`OfferResult`/`ReleaseFeeResult`/`TraineeSignResult`，本地重复定义退役）+ `MyNegotiations` 装配 return 标注与路由泛型；`SessionListRow.status` 三值 / `transfer_type` 八成员按谈判可见值域收窄 | `worker/negotiations.ts` 五签名 return 标注（:306/:421/:485/:582/:754、toDto :836）+ `routes/negotiations.ts` 泛型 :61/:70/:78/:86/:93 |
| results | 命名差 D：`ResultQueueItem`/`ConfirmedResultItem` 内部名退役，`ResultQueueRow`/`ConfirmedResultRow`/`ResultsQueue` 换源 batch4；spec ① `ReplayHooksResult` 补型 | `worker/results.ts`（`queueResults` :95 / `toConfirmedItem` :74 / `replayHooksForMatch` :390 返回标注）+ `routes/admin/seasons.ts` 泛型 :191/:197/:205 |
| growth-tier | `TierDiffRow` 删本地定义改 import batch2 | `worker/growth-tier.ts:19` + `routes/admin/growth-tier.ts` :94/:108 |
| registration | 七型：两顶层锚（主响应 `c.json<SquadOverview>` :189 + 批量 `c.json<SquadNumbersResponse>` :451）+ `NumberConflict` 换源 + spec ② `SquadNumberUpdateResponse` :474 | `routes/registration.ts`（import 四名版 :21） |
| sea-sealed | 四路路由泛型 | `routes/admin/sea-sealed.ts` :14/:22/:31/:50 |
| players | 既有锚复核零改动（done 组） | `routes/players.ts`（:1335 `const seaComps: SeaComps` + :1441 `c.json<PlayerDetail>`） |

**交付**（增量提交六枚 `88023d3` → `7833678`）：
- 已落地锚点（`88023d3`/`dedb615`/`5c68dc3`/`df9d11b`）：negotiations 五型换源 batch1/batch5（`WageForecast`/`MyNegotiations`/`NegotiationSession`/`OfferResult`/`ReleaseFeeResult`/`TraineeSignResult`，本地重复定义退役，`SessionListRow.status` 三值 + `transfer_type` 八成员按谈判可见值域收窄）、results 三型换源 batch4、growth-tier `TierDiffRow` 换源 batch2、registration 主链（`SquadOverview` 顶层传导 + `SquadNumbersResponse` + `NumberConflict` 换源）、sea-sealed 四路路由泛型、players 既有锚复核。
- spec ① `ReplayHooksResult`（batch4 补型 + seasons.ts:205 泛型 + api.ts re-export；SeasonsPage 调用点 `apiPost<{ ok: true }>` 不读 result 零改动）。
- spec ② `SquadNumberUpdateResponse`（本轮补完）：batch2 紧随 SquadNumbersResponse 补型（`ok: true; id: number; number: string | null`，形状背书 = normalizeNumber 归一）+ 生产者清单括注补登 POST 端点；`registration.ts:474` 单条改号回执挂泛型 + import 四名版；api.ts re-export；`Player.tsx` / `NegotiationsSection.tsx` 两调用点换契约型——NegotiationsSection 手抄错型 `{ ok: boolean; number: number }` 退役（实际载荷 number 为 string|null，消费点仅模板插值故此前未爆，运行时零变化）。
- lock test（`dedb615` 两态锁先行 + `6b73d90` 判据增补 + 本轮探针加固）：registration 组两态开关按源码现实自动切终态分支（施工前锁缺口现状、施工后锁终态四型，半施工态按缺的那半红）；两态探针由裸名 `includes('SquadNumberUpdateResponse')` 改钉特征串 `includes('c.json<SquadNumberUpdateResponse>')`（防将来注释提及该型名误切终态）。

**验收**：typecheck 三份清；vitest **214 文件 / 3301 例**全绿（`git status --porcelain tests/` 唯一改动 = lock test）；lock test **11/11**（金样 2 例并入，收口编辑会话 `npx vitest run tests/contract-anchor-lock.test.ts` 复测通过）；`tests/squad-numbers.test.ts` 20/20（worker 行为零变化直接回归面）；build 通过且 dist 36 资产 hash 前后逐文件一致（web 改动全为编译期擦除面）；测试计划 43 TC 逐条对照 + **变异 10 式逐式弄坏即还原**（M1–M6 与 M9 红点随收口材料在案：M1 连带 `demand-ops.ts(1839,3)` 同款红为预期内、M2 红点唯一判据 `growth-tier.ts(89,3)`、M4/M5 锁红且 tsc 亦红（noUnusedLocals）——M7/M8/M10 补跑记录见测试计划 §9.3，其原始输出未随本次收口材料附上，不做独立背书）。测试计划 `docs/test-plans/v6.86.0-anchor-closeout.md`（v3 定稿 + §9 施工后回填 + §10 实际交付对照）。

**上线记录**：push `cab2081..4305f5a`（七枚）→ CF Workers Builds 自动部署 Version `aa1a7e04-875a-4e5b-a6a8-dda7b58defe9` @2026-11-15T15:22:43Z；生产回读 `/api/health`、`/api/players?limit=1`、`/api/market/listings`、`/api/clubs`、`/api/squads` 全 200；线上入口 `assets/index-CnIor7C_.js` 与本地 dist 逐名一致。e2e 24/29，失败 5 项均为本地夹具/既有断言漂移，见版本摘要行。

**评审订正与登记**：
- 计划 §4 变异表三行预期按实测订正：M2 红点唯一判据 = growth-tier.ts toDiffRow 返回字面量（routes/admin/growth-tier.ts :94/:108 spread 装配**预期不红**——spread 不做 excess-property 检查，A11 盲区）；M4/M5 的「必须绿的 tsc 绿」被证伪（`noUnusedLocals`：M4 报 TS6133+TS2322×2+TS2769 共 4 处、M5 报 TS6196），改记「tsc 亦红，锁为冗余双保险」。
- TC-SRC-04 口径写明：diff 扫描按字面含 tests/ 会命中 2 条测试内惯用（FILES map `as const` 断言 + 金样引文里施工前既有 cast），**判据 = 生产面（src/ + web/src/）零命中**（实测 EXIT=1）。
- TC-SEA-03 维持人工 grep 口径：ops 层四处 `): Promise<Sea…>` 标注（worker/sea-sealed.ts :721/:794/:868/:912）不进锁面（避免锁面扩散），本会话 grep 复核四处全部在场；删成 any 的静默面是已知取舍。
- **登记不改（Out）**：空态分支七键形状漂移（A6，修复=响应字段增删，下批带 e2e）；`TierRecomputeSummary` 引擎同名异形与 spread 盲区治理（A11）；`ConfirmResultResult` 内联超集拆分（A12）；盘点外 4 处缺型建模（A13）；8 处契约过期注释订正（A7）；`SquadNumbersResponse.ok` 收窄；`SessionListRow.status`/`transfer_type` 收窄联合的未来漂移由 TC-N-03 写值清单常驻看守；`ResultQueueRow.windowSeq` workerMissing（batch4 型注——队列行运行时恒 undefined，`results.ts:98-114` 构造无 `window_seq`，`SeasonsPage.tsx:445` 读 `r.windowSeq` 渲染「窗undefined」是潜伏显示缺陷，行为修正另立增量，本批不动）；`bidCount` 必填谎言键（v6.82.0 评审 #6 登记，`listingDetailOf` 从不下发）真删除随夹具授权一次做完，不在本批。

## v6.85.2 · 冠名首窗在签约/接班时即发（2026-11-14，已上线 Version 4553fb98）

**缘起**：v6.85.1 允许关窗后签约后，合同把已结算的当前窗记为 `started_window`，但首笔 `naming_fee` 仍等下一次关窗批，等于白送一窗；里昂 9.251M/窗 × 6 的合同 `naming_fee` 流水为 0，名义 6 窗实际跨 7 窗。queued 接班在关窗批尾才插合同，当批收租循环已跑完，也会漏首窗。

**Changed**

- `src/worker/market-ops.ts`：`acceptOffer` 读取当前 open 窗口，`chargeFirstWindow = !active && !startWindowOpen`；命中时合同 `windows_remaining` 直接减 1，并追加 `ledgerMovement`（`kind='naming_fee'`、`ref_type='offer'`、`ref_id=报价 id`、`idempotent=true`），审计 `naming_offer_accept` 增 `firstFeePaid/windowsRemaining`；合同 INSERT 补 `ended_season/ended_window`，一窗套餐当刻到期时状态为 `expired`，响应回落到最新合同。
- `src/worker/market-ops.ts`：`activateQueuedStatements` 新增 `firstFeeClubIds` 选项，接班合同在转正同批补发首窗；`src/worker/home.ts` 在关窗批收集本窗已收旧约的队，把其余非 CPU 队传给接班转正，避免重复收同窗。
- 有开窗时仍由关窗批收首窗；有 active 的换签不补首窗。首窗与后续关窗批均记 `naming_fee`，重复执行由 `idempotent` + 守卫防二次入账。
- 测试：`tests/market-rounds.test.ts` TC-ACCEPT-01 断言开窗内不预收；TC-ACCEPT-06 断言无窗口签约即发首窗、`windows_remaining=5`；新增 TC-QUEUED-01c 覆盖接班补发、TC-QUEUED-02b 覆盖 active 竞态时不收费；home 源锁同步。

**Verification**

- `npm run typecheck` 三份清；`npm test` 213 文件 / 3,290 例全绿；`npm run build` 4.63s 通过。零迁移；已 push `aad4602..61f27c8`、CF 自动部署 Version `4553fb98`；存量里昂合同已补首窗（`windows_remaining 6→5`、`naming_fee +9.251`、审计 1 条）。

## v6.85.1 · 冠名签约不依赖转会窗、操作反馈可见（2026-11-14，已上线 Version e1644782）

**缘起**：接受冠名报价按钮点击后无任何反馈。排查发现 S9 W2 已于 2026-11-13T03:16:38.638Z 关窗，`acceptOffer` 的窗口闸必然 409；而 `NamingCard`/`FacilityOpsCard` 只调用 `useToast().show()`，从未渲染 `toastNode`，错误被吞掉。owner 裁决「签约冠名不应该要求开窗，关窗才有的报价」。

**Changed**

- `src/worker/market-ops.ts` 的 `acceptOffer`：报价查询补 `r.opened_season, r.opened_window`，`OfferDetail` 增两字段；删除 `getOpenWindow` 与两处「转会窗口没开」409；合同 `started_season/started_window` 与对赌条款兜底 seed 全部改用报价轮次。
- `src/worker/naming-ops.ts` 新增 `namingClock()`：当前开窗优先，否则取 `season_windows` 最近一条；`renewNaming`/`terminateNaming` 去掉窗口闸，改用该时钟。
- `web/src/pages/shop/venueCards.tsx`：两个卡片组件渲染 `{toastNode}`，成功/失败提示恢复可见。

**Verification**

- `tests/market-rounds.test.ts` TC-ACCEPT-06 改为无窗口也能签；`tests/naming-ops.test.ts` 补关窗仍可签/续/退；`venueCards.test.tsx` 补接受报价成功 toast。
- `npm run typecheck` 三份清；`npm test` **213 文件 / 3,288 例**全绿；`npm run build` 5.34s 通过。

## v6.84.4 · 冠名报价卡片化、对赌条款报价期抽定（2026-11-13，已上线）

**状态**：本地完成；patch 级；零迁移、零生产写（存量补抽端点未执行）。三块：① `venueCards.tsx` 的 `offerRow` 从单个 `<p>` 行内混排改为 `.naming-offer` 卡片，品牌/档位、套餐/属地、价格、有效期/落点名、对赌条款、操作区分行；② `betTerms` 在报价生成时抽定并写入 `market_offers.package_json`（`buildRoundStatements` + `spawnVisitOffer`），`offerDto` 下发，`acceptOffer`/`activateQueuedStatements` 读快照不重抽；存量无快照报价签约时兜底补抽；③ 新增 `POST /api/admin/market/backfill-bet-terms`，给现存 pending/queued 对赌报价补写快照（只改 `package_json`，幂等并写 `naming_bet_terms_backfill` 审计）。验收：`tests/market-rounds.test.ts` 76/76、`venueCards.test.tsx` 8/8、typecheck 三份清、`npm test` **213 文件 / 3,283 例**、build 4.26s。生产存量：21 条 pending 对赌报价缺 `betTerms`，待部署后调用补抽端点。

## v6.84.3 · 转 CPU：负余额清零、CPU 队不再扣忠诚支出、队名后缀无空格（2026-11-13，随 v6.84.4 上线）

**状态**：本地完成；patch 级；零迁移、零生产写。三处修复：① `ledgerReclaimAll` 从 `balance > 0` 改为 `balance <> 0`，负余额也写 `amount = -balance` 的正数流水并把余额归零，避免负财政在第⑤步 `funds` 永远不通过；② `loyaltyMovements` 查现行合同时 join `clubs` 并排除 `is_cpu=1`，CPU 队关窗不再被扣忠诚支出（此前工资/富人税已豁免，忠诚支出漏了）；③ `cpuSuffixName` 与两个改名端点统一生成/归一化无空格后缀 `队名(CPU)`。验收：`tests/cpu-detach.test.ts` 30/30、`tests/season-settle.test.ts` 23/23、typecheck 三份清、`npm test` **213 文件 / 3,278 例**、build 4.47s。生产残留已于 2026-11-13 通过 `scratch/fix-cpu-balances-2026-11-13.sql` 归零：维拉写 `+4.557118571391072e-15`、佛罗伦萨写 `+43.349999999999994`，两条 `club_balance_correction` 审计，复核余额均为 0。

## v6.84.2 · 冠名市场与消费中心时段解耦、站内信落点修正（2026-11-13，已上线 Version ac58a768）

**状态**：已上线；patch 级；零迁移、零生产写。删除冠名签约/续约/退约三处 `assertOpOpen('consumption')`，冠名只受转会窗口闸约束；`NamingCard` 不再读消费中心时段、不再显示该提示，`ShopPage` 球场与冠名页签不再显示全局消费中心结束提示（设施经营卡片仍按自身时段提示）；`notify-links` 的 `naming` 类目统一改 `/shop?tab=venue`，五个冠名模板同步，测试由错误落点改为正确落点。验收：`tests/naming-ops.test.ts` 25/25（新增消费中心关闭时签约/续约/退约用例）、`web/src/lib/notify-links.test.ts` 13/13、typecheck 三份清、`npm test` **213 文件 / 3,276 例**、build 4.22s；push `6f9f7ec..ee005d2` → Version `ac58a768` @2026-11-13T04:33:36Z；线上 `/api/health` 200、入口 `assets/index-H24efdpT.js` 版本串 `6.84.2`、`/shop?tab=venue` 200、`/api/admin/clubs/2/to-cpu` 匿名 401。

## v6.84.1 · 转 CPU 预检：已生效合同诉求不再阻断（2026-11-13，已上线 Version 1c5b247f）

**状态**：本地完成并上线；patch 级；零迁移、零生产写。阻断条件改为 `status IN ('pending','countered') OR (status='accepted' AND applied_at IS NULL)`，避免关窗批生效后 accepted 历史行永久挡住转换；新增 1 例（未生效阻断 / 已生效不阻断）。验收：`tests/cpu-detach.test.ts` 29/29、typecheck 三份清、`npm test` **213 文件 / 3,274 例**、build 4.92s；push `46f1dc7..01221b5` → Version `1c5b247f` @2026-11-13T02:28:42Z。设计稿/测试计划同步。

## v6.84.0 · 玩家队 → CPU 队反向转换（2026-11-12，已上线 Version 87949e3b）

**状态**：工作流（glm5.3 审计划 → deepseek 工人实现 → glm5.3 复核）修完 1 high + 5 medium 后本地完成并上线；push `8a07066..46f1dc7` → Version `87949e3b` @2026-11-12T15:09:11Z。判级 **minor**（新增管理端可见能力与跨系统转换流程；零迁移）。

**背景**：平台已有 CPU→玩家接管四步，但没有反向链路；只翻 `clubs.is_cpu=1` 会留下原教练仍可操作、绑定码可继续绑、tour 队名与 `is_cpu` 双口径、在途单悬空等漏洞。

**方案**：五步向导 `to-cpu`（预检 → tour 改名 → 本仓改名+置 CPU → 批量解绑 → 复核）；P0 `requireCoach` 对 CPU 队一律 403（OIDC 管理员兼绑也不放行）；`/clubs/bind` 绑定后直查 AUTH_DB 并回滚 CPU 队；账本/消费券负数流水归零（`ledgerReclaimAll`/`voucherReclaimAll`），审计金额取批内实际余额；关窗批维护费/冠名/档期对 CPU 置 0、事件触发排除 CPU、queued 报价不转正；预检 12 类阻断（含 pending 事件/消费工单、active 冠名、当前 open 窗档期）；复核六项含 `funds`。保留阵容/合同，`transfer_banned` 置 0，现金/券退出流通。

**验证与残留**：`npm run typecheck` 三份清；`npm test` **213 文件 / 3,273 例**全绿；`npm run build` 4.86s。工作流复核发现并修复：growth 两个写入口未过 `requireCoach`（实跑 CPU 队写徽章 200）、回收金额取路由快照导致竞态残额/审计虚记、招商轮 CPU queued 报价转正、`CpuDetachState` 缺 `vouchers`/`funds`、管理员兼绑绕过守卫、复核不查余额/券。设计稿与测试计划已同步；首次真实转换（佛罗伦萨 110374、阿斯顿维拉 2）待用户单独下令，上线前需在真实绑定上复验 `/clubs/bind` 不再 502。

## v6.83.0 · 挂牌收口单入口：`advance(listingId, cause)` + 转移表（2026-11-09，本地未 push）

**状态**：两步施工 + 评审修复完毕，**本地未 push**（`81c3f4d` 转移表与唯一入口 → `1862889` 12 写点迁移 → `da0e808` 评审修复；分支 `feat/squad-numbers`）。判级 **patch**（内部重构：12 处 `UPDATE listings SET status` 收成 1 处语句构造器；12 cause 的目标态 / note 文案 / 附带列 / 语句位 / 批内副作用顺序逐格不变；零迁移、零生产写、零 UI、零新增端点）。

**背景与裁决**：架构走查（2026-11-07）候选 #2——5 份关单实现、实测 listings 状态写点 12 处 / 7 文件（bypass 强拍取消 / activations 留队 / market-settle ×4 / market-intervene ×2 / negotiations 驳回 / transfers 成交回写 + 审核驳回 / routes/market 首价落价），状态机 UPDATE 分散在各 handler。grilling 原定「非法转移 409」按**运行时零变化**原则**降级**：非法 `(from, cause)` 由 SQL 守卫 `changes=0` **静默 no-op**，不新增 409、不新增错误文案；`src/core/listing-state.ts` 的转移表**只作语义真源与测试验证器**（运行时不读表、不判错），执行真源是 `src/worker/listing-ops.ts` 每条 SQL 的 WHERE 守卫；409 只保留在调用方原有预检处（`market-intervene.ts:84-86` admin_cancel 送审单据文案逐字；`routes/market.ts` 出价过线与 `bid_paused` 预检原样），调用方 `changes` 分支（`'already'` 等）未动。测试计划 `docs/test-plans/v6.83.0-listing-closeout.md`（qa-test-planner 口径：32 例 / 11 变异）。

**交付**：
- 核心 5 文件：`AGENTS.md`（:64 唯一入口行）、`package.json`（6.83.0）、`src/core/listing-state.ts`（12 cause + 12×5 转移表 + `advanceTarget`）、`src/worker/listing-ops.ts`（`advanceStatement` / `advance`，12 条 SQL 模板与 note / 附带列固化）、`tests/listing-state.test.ts`。
- 迁移 8 文件（`1862889`，+78/−55）：`src/worker/routes/market.ts`、`market-settle.ts`、`market-intervene.ts`、`bypass.ts`、`activations.ts`、`negotiations.ts`、`transfers.ts`、`tests/listing-source-lock.test.ts`。
- 语句位：11 处批内原位（批内下标：bypass 0、activations 2、negotiations 3、review_rejected 3、admin_cancel 0、admin_reset 2、settle / unbid / activation_price 0、first_bid 4）+ `activation_match_start` 唯一独立 `.run()`（`market-settle.ts:330`）；两条非 status 写入未收编（`market-settle.ts:533` note 刷新、`routes/admin/market.ts:105` `bid_paused`）。
- 测试：`tests/listing-state.test.ts` 17 例 + `tests/listing-source-lock.test.ts` 4 例；源码锁整文件空白归一化 + 大小写不敏感，listing-ops 外零 `UPDATE listings SET status`。

**验收**：typecheck 三份全清（评审复核记录）；vitest **209 文件 / 3213 例全绿**（脚本统一跑，Start 10:23:31，Duration 113.13s；v6.82.0 基线 207/3202，净 +2 文件 +11 例 = 评审修复前 8+3）；`da0e808` 后定向复跑 `npx vitest run tests/listing-state.test.ts tests/listing-source-lock.test.ts` = **2 文件 / 21 例全绿**（Start 11:07:48，3.51s），全套按 209/3223 待脚本统一复跑。build 无本轮实测记录（零 web 改动，计划 Out）；e2e / 生产回读不在本轮。评审 7 条（3 high / 2 medium / 2 low）：A/B/C 三条 high 补锁（TC-MX-04/08/09，删守卫/删窗曾 74/71/50 例全绿）、D 源码锁补 `i` 与整文件归一化、E 计划覆盖缺口部分补齐（TC-MX-06/07、TC-COL-02(b)(c)、TC-ORD-04）其余登记、F 补 TC-TRG-05 条件成对文本锁、G 运行时零变化成立无需改。变异 4 处：M1（forced `type='forced'` 守卫）**未命中**（hit=false，2 文件 / 29 例全过 ⇒ 测试洞，已由 `da0e808` 补锁未重跑）、M2（matched_kept 文案）2 例红、M3（transfers 插回直写）源码锁 1 例红、M4（deal_done 目标态）矩阵 1 例红；均还原后全绿。运行时零变化逐格核对：12 条 SQL 逐字等价（状态值 / note / 附带列 / WHERE / 绑定顺序）、批内下标全保持、两条非 status 写入未误收编、`advanceStatement` 11 + `advance` 1 = 12。

**登记不改（后续增量）**：
- 测试计划 32 例实际 21 例（完整 20 / 部分 5 / 未落地 7：TC-MX-10、TC-ORD-02、TC-ORD-03、TC-SRC-04、TC-TRG-01/02/04）；§4 十一处变异只执行 4 处（M5–M11 未做）——补锁随下一阶段，逐条对照见测试计划 §9。
- 第一步登记（已被第二步收编，保留历史）：`81c3f4d` 时 12 个写点「本步未迁移」、原直写仍在 7 文件原位、`AGENTS.md` 规则与存量直写并存——`1862889` 后不再成立。
- `advanceStatement` / `advance` 首参 `db`（D1 语句须由具体库构造，任务允许签名自定）；调用方保持语句原批内位置。
- 未新增迁移，`tests/d1.ts` 的 `MIGRATION_FILES` 未动；触发器 0040/0059 与 first_bid 双窗条件现状正确，仅由 TC-TRG-05 文本锁防单侧漂移，行为未改。
- 类型断言 `negotiations.ts:987` / `transfers.ts:1293` 的 `listingId as number` 仅编译期，运行时仍按原值（含 null）绑定，SQL 以 `id = NULL` 执行即 changes=0，与原 no-op 语义逐字一致。

对照明细见 `docs/test-plans/v6.83.0-listing-closeout.md` §9「实际交付对照」。

---

## v6.82.0 · 跨端契约层：`src/contract/` 单一真源（2026-11-09，已上线 Version 5bd80a50）

**状态**：六批施工 + 评审修复完毕，**已 push 并上线**（push `6a24793..8a07066 → main` 共 9 枚，本版占 7 枚：`0de3f09` 批1 → `f08fa52` 批2 → `8851458` 批3 → `3fefaf0` 批4 → `d91963a` 批5 → `4e50318` 批6 → `77d8060` 评审修复；工作区分支 `feat/squad-numbers`，七枚共 56 文件 +5387/−3630）。判级 **patch**（纯类型层迁移：worker 各端点 `c.json` 载荷逐字节不变、零迁移、零生产写；唯一 web 运行时改动 = B5 删「本次免费」死分支，恒假分支从未渲染、零可见变化）。

**背景与裁决**：架构走查（2026-11-07）候选 #3——`web/src/lib/api.ts` 手抄 262 型与 269 处 `c.json(...)` 内联构造零机制关联，全仓最大 churn 热点。2026-11-09 定路线 A（共享类型真源，worker handler 返回值标注 + api.ts 改转发，运行时零变化）+ grilling 七问，用户追加「几批全弄清楚一锅端」⇒ 全量一锅端六批（原「首批避开 market 域」的排期注意被一锅端覆盖）；路线 C（Hono RPC）归远期——A 的契约类型就是将来 C 的 `c.json<T>` 标注，A 是 C 的严格前置子集。甄别清单 `scratch/contract-audit-batch1..6.json` 六份（已 gitignore，结论全誊录进测试计划 §6 处置表）。测试计划 `docs/test-plans/v6.82.0-contract-layer.md`（qa-test-planner 口径）。

**交付**：
- `src/contract/` 六批契约真源（`batch1–6.ts`，纯类型层：只许 `import type`、来源限本目录与 `src/core/**`、禁 `export const`）：workbench+demand **24 型** / players+growth+squad+tier **54** / shop+venue+naming+finance+ledger+notification 等 **64** / club+season+match+event+admin **70** / sea+offer+negotiation+transfer **31** / market **26**，漂移处置 **1/14/6/24/9/12** 条；跨批单源按归属表（MatchEntry* → B2、MarketRound 四件套 → B3、TransferBoard* / ForcedAuction* / MatchPhase → B6 等），让渡 18 型未重复建形；§6.8 漏审补录 9 型随批入库（grep 实证落 batch2/3/4）；P2 随批补具名（WorkbenchProofResponse、NamingRenewResult、ShopOrderMutationResult、offers 五回执、CancelOwnResult 等）。
- `web/src/lib/api.ts` 手抄清零：3181 行 → **729 行**，262 手抄 → **3 名原地保留**（MeUser / AuthMode / ManualLedgerKind）+ 六块按批 re-export，web 按名 import 零改动。
- worker 锚点：六批白名单内装配点 return 标注 / `c.json<T>` 泛型（含批 3 缺口中落批 4 白名单的四处：admin/shop、admin/brands、admin/finance、admin/weather 与 clubs.ts 全家）；`AGENTS.md` 契约行入库（随批 1）。
- 处置表逐条落地：A 类跟载荷现实（TransferBoardRow ca/pa、MatchEntry 七字段可空、OfferDetailResponse 拆 Omit、OfferEventRow.actor.name 放宽、PlaystyleDetailRow.source 放宽 core 五值等）、B 类 workerExtra 补抄、C 类删谎言（BrandQuote.quotaLeft、SeasonRow.ageCap、RcChangeResult.freeRcChange + DeskTab 死分支）、D 类命名归属、E 类 WageForecast 双用注明、五个 `ok` 收窄字面 `true`；R-WEB 防线三处（TransferBoard null「—」、growth-ocr conceded `number|null`、GrowthEntryPage `?? ''`）。
- 测试：新增 `DeskTab.rc-change.test.tsx`（TC-B5-01，2 例）+ `TransferBoard.null.test.tsx`（TC-B6-01，3 例）；既有测试文件改动仅两处文本锁搬位（`tests/mobile-baseline.test.ts` / `tests/growth-nongrowable.test.ts` 各 +3/−1，断言目标随真源从 api.ts 搬进 batch2.ts，锁的字段语义不变）。

**验收**：typecheck 三份清（各批施工自跑：B3 记三份全清、B5/B6 记三份自跑全绿、B1 以 tsc 探针实证；B2/B4 无逐字留痕）；vitest **207 文件 / 3202 例全绿**（脚本统一跑；v6.81.0 基线 205/3197，净 +2 文件 +5 例 = 两新测试文件 2+3 例，逐文件数过）；push 前门禁复跑 `npm test` 207/3202 全绿 + `npm run build` 成功（主包 `index-CspU_jUI.js` 755.45 kB / gzip 236.85 kB）；评审 7 条（3 medium / 4 low）修 5 登记 2（`77d8060`：sea 单源接线 + players.ts 补锚、TransferPanelOffer extends 消六值联合三份副本、VenueQuoteContractLock 补消费点——原写法无消费点永不红经评审实证、两处注释订正）；e2e 无本轮执行记录（计划 Out，零运行时变化）。**上线**：Version **`5bd80a50-9e3e-4499-aab2-17c89cfc8ab9`** @2026-11-09T01:10:40Z（CF Workers Builds，push `6a24793..8a07066` 9 枚）；回读 5 端点全 200（health / players / market/listings / clubs / squads），线上 `index-CspU_jUI.js` 与本地 dist 一致。

**登记不改（评审 #6/#7 + 各批 registered/deferred，后续增量）**：
- `bidCount` 必填谎言键（`listingDetailOf` 从不下发、只有 feed 有；web 类型级消费压着、夹具授权未随批下发）——真删除随夹具授权一次做完（评审 #6）。
- worker 锚点缺口总账（negotiations.ts 五型 / routes/registration.ts 七型 / worker/growth-tier.ts TierDiffRow / routes/admin/sea-sealed.ts / routes/players.ts seaSign/seaComps 投影 / worker/results.ts 命名）——建议下一增量统一「锚点收口批」（评审 #7）。
- 测试计划 §3 源码锁 TC-LOCK-01…08（`tests/contract-source-lock.test.ts`）与 §7 变异 MV-01…10 **未落地**（本收口实测全仓 grep `TC-LOCK` 零命中）；B2 两处 R-WEB 防线的行为锁未补。补锁时 TC-LOCK-01 需按现实调整：`src/contract/` 未建 `index.ts` barrel，api.ts 按批直连六块 re-export。
- 测试计划 §6.5#11（`MyClubOverview.home` 改可选 + R-WEB 改 ClubDetail.tsx）/ #14（leagueTier 改 snake）与「workerMissing 不改行为 + 既有测试零改动」硬线冲突，按 ask 处置保留原状（`batch4.ts:32-35` / `:51-56` 注释留痕），留裁决。
- `ResultQueueRow.windowSeq` 潜伏显示缺陷（worker 队列行不发、`SeasonsPage.tsx:445` 读它渲染「窗undefined」）——真修随行为增量另立。

对照明细见 `docs/test-plans/v6.82.0-contract-layer.md` §10「实际交付对照」。

---

## v6.81.0 · FC 金槽抑制 FC 银槽（2026-11-08，已上线 Version bfc57b4c）

**裁决**：全库巡检发现 2 处 FC 存档原生「金银共存且银未抑制」（Rodrygo 105 银搓射+金搓射、Diogo Costa 136 银远抛+金远抛）——抑制公式只处理「金明细抑制 FC 银槽」，FC 金槽不抑制任何银源。修复走两步：**a 案存量清理**（2 条 `json_set` 置 0 重复 FC 银槽，台账银 6→5 / 5→4，审计 `playstyle_fc_silver_clear`）+ **b 案公式治本**（用户拍板「1 吧，开干」）。

**交付**：`src/core/playstyle-rules.ts` 两处——① `mergedPlaystyleList` FC 银条目跳过条件追加「FC 金槽同基础 ID」；② `fullCountSql('silver')` 逐槽追加三金槽比较。**中途抓到真 bug**：json_extract 对不存在的键返回 NULL，`NULL <> 1` 即 UNKNOWN 会把真银槽整槽误杀（growth 557 运行时用例当场变红暴露）→ 三金槽一律 `COALESCE(…, 0)`。

**验收**：typecheck 三份清；vitest **205 文件 / 3197 例全绿**（基线 3194 净 +3）；变异 M1（删清单抑制）2 红 / M2（删 SQL 抑制段）1 红；0086 同源锁**降级为历史形态锁**（迁移已 apply 保持 v6.63.0 形态，silver 展开有意漂移、gold 仍逐字一致）；测试计划 `docs/test-plans/v6.81.0-fc-gold-suppress.md`（8 TC）。上线 Version **`bfc57b4c-e97b-47a4-8c40-d888aaf724ed`** @2026-11-08T08:42:10Z（Workers Builds，push `72097d6..6a24793` 2 枚 = v6.81.0 + v6.80.0 上线记录 docs）；回读 health 200、线上资产 `index-D5MlEB6O.js` 含版本串 6.81.0、Rodrygo 详情银 5/金 1（抑制生效）、Schick 转会记录 2 条（补强批 transfers 补录在线上生效）。

**同批生产写（本会话，均在授权内）**：CPU 补强批（米兰签 13/曼城签 11 + 解约 6 + 号码 24，无合同口径 + transfers 补录 30 行，KV 3262→3281）；属性直调批（CA 7 人 + PS 明细 14 条/11 人 `source='shop'` + FC 银槽清理 2，KV→3280/3281）。工件一律不 commit（用户 2026-11-08 规矩），SQL 留 `scripts/prod-20261108-*/` 与 `scratch/`。

**待办**：公式缺口的源头治理——FC 编辑器/游戏进化再写金银共存存档时，重导由运行时公式自动抑制（无需再动数据）；ROADMAP 本节随本枚 docs 提交补档。

---

## v6.80.0 · 球员在途状态读模型（2026-11-08，本地提交未推送）

**状态**：**已上线（2026-11-08）**，push `5c1f75d..72097d6`（7 枚：1eb0cfe / 1f9f68a / 937f093 / 28d6f66 / af30f07 / 4fad549 / 72097d6，含并行会话两枚 scripts 工件）触发 CF Workers Builds 自动部署，生产 Version **`3679aca4-2d8e-4ba5-bfbf-2791b07eff6a`** @2026-11-08T07:33:42Z；上线回读 `/api/health`、`/api/players?limit=1`、`/api/market/listings`、`/api/clubs`、`/api/squads` 全 200，线上入口资产 `index-B02Gm9xR.js` 与本地 dist 逐字同名。判级 **minor**（新增读模型模块与海捞速查端点数据源切换；`/api/market/sea-lookup` 响应逐格不变、`ensureNotInFlight` 三档文案逐字不变）。**零迁移、零 UI**；第二批唯一行为变化 = 挂牌 dup 对 matched_pending 脏行收紧（生产交叉行 = 0，见下）。

**背景与裁决**：「这名球员现在能不能动」的判定此前散落多处（bypass.ts 的 `findInFlight`/`ensureNotInFlight`/`checkSeaSignEligible` + market.ts sea-lookup 批量快照副本），靠「跨实现一致性测试锁 + 『两处口径必须同步改』注释协议」维持。grilling 九条裁决（2026-11-07，计划文件在用户级记忆目录 `plan-v6.80.0-player-flow-state.md`）：①只收读，「球员状态还原」5 份写实现划给将来挂牌收口模块；②首批 = 在途三查单点化 + `checkSeaSignEligible` 搬入 + sea-lookup 副本退役，挂牌 dup / 激活上调锁 / demand 排除集是第二批**另立增量**；③接口两层：`flowState` 批量一等（98/批分片，v6.79.1 惯例）+ `seaVerdicts` / `ensureNotInFlight` 建在其上；④落点 `src/worker/player-flow-state.ts`；⑤性能验收 = flowState 每分片 ≤3 条 IN 查询、sea-lookup 读量不回退；⑥bypass **不留转发导出**，消费方与测试直接改 import；⑦`negotiation-guard.ts` 不并，`ACTIVE_SESSION_SQL` 只 import 不复制；⑧signing 谓词双形态并存——步骤 0 只读核查「signing 单 × active 会话」存量本地 1 / 生产 0，宁可带兜底不可破坏判级。GLOSSARY「球员在途」词条为命名与口径真源。

**交付**：
- 新模块 `src/worker/player-flow-state.ts`：`flowState`（批量三查，每人 `{listing, pendingReview, signing}` 三布尔，查无此人三 false、空数组零查询）/ `seaVerdicts`（七关链批量裁定，cpuIds 与本窗解约禁签查询随迁）/ `ensureNotInFlight`（三档文案逐字）/ `SeaSignVerdict` + `SeaSignStage`。**三谓词并存并在模块头注释写明依据**：①海捞口径 signing = 任意 active 会话（`s.player_id` 直查）；②`ensureNotInFlight` 的 negotiation 档 = 旧连接谓词（active 会话 JOIN transfers 且 `t.status <> 'signing'`）；③seaVerdicts 的 signing 关在 ① 之外保 `transfers.status='signing'` 单据残留兜底（market-intel 矩阵 610 形状仍拦，TC-SV-07 钉死）。transfers 一条查询同时取 `pending_review` 与 `signing`（后者只进残留集），使 seaVerdicts 开窗批内**恰 5 条**查询与改前端点副本持平。
- `bypass.ts`：四者迁出且无转发导出，「两处口径必须同步改」注释消灭；`createFreeAgent` / `inspectForcedAuction` 改吃新模块。
- 消费方改 import：`sea-sealed.ts`（明标提交 + 暗标开标两处）、`routes/players.ts`（详情 seaSign）、`promotion.ts`（上调/下放前置）、`tests/listing-closeout.test.ts`。
- `routes/market.ts` sea-lookup：端内五条批量查询副本退役，候选捞取（fc_id 点查 / LIKE 前 8 条）保留，资格判定 = `seaVerdicts`（win=null 零查询、每行 window reason）；`cpuClubIds` / `ACTIVE_SESSION_SQL` 残留 import 随副本清理。
- 测试计划 `docs/test-plans/v6.80.0-player-flow-state.md`（qa-test-planner）+ GLOSSARY「球员在途」词条入库。

**验收**：typecheck 三份全清；`npm run build` 成功（`dist/assets/index-B02Gm9xR.js` 755.83 kB / gzip 236.91 kB，8.33s；chunk >500 kB 警告为既有现象，本版零前端改动）；`npm test` 205 文件 / **3189 例全绿**（vitest 输出原文 `Tests 3189 passed (3189)`；`tests/player-flow-state.test.ts` 21 例 = flowState 三 kind 四态金丝雀会话四形状 197 人三分片量化锁 + seaVerdicts 七关矩阵逐字顺序锁 CPU 例外禁签参数 errCode 形状 signing 残留 TC-LK-02 计数锁 + ensureNotInFlight 三档优先序双谓词行为锁 + TC-RET-01/02/03 源码锁）；**sea-lookup 判级逐格对照**：`/api/market/sea-lookup` 响应与改前逐格相同——TC-LK-01 单实现端点金样（11 人矩阵 eligible/reason 逐格）+ TC-SV 七关矩阵 toStrictEqual 逐字双面锁，`ensureNotInFlight` 三档文案逐字（TC-EIF-01）；**步骤 0 存量**「signing 单 × active 会话」本地 1 / 生产 0 → 按裁决 8 保留双谓词兜底（signing = 任意 active 会话，`ensureNotInFlight` 保留旧连接谓词，TC-EIF-03 + TC-FLS-04③ 行为锁）；**变异验证四处全命中**（bypass 加回转发导出 → TC-RET-01 恰 1 红 / market.ts 加回协议注释 → TC-RET-02 恰 1 红 / player-flow-state.ts 字面复制 `ACTIVE_SESSION_SQL` → TC-RET-03 恰 1 红 / 计数器漏计无 bind 查询 → TC-LK-02 恰 1 红）；TC-LOOKUP-05 跨实现强锁改写为 TC-LK-01 单实现端点金样、TC-LOOKUP-06 由 TC-SV-01 替代、TC-LOOKUP-01/02/03/04/07 零改动保留；commit `1f9f68a`（feat）+ `937f093`（评审修复第 1 轮）。

**第二批（2026-11-08 并入本版，不 bump；grilling 第二轮 5 问，Q1–Q3/Q5 按推荐、Q4 改判「并入 6.80.0 不 bump」；commit `4fad549`，评审 🔴 0 / 🟡 0 / 🟢 1 注释补强已 amend）**：
- **交付**：① 模块导出 `ACTIVE_LISTING_STATES_SQL`（四态唯一字面量，含逗号后空格 = offers 旧常量逐字节形态），`loadFlow` 内部同源改用；② `routes/market.ts` 挂牌 dup 三态→四态（唯一行为变化 = `normal` × listings `matched_pending` 脏行从放行变 400，文案逐字不变；`matched_pending` 全仓唯一写入方 `settleByContractType` 仅 `type='activation'` 写、彼时球员必为训练营态走不到重挂 ⇒ 收紧不拦任何合法流程；生产只读扫描「normal × 活跃四态」交叉 = **0**，EXPLAIN 实测查询从 0006 部分唯一索引退到 0001 `idx_listings_player`、非全表扫）；③ `offers.ts:35` 本地常量删除改 import，`:913` SQL 逐字节等价、零新增查询。
- **撤出项（事实核查推翻原假设，登记为裁决）**：激活上调锁（activations.ts:75-76）——要的是 promotion 子集谓词（active 会话 JOIN transfers 且 `t.type='promotion'`），flowState 服务它需加第四 kind + JOIN，单消费者，删除测试不过 → 留在 negotiation-guard；demand ②③——② 已 import 真源 `ACTIVE_SESSION_SQL`、③ 是 transfers 状态枚举无漂移史 → 不动；`transfers.ts:918`——写侧收口（UPDATE 目标守卫），属将来挂牌收口模块（#2 ListingSettlement）；统计/展示 6 处（rumors:132 / workbench:121,175 / season-settle:231 / desk:197 / admin-overview:46）——子集语义（故意分岔未甄别），登记「待甄别」；negotiation-guard 收编评估——直接消费方仍 6 处（demand-ops/window-machine/season-settle/bypass×2/promotion/player-flow-state），条件未熟**不收编**。
- **测试与验收**：测试计划 §9 追加 TC-B2-01…05（脏行 400 文案逐字 / 既有三态回归 / 正常路径 201 不误伤 / 常量单源源码锁 / offers SQL 逐字节插值锁），`npm test` 205 文件 / **3194 例全绿**（净 +5）；变异 M1–M4 全命中（M1 常量删 `matched_pending` → 6 红含 TC-FLS-02 金丝雀——改一处常量模块与两消费方同变，单源的直接证明；M2/M3/M4 各恰 1/2/1 红）；typecheck 三份清、build 成功。**执行不用 workflow**（用户 Q5 拍板），直接改。

**已知不改**：`src/worker/transfers.ts` 的注释订正（findInFlight → 在途三查）留在工作区未提交——该文件夹带其它会话的未提交改动，整文件 add 会夹带，注释性改动不影响提交树编译；signing 双谓词并存是裁决 8 的刻意保留，不是待办。

## v6.78.0 · PlayStyle 来源覆盖 + 训练营 XP 自动整季/半季（2026-11-07，已上线 Version 947eeb96）

**状态**：**已上线（2026-11-07）**，生产 Version `947eeb96-988b-44e2-8304-5992b967b6aa`；迁移 `0094` 已 apply，数据 SQL 已写生产（70 growth + 7 shop 标记、27 条补发、2 回退、Liberali 34→6），`cache:epoch:public` 3171→3172。判级 **minor**（新增读路径来源口径；计数/筛选/导出不变）。

**背景**：S9 的 `players.game_attrs` PSID 在 2026-09-18 导入时与底库 Base 完全一致；2026-10-31 的离线全量导入按 S8→S9 继承表的绿底补入了 36 枚，但平台代码没有任何赛季继承逻辑（`player_playstyles` 只有成长/商店两条写路径，`FOLD_PLAYSTYLES_SQL` 只在 major 大换版跑）。本次把「继承」与「消费所得」都做成显式来源表 + 读路径覆盖：不搬 FC 槽、不新增槽位、不改变计数与筛选，让 70 枚绿底显示「成长」、7 枚门将多余银徽显示「商店」。

**交付**：
- 迁移 `0094_player_playstyle_origin.sql`：`player_id/season/kind/psid` 唯一，`source` 值域 `{growth,shop,china,external,manual}`，索引 `(player_id, season)`；只建表，数据行单独导入。
- `src/core/playstyle-rules.ts`：`mergedPlaystyleList` 第三参 `origins`，命中 `(kind,基础 psid)` 的 FC 项 `source=标记 source`；`PlaystyleOriginRow { kind, psid, source }`。
- `src/worker/routes/players.ts`：列表（页内一次 `IN (...) AND season = ?`）与详情（按 player_id）统一取 `getVisibleSeason` 查来源行；只取当前展示赛季，旧赛季标记不覆盖；`meta` 不变。
- 测试：`tests/playstyles.test.ts` 6 例；`tests/players-library.test.ts` 1 例（当前赛季过滤）；`tests/d1.ts` 登记 0094。
- 训练营 XP：`src/worker/growth.ts` 去掉 `half` 入参，`traineeSeasonTier` 按签入时点判整季 40 / 半季 15 / 晚于目标赛季不补；结算摘要增 `traineeFullCount`/`traineeHalfCount`/`traineeCredited`/`traineeXpGranted`/`chinaCredited`；管理端删半季勾选，改显示整季/半季人数与本次入账；`tests/growth.test.ts` 新增结算例与边界例。

**数据口径**：70 枚绿底 = 41 枚 FC 已有（5 底库 + 36 2026-10-31 导入）+ 2 枚本窗成长（Endrick 技术 s31 2026-10-30、Pavlović 钩子 s23 2026-11-04）+ 27 枚缺失（16 人）。按「现在不在玩家队就不补」：Liberali（AC米兰 CPU）、Frattesi（无队）跳过 → 25 枚/14 人；另 2 枚回退补回（Endrick 31、Pavlović 23），合计 27 条 growth 明细、15 个 player_id。Liberali 的 6 走单独的 FC 槽修正（34→6，不补 growth 行）。5 人无绿底（Rovella/Vagnoman/Leweling/Odogu/Kabar）与 Acheampong 不动。门将多余银徽 7 枚（Diogo Costa 52/53/56、Penders 52/53/54/55）不在绿底清单、非成长发放，按用户 2026-11-07 口径记作消费所得：只加 7 条 `source='shop'` 来源标记，不动 FC 槽与计数。

**回退口径**：撤销该次 levelup（不是只改来源）——Endrick 882 ca 84→82、levels 1→0、删 slot5 psid7 与 slot6 psid31、删 growth_events 7984，再补 31@6；Pavlović 442 ca 85→83、levels 1→0、删 slot2 psid23、删 growth_events 8154，再补 23@2；各插一条 `growth_levelup_revert` 审计。

**验收**：`npx vitest run tests/playstyles.test.ts` 36/36；typecheck 三份清；`npm test` 202 文件 / 3,150 例全绿；`npm run build` 通过；`scratch/test-s9-inheritance-sql.cjs` 在 node:sqlite 合成库跑 revert/grants/markers/shop-markers/liberali-fix/recount 六文件全 OK，growth=70、shop=7、verify 54 人绿底计数全 ok、grants=27、15 人台账 0 mismatch、882 ca82/levels0、442 ca83/levels0、Liberali psid1=6、事件已删；rollback 跑完后 markers=0、grants=30、事件恢复、882 ca84/levels1、442 ca85/levels1、Liberali psid1=34。

**上线记录（2026-11-07）**：apply `0094` → `s9-inheritance-0094-backup.sql` 留档（`scratch/s9-inheritance-backup-2026-11-07T1023Z.json`）→ `revert` → `grants` → `markers` → `shop-markers` → `liberali-fix` → `recount` → `verify` → `cache:epoch:public` 3171→3172；随后 push `d2583c4..fb2972b` 触发 CF Workers Builds 自动部署 Version **`947eeb96-988b-44e2-8304-5992b967b6aa`** @2026-11-07T03:24:44Z（100%）。线上回读：`/api/health` 200、入口 `assets/index-BG9fS58h.js`、Endrick 详情 psid31 `source='growth'`、Diogo Costa 52/53/56 `source='shop'`、`PlayersPage-CDutniCf.js` 含训练营半季文案。回滚用 `s9-inheritance-0094-rollback.sql`（删 70 growth + 7 shop 标记 + 27 补发、恢复 882/442 ca/levels、恢复 Liberali FC 34、重插 3 条明细与 2 条事件、重算），再按 0094 注释 DROP 表。

**已定口径**：Liberali 34→6 已执行（只改 FC 槽，不补 growth）；「玩家队」按当前人类队口径，Liberali（CPU）/Frattesi（无队）跳过，Spence（里昂）/Cubarsí（巴黎）保留，补发 25 条/14 人 + 2 条回退补回 = 27 条/15 人。

## v6.77.0 · 机器通道：Bot 批量身份查询端点（2026-11-05）

**状态**：**已上线（2026-11-05）**，生产 Version `83d6ac6b-19ea-4c05-9771-bbd594aeff27`；零迁移、零生产写；判级 **minor**。设计背景见 `docs/superpowers/specs/2026-11-04-astrbot-league-advisor-design.md` §4.7。

**背景**：AstrBot 联赛顾问插件需要把群成员 QQ 映射到「俱乐部 + 队」身份，用于按人裁切上下文；平台侧只交付一条只读端点，公开面与既有机器通道零改动。

**交付**

- `src/worker/bot-bindings.ts`：`parseBotBindingsBody`（`groupId` 1–64 字符、`qqs` 数组 ≤200、每项 `/^\d{1,20}$/`、去重保序）与 `lookupBotBindings`（每 50 个参数切块 IN 查询）。
- `src/worker/routes/internal.ts`：`POST /bot/bindings`——先 `c.req.text()` 再验签（`verifyTeamSync(c.env.BOT_IDENTITY_SECRET, BOT_BINDINGS_PATH, raw, X-Timestamp, X-Sign)`），未配 503 / 验签失败或越窗 403 / JSON 与形状 400；成功 `{ok:true, bindings}`，审计日志只记群号与 ask/bound 数。
- `src/worker/env.ts`：`BOT_IDENTITY_SECRET?: string`（与 `TEAM_SYNC_SECRET` / `WEATHER_SYNC_SECRET` 分离）。
- `tests/bot-bindings.test.ts`：16 例（identity 主源、`qq_links` 兜底、`account_id IS NULL` 防御分支、本地回落、未请求 QQ 不出现、>200 与形状 400、错签/重放/-400s/+400s 403、未配 503、响应不含 `account_id`）。

**数据源（生产只读实测）**：`qq_links` **0 行**、本地 `club_bindings` **0 行**、`AUTH_DB.team_binding` 18 行、`AUTH_DB.identity(provider='qq')` 11 行（10 行同时有球队绑定）。设计文档原链第一环为空，故主源改 identity；`qq_links` 写入通道本仓从未实现，文档 §4.7 已同步改口径。

**验收**：typecheck 三份清、`npm test` **202 文件 / 3,125 例**全绿、端点 16/16；code-review-skill 评审 5 条（4 条 low 已修：注释键数、`ORDER BY`、NULL 防御覆盖、+400s 用例；1 条登记）；工作流独立复核验收 8/8。

**待办**：无（`BOT_IDENTITY_SECRET` 已于 2026-11-05 `wrangler secret put` 写入生产；上线自检：签名请求 200 → `1101587110` 得 clubId 21 拜仁慕尼黑、未请求的 `999999999` 只回 `bound:false`，错签 / 匿名 403，201 个 QQ 400）。

## v6.76.0 · 一线队号码分配：批量改 / 清 / 对调（2026-11-04）

**状态**：**已上线（2026-11-04）**；移动端 360/390px 选中条重叠修复已随二次上线（push `61f1ee9..b205a3f`）生效。迁移 `0092`；判级 **minor**。设计口径来自本轮 grilling Q1–Q15；视觉稿由 owner 定稿；测试计划 `docs/test-plans/v6.76.0-squad-numbers.md`。

**缘起**：owner 反馈球员改号必须一人一页、不能互换、看不到 1–99 空号；确认做浮层号码分配，不做独立更衣室页面。核心能力是「一份最终态批量提交」，改/清/换同批完成。

**交付**：

- `PUT /api/club/squad/numbers`：body `{assignments:[{playerId, number:1–99|null}]}`，最多 100 人；`requireCoach('club.squad.manage')` → `getBoundClub` → `getOpenWindow`；payload 内重复球员/号码 400、外队球员 404、与未提交队友撞号 409 + `conflicts[{number,playerId,playerName}]`，整单不落库。
- 共享核心 `normalizeNumber` / `resolveNumberAssignments` / `writeNumberAssignments`：最终态先算好再找重复，支持对调与链式换位；只写 `before !== after` 的行；同一 D1 batch 先清空变动行（90/条）、再 `CASE` 写最终值（30/条）；审计逐人走 `lib/audit.ts`；单条 `POST /club/players/:id/number` 复用同一核心，撞号文案不变。
- 迁移 `0092_players_club_number_unique.sql`：`CREATE UNIQUE INDEX idx_players_club_number ON players(club_id, number) WHERE number IS NOT NULL`；并发窗口由 DB 兜底并转 409。
- `SquadNumbersDialog`：左侧未分配（GK/DF/MF/FW → CA 降序），右侧 1–99 十列网格；选中球员点空号落位、点已占用号在草稿内直接对调；清除、撤销、脏关闭确认；409 保留草稿、冲突格标红并点名占用者；桌面居中浮层，≤760px 底部抽屉。名单全名最多两行，格子只放姓、单行省略 + `title` 全名，选中条永远全名。
- 入口：阵容页 `tier-head`「号码分配」（本人执教 + 开窗）；球员页合同卷宗「号码分配」，打开后预选当前球员并滚到其号码。
- 缓存：保存成功先乐观回写 `qk.squad`，再失效 `qk.clubRoster(clubId)`、变动球员 `qk.player(id)`、`qk.squad`。

**边界**：不做全队一键清空、冲突自动合并、独立页面、新的读接口；号码唯一性 = 应用层预检 + DB 部分唯一索引。

**测试**：`tests/squad-numbers.test.ts` **20 例**、`SquadNumbersDialog.test.tsx` **7 例**、`SquadTab.numbers-entry.test.tsx` **2 例**；`tests/routes.test.ts` 审计断言改为 3 条（清空已是 null 视为 no-op）；全量 **200 文件 / 3,095 例**、typecheck 三份、build 均通过。上线产物：首版 `index-IpCOlsNz.js` / `index-CW2YvtML.css`；修复版 `index-Duw4iyAT.js` / `index-C059s3ns.css`（均与线上 sha256 逐字节一致）。

**修复（已二次上线）**：`.sqn-main` 是受高度约束的 flex 列，`.sqn-selection` 默认 `flex-shrink:1` 被压到 `min-height:48px`，360/390px 下换行后的操作按钮溢出并与「1–99 · 按十位排列」重叠。`.sqn-selection` 加 `flex:none`、`.sqn-main` 加 `min-width:0`；CDP 覆盖 360/390/768 实测正常，补静态布局回归锁（dialog 第 7 例）。线上 CSS 已含 `flex:none` 规则。

## v6.74.0 · 转会台改版期 C：球员页状态条与转会浮层（2026-11-03）

**状态**：**本地完成，未 push 未部署**。零迁移、零业务规则/资金口径改动，判级 minor。设计真源 `docs/superpowers/specs/2026-11-02-transfer-desk-redesign-design.md` §6，测试计划 `docs/test-plans/v6.74.0-transfer-desk-phase-c.md`。

**交付**：

- **`GET /api/players/:id/transfer-panel`**（`src/worker/routes/desk.ts`）：`:id` 只认内部 `players.id`；`requireCoach('club.squad.manage')`；两趟 D1（第一批 12 条并行，第二批依赖 listing.id 的 3 条）。选单 = `status IN ('listed','bidding','matched_pending','pending_review')` 最新一单，否则最新 `delisted`；挂牌部分复用从详情端点抽出的 `listingDetailOf`（`releaseFee` 取 `contracts is_active=1`，`marketBidPaused` 取 config，`nextMinBid`/`deadlineAt`/`firstBidPending` 与详情逐字同口径）。bids 该单最近 50 笔；myBids 独立跨全部挂牌 LIMIT 20（`listingId` + `fund_holds.status`）；offers in/out 各一条查询各 LIMIT 20、`myTurn` 按买卖方向算；negotiation 我作买方 `ORDER BY (status='active') DESC, id DESC LIMIT 1`，`remaining` 与 `expiresAt`（静默锚点 + `negotiation_silence_hours`）跟列表同源，`settled.message` 复用 `settleMessage`；transfer 只认 `completed + to_club_id 非空 + type IN ('transfer','activation','match','free_agent','forced_auction')`。未绑队 200（`club=null`、个人数组空、公开挂牌段照常）；`Cache-Control: private, no-store`；`settleOverdue({origin:'lazy_settle',coalesceMs:30_000})` 有 `waitUntilOf` 则后台跑。
- **前端**：`useTransferPanel`（`qk.transferPanel`，stale 30s）；`PlayerTransferPanel.tsx` 六段（头部/状态条/出价历史/报价摘要/谈判摘要/动作区，出价资格用 `canBidOf`）；`PlayerTransferDialog.tsx`（`modal-mask` + 560px 卡片，≤760px 底部抽屉，`useOverlayShell`）；`SideOps.tsx` 本队/外队挂牌补状态行与「查看详情 ›」，已结束按 transfer 分态（已售出/已签下/未中标/未成交），「去转会区」改深链 `?tab=bids&player=<id>`；报价摘要先关浮层再跳 `?tab=offers&offer=<id>`；出价/报价/谈判写后 invalidate `['market','transfer-panel']`。

**测试与验收**：新增 `tests/transfer-panel.test.ts` 11 例（选单优先级、50 笔上限、myBids 独立性、in/out 分侧与 myTurn、谈判 active 优先、settled 文案复用、transfer 只认换队、未绑队、缓存头、401/403/400/404）；新增 `web/src/pages/market/desk/PlayerTransferPanel.test.tsx` 8 例（含未绑队不出表单、成交后重新挂牌徽标不被旧 transfer 覆盖）；`SideOps.test.tsx` +1 例。`npm run typecheck` 三份清；`npm test` **197 文件 / 3,062 例**全绿（期 B 基线 195 / 3,038）；`npm run build` 通过（入口 744.96 kB / gzip 233.50 kB，>500 kB 警告为既有）。

## v6.73.1 · 修复：关窗页看板工资按关窗后口径（2026-11-03）

**状态**：**已上线（2026-11-03 18:18 CST / 10:18Z，与 v6.73.0 期 B 同批 push）**：push `67916ca..a44e280`，Version `57f73b8c-dee6-4a91-b673-d4651a95324b`（100%）。零迁移，判级 patch。

**症状**：管理端关窗页实时看板的「工资 / 超」只算现行合同；本窗到期的续约、涨薪要在关窗那一刻才写进合同，于是关窗前显示绿、关窗后立刻超帽。关窗体检 badge 与关窗时发出的站内信、`squad_audits` 存档同样是旧数字。

**根因**：`src/worker/squad-audit.ts` 的 `wageNow` 只有 `SELECT SUM(wage) FROM contracts WHERE is_active=1`；`checkSquad` 的 `wage_cap` 规则也只吃名单视图里的现行工资。而 `src/worker/demand-ops.ts:1445` 的 `applyPendingContractChanges` 在同一关窗批（`src/worker/home.ts:775`）里把 `contract_pending_changes.wage_new` 写进合同——两侧口径不一致。

**修法**：新增 `loadPendingWages(env, windowSeq)`，只取 `status='pending' AND effective_window_seq <= windowSeq` 且「合同仍在 pending 所属俱乐部」的行（与 apply 的 `still_at_club` 判据一致，本窗已转会/解约的行 apply 会 void，不预先计入）；`SquadAuditRow.wageAfter = wageNow + Σ(wage_new − wage)`，超帽 / `wage_cap` 体检 / 站内信 / 存档统一用 `wageAfter`，`wageNow` 保留存档对照。管理端看板「工资」列改显示 `wageAfter`，`title` 里给现行值。`loadWindowOverview` 取当前开着的窗口序号，无开窗时等于现行。

**验收**：`npm run typecheck` 三份清；`npm test` **195 文件 / 3,040 例**全绿（v6.73.0 基线 3,038，+2 例）；变异验证（`wageAfter` 退化成 `wageNow` + 体检不吃待生效）恰两条新用例红、其余 3 绿；本地浏览器实测管理端看板 Baseline Utd 工资列 16.10（现行 8.60 + 待生效 7.50），无 console 报错。

**数据现状（生产 2026-11-03 只读）**：S9 第 2 窗开着，13 支队共 51 条 pending，`effective_window_seq` 全为 2；最大增额诺丁汉森林 47.87→50.84（+2.97），皇马 60.06→51.08（−8.98）为裁薪。

**遗留**：本窗工资扣费仍按旧 wage 结算（`windowPayrollStatements` 在 apply 之前，属设计口径，未改）；在途转会的新合同工资不计入关窗后工资（它们是成交后新合同，不是待生效变更）。

## v6.73.0 · 转会台改版期 B：入口与角标（2026-11-03）

**状态**：**已上线（2026-11-03 18:18 CST / 10:18Z，与 v6.73.1 同批 push）**：push `67916ca..a44e280`，Version `57f73b8c-dee6-4a91-b673-d4651a95324b`（100%，两版同产物）。零迁移、零业务规则/资金口径改动，判级 minor。设计真源 `docs/superpowers/specs/2026-11-02-transfer-desk-redesign-design.md` §5，测试计划 `docs/test-plans/v6.73.0-transfer-desk-phase-b.md`。

**裁决**（2026-11-02/03 已拍板，期 B 沿用）：Q6 A `desk/summary` 不跑 `settleOverdue`；Q7 A 角标 60s 轮询；Q9 A MarketNav 放第 2 位；只有 `?player=` 没有 `tab` 时默认落 `bids`；「待办」与「进行中」两数分开。

**交付**：

- 后端 `src/worker/routes/desk.ts`（新）+ `src/worker/index.ts` 挂 `/api`：`GET /api/market/desk/summary`，`requireCoach(...,'club.squad.manage')`，未绑队 200 全 0；三条 COUNT 一次 `db.batch`（谈判 active / 报价轮到我 / 我在该挂牌上的最新一笔 superseded 且挂牌仍 bidding）；`private, no-store`。
- `web/src/lib/api.ts` 加 `DeskSummary`；`queries.ts` 加 `qk.deskSummary` / `useDeskSummary`（60s stale + 60s 轮询、后台停、回前台补、失败静默），`useMarketInvalidation` / `useOffersInvalidation` / 谈判 `refresh` 三处补失效。
- `TopBar.tsx`：`.userbox` 加「我的转会台」小入口（≥901px，0 不显示数字，>99 显示 `99+`）；「转会中心」加 `.nav-dot` 红点。
- `web/src/pages/market/shared.tsx`：MarketNav「我的转会台」挪第 2 位 + `.seg-count`；改用 `useAuthOptional` 兼容裸渲染测试。
- `MarketDeskPage.tsx`：页签数字改 summary A 口径；`待办 N · 进行中 M` 条；`?player=` 解析、默认 tab、传 `focusPlayerId`。
- `ListingsBidsSection` / `OffersSection` / `NegotiationsSection`：接 `focusPlayerId`，挂载展开 + `scrollIntoView({block:'center'})`（jsdom 先探测）；新增 `DeskFocusHint.tsx` 提示条（另外两个页签链接保留 `player`）。
- `styles.css`：`.desk-shortcut` / `.desk-shortcut-count` / `.nav-dot` / `.seg-count`，≤900 隐藏文字入口。

**验收**：`npm run typecheck` 三份清；`npm test` **195 文件 / 3,038 例**全绿（v6.72.2 基线 193 / 3,020，净 +2 文件 / +18 例）；`npm run build` 成功（`assets/index-DxrUk2fh.js` 730.79 kB / gzip 230.57 kB）；变异验证 5 靶全命中（删 `l.status='bidding'` 3 红、删报价 `turn` 2 红、默认 tab 改 nego 1 红、去掉 `total>0` 2 红、`refetchInterval` 改 false 1 红）；code-review 自查修 1 处（谈判页加载中会闪「不在本页签」提示，加 `sessions !== null` 守卫）。

**待办**：期 C（球员页状态条 + `PlayerTransferDialog` / `PlayerTransferPanel` + `GET /api/players/:id/transfer-panel` + 球员页深链出口）；本版未改 `SideOps`。生产回读与上线记录待 owner 下令 push 后补。

## v6.72.2 · 修复：「我的出价」展开任意球员整页白屏（2026-11-03）

**状态**：**已上线（2026-11-03 14:57 CST / 06:57Z）**：push `b7cbb0e..67916ca` 到 `main`，CF Workers Builds 自动部署 Version `b6aa3ff7-0a01-4d06-a8b2-5d18a674ed38`（100%）。零迁移、零契约变更，判级 patch。

**症状**：转会台「我的出价」页签里点开任意一行（读取当前挂牌），整个页面瞬间空白，`#root` 被 React 卸载干净，只能刷新。

**根因**：`GET /api/market/listings/:id`（`src/worker/routes/market.ts` 详情端点）返回的 `listing` 里从来没有 `highestBid` / `highestBidder` —— 它只回 `nextMinBid` 和 `bids[]`。但前端 `MarketListingDetail`（`web/src/lib/api.ts:958`）是 `MarketListing` 的扩展，类型上这两个字段是必有的 `number | null` / `{id,name} | null`，TS 因此放行；运行期拿到 `undefined`，而面板写的是 `listing.highestBidder !== null && <>（{…name}）</>` —— `undefined !== null` 为真，读 `.name` 抛 `TypeError: Cannot read properties of undefined (reading 'name')`。`web/src` 没有 ErrorBoundary，渲染期异常直接卸载整棵树 ⇒ 整页白屏。同一处误读在挂牌浮层 / 球员页侧栏也存在，只是它们用 `== null` 判，表现为「当前最高：暂无」的静默错显。

**修法**：① 详情端点补回两字段，由端点内已有的 `SELECT MAX(amount)` 与出价历史（`ORDER BY id DESC LIMIT 50`）两趟结果直接算 —— `topBidAmount = highestActive?.highest ?? null`，领先方取 `bids.results.find(b => b.status === 'active' && b.amount === topBidAmount)`，零额外 D1 往返；② 转会台面板两个字段改按 `== null` / `!= null` 判，旧缓存或字段缺失的载荷不再炸。

**验收**：`npm run typecheck` 三份清；`npm test` **193 文件 / 3,020 例**全绿；`npm run build` 通过；变异验证（stash 掉 `src/worker/routes/market.ts`）两条新断言恰好红、其余 37 绿；本地 Playwright 种子会话打开 `/market/desk?tab=bids` 展开挂牌 #103 —— 修前 `pageerror: Cannot read properties of undefined (reading 'name')` 且 `#root.innerHTML` 长度 0，修后面板正常渲染「要价 9.00m · 当前最高 9.00m（Baseline Utd）」与出价表单，无 console 报错。

**遗留**：挂牌浮层与球员页侧栏的「当前最高」此前一直是静默错显（详情缺字段），本版顺带修好，未单独做视觉复验。

## v6.72.1 · 修复：已结算的上调会话把签约谈判列表打成 409（2026-11-03）

**状态**：**已上线（2026-11-03 14:30 CST / 06:30Z）**：push `bf728aa..b7cbb0e` 到 `main` 触发 CF Workers Builds，Version `504b1d89-9b31-4cb9-8a03-2fc18e83cf32`（100%）。零迁移、零契约变更，判级 patch。

**症状**：club 66 教练打开「签约谈判」页签，计数 0、一个球员行都没有，规则说明下面只剩一条黄框「上调单在成约时结算，不走条款落地」；当时该队有两笔进行中的上调谈判（Jérémy Jacquet / Christian Mawissa）。

**根因**：`listMySessions`（`src/worker/negotiations.ts`）读列表时会对「已结束区」的行逐条跑 `healSettlement`，覆盖 `settled` + `settle_source` + 单据 `signing|completed` 的组合；而 `applyContractTerms`（`src/worker/transfers.ts`）把 `if (transfer.type === 'promotion') throw 409` 排在 `terms_applied` 幂等闸之前。该队 Session 114（Chemsdine Talbi 的上调，transfer 188，`completed` / `terms_applied=1`）正好命中 ⇒ 每次读列表都重放一次 409，整个 `GET /api/negotiations?mine=1` 失败。前端把失败映射成 `loadError` 横幅、`sessions` 保持 null，于是进行中行 / 空态卡 / 已结束折叠三个分支全不渲染。

**修法**：① 自愈扫描跳过 `transfer_type = 'promotion' && transfer_status = 'completed'`（这类单在成约时已结算，没有待落的条款），并给每行包 try/catch，单行失败只 `console.warn` 不拖死列表；② `applyContractTerms` 把 `terms_applied` 幂等闸提到状态/上调拦截之后、上调拦截之前 —— 已结算的上调单重放返回 `already`。

**验收**：`npm run typecheck` 三份清；`npm test` **193 文件 / 3,020 例**全绿（v6.72.0 基线 3,018，+2 例）；变异验证（临时 stash 掉 `src/` 改动）两条新用例恰好红，恢复后全绿；本地按生产形态造数（promotion `completed` + `terms_applied=1` + 已结算会话）复现 `409 {"error":"上调单在成约时结算，不走条款落地"}`，修后同一请求 `200`，进行中会话 100 与已结束 9101 都在。

**遗留**：生产复验需教练账号打开 club 66 的「签约谈判」页签（无写操作，两笔在谈单应重新出现，页签计数 2）；本版本未做教练侧登录实测。

## v6.71.0 · 下放名额配置、训练营硬拦与自愈地板（2026-11-03）

**状态**：**已上线（2026-11-03）**：`npm run deploy`（build + wrangler deploy）生效 Version `99b7169e-9acd-4adf-b33e-82f378603088`；随后 push `615dd2e..915db6e`，CF Workers Builds 自动部署 Version `39184915-3978-4189-8bce-8682c5487e94`（同产物）；零迁移。生产入口 `assets/index-De3yG08v.js` 版本串 `6.71.0`；`/api/health` 200、匿名 `POST /api/transfers/demote` 401。`demote_quota` 已 upsert 并回读 243/14/112172 = 7、default 2。

**缘起**

owner 要求「上调下放进行一次从入口到出口的校验」，并给皇家马德里（243）/ RB 莱比锡（112172）/ 诺丁汉森林（14）本窗各 7 个下放名额（不受默认 2 个限制）。校验发现：名额硬编码 2；下放不校验训练营人数；下放不作废待生效续约（关窗会把 trainee 0.75/5 覆盖成续约条款）；名额「读后写」并发可超额；`healSettlement` 对训练营会话取 `session.release_fee` 而非 5，把 Virgili 的 RC 从 5 重放成 1；合同导入不同步 `players.status`，生产留 5 条两边卡死的行。

**交付**

- `src/core/config.ts` 新增 `demote_quota`（`{default?, by_club?, by_window?}`，缺省 2）；`src/worker/promotion.ts` 新增 `demoteQuotaFor` / `traineeMaxFor` / `traineeCountFor`，下放预检与 INSERT 原子守卫同值（名额 + 训练营人数）；audit / 合同 / 球员 / 作废语句共用 `settledGuard`，INSERT 0 行整批 no-op。
- 下放同一批作废 `contract_demands`（pending/countered/accepted）与 `contract_pending_changes`（pending），`void_reason='demoted'`；审计 after 带 `voidedDemandIds` / `voidedPendingIds`。
- `healSettlement` 对 `settle_source='trainee'` 使用 `TRAINEE_RELEASE_FEE`；`completeTransfer` 在 `dealTerms` 存在时同批置 `transfers.terms_applied=1`。
- `contracts-import.ts` 按导入的 `contract_type` 同步 `players.status` 的 normal↔trainee 同向不一致（挂牌等其它状态不动）。
- 前端文案：`SideOps` 去掉「每窗每队 2 个」；`NegotiationsSection` 去掉「2 个」。

**生产数据修复（2026-11-03）**

- 切尔西 5 条导入脏行按合同类型对齐 `players.status`：671/1331 → trainee，915/1148/1157 → normal（实测 changes 2 / 3）。
- Jan Virgili（2292）的 trainee 合同 `release_fee` 由 1 改回 5（实测 changes 1）。
- `demote_quota` upsert 为 `{"default":2,"by_window":{"9:2":{"243":7,"14":7,"112172":7}}}`（实测 changes 1）。

**验收**

- `npm run typecheck` 三份清；`npm test` **192 文件 / 3,007 例**全绿（新增 8 例：TC-D8~D12、成约 `terms_applied`、自愈 RC 地板、导入 status 同步）；`npm run build` 通过。
- code-review-skill：无阻塞项；登记三点（全局 `trainee_max` 会限制实际可用名额、导入 status 同步不避开进行中的上调谈判、UI 不显示本队实际名额）。
- 实际可用上限：皇马现有 3 名 trainee、诺丁汉 1、莱比锡 0；`trainee_max=7` 时本窗最多再下放 4 / 6 / 7 人。要放满 7 人需先上调现有 trainee，或调高 `trainee_max`。

## v6.70.0 · 名单镜像与窗口期薪资（2026-11-03）

**状态**：**已上线（2026-11-03）**：push `c37e8dd..615dd2e`，生效 Version `009487d6-7e35-44b0-98a4-143177843425` @01:49:18Z；迁移 `0090` / `0091` 已 apply 生产。上线回读见文首「本版本」段。

**缘起**

教练反馈（2026-11-02）：窗口期内买入的球员不进名单，工作台工资条只算名单里的人、关窗扣费却按全部现行合同汇总 —— 教练看不见自己正在超帽，也无法在窗口期调整名单（注册只在备赛期可提交）。设计稿 `docs/superpowers/specs/2026-11-02-squad-mirror-design.md`，裁决 D1–D14。

**期一交付（已完成）**

- 新模块 `src/worker/squad-view.ts`：`loadSquadView` / `loadSquadViews` 把「球队名单」变成 `players ⋈ contracts` 的纯推导视图（firstTeam / trainee / unsigned 三桶）。
- `GET /api/club/squad` 改读视图；`POST /api/club/registrations` 下线；`registration_check_mode` 的读取代码删除（config 行保留）。
- 管理端 `GET /registrations` / `GET /compliance` 当前季实时算（`source:'live'`，带 `isCpu` / `unsigned`），历史季读存档。
- `demand-ops` 的 roster 改由合同类型推导。
- 前端工作台：「阵容与注册」标题、行尾「分配 ▾」列退役、未签约区单开红字 banner、提交栏与超帽确认弹窗一并退役。
- 工作台显示「预计忠诚支出」（`GET /club/squad` 的 `loyalty`，同 `loyaltyMovements` 口径预演，不落账）。

**期二交付（已完成）**

- 迁移 `0090_club_wage_baselines.sql`（`season, window_seq, club_id` 主键 + `wage_total` / `player_count`），开窗批 `openWindow` 写入、排除 CPU 队。
- `GET /club/squad` 新增 `wages` 九字段（`cap` / `baseline` / `now` / `projected` / `delta` / `inCount` / `outCount` / `overspend`）。
- CapBar 三段：窗初基线细线 + 深金增量段 + 待生效斜纹，超帽「超 X m」；无基线退两段并标注。
- 工作台新增「本窗流动 +N / −M」格与窗初对比小字。

**期三交付（已完成）**

- 迁移 `0091_squad_audits.sql`：`squad_audits(season, window_seq, club_id, pass, issues_json, stats_json, created_at)` + 索引。
- 新模块 `src/worker/squad-audit.ts`：`loadWindowOverview`（看板，逐队全列含 CPU）与 `squadAuditStatements`（关窗批存档语句），共用同一份 `computeAudit`。
- 关窗批：`registrations` 快照 + `squad_audits` 与「窗口关闭」同一原子步；临时窗不入档。
- 关窗后给不通过真人队发 `squad_audit_failed` 站内信（按窗口去重、只给规则名与金额）。
- 管理端转会页关窗面板上方新增实时看板表（不通过置顶、按超帽降序、CPU 灰显）。

**验收（期一实测）**

- `npm run typecheck`：三份 tsconfig 全清。
- `npm test`：**192 文件 / 2,999 例全绿**（合入 PlayStyles 主线后；本版净增 16 例）。
- `npm run build`：通过。
- 判级 **minor**。
## v6.69.0 · PlayStyles 图标、说明与图鉴（2026-11-02）

**状态**：**已上线（2026-11-02）**：push `bfdae7c..d78d120` 4 枚（feat / test / docs / 文案收口），生效 Version `3b1cb1ba-728a-43eb-bf82-27615a91c60d` @15:39:26Z；上线回读见文首「本版本」段。零迁移、零生产写、零新依赖。验收：`npm run typecheck` 三份 tsconfig 全清；`npm test` **191 文件 / 3,008 例**全绿（新增 3 个测试文件 19 例）；`npm run build` 通过（仅既有 >500 kB chunk 警告）；变异 M1–M7 逐条变红。

**缘起**：owner 先要「从 futbin 拿 playstyles 图标」，查证发现 `web/public/assets/icons/playstyles/` 从未存在（线上每枚图标都在拉 SPA 回落 HTML），futbin 对脚本全 403（Cloudflare 人机验证）；最终经 owner 在 Edge 打开的 FUTBIN 页，用 Windows UI Automation 读整页文本取得 36 条英文底稿，图标改用 GitHub 镜像 `canicccv/FC26-Playstyles`。随后 owner 追加「把 playstyle 描述介绍等工作做了」，并拍板四入口全做、图鉴入口放 ≡ 菜单。

**交付**：
1. `web/public/assets/icons/playstyles/<psid>.webp`：36 银（1–8/11–16/21–26/31–35/41–45/51–56）+ 36 金（+100），64×64 WebP q88，共 72 文件 / 135,978 B；清单 `web/assets/ref/playstyle-icons.json`。
2. `web/assets/ref/playstyle-desc.json`：36 条 `{id,info,desc,descPlus}` 中文；金徽按基础 id+100 复用。
3. `web/src/lib/ref.ts`：`playstyleDescOf` / `playstyleEffectOf` / `playstyleBaseId`。
4. `web/src/components/PlaystyleBadge.tsx`：整徽 `title` 追加定位句 + 当前档效果；`openable` 在 ≤640px 变按钮；关弹层焦点还回徽章。
5. `web/src/components/PlaystyleSheet.tsx`：底部说明层（Esc / 遮罩 / 关闭键，锁 body 滚动）。
6. `web/src/pages/Playstyles.tsx` + `/playstyles` 路由 + `TopBar` ≡ 菜单入口。
7. `web/src/pages/shop/ShopPage.tsx`：徽章卡选中后行内显示定位句 + 当前档效果。
8. `src/worker/index.ts` + `wrangler.jsonc`：`run_worker_first` 扩 `/assets/icons/*`，Worker 把 `text/html` 回落改判 404（`cache-control: no-store`），真文件与 `_headers` 缓存头透传。

**用例**：`web/src/lib/playstyle-desc.test.ts`（D1–D4）、`web/src/lib/playstyle-icons.test.ts`（A1–A3）、`web/src/pages/Playstyles.test.tsx`（G1–G4）、`PlaystyleBadge.test.tsx` 扩 5 例、`TopBar.test.tsx` 1 例、`ShopPage.test.tsx` 2 例、`tests/assets-404.test.ts`（3 例）。变异：漏描述 / 金徽抄银徽 / title 丢描述 / 宽屏也变按钮 / 图鉴少一类 / 商店固定银档 / 404 不判 HTML —— 全部 RED。

**已知边界**：图标镜像无 LICENSE，仅作玩法说明；`/assets/*` 缓存一年，换图须换路径段；说明是中文重写，非官方逐字；窄屏弹层只覆盖球员页徽章墙，表格 compact 与商店内联不走弹层；`/playstyles` 公开页、无埋点。

---
## v6.68.2 · 管理审核工作台（期 C：在途工作台 / 激活凭证 / 侧栏滚动）（2026-11-02）

**状态**：**已上线（2026-11-02，Version `1dfa776e-dfa0-4289-b88b-1404854a7b4d`）**。迁移 `0089` 于 push 前 apply 生产（`Executed 2 commands in 0.60ms`，`idx_bids_status` 在场）；push `6ce3776..bfdae7c`（3 枚）触发自动部署；上线回读：`/api/health` 200、生产入口 `assets/index-DoyxBhYG.js` 与本地构建 sha256 逐字节一致（`36ee8ef6…`）、包内版本串 `6.68.2`、`/api/admin/workbench/*` 与 `/api/market/listings/:id/proof` 匿名全 401。

**缘起**：期 A 露编号、期 B 把队列做成能批选、能直链，但「未进队列的在途单」还是散在五个页面（在售板看挂牌、转会台看出价/谈判、审核页看转会、市场干预看强拍），运营要处理一张单得先想起它在哪页。期 C 给一个 `/admin/workbench` 一次看全，并补上「激活凭证到底谁能看」这个一直悬着的口子（owner：「我在系统上没有地方能看见激活截图」）。

**裁决（Q7–Q12，owner「Q9-B，其余按推荐」）**

| # | 问题 | 裁决 |
|---|---|---|
| Q7 | 激活举报的直链落到哪 | A：给 `/market` 加 `?listing=` 一次性直达（只认正整数、在售三态，读完 `replace` 清参） |
| Q8 | 在途表数据从哪来 | A：工作台单端点一次取全五表；公开 feed 的查询抽成公共函数复用 |
| Q9 | `bids(status)` 要不要索引 | **B：加**（生产实测只有 133 行，仍按 owner 决定加 0089） |
| Q10 | 批量里某条失败怎么办 | A：逐条继续、逐条回显，不回滚已成功 |
| Q11 | 「去处置」怎么落到干预 | A：带参 `/admin/market?entity=transfer&id=`，B 期先高亮队列行，C 期收进工作台 |
| Q12 | 激活凭证谁能看 | A：管理员全可见（`/workbench/proof/:id`）+ 卖方可见（`GET /api/market/listings/:id/proof`）；公开 feed 不加字段 |

**交付**

1. 新页 `/admin/workbench`（侧栏「转会与经营」→ 审核工作台）：在途挂牌 / 活跃出价 / 进行中谈判 / 待审·签约中转会 / 强拍活动五表，各 50 条上限，行内给动作（暂停恢复出价、强制送审、强制作废、撤销出价、强制成交、作废谈判、取消强拍、「去审核」深链）。
2. CPU 参与方默认隐藏 + 标题显示隐藏条数 + 「显示 CPU」勾选；强拍表不过滤（CPU 只当卖方，量少要看全）。
3. 搜索兜底：纯数字并行探七种 id，文字查球员名与俱乐部名，命中行高亮。
4. 迁移 `0089_bids_status_index.sql`（`idx_bids_status`）。
5. 新端点 `GET /api/admin/workbench/in-flight`、`/search`、`/proof/:listingId`（列表只回 `hasProof` 布尔）。
6. 卖方凭证正门：`GET /api/market/listings/:id/proof`（卖方 or 管理员）+ 挂牌浮层与转会台报价卡上的「查看激活凭证」（无凭证/无权限自动隐去）。
7. 侧栏修：桌面端 `.admin-sidebar` 加 `max-height: calc(100dvh - var(--topbar-h) - 24px)` + `overflow-y: auto`（原来条目超出视口就滚不到底部）。
8. `package.json` 6.68.1 → 6.68.2。

**验收**：`npm run typecheck` 三份 tsconfig 全清；`npm test` **187 文件 / 2,986 例全绿**（期 B 基线 186 / 2,980，新增 `tests/workbench.test.ts` 6 例）；`npm run build` 通过（入口 `dist/assets/index-DoyxBhYG.js`、版本串 `6.68.2`）。判级 **minor**。测试计划 `docs/test-plans/v6.68.2-workbench-phase-c.md`。

**已知边界**：工作台五表各 50 条上限、无分页（在途单量级远小于上限）；「显示 CPU」不记忆（刷新回默认隐藏）；凭证按钮靠一次探测请求决定是否渲染，非激活单会白打一次 404。

---

## v6.68.1 · 管理审核工作台（期 B：队列单号 / 直链 / 键盘 / 批选）（2026-11-02）

**状态**：**已上线（2026-11-02，Version `99c65e61-73b6-4ddb-966b-df0d24ecb208`）**；期 C 见上一节（待上线）。push `f6f8ca7..6ce3776`（6 枚）触发自动部署；上线回读：`/api/health` 200（d1 / tour_db / kv 全 ok）、生产入口 `assets/index-Do1RtXRQ.js` 与本地构建 sha256 逐字节一致（`3dcec149…`）、包内版本串 `6.68.1`、`/` 仍 `cache-control: no-store`。

**缘起**：期 A 让全站编号可读可复制，审核队列本身还是「一行一堆按钮 + 手输 id」的形态——行内读不到转会号/挂牌号、球员名点不进档案、二十条待审要一条条点批准、处置要另开干预框手输 id。期 B 把这些补上（设计文档 §5，Q1/Q7/Q10/Q11 裁决）。

**裁决**

| # | 问题 | 结论 |
|---|---|---|
| Q1 | 批量是否支持改价 | 否。批量只批准/驳回；改价逐条走原端点，批量接口收到 `fee` 也忽略 |
| Q7 | 举报行「去处置」去哪 | `/market?listing=<id>`，为此给在售板新增 `?listing=` 一次性直达（此前它不读任何查询参数） |
| Q10 | 批量中途失败怎么办 | 逐条继续 + 逐条回显，不回滚已成功的那几条 |
| Q11 | 转发行「去处置」的过渡形态 | B 期先「定位 + 高亮队列行」；C 期工作台接管同一组参数 |

**交付**

1. 队列行内信息：球员名链接 `/players/<fc_id>`（服务端补选 `p.fc_id`）、`IdTag 球员`、`IdTag 转会` / `IdTag 挂牌`。
2. 「去处置」：转发行定位高亮、举报行直开在售浮层、`entity=listing|bid|session` 预填干预框。
3. 键盘 `j` / `k` / `a` / `r` / `Esc`，焦点在输入框时不拦截。
4. 批选 + 批量条（当页全选、一次原因、逐条回显）。
5. `POST /api/admin/reviews/batch`（上限 50、去重、逐条、汇总审计 `admin_review_batch`）。
6. `/market?listing=<id>` 一次性直达 + 清参。
7. `package.json` 6.68.0 → 6.68.1。
8. 评审补丁：切页签清空批选/游标（「已选 N」与实际提交条数对齐）+ `j`/`k` 游标可视高亮（`tr.row-cursor`）。

**验证**：typecheck 三份清 · `npm test` **186 文件 / 2,980 例全绿**（期 A 基线 2,973，新增 4 例批量用例 + 3 例 `?listing=`）· `npm run build` 通过（入口 `dist/assets/index-Do1RtXRQ.js`）。测试计划 `docs/test-plans/v6.68.1-workbench-phase-b.md`。

**已知边界**：队列键盘与批选交互无单测（`ReviewsSection` 未抽独立组件，整页渲染要打桩四个 section），走手动 TC-UIQ-01~05；批选只覆盖当页 100 条。

## v6.68.0 · 管理审核工作台（期 A：全站实体编号露出）（2026-11-02）

**状态**：**期 A 已上线（2026-11-02）**——Version `fbbd97cc-7e41-4d51-b08e-12a79316517b`，push `ada44b5..f6f8ca7`；期 B 见上一节（待上线），期 C（`/admin/workbench`）未开工。零迁移（`0089` 属期 C）。

**缘起**：owner「管理面板审核根本不好用，要输好多 ID，有些 AI 比如挂牌 ID 我都无法在 UI 层面获取到」。Explore 取证：后台 8 处手输实体 id，而挂牌 id 只在 3 处报错/toast 里临时露出、出价 id 只做 React key、谈判会话 id 只做 DOM id ⇒ 管理动作需要的编号在界面上根本读不到。

**裁决（grilling 两轮，Q1–Q12）**：Q1 批量审批不支持改价；Q2 在途表默认隐藏 CPU（表头可切换）；Q3 工作台独立页 `/admin/workbench`，审核队列不搬；Q4 A→B→C 分三次 push；Q5 编号形态 = 灰色 `#123` 点击复制 + toast；Q6 强拍活动表并入工作台；Q7 `/market?listing=` 新增支持（只认整数 + 在售三态，用完 `replace` 清参）；Q8 工作台单端点全包、公开 feed 的查询抽公共函数复用；Q9 加 `0089_bids_status_index.sql`（生产 `bids` 仅 133 行，仍按 owner 决定加）；Q10 批选逐条继续、逐条回显、不回滚已成功；Q11「去处置」带参 `/admin/market?entity=transfer&id=`，B 期写进现有干预框、C 期接管到工作台；Q12 激活凭证管理员全可见 + 卖方可见（新端点 `GET /api/market/listings/:id/proof`），公开 feed 不加字段。

**期 A 交付**：
1. `web/src/lib/clipboard.ts`：`copyText(text)` —— Clipboard API 优先，失败退回临时 textarea + `execCommand`。
2. `web/src/components/IdTag.tsx`：灰色 `#123` 文本按钮，点击复制**纯数字** + toast；失败标红并提示手动选择。词表 `IdKind` = 挂牌 / 出价 / 报价 / 谈判 / 转会 / 球员 / 俱乐部 / 工单。
3. 10 处落点：`/market` 卡片（静态露号）· 挂牌浮层（挂牌 + 卖方俱乐部）· 我的出价表（出价 · 挂牌，新增「编号」列）· 谈判桌会话行（谈判 · 转会）· 报价台（已挂牌 / 报价）· 球员页侧栏两处（本队 / 外队挂牌）· 后台强拍活动表（新增「编号」列）· 后台待升级表（球员）· 后台俱乐部表（俱乐部）· 后台消费工单表（工单 + 俱乐部）。
4. `src/worker/routes/admin/reviews.ts` 增选 `rt.ref_id`，`report.listingId` 透出（期 B 直链用）。
5. `web/src/styles.css` 新增 `.id-tag` 规则组（含 `.failed` / `.static` / `:focus-visible`）。

**验收**：`npm run typecheck` 三份全清；`npm test` **186 文件 / 2,973 例全绿**（基线 185 / 2,970）；`npm run build` 通过（入口 `dist/assets/index-DaYh9GiD.js`）。测试计划 `docs/test-plans/v6.68.0-workbench-phase-a.md`。

**已知边界**：每个 `IdTag` 自持一个 `useToast` 实例，连续点两个编号会在同一位置叠两条 toast（3 秒各自消失）；换全局单例 toast 属跨页面重构，本期不做。

---

## v6.67.2 · 消费工单外部录入：提示可见 + FC id 兜底（2026-11-02）

**状态**：**已上线（2026-11-02）**——Version `80ab924d-c942-4c59-bd2a-cf72386676d9`，push `1c21080..cdac2ea`；零迁移。

**缘起**：管理组在 `/admin/shop`「外部录入」填 `俱乐部 33 / 球员 256196 / 金徽章`，弹确认、点确定，界面毫无反应、工单没建出来。生产取证：`shop_orders` 6 行全是 `source='club'`、`source='external'` 0 行，`audit_log` 里 `shop_order_external` 0 条 ⇒ 创建从未落库。两条根因叠在一起：①256196 是 **FC 的球员 id**（Pacho，本地 `players.id` = 42），`loadPlayer` 只按本地 id 查 ⇒ 404；②这一页的 `useToast()` 只取了 `show`、从没渲染 `toastNode` ⇒ 所有提示（400/403/404/409）连同成功提示一起静默（全 admin 目录只有这一页漏了）。

**裁决（grilling 2026-11-02）**：Q1 只修三处，不顺手把 confirm/prompt 换成卡内确认；Q2 FC id 命中但属于别队 ⇒ 400 并点明归属（owner 选 C，管理组口本就能看全联盟）；Q3 两种键都查不到的 404 文案写明「本地 id 或 FC id」；Q4 两处各自渲染自己的 `toastNode`（不动组件签名）；Q5 placeholder 改「球员 id / FC id」+ 成功 toast 沿用既有 `summary` 带出球员名；Q6 走 **v6.67.2** 独立分支、push 等令。

**交付**：

1. `src/worker/shop-ops.ts` 的 `loadPlayer`：先按本地 `id` 查，查不到再按 `fc_id` 兜底（生产 18,301 行 `fc_id` 无空值无重复）；命中但归属不符 ⇒ 400 `这个 FC id 属于俱乐部 #N，不是俱乐部 #M`（命中自由身球员写「自由身（不属于任何俱乐部）」，不吐 `#null`）；两种键都没有 ⇒ 404 `找不到这名球员（本地 id 或 FC id 都没有这条记录）`。五个分类共用该入口，一起获得兜底。
2. `web/src/pages/admin/AdminShopPage.tsx`：页面级与「外部录入」卡各补 `toastNode` 渲染（页面级挂页尾、卡片级挂卡片底部）。
3. 队壳单「取消」被吞：`window.prompt(...) ?? ''` 改成先判 `null` 再 trim（原写法让那句 `return` 成死代码，点取消仍会继续通过）。
4. 外部录入卡的球员输入框 placeholder 改「球员 id / FC id」。
5. 测试：`tests/shop-orders.test.ts` 新增 TC-B08（FC id 命中本队 ⇒ 201 且生效落在这名球员、不多出行）、TC-B09（FC id 属于别队 ⇒ 400 含双向俱乐部号，且不落工单）、TC-B10（两键都没有 ⇒ 404 含「本地 id 或 FC id」）；`seedPlayer` 新增 `fcId` 选项（默认同 id，老用例语义不变）。
6. 版本 6.67.1 → 6.67.2。

**已知边界**：本次不给 `AdminShopPage` 新开前端单测（该页此前无测试文件，搭 mock 成本高于收益）；toast 渲染靠人工回读验收。审批/拒绝仍走 `window.confirm` / `window.prompt`（Q1 明确不改造）。

**验收**：`npm run typecheck`（三份 tsconfig）、`npm test` **185 文件 / 2,971 例全绿**、`npm run build` 通过（入口 `dist/assets/index-CRNtZO3p.js`）；判级 **minor**。测试计划 `docs/test-plans/v6.67.2-shop-external-id.md`。

**上线回读**（2026-11-02T02:23:37Z 生效）：`/api/health` 200（d1 / tour_db / kv 全 ok）；生产入口 `assets/index-CRNtZO3p.js` 与本地构建逐字同名（724,711 B）、包内版本串 `6.67.2`；后台分块 `AdminShopPage-DfxkpD7w.js` 与本地同尺寸（10,170 B）且含新 placeholder「球员 id / FC id」；`/` 仍 `cache-control: no-store`（v6.65.4 的 `_headers` 未回退）。**Worker 侧新文案未做线上验证**（相关端点需 admin 凭据，匿名只能拿到 401），以「部署版本对应提交 `cdac2ea`」为准。

## v6.67.1 · 强拍单静默收口的兜底口径修正（2026-11-02）

**状态**：**已上线（2026-11-02）**——零迁移。push `4f863f8..1c21080`（2 枚 = 修补 + docs 收口）触发 CF Workers Builds 自动部署，生效 Version **`1a237f00-8fb0-4905-bf57-5f1ccb9392b2`** @2026-11-02T00:18:54Z（100% 流量，前版 `03aa9167`）。上线回读：`/api/health` 200（d1 / tour_db / kv 全 ok）、生产入口 `assets/index-XLXhFpi_.js` 与本地构建逐字同名、包内版本串 `6.67.1`。

**配套数据修复（owner 下令后已执行，2026-11-02T00:19Z）**：`scripts/prod-20261102-bastoni-reopen/` 把 transfer 139 / session 78 拉回「第一步 · 定违约金」——session 78 `settled → active`、`expected_wage` 清空、`release_fee` 28 留作预填、`terms_applied` 1 → 0、补一条真口径的过户前快照（`contract: null` ⇒ `rcBoundsFor` 返回 null ⇒ 1860 可自由定违约金）。合同 545（28 / 4）、球员归属（player 43 → club 33）、账本均未动；回读 `attempt_count` 仍 1、`attempts` 1 行 ⇒ 新报价会拿到 `attempt_no = 2`，不与历史行撞键。

**缘起**：v6.67.0 把强拍单的违约金交还给买家后，会话可以停在「RC 还没定 / E 还没确认」。这条路径被静默或关通道收口时，兜底逻辑仍是「按现行合同工资强约」——自由身 / CPU 球员过户落的是占位合同（`wage = 0`、`signed_at = NULL`），会签出**工资 0** 的合同，RC 还会被 `session.release_fee ?? TRAINEE_RELEASE_FEE` 落成 5m。v6.67.0 的补丁只覆盖了「`release_fee` 也为 NULL」的形态，而一次性数据修复之后的 140（Pulisic 15m）/ 141（Reijnders 10m）正是「F 有预填 + E 已清空 + 球员无合同」⇒ 漏网。

**修正**：`settleAtBaseTerms`（`src/worker/negotiations.ts`）的判定从 `session.release_fee === null` 改成 `session.expected_wage === null`（E 有值时本就走 `forceSettleAtExpected`，不会进这里）；违约金取「会话预填 F，没有就用成交价」，工资取该违约金的预期值 `expectedWage(level, rc, …)`。结果与 v6.66 之前「定死成成交价 + 开会即快照 E」一致。

**用例**：`tests/forced-auction.test.ts` 新增「预填了违约金的强拍单静默收口 → 沿用预填 F，工资取预期值」（CPU 强拍 6m 成交 → 审核通过 → 把会话改成 `release_fee = 6`、`expected_wage = NULL` → `closeSilentSessions({ closeAll: true })` → 断言合同 `release_fee = 6`、`wage > 0`）；把条件改回旧写法做变异验证，实测 `wage = 0`、用例如期变红。

**验收**：`npm test` **185 文件 / 2,967 例全绿**、`npm run typecheck`（三份 tsconfig）通过、`npm run build` 通过；版本 6.67.0 → 6.67.1。

## v6.67.0 · 强制拍卖放开新违约金 + 球员库下方翻页条（2026-11-02）

**状态**：**已上线（2026-11-02）**——零迁移（上线前生产迁移现状已到 `0088`，无需 apply）。push `b63f2b1..4f863f8`（6 枚 = 服务端 / 前端第一步 / 审核队列文案 / 翻页条 / 评审补丁 / docs 收口）触发 CF Workers Builds 自动部署，生效 Version **`03aa9167-1ac7-4f76-8579-bb76fce67840`** @2026-11-01T18:21:07Z（100% 流量）。上线回读（2026-11-01T18:22Z）：`/api/health` 200（d1 / tour_db / kv 全 ok）、生产入口 `assets/index-05_JknL-.js` 与本地构建逐字同名、包内版本串 `6.67.0`、CSS 含 `.lib-bar-bottom`、`/` 仍 `cache-control: no-store`。

**数据修复（回读通过后已执行，2026-11-02T02:26Z）**：`scripts/prod-20261102-forced-rc-open/` 的 `02-apply.sql` 实际只改 **2 行**——transfer 139（Bastoni → 慕尼黑1860）在跑脚本前已自行 settle（session 78 `settled` @2026-11-01T14:22:07Z、transfer `completed`、合同 `release_fee = 28` / `wage = 4`，按旧口径定死、不可回溯），脚本的 `status = 'active'` 条件自动跳过；transfer 140（Pulisic → 里昂 15m）、141（Reijnders → 曼联 10m）的 `expected_wage` 置 NULL、`release_fee` 保持 15 / 10、会话仍 `active`，两家回到「第一步 · 定违约金」（F 预填、无旧合同 ⇒ 可自由定）。其它在途会话未被误伤。

**缘起**：owner 2026-11-02 连问两事——「现在强制拍卖成交方不能自定违约金吗？？？」（生产实测三笔强拍单 transfer 139/140/141 的会话 `release_fee` 被写死成成交价 28/15/10，买家只能谈工资）与「强拍玩家队的球员，新违约金跟普通转会的一致，如果是 CPU 队或自由身，则可以自由定」；再补一句口径收敛「或者说有旧合同的就按旧合同算上下限，没有的就自由，你看哪种实现合适」。第二件事：「翻页按钮不仅在上面有，也得在下面复制一份」。

**裁决（grilling 2026-11-02）**：

- Q1 版本：v6.66.0 / v6.66.1 已上线并占用号段 ⇒ 定 **v6.67.0**（minor：强拍单的违约金从「定死」变成买方自定）。
- Q2 分档依据：**按「过户前」有没有合同**，不按卖方是 CPU 还是自由身——`releaseFeeBounds` 的入参本来就是旧 RC，没基准就没法算，自由是自然兜底；且生产 48 名 CPU 球员 0 份 active 合同、自由身球员也无合同，与「按卖方类型」在数据上等价；`cpuClubIds` 在 `src/worker/growth.ts:306`，跨模块引用有环。
- Q3 自由定的边界：**下限 1、上限不设**；「高价成交 + 低 RC」两头获利写成已知风险（`expectedWage = a × level^b × RC^c`，`src/worker/negotiation-secret.ts:1-3`，随 RC 单调升，仍是一道经济刹车）。
- Q4 在途单怎么救：**不清 `release_fee`**（`settleActiveSession` 的兜底是 `session.release_fee ?? TRAINEE_RELEASE_FEE`，清 F 会把违约金落成 5m），只清 `expected_wage`，前端把「F 有值、E 为空」当「预填但未确认」，回到第一步。
- Q5 前端第一步判据**只对 `forced_auction` 放宽**：普通转会仍是 `releaseFee === null`，避免把「F 已定、等工资」的普通单错误拉回第一步。
- Q6 新开的强拍单若关窗前没定 RC：与普通转会一致，关窗 409 逼谈（不按成交价兜底）。
- Q7 审核队列文案：match 摘要补「（原 Xm）」，旧违约金用 `newReleaseFee − diff` 反算，不改差额口径、不改服务端 payload。
- Q8 期 B 翻页条：**不做 sticky**（视口底部已被对比收集栏占用），紧贴表格末尾；独立提交，与期 A 同一次 push。

**交付**：

1. `src/worker/bypass.ts`：审核通过分支删掉 `forced_auction && (from_club_id === null || cpuClubIds(...))` → `settleThenOpen({ fixedReleaseFee: transfer.fee })`，强制拍卖统一走不带固定 F 的开会路径。
2. `src/worker/negotiations.ts`：新增导出 `rcBoundsFor(transfer, liveReleaseFee)`（快照 `contract.release_fee` → 现行合同行 → `null`）；`submitReleaseFee` 删掉「无现行合同 → 409」与 `releaseFeeBounds(contract.release_fee ?? 0)`；`SESSION_COLS` 增 `t.pre_settle_snapshot AS transfer_snapshot`，列表 DTO 的 `rcBounds` 与提交闸同源。
3. `src/worker/transfers.ts`：`parsePreSettleSnapshot` 入参放宽成 `Pick<TransferRow, 'pre_settle_snapshot'>`，供上面两处复用。
4. `web/src/lib/api.ts`：`TransferType` 联合 + `NegotiationSession.transfer.type` 收窄。
5. `web/src/pages/market/desk/NegotiationsSection.tsx`：`needsReleaseFee()`；徽标 / 开场文案 / 第一步切换三处同源；`ReleaseFeeStep` 预填 F、`rcBounds === null` 时提示「可自由定（整数 m，下限 1）」。
6. `web/src/pages/admin/MarketPage.tsx`：`bypassSummary` 导出 + match 摘要「（原 Xm）」。
7. `web/src/pages/PlayersLibrary.tsx` + `web/src/styles.css`：`pagerBar` 上下各一份，`.lib-bar-bottom` 只加外边距。
8. `scripts/prod-20261102-forced-rc-open/`：预检 / 应用（只 `SET expected_wage = NULL`，WHERE 限 `transfer_id IN (139,140,141)` 且 `type='forced_auction'`）/ 回读 / README（含回滚 SQL 按原值 4.66 / 2.73 / 2.27 写回）。
9. `package.json` 6.66.1 → 6.67.0。
10. 评审补丁（`settleAtBaseTerms`，`src/worker/negotiations.ts`）：「RC 未定、E 未出」的强拍单被静默 / 关通道收口时，先把成交价当默认违约金、工资取该 RC 的预期值——否则会按占位合同（`wage = 0`）签出工资 0 的合同，RC 还会被兜底成 5m。

**用例**：`tests/forced-auction.test.ts` 两条旧断言改新口径（CPU / 自由身单会话 `{releaseFee: null, expectedWage: null, rcBounds: null}`，提交 12 / 8 直接成约，最终合同 RC 同值）+ 新增「真实俱乐部球员强拍按过户前合同定」（player 46 种子 RC=20 ⇒ 区间 `[10,30]`，`fee: 9` → 400、`fee: 30` → 通过）；`web/src/pages/market/desk/NegotiationsSection.test.tsx` 两条（强拍在途单回第一步 + 预填 + 「可自由定」；普通转会区间提示不变）；`web/src/pages/admin/MarketPage.summary.test.tsx` 两条（「新违约金 3.00m（原 1.00m） > 出价 2.00m，回收差额 2.00m」+ 缺字段退化成「（原 —）」）；`web/src/pages/PlayersLibrary.test.tsx` 分页条两条用例改 `getAllBy*`（两份、下方那份在 `.lib-bar-bottom` 内、点下方也能翻页）。变异靶：把 `needsReleaseFee` 的 `forced_auction` 条件去掉 → 强拍在途单用例必红；把 `rcBoundsFor` 的快照优先级去掉（直接读现行合同）→ 真实俱乐部用例必红（买方占位合同 `release_fee = 0` ⇒ 区间变 `[1,10]`，`fee: 30` 会 400）。

**验收（实测）**：`npm run typecheck` 三份 tsconfig 全清；`npm test` **185 文件 / 2,966 例**全绿（v6.66.1 基线 184 / 2,960）；定向 `tests/forced-auction.test.ts` 17 例、`NegotiationsSection.test.tsx` + `ListingsBidsSection.test.tsx` 33 例、`PlayersLibrary.test.tsx` 37 例、新增 `MarketPage.summary.test.tsx` 2 例全绿；`npm run build` 通过。判级 **minor**。测试计划 `docs/test-plans/v6.67.0-forced-rc.md`。

**已知边界**：自由定没有上限，「高价成交 + 低违约金」可以两头获利（裁决 Q3 记为已知风险）；快照只覆盖 `0088` apply（2026-11-01T14:50Z）之后成交的单，更早的在途单回落现行合同行——若该行已归买方且是占位合同（`release_fee = 0`），会得到 `[1,10]` 而不是自由定，生产现存三笔因球员无合同行而落 `null`，不受影响；审核队列的「原 Xm」是反算值，`diff` 字段缺失时显示「（原 —）」；买入方一直不提交违约金、谈判被静默 / 关通道收口时，默认按成交价当违约金 + 该 RC 的预期工资强约（评审补丁），不再按占位合同签出工资 0。

---

## v6.65.2 · 签约谈判区每条会话可折叠（2026-10-31）

**状态**：**已上线（2026-10-31）**——push `eaaa3e0..a18b214`，生效 Version `77daa2c2-cb76-4275-b47a-46bdcffae23a` @2026-10-31T15:42:26Z（零迁移、零生产写）。上线回读：health 200；入口 `assets/index-CvIvlf9d.js` 版本串 `6.65.2`×1；谈判分包 `assets/MarketDeskPage-DZWzntg-.js` 含「上次报价 / 静默还剩 / 有新反馈 / 即将作废 / whl-nego-fold-v1」。**生产迁移现状：已到 `0087`**。

**缘起**：玩家建议「签约谈判区内每一个谈判可折叠」；owner 定口径（m02355）「B 的交互 + C 的信息密度，默认多张全收起」，并追加「已结算折叠区有必要单开一版」。现状压力：生产进行中的签约谈判 9 条（club 73 一家 8 条），每条都把整段 `.nego-thread` 对话流与报价框摊开，一屏装不下第二条。

**裁决（grilling 2026-10-31）**：
- Q1 静默倒计时：做，前端每分钟重算 ⇒ 后端给 `expiresAt`（`MAX(expiry_anchor_at, created_at, 最后一次报价) + negotiation_silence_hours`，与到期引擎同一份 `SILENT_ANCHOR_SQL`）。
- Q2 摘要行只放三段：上次报价 / 预期工资 / 静默剩 Xh；阶段与「剩 N 轮」留在 `h3` 徽标，成交价/位置/年龄/CA/PA 收进正文（窄屏不换三行）。
- Q3 点击热区：卡头整行可点，排除 `a / button / input / textarea / select`；chevron 是真 `<button>`，管键盘与 `aria-expanded`。
- Q4 「有新反馈」：最小版小字，本地 `lastSeenAt` 比对末轮反馈时间，无红点、无未读数、从没展开过的不打标。
- Q5 存储：`localStorage` 两键（`whl-nego-fold-v1` / `whl-nego-seen-v1`），读取时按当前进行中会话裁剪 + 100 条上限，写入失败静默。
- Q6 已结算折叠区：**不在本版**，另开一版。

**交付**：
1. `web/src/pages/market/desk/NegotiationsSection.tsx`：`SessionCard` 拆卡头（`.nego-head` + chevron）与正文（`.nego-body` 用 `hidden` 隐藏，**不卸载**——`OfferStep` 的工资草稿、350ms 防抖、两段式确认必须活着）；`readStore` / `writeStore` / `pruneStore` / `useMinuteTick` / `silenceText` 五个小工具；默认态 `active.length < 2 ? open : closed`，本地记录优先。
2. `src/worker/negotiations.ts` `listMySessions`：SELECT 增 `SILENT_ANCHOR_SQL AS silent_anchor`，DTO 增 `expiresAt`（ISO 或 null）；`silenceHours(db)` 复用既有配置读取，纯派生、不改任何判定。
3. `web/src/lib/api.ts`：`NegotiationSession` 增 `expiresAt: string | null`。
4. `web/src/styles.css`：`.nego-head` / `.nego-fold`（含 `aria-expanded='true'` 旋转）/ `.nego-body[hidden]` / `.nego-sum` / `.nego-fresh`。
5. `web/src/pages/market/desk/NegotiationsSection.test.tsx`：+6 例——两条默认全收起（正文带 hidden）、chevron 展开、点卡头空白区切换且 chevron 只翻一次、收起再展开工资草稿仍在、本地 `closed` 优先于默认值且残留键被裁剪、摘要三段 + 「有新反馈」。

**验收（实测）**：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run web/src/pages/market/desk/NegotiationsSection.test.tsx` **21 例全绿**（原 15 + 新 6）；变异验证——把默认值改成「恒展开」时「两条以上默认全收起」必红；全量 `npm test` **180 文件 / 2,912 例**全绿；`npm run build` 通过（仅既有 >500 kB chunk 警告）。

**已知边界**：折叠是纯前端视图态，刷新后按本地记录恢复；不折叠「已结算」会话（本版不渲染它们）；`expiresAt` 只是展示，真正作废仍由 cron 的静默扫描执行；倒计时按分钟刷新，页面停在前台最多 60 秒误差。

**后续**：已结算（成交/作废）折叠区单开一版（需分页、两态文案、复用同一折叠组件）。

---

## v6.66.1 · 消费中心候选放开到本队全部球员（含训练营）（2026-11-02）

**状态**：**已上线（2026-11-02，三枚提交，零迁移零生产写）**。push `3b4af50..0f1d706`，生效 Version `befe1fbd-29a9-41e5-b5db-2af25ce35182` @2026-11-01T17:35:07Z。验收：`npm run typecheck` 三份 tsconfig 全清；定向 `tests/shop-orders.test.ts` + `web/src/pages/shop/ShopPage.test.tsx` 2 文件 / 60 例全绿；全量 `npm test` **184 文件 / 2,960 例**全绿（v6.66.0 基线 184 / 2,952，+8）；`npm run build` 通过（仅既有 >500 kB chunk 警告）。**生产迁移现状：已到 `0088`**。

**缘起**：owner 2026-11-01 要求「消费中心里，本队所有球员（包括训练营）都应该能买」。生产只读核实：唯一 status 过滤点就是 squad-state 的候选查询；`loadPlayer`（`src/worker/shop-ops.ts:170-177`）只校验 `club_id`，PA / 徽章 / 银徽升金 / 角色 / 位置五类守卫都不看 status 与合同类型 ⇒ 放开只是把候选查询的白名单去掉，不涉及任何消费资格判定。生产带 `club_id` 的 566 名球员 = normal 475（growable 271）+ listed 25 + trainee 66（全 growable），训练营 0–8 人/队。

**裁决（grilling 2026-11-01/02）**：
- Q1 候选口径：裸 `club_id = ?`，不加状态白名单（将来退役/自由身若残留 `club_id` 会一并出现，owner 已确认）。
- Q2 品类范围：PA / 徽章 / 角色 / 位置全部对训练营开放（服务端本就允许）。
- Q3 前端分组：`<optgroup>` 三分组「一线队 / 训练营 / 挂牌中」，空组不渲染，未知 status 落「其他」，option 文本与组内顺序不变。
- Q4 不加说明文案（owner 拍板）。
- Q5 不校验合同（生产 3 名训练营球员无 trainee 合同，加闸会挡住他们）。
- Q6 版本：6.65.5 号段已被 v6.66.0 越过 ⇒ 定 6.66.1。

**交付**：
1. `src/worker/routes/shop.ts:36-52`：候选 SQL 改 `SELECT …, status FROM players WHERE club_id = ? ORDER BY number IS NULL, number, id`。
2. `src/worker/shop-ops.ts`：`SquadStatePlayer.status` + `squadStateOf` 直传（注释标明仅作前端分组、不参与资格判断）。
3. `web/src/lib/api.ts`：`ShopSquadStatePlayer.status`。
4. `web/src/pages/shop/ShopPage.tsx`：`PLAYER_GROUPS` + `PlayerSelect` 分组渲染。
5. `package.json` 6.66.0 → 6.66.1。

**用例**：`tests/shop-orders.test.ts` TC-S1（三状态齐出且 status 正确）/ TC-S2（排除他队与 club_id NULL）/ TC-S3（trainee 买 PA 201→approve 生效）/ TC-S4（trainee 徽章）；`web/src/pages/shop/ShopPage.test.tsx` TC-W1（四组归属与文本）/ TC-W2（空组不渲染 + 提交 body）/ TC-W3（未知状态独落「其他」）/ TC-R1（PA 卡 growable 过滤不回退）。变异 M1–M5（SQL 回白名单 → TC-S1 / DTO 去 status → TC-S1 / 分组恒一线队 → TC-W1 / loadPlayer 加白名单 → TC-S3 / 删训练营组 → TC-W2）全部按预期变红。

**已知边界**：`status` 是名单桶、与合同类型解耦（生产 6 名一线队球员持训练营合同、3 名训练营球员持正式合同）；训练营球员被激活后会变 `listed`，在「挂牌中」组里无法看出原名单桶；本轮只扩候选范围，不动任何商品规则与审批语义。

---

## v6.66.0 · 审核通过即过户：成交挂单收口 → 判据替换 → 顺序翻转（2026-11-01）

**状态**：**已完成、待上线**——三期全部实现并本地验收（2026-11-01），未 push、未部署。新增迁移 `0088_transfer_terms_after_ownership.sql`（`transfers` 四列 + 一索引），上线须**先 apply 迁移再 push**。**生产迁移现状仍到 `0087`**。

**缘起**：owner 2026-11-01 连问两事——「为什么挂牌截止之后变成待审核了（即使是审核之后、谈判之后）？」与「应当在谈判之前球员就过户、钱就划转，要考虑到谈判不可能导致球员退回原队的，不用防这点」。经 brainstorming + grilling 十问定案（裁决 D1–D10 见 `memory/design-transfer-before-negotiation.md`），owner 先要求「先落文档，然后 brainstorming，然后 grilling」，再下令「按顺序开工，并分配版本号」，随后把三期收敛为**一个版本号** v6.66.0（三个提交）。

**第 1 期交付（已完成）**

- `src/worker/transfers.ts`：`completeTransfer` 成功批次补挂单收口 `UPDATE listings SET status = 'delisted', deadline_note = '已成交' WHERE id = ? AND status IN ('listed','bidding','matched_pending','pending_review')`，幂等；`listingId` 取自 `listingIdFromTransfer`，`match:<id>` 形态仍由 `src/worker/activations.ts:296` 自行收口。
- `src/worker/bypass.ts`：`findInFlight` 返回类型加 `'negotiation'`，SQL 为 `s.status = 'active' AND t.status <> 'signing'`；`ensureNotInFlight` 补对应用文案。
- `tests/listing-closeout.test.ts`（2 例）：成交后挂单终态 + 球员/合同归属；谈判段的 signing 放行 / completed+active 拦截 / settled 放行。
- `scripts/prod-20261101-listing-closeout/`：`01-precheck.sql` / `02-apply.sql` / `03-verify.sql` / `README.md`，生产预检 20 条 = 14 `completed` + 6 `signing`。
- `docs/test-plans/v6.66.0-listing-closeout.md`、`memory/design-transfer-before-negotiation.md`。

**第 2 期交付（已完成）**

- 新模块 `src/worker/negotiation-guard.ts`：`ACTIVE_SESSION_SQL`（批量谓词，别名固定 `s`）+ `findActiveNegotiationSession` / `findActivePromotionSession` / `findNegotiationInFlight`（海捞另留 signing 残留兜底）。
- 8 处判据替换：`src/worker/activations.ts`（上调期不可激活）、`src/worker/bypass.ts`（续约闸、解约上调锁、海捞关）、`src/worker/promotion.ts`（下放/解约前置）、`src/worker/window-machine.ts`（上调窗关强约清单、关窗强结清单）、`src/worker/demand-ops.ts`（涨薪诉求排除集）、`src/worker/season-settle.ts`（赛季结算阻塞）。
- `/api/market/sea-lookup` 批量副本同步（`src/worker/routes/market.ts`）：待审单据仍按 `pending_review`，谈判在途取 active 会话并与 `signing` 单据取并集。
- `tests/negotiation-guard.test.ts`（5 例）锁「单据 completed + 会话 active」这一翻转后形状，并锁 signing 残留兜底。

**验收（第 1–2 期实测）**：`npm run typecheck` 三份全清；`npm test` **182 文件 / 2,944 例**全绿（基线 180 / 2,937；第 1 期 +2、第 2 期 +5）；变异：第 1 期三靶全红、第 2 期两靶全红（谓词恒假 / 删 signing 兜底）。第 2 期既有 2,939 例零改动全绿 ⇒ 判据替换对今天行为等价。判级 **minor**。

**第 3 期交付（已完成）**

- **顺序翻转**：`src/worker/bypass.ts` 的 `approveTransferDeal` 抽出 `settleThenOpen(opts)` = `assertExpectedWageReady` → `completeTransfer`（不带条款，人+钱+税+挂单当场落定）→ `openNegotiationSession`；rc_change / free_agent / match / forced_auction（无卖方或 CPU）/ 默认换队五个出口全部改走它。`promotion` 是唯一例外（无审核步，附加费依赖谈成 RC），仍走「成约才结算」。
- **条款与归属分家**：`src/worker/transfers.ts` 新增 `applyContractTerms(env, transferId, terms, actor, origin)`——按 type 分四支写 wage/RC/类型/签约时刻，幂等闸 `transfers.terms_applied = 0`，末尾按 `contractType` 翻球员状态（trainee/normal）。`settleActiveSession` 与 `healSettlement` 按「单据 completed → 落条款 / 仍 signing → 走旧 `completeTransfer`」分流；`openNegotiationSession` 接受已完成单、不再写 `status='signing'`。
- **静默超时不再作废**：`closeSilentSessions` 对已完成单改走「按 E 强约，E 为空则按现行条款 settled」，`voidSigningCore` 对 completed 单短路返回 already（人已在买方，作废没有语义）。
- **撤销**：新模块 `src/worker/deal-revert.ts` 的 `revertDeal`——非 completed 拒、关窗拒、该球员之后还有成交单拒、无快照拒；单批反向两笔账（税与附加费不退）、按 `transfers.pre_settle_snapshot` 还原球员归属与合同、关掉活跃会话、单据落 `reverted`。入口 `src/worker/market-intervene.ts` 的 `adminCancelSigning` → `adminRevertDeal`（completed 走撤销、signing 仍走旧作废），`POST /api/admin/negotiations/:id/void` 同步。
- 迁移 `0088_transfer_terms_after_ownership.sql`：`pre_settle_snapshot` / `terms_applied` / `reverted_at` / `revert_reason` + `idx_transfers_player_status`；`tests/d1.ts` 的 `MIGRATION_FILES` 已登记。
- 测试：`tests/deal-revert.test.ts`（4 例）、`tests/apply-contract-terms.test.ts`（4 例）；改写 26 处时序断言（旧「审核通过→signing→成约才过户」）；`tests/expiry-ops.test.ts` 的「已了结单静默跳过」按新语义改为「按 E 强约收口」。

**验收（第 3 期实测）**：`npm test` **184 文件 / 2,952 例**全绿（第 2 期 182 / 2,944，+2 文件 +8 例）；`npm run typecheck` 三份全清；变异三靶全红（条款幂等闸恒真 / 撤销不退款 / 审核通过不过户 ⇒ TC-AT + TC-RV + 挂牌收口与审批链共 8 例红）。`web/src/pages/PlayersLibrary.test.tsx` 的「回到宽屏自动放掉抽屉」在并行全量下偶发（单跑 37 例全绿，既有 resize 时序抖动）。

影响面（**未上线，仅本地**）：成交路径的 `transfers` 行从 `signing` 变 `completed` 更早出现——`ledger.ts` 预期收入源②（`pending_review`/`signing`）会提早退出，属预期（钱已到账）；前端「合同谈判中」小标、市场页「待审核」页签保留原样。

**同步在生产之外的前提**：生产 20 条 `pending_review` 中 14 条联单 `completed`（球员已在买方、钱已划转），6 条仍 `signing`；修复脚本只碰前者，`signing` 的等本版新路径自然收口。

---

## v6.65.4 · 谈判桌收口：已结束的谈判折叠区 + 球员要求单卡可折叠（2026-11-01）

**状态**：**已开发，待 owner 下令上线**（2026-11-01）。零迁移、零生产写；生产迁移现状仍到 `0087`。

**缘起**：owner 在 v6.65.2（进行中会话可折叠）之后追加两条要求——先「『球员要求』部分也要可折叠」，随后 grilling 定案「Q1-②，其余遵循推荐」（Q1 改为每张要求卡各自折叠），最后下令「按 6.65.4 版本号开工」。

**交付**

- 后端 `src/worker/negotiations.ts`：`listMySessions` 拆成两条查询——进行中 `status='active'` 全量（按 id 倒序，无上限），已结束 `status IN ('settled','cancelled')` 按 `COALESCE(settled_at,'') DESC, id DESC` 分页（`endedBefore` 游标 + `endedLimit` 默认 10 上限 50）；新增 `loadVoidReasons` 按 90 个一批查 `audit_log` 的四类 action，`JSON.parse(after).reason` 交给 `src/core/negotiation-rules.ts` 的 `voidReasonText` 成人话；DTO 补 `endedAt` / `outcome`（`signed` / `void`）/ `voidReason`；已结束行不下发 `attempts`。
- 路由 `src/worker/routes/negotiations.ts`：`GET /` 解析 `endedBefore` / `endedLimit`（非法值 400），返回 `{ sessions, ended, endedNextBefore }`。
- 前端 `web/src/lib/api.ts` 加 `MyNegotiations`；`queries.ts` 的 `useMyNegotiations` 换 `useInfiniteQuery`；`MarketDeskPage.tsx` 页签计数改读 `pages[0].sessions`；`NegotiationsSection.tsx` 加默认收起的「已结束的谈判 · N 场」区块（结局徽标、谈定工资 / 「未签约」、对方俱乐部、结束时间、作废原因、「查看更多」）；`DemandSection.tsx` 的 `DemandCard` 加卡头折叠（`open` / `onToggle` 两 prop、`aria-expanded` + `aria-controls`、正文 `hidden` 不卸载、`whl-demand-fold-v1` 记忆、深链强制展开、active 0→>0 清旧记录）；`styles.css` 加 `.demand-toggle` / `.demand-body[hidden]` / `.nego-ended*` 样式。
- 测试：`tests/negotiation-rules.test.ts` +2（`voidReasonText` 四档）、`tests/negotiation-routes.test.ts` +3（分页与游标、作废原因与 attempts 为空、`endedLimit` 边界）、`NegotiationsSection.test.tsx` +2（区块默认收起 / 查看更多带游标）、`DemandSection.test.tsx` +3（默认态、草稿不丢、深链强制展开），并把 `MarketDeskPage.test.tsx` 的列表 fixture 改成新形状。

**验收（实测）**：`npm run typecheck` 三份 tsconfig 全清；`npm test` **180 文件 / 2,937 例全绿**（v6.65.3 基线 180 / 2,927，+10）；`npm run build` `✓ built in 13.34s`（仅既有的 >500 kB chunk 警告）。判级 **minor**（新增只读的已结束区与单卡折叠能力；无迁移、无写路径变化）。测试计划 `docs/test-plans/v6.65.4-desk-collapse.md`。

**已知边界**：已结束区只在谈判页签内、需展开才看明细；`attempts` 不再随已结束行下发，若要回看逐轮对话需另开详情；球员要求折叠态存在 localStorage（换设备/清缓存回到默认）。

## v6.65.3 · 消费中心资金口径统一（现金 → 可支配 + 券）：RB 莱比锡「徽章提交没反应」查证与全消费域收口（2026-11-01）

**状态**：**已上线（2026-11-01）**——push `a18b214..ce56d79`（6 枚，含此前攒下的 v6.65.2 上线记录 docs 枚 `f83add5` 随行），生效 Version `082307c8-1218-4528-933e-41c477dc2c5a` @2026-11-01T05:24:20Z（100% 流量，前版 `77daa2c2`）。零迁移、零生产写。上线回读：`/api/health` 200；入口资产 `assets/index-DJaekzN5.js` 与本地 6.65.3 构建逐字同名（包内版本串 `6.65.3`×1）。**待玩家侧复验**：RB 莱比锡（club 112172）徽章单能否提交。版本号由 owner 指定 6.65.3——初拟 6.66.0 后改。**生产迁移现状：已到 `0087`**。

**缘起**：RB 莱比锡（club 112172）反馈「消费中心-徽章的提交按钮点了没反应」。生产只读查证坐实不是按钮缺陷：31 人逐人复算 squad-state 口径均可买 22–34 项；时刻表 `consumption` 进行中、窗口开着（transfer_promotion 11-04 未开始与本单无关）；confirm 链路正常（audit_log 3411–3414 显示该教练 11-07–11-09 连发 4 笔 12m 角色单全部到达服务端）。**真因是口径分裂**——消费域（六个商品类 + 球场扩建/升级）守卫只看裸现金余额，而转会域全线用 `availableBalance` = 余额 − 现行冻结 + 在途收入额度（`src/worker/ledger.ts:314`）。该队现金 0.35m + 券 0.45m、在途收入额度实算 **44m** ⇒ 可支配 44m+，整个消费中心却事实死亡。**失败反馈不可见放大误判**：守卫不过时工单「先落库再删除」，券参与时审计还被 `changes()>0` 守卫连带跳过，前端只有 3 秒 toast（`web/src/lib/toast.tsx:22`）。

**裁决（grilling 2026-11-01，owner 全取推荐项）**：① 球场域同批统一「可支配 + 券」，优先扣券；② 冠名退约维持无资金守卫（赔款是合同义务、允许透支，负数由后续收入回补），确认弹窗提前亮赔款金额；③ 商品区顶部改拆解「可支配 X（现金 Y · 券 Z · 含在途收入额度 W，冻结占用 H）」，数据扩 `/api/me/club`；④ 失败反馈本轮只做最小版（文案带差额数字），工单 `failed` 状态留痕留待远期；⑤ 接受消费扣费把现金余额花成负（授信消费，与转会域同构；提交即扣费 ⇒ 授信缩水无追溯问题）；⑥ 版本 6.65.3。

**交付**：
1. `src/worker/shop-ops.ts`：`createClubOrder` 新增可支配预检（INSERT 前 `balanceSnapshot`，不够直接 400 带差额，不再落单+删单）；批内现金守卫换 `creditLineGuard` 同款公式（`balance − held + creditLine >= cash`），券守卫保留并保持「首句守卫失败 = 全批空转」；竞态兜底路径同步新文案。
2. `src/worker/stadium-ops.ts`：`payAndRefund` 预检换可支配口径（文案带差额与拆解）；新 `cashMoveGuard` = 券够 AND 可支配够（券检查必须留在首句，否则现金单落、券链全断），三处现金流水（扩建/升档/子设施）接入。
3. `src/worker/routes/clubs.ts`：`/api/me/club` 响应加 `funds{available,balance,held,creditLine,vouchers}`；球场 build-info 加 `available`；`/api/club/naming/quote` 有约分支加 `terminatePenalty`（`terminatePenaltyOf` 现算）。
4. `web/src/pages/shop/ShopPage.tsx`：顶部拆解条（funds 缺省回落旧「资金余额」）；`payNote()` 券抵/实付标注接入五卡确认弹窗。
5. `web/src/pages/shop/venueCards.tsx`：球场卡明示可支配；退约与换约(terminate)确认弹窗亮赔款金额（>0 时）并注明可透支。
6. 类型：`MyClubOverview.funds`、`MarketMyClub.funds`、`StadiumBuildInfo.available`、`NamingQuoteResponse.terminatePenalty`。
7. 评审修复（同日）：预检与批内守卫统一 2 位小数口径（`balanceSnapshot.available` 已 round2，SQL 守卫加 `ROUND(…,2)`，REAL 尾差不再把整额单判成可支配不足）；球场卡可支配展示对旧响应缺字段兜底（`available ?? balance`）；球场三处 409 文案补「可支配资金」。

**测试**（计划 `docs/test-plans/v6.65.3-shop-funds-caliber.md`，qa-test-planner 设计）：`tests/shop-orders.test.ts` 新增 TC-F-01–05（授信覆盖可买并扣成负 / 冻结挤占 400 带差额且不落单不留痕 / 授信也不足文案带券抵与还需现金 / 可支配 0 纯券单可买 / 可支配负纯券单仍拒）+ TC-F-06（浮点尾差 3.999… 买 4m 单成功）；`tests/stadium-ops.test.ts` 新增 TC-S-01–03（授信覆盖扩建 / 冻结挤占 400 / 批内券被扣空整批空转）+ TC-S-04（尾差 3.999… 付 4m 扩建成功）；`tests/market-rounds.test.ts` TC-ROUTE-01 扩 TC-N-01（有约下发 terminatePenalty = max(0,剩窗−1)×窗费×0.3，无约不下发）；`web/src/pages/shop/ShopPage.test.tsx` 新增 TC-W-01–03（拆解条 / 缺省回落 / 确认弹窗券抵 0.45 实付 7.55）；`web/src/pages/shop/venueCards.test.tsx` 新增 2 例（退约确认亮「将赔 2.40M」；键缺失明示「无赔金」）。

**验收（实测）**：`npm run typecheck` 三份 tsconfig 全清；全量 `npm test` **180 文件 / 2,927 例全绿**（v6.65.2 基线 180/2,912，+15 例）；`npm run build` 通过（`index-DJaekzN5.js` 724.22 kB / gzip 226.61 kB）。**变异验证 10 靶**：M1 shop 批内守卫换回裸余额 → TC-F-01 红；M2 **单层（只改批内守卫）不红——预检层仍按 balanceSnapshot 拦；双层同改（预检条件改 `balance + creditLine`）恰 TC-F-02 红**（v6.15.0 纵深防御教训复现）；M3 预检文案去数字 → TC-F-03 红；M4 `payAndRefund` 预检换回裸余额 → TC-S-01 红；M5 `cashMoveGuard` 去掉券检查 → TC-S-03 红；M6 quote 不下发 terminatePenalty → TC-ROUTE-01 红；M7 前端拆解条退化 → TC-W-01 红；M8 shop 守卫去掉 `ROUND(…,2)` → TC-F-06 红；M9 预检改原值比较 → **等价变异不红**（`balanceSnapshot` 已 round2）；M10 stadium 守卫去掉 `ROUND(…,2)` → TC-S-04 红。判级 **minor**（资金判定规则变更 + 用户可见字段与文案；零迁移、零生产写、零破坏性契约变更）。

**行为变更（上线后须知道）**：① 有出价冻结的队，消费可用额度 = 可支配（冻结部分不可花，以前冻结不影响消费）；② 授信成为消费真实可花的钱，现金可被扣成负、靠卖人完成回正；③ 球场扩建/升级同口径；④ 冠名退约维持可透支但确认弹窗先亮赔款。

**待办**：工单 `failed` 状态留痕（远期，不动工单生命周期）；上线后复测 RB 莱比锡（其可支配 44m+、现金 0.35 的形状可直接验证徽章单可提交）。

---

## v6.65.1 · 消费中心「角色（职责）」新增下拉永远为空 + 双加号标签双写（2026-10-31）

**状态**：**已上线（2026-10-31）**——owner 下令「发布，但版本号应该是 6.65.1 了」（6.64.6 / 6.65.0 已被其他会话占用），故把本地两枚提交重做（版本标注与测试计划文件名全部改写为 6.65.1）、rebase 到已上线的 v6.65.0（`c98da95`）之上后 push `c98da95..eaaa3e0`（4 枚 = 本版 fix + docs + v6.64.4 补的两枚 docs：测试计划入库与上线记录）。生效 Version **`8c2ef026-7a12-451e-9f40-209ce7bf18fa`** @2026-10-31T14:09:45Z（CF 自动部署，紧随 push 约 1 分钟；零迁移）。上线回读：health 200；线上入口 `assets/index-Bj5ZKHwB.js`（724,203 B）版本串 `6.65.1`×1——**路由懒加载，ShopPage 是独立 chunk，入口 bundle 不含页面代码，页面字符串要查 chunk**；`assets/ShopPage-D1P5r4UG.js`（36,545 B）含修复实现 `[...keys()].filter(n=>n>=1&&n<100).flatMap(...)` ×1、旧写死 `[1,2,3,4,5].flatMap` ×0、`roleLabel` 正则 `/ \+{1,2}$/` ×1；同线还有 v6.65.0 的 `assets/MarketBoardPage-UehjnuBI.js`（「刷新中」「更新于」在场）。**生产迁移现状：已到 `0087`**（本版零迁移、零服务端改动）。

**根因**（查证）：`web/src/pages/shop/ShopPage.tsx` RoleCard 的 `roleOptions` 枚举写死 `[1, 2, 3, 4, 5]`——角色全表 49 个基础 ID 只覆盖 GK 门将 / GK 清道夫门将 / RB 边后卫 / RB 伪后卫 / RB 边翼卫 5 个，热区不含 GK/RB 的球员（绝大多数）「新增」下拉必然为空、永远显示「热区下没有可新增的角色」；v6.26.0 建档当天（`837349e`，2026-10-04）写死、从未改过，一天起缺陷。服务端 `src/worker/shop-ops.ts` 本就按 1–149 全表 + `ROLE_POSITION_BY_ID` 对热区校验，纯前端藏项。

**交付**：
- 枚举改从 role.json 全量基础段派生（非零且 <100），热区过滤与 ownedBases 判重（同角色按基础段、两档都不可新增，升档走「单加号升双加号」）不动。
- 顺带修同卡 `roleLabel` 双写后缀：chs 双加号段本就带「++」、剥后缀正则只剥「 +」⇒ 所有双加号角色渲染成「XX ++ ++」；正则改 `/ \+{1,2}$/`。
- 测试：`web/src/pages/shop/ShopPage.test.tsx` 新增 TC-R1–R4（渲染 `/shop?tab=role`：ST 出 8 项 / 已拥有判重 / GK 6 项与多热区 18 项 / 升级去除语义与空态提示）。

**验收（实测）**：typecheck 三份全清；vitest **178 文件 / 2,892 例**全绿（净 +4）；`npm run build` 通过；变异 **M1**（枚举回退写死）TC-R1/R2/R3 三红、TC-R4 绿，**M2**（删判重过滤）恰 TC-R2 红。测试计划 `docs/test-plans/v6.65.1-shop-role-add-options.md`（qa-test-planner）。判级 **patch**。

---

## v6.65.0 · 转会区提速（真凶：结算逐行 note UPDATE ≈12s）+ 热刷新按钮（2026-10-31）

**状态**：**已上线（2026-10-31）**——owner 下令「发布」：先 fetch 发现 origin/main 已前移 11 枚（另一会话 v6.64.4 全量 + v6.64.5 收口记录），rebase 追平（代码文件零冲突，仅 package.json 版本行与 ROADMAP/CHANGELOG 加节冲突，已解）；push 前在合并树上复验 typecheck 三份全清 + vitest **180 文件 / 2,902 例**全绿 + build 成功（`index-HK_qSiFW.js` 724.20 kB / gzip 228.27 kB），随后 push `5b5ab66..c98da95`（4 枚提交，rebase 后哈希重整：`19ff9c7`/`b409956`/`e1cd83d`/`c98da95`）触发 CF Workers Builds 自动部署，生产 Version **`2029e9cd-4e8c-4b8d-ad79-f1b0622f2df5`** @2026-10-31T13:35:52Z（零迁移）。上线回读：`/api/health` 200、线上入口资产 `assets/index-HK_qSiFW.js` 与本地 dist 逐字同名。**生产复测（承诺兑现）**：TTFB×5 `/api/market/listings` **1.29–2.69s**（基线 12.1–15.7s，**提速 ~7–10 倍**，与 `/api/health` 1.31–2.51s、`/api/clubs` 1.86–4.24s 同量级 ⇒ ~12s 结算工作已退出响应路径）；listings 响应字段逐格核对通过（首页 18 条、卡片 19 键齐全，bidding 样本 id=33 `bidCount:11` / `highestBid:25` / `highestBidder:{id:280,名:奥林匹亚科斯}` / `deadlineNote` 文本正常）；SPA 深路径 `/market/board` `/market/desk` `/market/intel` `/players` `/clubs` 与 `/api/squads` `/api/players?limit=1` 全 200。**e2e 本地环境阻塞持续**（worktree 空库 401 噪声 + 拷 state 后 workerd 损坏，见验收段），本轮以生产烟测（上述 9 条全 200）作为部署面验证。**生产迁移现状：已到 `0087`**。

**缘起**（owner 2026-10-31）：「希望整治『转会区』加载慢的问题；转会区加一个热刷新按钮。其中热刷新按钮优先级高」。

**基线测量与根因坐实（2026-10-31 生产实测）**：

- TTFB×5：`/api/market/listings` **12.1–15.7s**；`/api/clubs`（24h 缓存）0.92–1.10s；`/api/health` 1.25–1.96s；404 无 DB 1.02–1.91s ⇒ 网络+Worker 基线 ~1–2s，**服务端 D1 工作占 ~10–14s**。
- 合并窗反证：并发 3 连发后 3 秒内紧接一发仍 12.8s ⇒ `settleOverdue` 的 30s coalesce 只对同一 isolate 生效，低流量下 isolate 频繁更替，**每个请求都全量跑结算**。
- **真凶**：`runSettleOverdue` 的 active 挂牌循环对每张在售单**串行**跑一条 `UPDATE listings SET deadline_note`（未到期单全走这条、多为空转写）。生产 bidding 18 + listed 17 = **35 张** ⇒ 35 趟 × ~350ms（Worker↔D1 跨区实测反推）≈ 12s，与 TTFB 吻合。出价 POST（`market.ts` 出价端点无 coalesce）每次同样先吃这 12s。

**裁决**（grilling 六问，计划 `memory/plan-v6.65.0-market-hot-refresh.md`）：① 读侧结算挪 waitUntil 的显示延迟（刚过期单子的状态标签旧一拍、刷新一次即正）接受；② 热刷新三样一起刷（板子 + 我的出价 + 教练态余额）；③ 不加自动轮询；④ 首载骨架卡做、offers 读端点同款挪 waitUntil 不做；⑤ 按钮与提速合一个 v6.65.0；⑥ 保留基线测量，部署后同口径复测给数字。

**交付**：

- **P1 后端**（响应路径 ~40 趟 D1 往返 → 1–2 趟）：
  1. `market-settle.ts`：**note 批量化（真凶修复）**——active SELECT 补 `deadline_note` 列，JS 比对现值，只把变更行收进一次 `db.batch`（常态零写、有变更 1 趟往返）；批内每条保留 `status IN ('listed','bidding')` 写闸与 note 不等守卫，`notesUpdated` 按 meta.changes 计数（语义与逐行版逐字一致）；met 行走收口、未到期行才进 note，行集合互斥。
  2. `market-context.ts` + `core/config.ts`：11 键 config 单键 SELECT 合成一条 `key IN (…)`——新 `ConfigService.getMany`（缺行回落注册表默认并回填单键缓存，与单键 get 两口径互不污染）；`config.ts` 抽出 `parseNumberValue / parseNumberListValue / parseJsonValue` 纯函数，单键 getter 改为复用（零行为变化）。受益所有市场读写端点。
  3. `routes/market.ts` listings：出价聚合折进主查询（LEFT JOIN 分组子查询 + `MAX(CASE WHEN b.status='active')` 取领先方，INNER JOIN 语义以「leader_name 非空才出」保持；生产 bids 全表 83 行物化无压力），ctx 与主查询 `Promise.all` 并行；响应字段逐格不变。**已知形状（登记不改）**：子查询对 bids 全表 `GROUP BY listing_id`（现网 83 行）；出价表随赛季增长后若量级上来，再议 `bids(listing_id)` 索引或子查询下沉，旧逐页 IN 分查同样依赖 bids 存取、并未更优。
  4. listings / listings/:id 两处 `lazy_settle` 改 `waitUntilOf(c).waitUntil(...)` 后台跑（`.catch` 兜底；测试无 executionCtx 时退化就地 await，行为与旧版逐字一致）；**挂牌 / 出价 / 报价写端点保持同步结算**。
- **P0 前端**：`MarketBoardPage` 标题行「↻ 刷新」按钮（`btn btn-ghost`，TierPage 先例）+「更新于 HH:MM:SS」（`dataUpdatedAt`）；一次点击拉平板子 refetch + 我的出价 + 教练态 `['club','balance']` invalidate；`isFetching` 禁用 +「刷新中…」；首载骨架卡 ×6（`.mkt-skel` + `.skel-bar` 脉冲动画）替代「正在翻卡柜…」；`styles.css` 尾部增 `.mkt-board-head / .mkt-board-tools / .mkt-updated / .mkt-skel / .skel-bar`。

**测试**（计划 `docs/test-plans/v6.65.0-market-hot-refresh.md`，qa-test-planner 设计）：新建 `tests/market-board-perf.test.ts` 7 例——语句数锁全部走运行时 prepare/batch 计数代理（不碰源码文本，天然免疫行尾差异）：TC-CTX-01（ctx 恰 1 条 config 查询）、TC-CTX-02（覆盖/坏值/缺行逐格）、TC-AGG-01（聚合折进主查询后口径逐格：无出价 / 多次出价 / 旧价被顶掉 / 领先方）、TC-AGG-02（bids 聚合恰 1 条）、TC-NOTE-01（首跑 note 进 1 批、二跑零写零批）、TC-NOTE-02（只写变更行）、TC-WU-02（gate 卡 batch 的竞型判别：响应先于结算返回，Sentry flush 挂 waitUntil 的噪声用 ≥1 消化）；新建 `web/src/pages/market/MarketBoardPage.test.tsx` 4 例（点击真发三请求 / 刷新中禁用 + 旧卡保留 / 更新时间 / 非教练不触发余额）+ `tests/config.test.ts` getMany 3 例。**变异三靶恰红**：ctx 拆回 11 单键 → 仅 TC-CTX-01 红；聚合拆回两条分查 → 仅 TC-AGG-02 红（AGG-01 数据口径仍绿，变异不改变行为）；note 拆回逐行 → TC-NOTE-01/02 红——每次还原后 sha256 核对逐字节一致。

**验收（实测）**：`npm run typecheck` 三份全清；vitest **179 文件 / 2,874 例**全绿（v6.64.3 基线 177/2,860，+2 文件 +14 例）；`npm run build` 通过（`index-KG-LnktV.js` 717.94 kB / gzip 226.79 kB）。**e2e 冒烟在本 worktree 未跑通（环境阻塞，非代码回归，如实留痕）**：空库首跑 12/29 且失败全为 401 类种子噪声（成长档位 / 强制拍卖 / 收件篮等与市场无关场景同样失败）；拷主工作区 state 后本地 workerd 状态机损坏（8791 监听不响应、page.goto 超时，定向 ② 场景复现同一故障）。UI 行为由组件测试 4 例兜底；**e2e 全量留作部署授权轮在主工作区合并后执行**。**待部署后复测**：同口径 TTFB×5（listings vs clubs vs health）对比基线 12–16s + listings 响应字段逐格 diff。**判级 minor**（新增用户可见能力 + 热端点响应路径重构；零迁移、零生产写、零契约变更）。**评审修复三处**：note 批 90 分块（LIMIT 200 下最坏 200 条，不赌 D1 单批语句数上限，§17 惯例）、后台结算失败 `console.error` 保可观测（静默吞错无从发现结算挂死；coalesce 只在成功后记账，下次请求自动重试）、bids 全表聚合形状登记为已知不改。

**踩坑**：worktree 上 `tsc -p tsconfig.json` 只覆盖 web（根 tsconfig include 是 `web`），worker 侧错误要 `npm run typecheck` 三份才抓得到——本轮 DTO 残留 `agg` 引用正是被全量 typecheck 抓出；worktree 本地 state 是全新的，e2e 会话与 AUTH_DB/tour 基线数据要从主工作区拷 `.wrangler/state`（601M，纯本地）。

---

## v6.64.5 · 撤回「出价当日不判定」：18:43 出价当晚 21:43 截止（2026-10-31）

**状态**：**已上线（2026-10-31）**——owner 指定「只部署本次改的代码」，故从 `origin/main` 拉临时 worktree、cherry-pick 本版一枚后 push `533b12f..c4a7729`（另一会话的 v6.64.4 未上线）；生效 Version `29581a52-2914-4d3c-bdb3-7369eab48e58` @11:50:27Z，回读 health 200、入口 `index-XxoOfqQw.js` 版本串 `6.64.5`、三张挂牌截止未变。**生产迁移现状：已到 `0087`**（本版零迁移，另有三行 `listings.deadline_at` 数据订正，owner 已授权、已执行并回读）。

**缘起**：owner 报障「Bryan Mbeumo 曼联 18:43 出价，应该是 21:43 截止啊，不是顺延一天，逻辑有问题」；随后澄清 v6.64.3 那行的初衷是「防止当天 18 点挂牌 21 点成交」。

**判定**：那件事由**挂牌日次日**（`minOffsetDays = 1`，强拍 2）就管住了，不需要跳过出价当日。生产反查两层都没有反例：① 没有任何挂牌的 `deadline_at` 落在自己的 `listed_day` 上；② 历史上没有任何 `transfers` 在对应 listing 的 `listed_day` 当天生成（结算都在 21:00-23:00 时段，UTC 与北京同日，比对干净）。而 v6.64.3 那行只影响「挂牌日之后某天 18:00-20:00 出价」：同晚 21:00-23:00 本该到的截止被推到次日 21:00。

**交付**：
- `src/core/market-rules.ts`：删 `if (dayStr <= bidDayStr) continue;`，头注释改为「判定起点是挂牌日次日；出价当日只要静默段整段落在时段内就可判定」。
- `tests/market-rules.test.ts`：v6.64.3 改写过的两条断言回退（19:00 → 当日 22:00；白天 12:00 → 当日 21:00），新增回归锚「18:43:30 出价 → 当日 21:43:30」与护栏「挂牌当天 18:01 出价 → 次日 21:00」；「挂牌次日起才可判定」「强拍 X+2」「20:30 出价顺延次日」三条原样保留。
- 生产数据（owner 授权）：`listings` 三行 `deadline_at` 订正为规则算出的时刻——14 B. Mbeumo `2026-10-31T13:43:30.152Z`、10 M. Kerkez `2026-10-31T13:43:07.666Z`、2 Y. Diomande `2026-10-31T14:11:01.590Z`，UPDATE 带 `deadline_at = '2026-11-01T13:00:00.000Z'` 与 `status IN ('listed','bidding')` 双保险。

**验收（实测）**：`npm run typecheck` 三份全清；`npx vitest run tests/market-rules.test.ts` **22 例全绿**；全量 `npm test` 178 文件 / 2,887 例中 2 例失败（`src/core/notify-meta.test.ts` 的 `NOTIFY_META` 47 vs 50、`tests/routes.test.ts` 注册名单 422），已用 `git stash` 验证在干净 HEAD 上同样失败，属 v6.64.4 在途工作、与本版无关。判级 **patch**（零迁移、零新端点）。

**已知边界**：`deadline_at` 一旦落库就不再随规则变化（`market-settle.ts:500` 优先读列），所以规则回退必须配数据订正才让今晚生效；若在上线前有人对这三张再次出价，出价处理器会按当时部署的代码重算（旧代码 → 又推回次日），上线后自愈。

**测试计划**：`docs/test-plans/v6.64.5-bid-deadline-same-day.md`。**生产迁移现状：已到 `0087`**。

## v6.64.4 · 上调/下放机制：名单段 × 合同类型双向挂钩（2026-10-31）

**状态**：**已上线（2026-10-31）**——owner 下令「push」，push `c4a7729..5b5ab66`（10 枚 = 本版代码 8 枚 + v6.64.5 上线记录文档 1 枚 + 本版收口文档 1 枚）触发 CF Workers Builds 自动部署，生产 Version **`47f466ee-bdb8-42ef-9dda-a3a0836ffb6b`** @2026-10-31T12:18:02Z（零迁移）。上线回读：health 200；匿名 `POST /api/transfers/demote` 与 `GET /api/club/players/1/requests` 均 401「未登录」（路由在、守卫生效）；`GET /api/ops-schedule` 200 共 12 行、`transfer_promotion`「上调/下放」行在场——**生产已配专用闸位时刻：absolute 起点 `2026-11-04T13:00:00.000Z`（北京 11-04 20:00）、终点 window_close，当前「未开始」**，即本版上线后下放/上调入口按 owner 设定的时刻开启（早于该时刻按钮会被 `op_closed` 拦，预约的练满自动上调同样等到点才开会）；线上入口资产 `assets/index-DCPPgNbC.js`（724,203 B）含版本串 `6.64.5`×1（本版沿用 v6.64.5 串）、「下放」×9、「上调」×13、「提交即冻结」×4、`transfer_promotion`×1（「自助取消」是代码注释用语，UI 按钮文案为「取消」）。**生产迁移现状：已到 `0087`**（本版零迁移、零生产写）。批次二，承接 v6.64.3 的设计（grilling 四轮收口，定案见记忆计划 `plan-v6.64.4-promotion-demotion.md` 与 `plan-v6.64.1-…md` §八）。

**缘起**：owner 裁决「正式合同进训练营视为下放，自动转为训练营合同 5m/0.75m；训练营合同进一线队视为上调，要新谈正式合同」——注册名单与合同类型双向挂钩，配套解约冻结、自助取消、练满自动上调。

**交付**（8 个提交，重整后哈希）：
- `8ef41db` **fix(transfers)**：match 成约补 contract_type 翻 formal + players trainee→normal——v6.64.3 让训练营合同也能被匹配留队，但 match 分支只改数值不翻类型（「匹配之后为正式合同」的收口）。
- `e64d6d9` **feat(ops)**：`transfer_promotion` 闸位（第 12 键；零迁移方案 = `loadOpsRows` 对缺种子行键按 meta 默认锚**合成内存行**（随窗全窗），`saveOpsRow` 改 upsert 首存物化）+ 注册双向校验：`checkSquad` 加 `trainee_contract` / `first_team_contract` 两规则（SquadPlayer 加 contractType，registration/DeskTab/管理端 compliance 三处构造同源）；存量 9 例不回填、窗内按钮自愈、注册提交硬拦。
- `a8ef3c4` **feat(transfers)** 下放：`POST /api/transfers/demote`——合同即时转训练营条款（RC=5 / 0.75m / `source='demote'`、保护期清空、**效力保留**）、球员回训练营态；落 `transfers type='demote'` 履历行兼作**名额载体**（4.3.4(3) 每窗 2 名，首个实现消费者）。守卫：练满/非成长对称拦截（与 `trainee_growth` 同口径）、本窗匹配留队不可下放（次窗恢复）、在途单据/谈判一票否决、保护期**可**下放。批内顺序按 offers.ts 先例（履约 INSERT 与审计挂 pre-state 守卫在前）。
- `c5c3171` **feat(transfers)** 上调：`POST /api/transfers/promotion`——`type='promotion'` 单（from=to=本队、无转会费无审核）直开签约谈判（F 定死进 `FIXED_FEE_TYPES`，开会快照 E）；**F ≤ 15 免费、超出 (F−15)×0.3 销毁**（提交预检、成约 `promotion_fee` 流水并落 extra_fee）；成约合同翻 formal（保护期按新签重锚、效力保留、free_rc_change_used 刷新）。**练满自动上调**：`applyLevelUp` 达成 ca≥pa 自动建单——闸开直接开会、闸关落 `pending_review` 预约，`runSettleTick` 新步 `openReservedPromotions` 兜底开会（顺带治建单/开会两批间崩溃孤儿）。**锁定**：谈判期间他队激活/自家解约/二次上调一票否决。**窗关强约**：closeWindow 对 promotion 会话**无条件**按 E 成约（不挡关窗、不占 `window_force_settle` 口径）、预约单不进待审计数；到期引擎加 promotion 适配器；静默作废/提醒排除 promotion（终局 = 成约/谈崩/自取消/强约）。`chooseTrainee` 拒收 promotion。
- `b8286e3` **feat(transfers)** 解约冻结 + 自助取消：解约提交即按算定金额冻结（`fund_holds ref_type='termination'`，余额守卫含预期收入额度；冻结失败并发输掉 ⇒ 补偿取消刚建单据不留裸单，续约回滚挪到冻结成功后）；审核按冻结额收不重算（hold→settled）、驳回解冻；`POST /api/transfers/cancel`——续约/解约/上调预约一键取消（单据 cancelled、审核任务收口、解冻、审计 actor=本人、已作废续约不复活），上调 signing 走 voidSigningCore 对称收口（可重申）。
- `0391a0a` **feat(web)** UI：SideOps 正式合同一线队加「下放」（双击确认）；训练营分支从只读说明扩成可操作（上调 F 输入 + 附加费实时预览 + 解约）；两队通用「在途单据」列表（新端点 `GET /api/club/players/:id/requests`）一键取消；解约文案改「提交即冻结」；ref.ts 标签加 demote/promotion；static-lock 测试补 transfer_promotion 面。
- `d3a25df` **fix(notify)**：上调三模板（promotion_opened/reserved/forced）登记 NOTIFY_META（双向相等测试拦住漏登记）；routes.test 注册用例改按双向校验新语义。
- `5b5ab66` **fix(transfers)**（code-review 评审修复）：同窗「下放→上调回→再下放」会撞 `demote:{pid}:{s}:{w}` 幂等键 UNIQUE 打 500 ⇒ 加 `demotedThisWindow` 守卫给可读 409「他本窗已经下放过一次（含被再上调回的情形），下窗再操作」。
- （文档枚随本节提交。）

**验收（实测）**：typecheck 三份全清；vitest **178 文件 / 2,887 例**全绿（v6.64.2 基线 177/2,860，净 +1 文件 / +27 例，主要在新建 `tests/promotion.test.ts` 21 例 + window-machine/expiry-ops/ops-schedule/squad-rules/routes 增补）；`npm run build` 通过。**变异验证六处全命中无空转**：M1 match 去 contract_type 写入 ⇒ TC-M1 红；M4 下放守卫削 pa−ca ⇒ 恰 TC-D3 红；M5 匹配当窗例外删除 ⇒ 恰 TC-D4 红；M7 关窗强约查询落空 ⇒ 恰窗机用例红；M8 解约冻结禁用 ⇒ 恰 TC-T1/T2/T3 三红；M12 chooseTrainee 放行 promotion ⇒ 恰 TC-P8 红（M2/M3/M6/M10/M11 由数值/存在性断言直锁）。测试计划 `docs/test-plans/v6.64.4-promotion-demotion.md`（TC-M/R/D/P/T/C 六组）。判级 **minor**（新增两条端点 + 注册校验规则收紧；零迁移、零契约破坏）。

**上线后待观察**：S9 存量 9 例（一线队 6 人 trainee 合同、训练营 3 人 formal 合同）待窗内用按钮自愈、S10 注册提交硬拦；闸位 11-04 20:00（北京）开启后若当窗有在途上调，关窗批 summary 的 `promotionForceSettled` 计数可见。**版本串说明**：package.json 版本由 v6.64.5 会话 bump 到 6.64.5 并已以此上线（Version 29581a52），本版沿用 6.64.5 串上线（CHANGELOG 各版按语义号记账）。

## v6.64.3 · 激活竞价截止后训练营合同同样进 24h 匹配窗 + 出价死线跳过出价当日（2026-10-31）

**状态**：**已开发，待 owner 下令上线**（2026-10-31，今晚 20:55 前须 push——21:00 生产首次挂牌结算依赖本版）——本地提交后待 push（push 即触发 CF Workers Builds 自动部署，并随行 v6.64.2 两枚未推送提交）。**生产迁移现状：已到 `0087`**（本版零迁移、零生产写）。

**缘起**（2026-10-31，owner 两则指令）：① 「训练营无匹配是错误的，应当是匹配之后为正式合同只能进一线队」——v6.24.0 的 `settleByContractType` 给训练营合同开了「竞价截止直进待审」豁免，但匹配成约必然转正式合同（`chooseTrainee` 拒收 match 型过户），训练营合同也应可付新 RC 匹配留人；② 「要警惕不应出现在某日 18:00 出价、当日 21:00 就截止」——`bidDeadline` 的静默起点取 `max(lastBid, 开窗)`，时段内的出价（18:00-20:59）静默段落在当日时段内，产生当日死线。

**裁决**（grilling 四轮收口，计划 `memory/plan-v6.64.1-trainee-activation-match-and-bid-day.md` §八）：匹配（撤豁免，激活一律进 24h 匹配窗）+ 出价死线（判定日跳过出价当日 ⇒ 死线恒为下一交易日 21:00；存量已落库 `deadline_at` 不回改）。版本号原排 v6.64.1，因 seaSign 会话占用 6.64.1/6.64.2 改号 v6.64.3，批次二（上下放机制）相应排 v6.64.4。

**交付**：
- `src/worker/market-settle.ts`：`settleByContractType` 撤训练营豁免（删合同类型查询分支），激活挂牌竞价截止后一律 `matched_pending`（`match_deadline = now + matchWindowHours`、`deadline_at` 收口为 NULL）；到期无人决定走既有 `settleListingForReview` 按竞价最高价成交。残留单（listed 带出价崩溃残留）注释同步。
- `src/core/market-rules.ts`：`bidDeadline` 循环加 `if (dayStr <= bidDayStr) continue`——候选判定日必须晚于出价当日；跳过后候选日开窗必然晚于出价时刻，静默段起点恒为判定日开窗。无出价挂牌（lastBidAt=null → 出价日=挂牌日）不受影响。
- 文案：`MarketActivationPage.tsx`（撤 `kind === 'trainee'` 三元，「落激活首价」提示统一为「竞价截止后进 24 小时匹配窗」）、`MarketListingOverlay.tsx`（同口径）；`activations.ts` 头注释同步。
- 测试：`tests/market-rules.test.ts` 死线断言改写（19:00 出价 → 次日 21:00；白天出价 → 次日 21:00；20:30/强拍/节假日为改前改后同值的回归锚）；`tests/activation.test.ts` 三个用例改写/补匹配窗到期步（TC-A04/A05/A10 训练营 → matched_pending → 到期按最高价成交进待审）。测试计划 `docs/test-plans/v6.64.3-trainee-match-and-bid-deadline.md`（TC-01..11 + 变异 M1/M2/M3）。

**验收（实测）**：`npm run typecheck` 三份全清；vitest **177 文件 / 2,860 例**全绿（v6.64.2 基线 177/2,860，本版改写既有断言净增 0）；`npm run build` 通过。变异验证：M1 删 `dayStr <= bidDayStr` 跳过行 ⇒ 恰好两条新死线用例红、四条同值回归锚绿；M2 恢复训练营豁免 ⇒ 恰好 TC-A04/A05/A10 红；M3（成交价口径）由既有 TC-A11 锁定。**评审修复**：三处源码注释版本号 v6.64.1 → v6.64.3、残留单分流注释同步新口径。判级 **patch**（零迁移、零新端点、零契约变更）。

**今晚 21:00 结算的生产预期**（上线后）：#23 Barrios（训练营激活、有出价）→ `matched_pending`（match_deadline ≈ 结算时刻+24h）而非直进待审；#5 Kanté（正式合同）→ `matched_pending` 不变；两条无出价普通挂牌 → 下架收 10% 费；#31（自由身强拍）→ 回自由身零费用；#29 → 次日 21:00（存量落库值不回改）。

## v6.64.2 · 无东家的名单行把广告板打白屏（2026-10-31）

**状态**：**已开发，待 owner 下令上线**（2026-10-31）——本地提交后待 push（push 即触发 CF Workers Builds 自动部署）。**生产迁移现状：已到 `0087`**（本版零迁移）。

**缘起**：owner 报障「突发：广告板 `/market/board`，一进去就白屏」。浏览器现场复现：`/` 正常，客户端跳到 `/market/board` 后 `#root` 为空、`body.innerText` 长度 0，`window.onerror` 抓到 `Uncaught TypeError: t is not iterable`，堆栈落在入口 chunk 的 `N3`（=`TeamLogo.tsx` 的 `colorOf`）与 `Yc`（`TeamLogo`）。

**根因链**：生产 player 90（Iñigo Martínez）在 10-31 04:54:11Z 解约完成（`transfers id=36`、`from_club_id=33`、`to_club_id=NULL`）→ `players.club_id` 置 NULL、`status='free'`，但解约完成语句没清挂牌标记，`transfer_listed` 仍是 1、`transfer_listed_at` 还是 10-12 → 广告板按 `transfer_listed = 1` 捞出这行，`LEFT JOIN clubs` 得到 `clubName: null` → `TeamLogo` 的 `colorOf()` 对 null 做 `for..of` 抛错 → 没有错误边界，React 卸载整棵树 → 白屏。全库命中该形态的只有 1 行（`SELECT count(*) FROM players WHERE transfer_listed=1 AND club_id IS NULL`）。

**交付**：
- `web/src/components/TeamLogo.tsx`：`name` 改 `string | null | undefined`，内部 `label = name ?? ''`，无队徽时色块首字兜底 `—`、`alt` 兜底「未知球队」。
- `web/src/pages/market/MarketAdBoardPage.tsx`：副标题 `${row.clubName ?? '—'}`，卡面不再打出 `null`。
- `web/src/lib/api.ts`：`TransferBoardRow` 的 `clubId` / `clubName` 改为可空（旧类型写死 `string`，正是 null 骗过 typecheck 的原因）。
- `src/worker/routes/market.ts`：广告板名单口径一次收口——`WHERE p.transfer_listed = 1 AND p.club_id IS NOT NULL AND p.status NOT IN ('listed','retired','trainee') AND p.not_for_sale = 0 AND NOT EXISTS (SELECT 1 FROM transfers t WHERE t.player_id = p.id AND t.status IN ('pending_review','signing'))`。即：无东家（解约/球队没了）、已在转会区挂牌中（任何阶段，转会区另有要价与截止，不重复展示也不出两套价格）、已退役、训练营合同（固定条款，成交走激活）、非卖品（一切报价自动拒）、已有人买定在走流程（等审核 / 签约谈判）——一律自动下架，`total` 同步。
- `src/worker/transfers.ts`：解约完成语句补清 `transfer_listed = 0, list_price = NULL, min_offer_price = NULL, offer_auto = 0, not_for_sale = 0, transfer_listed_at = NULL`，断掉脏数据来源；同一处逻辑也加到球员**换队成约**的 `UPDATE players`（`club_id` / `status` / `number` 之外），换队后不继承旧东家的标价。
- 测试：`tests/ad-board.test.ts`（无东家挂牌不进板 + 行内 clubName 非空 + 「自动下架的四种状态」：挂牌中 / 退役 / 训练营 / 非卖品 / 在途单据，只有正常行在板）、`web/src/pages/market/MarketAdBoardPage.test.tsx`（clubName null 不白屏、队徽兜底 `—`、副标题留 `—`、页面不出现 `null`）、`tests/bypass-routes.test.ts`（解约后挂牌六字段归零）、`tests/market-routes.test.ts`（换队成约后旧东家六个挂牌字段归零）。

**验收（实测）**：`npm run typecheck` 三份 tsconfig 全清；vitest **177 文件 / 2,860 例**全绿（v6.64.1 基线 177/2,856，+4 例）；`npm run build` 通过。判级 **patch**（零迁移、零新端点；`/api/market/transfer-board` 只是名单口径收紧，响应字段不变）。测试计划 `docs/test-plans/v6.64.2-board-clubless.md`。

**已知边界**：KV 里广告板缓存 1h，部署后旧载荷仍可能带这条 null 行到 TTL 过期——前端已做 null 兜底，不会白屏。生产 player 90 的 `transfer_listed` 脏标记本次不动（SQL 已挡在板外），如需彻底清可单独跑一次 `UPDATE players SET transfer_listed=0, list_price=NULL, min_offer_price=NULL, offer_auto=0, not_for_sale=0, transfer_listed_at=NULL WHERE id=90`。同类隐患还有 `ensureNotInFlight` 与球员换队时的挂牌继承，未在本版处理。

## v6.64.1 · 签约谈判在途的球员不能再被海捞（2026-10-31）

**状态**：**已上线（2026-10-31）**——push `8b189cc..42931e1` → CF Workers Builds 自动部署，生效 Version **`53b6aa02-50d8-45bb-b609-c320e2ccf21e`** @2026-10-31T07:25:00Z（零迁移）。上线回读：health 200；入口资产 `index-D9OFJQ2i.js` 与本地 6.64.1 构建同名同哈希、内含版本串 `6.64.1`；生产在签约谈判的两名球员（player 13366 / 9357）`GET /api/players/:id` 的 `seaSign` 返回新文案「这名球员的海捞单已经进入签约谈判，等它成约或作废再操作」；干净自由身（player 2 / 18）仍 `eligible:true`（没有扩大误伤）；`/api/transfers/sea-sealed` 401 守卫、未知路径 404。**生产迁移现状：已到 `0087`**（本版零迁移）。

**缘起**（2026-10-31，owner 口述，m01161）：「海捞已经进入签约谈判的球员，应当阻止教练提出海捞申请，海捞资格查询也应该是无法海捞」。v6.17.0 起海捞资格由 `checkSeaSignEligible` 一处判定、明标提交 / 暗标出标 / 开标重判共用；但它的「在途」关 `findInFlight` 只认 `transfers.status='pending_review'`——审核通过后单据进 `signing`（签约谈判），球员还没过户、`players.club_id` 仍为 NULL，于是归属关（无东家 ⇒ 可捞）与在途关（只认待审）双双放行，同一名球员能被第二家（或原队）再提一张单，两张单最后在 `completeTransfer` 抢同一名球员。

**交付**：
- `src/worker/bypass.ts`：`SeaSignStage` 加 `'signing'`；`checkSeaSignEligible` 在 pending 之后加 `signing` 判定（`SELECT id FROM transfers WHERE player_id = ? AND status = 'signing' LIMIT 1`）⇒ 400 `reason='这名球员的海捞单已经进入签约谈判，等它成约或作废再操作'`、`errCode='sea_signing'`。守卫顺序不变（新关排在最后一道红灯）。
- `src/worker/routes/market.ts`（`GET /market/sea-lookup` 批量副本）：`status IN ('pending_review','signing')` 一条查询、按状态分 `pending` / `signing` 两个 Set，矩阵链末尾加同一句 reason；注释同步「单据在途」口径。
- 测试：`tests/bypass-routes.test.ts` 集成用例（审核通过进 signing 后另一队再提 400、单据仍 1 张、sea-lookup 逐字同口径）、`tests/sea-sealed.test.ts` 暗标用例（signing 中的球员出标 400 且不落孤儿标）、`tests/market-intel.test.ts` 快照矩阵加 ⑩ 谈判在途（不可捞）/ ⑪ 单据已作废（可捞，防误伤）。

**验收（实测）**：typecheck 三份全清；vitest **177 文件 / 2,856 例**全绿（v6.64.0 基线 177/2,854，+2 例）；`npm run build` 通过（`index-D9OFJQ2i.js` 717.91 kB / gzip 226.77 kB、`index-CxAd09xk.css` 114.10 kB）。定向回归 `tests/sea-sealed.test.ts tests/bypass-routes.test.ts tests/market-intel.test.ts` 81 例全绿。测试计划 `docs/test-plans/v6.64.1-sea-signing-gate.md`（TC-SG-01..06）。判级 **patch**（零迁移、零新端点、零契约变更；纯增量守卫，前端零改动）。

**已知边界**：前端不做前置禁用——球员页海捞面板按钮仍可点，拦截在服务端 400 并显示 reason（与既有各关一致）；已成约的单据由归属关接手（文案不同），已作废/已驳回的不构成在途。

## v6.64.0 · 被激活挂牌的在途收入纳入预期收入 + 财政页单列数额（2026-10-31）

**状态**：**已上线（2026-10-31）**——迁移 `0087` 于 push 前 apply 生产（重放三资金触发器，零数据写入秒级，核验见顶部摘要段）；push `d5f9224..8b189cc` → CF Workers Builds 自动部署，生效 Version **`a102024c-b5db-4f7f-a979-db708bed2268`** @2026-10-31T06:25:08Z；上线回读全过（health 200 / 资产 sha256 `013b9c6a…` 与本地 6.64.0 重构建逐字节一致 / 版本串 6.64.0 / `/api/club/balance` 匿名 401）。**生产迁移现状：已到 `0087`**。同批上线的还有 v6.63.3（旁路操作费用预览，另一会话的两枚提交随行）。

**缘起与 grilling 裁决**（2026-10-31，用户两轮措辞定形「被激活挂牌的税后收入也纳入预期收入，但要在财政页明确说明数额」，四题全按推荐）：v6.57.0 预期收入在 listings 侧用 `type NOT IN ('activation')` 把激活挂牌整体排除，被激活挂牌（激活动作 INSERT `type='activation'` 挂牌、5 分钟首价窗）从被激活到落价成 transfer 单之间的在途收入不计。裁决：**Q1** 无出价按激活费保底计入（激活方已提交申请、作废占一窗一次额度且激活前查过资金门槛；作废即收缩，负=欠款哲学兜底）；**Q2** 连资金闸一起变宽（避免财政页与出价校验口径分裂）；**Q3** 统一乘 k 无特例；**Q4** 财政页「其中被激活挂牌 Z m」与 Y 同口径（×k 后真部分和）。

**交付**（5 提交 `46b5cc3` 后端 / `bc47db1` 前端 / `0240f24` 测试 / `762c949` bump / `8b189cc` 评审补强）：
- `src/worker/ledger.ts`：`inflightIncomeSql` 加源③（`type='activation'` 且 `activated_by IS NOT NULL` 且 listed/bidding，毛额 = `MAX(COALESCE(最高 active 出价, 0), ask_price)`）；`BalanceSnapshot` 加 `activationIncome`（未乘 k）与 `activationCredit`（×k）；`balanceSnapshot` 改 CTE 物化（`pickedRowsSql` 裸子查询与 `pickedIncomeSql` 共用，拼接文本逐字不变）；`ExpectedIncomeItem` 加 `activation` 标记；删零引用 `expectedIncomeSql`；注释订正 v6.57.0 的错误说法（「激活不产生卖方收入」——源②一直计 activation 卖方收入）。
- 迁移 `0087_activation_listing_income.sql`：重放 0081 三触发器（外壳与非资金闸逐字保留、公式段换新）；`tests/d1.ts` 追加。
- `/api/club/balance`：未绑定 null 分支与正常分支带新字段；`web/src/lib/api.ts` `ClubBalance` 加可选字段（旧夹具零涟漪）；`Ledger.tsx` 余额卡「（含预期收入 Y m · 其中被激活挂牌 Z m）」Z>0 才显示 + title 口径说明。

**实施真缺陷**：SQLite 两参 `MAX(NULL, ask)` 传播 NULL——首版源③在出价缺失时 gross 变 NULL、净 NULL 被聚合跳过，激活价保底完全失效（快照拆解用例与触发器行为用例同时红）。修法 `COALESCE(出价, 0)`；该坑本身成了变异靶 M-02。

**验收（实测）**：typecheck 三份全清；vitest **177 文件 / 2,854 例**全绿（v6.63.3 基线 177/2,851，+3 例 = 源③行为锁 / 快照拆解 / 触发器同值锁 / TC-M02 幂等重放）；e2e **29/29**；变异三靶恰红（M-01 删源③ 4 红 / M-02 去 COALESCE 4 红 / M-03 matched_pending 不退场 2 红）；code-review-skill 🟡×1 已修（测试计划承诺的 TC-M02 未实现 → 补幂等重放用例）+ 三条留痕不修（活跃挂牌唯一索引 `idx_listings_active_player` 保证同球员普通/被激活挂牌不并存、「取毛额最高一份」不会错切部分和；`ask_price` 异常 NULL 走 fail 严格方向与 0081 AMOUNT 闸假定同口径；trainee 激活税基沿用「与过户实算同源」既有锁）。测试计划 `docs/test-plans/v6.64.0-activation-income.md`。判级 minor（资金闸口径变更 + 展示字段新增；契约向后兼容）。

计划 `memory/plan-v6.64.0-activation-income.md`（含 grilling 四裁决原文）。

## v6.63.3 · 旁路操作费用预览：解约 / 海捞确认前看得见要花多少（2026-10-31）

**状态**：**已上线（2026-10-31）**——随 v6.64.0 同批 push（`7db78c4` 代码 + docs 枚随行，Version `a102024c` @06:25:08Z，见顶部 v6.64.0 摘要段）。

**缘起**：owner 两条（2026-10-31）——「解约确认弹窗不显示解约费用」+「海捞看不见海捞费的问题也改了，类似」。探查结论：费用数字从来没上过屏——球员页解约面板（`SideOps` `panel === 'term'`）只有公式文案，客户端 v6.57.0 起就算好的 `termSpend` 只喂给了「动用预期收入」行；工作台「续约与解约」（`DeskTab` BypassSection）选中球员后完全没费用预览，金额只在提交成功 toast 里出现；海捞明标面板同病。数据两侧都齐（`contract.serviceSeasons` / `SquadPlayerRow.releaseFee` 均已下发），属纯渲染缺口。

**交付**：
- 新增 `web/src/lib/bypass-fee-preview.ts`：`terminationFeePreview(releaseFee, serviceSeasons)` 与 `freeAgentFeePreview(newReleaseFeeDraft)`——派生自 core `terminationFee` / `freeAgentFee` 单一出处（transfer-bounds.ts 先例，组件里不抄公式）；解约档等价调用 `terminationFee(rc, 0, serviceSeasons × 2)`（1 常规窗 = 0.5 赛季，函数只用窗数差）；违约金 / 效力 / 输入缺失或非法回 null，调用侧退回公式文案**不冒充免费**。
- `web/src/pages/player/SideOps.tsx`：解约面板三态文案（付费 =「本次解约费 X m = 违约金 ×（3 − 效力 N 赛季）× 10%，审核时收取」/ 效力满 3 赛季 = 明示免费 / 无含违约金合同 = 保持公式版，服务端仍 409）；海捞明标面板实时显示「海捞费 X m（新违约金的 30%）」；暗标面板 label 的冻结额改同一派生并把 `sealedFee` 更名 `signFee`（明暗两标共用，顺带修掉输入 0/Infinity 时显示「冻结 0 / 冻结 Infinity」的旧行为）。
- `web/src/pages/club/DeskTab.tsx`：选中解约球员后 hint 带费用预览（同三态，`termFee` null 时退回原句）。
- 测试：`web/src/lib/bypass-fee-preview.test.ts` 6 例（core 同值锁 + 半赛季步进逐档对照旧内联公式 + 非法输入）+ `web/src/pages/club/DeskTab.bypass-fees.test.tsx` 2 例（jsdom：付费 hint「解约费 3.00m」/ 免费 hint 无金额）。

**验收（实测）**：`npm run typecheck` 三份 tsconfig 全清；`npm test` **177 文件 / 2,851 例**全绿（v6.63.2 基线 175/2,843，+2 文件 / +8 例）；`npm run build` 通过（`index-DBY05skM.js` 717.48 kB / gzip 226.60 kB）；code-review-skill 复查一处并已修（SideOps 付费/免费二分补 `releaseFee <= 0` 守卫——异常数据下不再误报「本次解约免费」，服务端实际会 409）。判级 **patch**（零迁移、零新端点、零后端改动；金额真源仍是服务端提交实算与回执）。测试计划 `docs/test-plans/v6.63.3-bypass-fee-preview.md`。

**明确不做**：续约面板的费用预览（用户没要，另议）；SideOps 组件级挂载测试（hooks 依赖多、无现成先例，以派生函数单测 + DeskTab 组件测试 + 手工验收替代）。

## v6.63.2 · 海捞单直签训练营按 5m 违约金重算签入费（2026-10-31）

**状态**：已上线（2026-10-31）。push `b043e27..d5f9224` → CF Workers Builds 自动部署，生效 Version **`a8940315-d4d2-481c-9875-33397b568443`** @2026-10-31T05:10:47Z；零迁移，生产库无变更。

**缘起**：owner 两条裁决（2026-10-31）——「海捞直接签训练营合同的，要检查海捞给的违约金是否小于 5，如果少，要按 5 违约金补收海捞费用差值」+「如果超过了 5 违约金也要退款」。症结是签入费与合同形态的时点错位：海捞签入费在**审核通过**时按「提交的违约金 × 30%」收（4.4.3），而「直签训练营」（4.3.4(1)，条款固定 0.75m / 5m）是**过审之后**在谈判里才选的——提交 2m 违约金能花 0.6m 白拿一份 5m 训练营合同；反过来提交 8m 后转训练营，2.4m 又收多了。

**交付**：
- `src/core/bypass-rules.ts`：新增 `freeAgentFeeGap(paidFee, contractRc)`，返回 `freeAgentFee(contractRc) − paidFee`（正=补收、负=退款、0=不动），前后端同源。
- `src/worker/negotiations.ts`：新增 `adjustTraineeSignFee(env, transfer, clubId, actor)`，在 `chooseTrainee` 里 `settleActiveSession` 之前调用——只认 `type='free_agent'`；补收先过 `availableBalance`（含预期收入额度）预检，不足 409 且不落任何账；一个 `db.batch` 里写 `ledgerMovement`（`free_agent_fee_topup` / `free_agent_fee_refund`）+ 守卫版 `UPDATE transfers SET extra_fee = 1.5` + 审计（`bypass_fee_topup` / `bypass_fee_refund`，`after.reason='trainee_rc_floor'`）；账本那句 changes=0 即 409，不留「补收没落账却成约」的窗口。补收的资金守卫与 `availableBalance` 同公式（余额 − 在途冻结 + 预期收入额度 ≥ 差额），对**批前**状态求值；退款是入账，只守单据仍 `signing`。
- `web/src/pages/market/desk/NegotiationsSection.tsx`：`OfferStep` 里算 `traineeFeeGap`，按钮下明示「会补收 / 会退回 Xm（签入费合计 1.5m）」；删掉此前误挂在 `SessionCard` 的同名变量（typecheck 报未使用 + 子组件作用域报错）。

**验收（实测）**：`npm run typecheck` 三份 tsconfig 全清；`npm test` **175 文件 / 2,843 例**全绿（v6.63.1 基线 175/2,837）；`npm run build` 通过；code-review-skill 复查无阻断项（两处非阻断：退款分支仍会构造一次用不到的 `creditLineGuard`——纯字符串拼接、无查询；差额结算与成约不是同一事务，中途中断时重试即可自愈，因为差额已归零）。判级 **patch**（零迁移、零新端点、无存储形状变更）。测试计划 `docs/test-plans/v6.63.2-trainee-sign-fee-gap.md`。

**已知边界**：只有训练营这一条路会改合同违约金而不动 `transfers.fee`；明标常规工资谈判成约仍按提交价收费，签入费不重算（设计如此）。差额结算排在成约之前，若 `settleActiveSession` 因基础设施错误失败，教练重试即可（差额已归零、不会二次扣款）。

## v6.63.1 · 海捞暗标截止后的收标态收口 + 同额落败文案（2026-10-31）

**状态**：已上线（2026-10-31）。

**缘起**：v6.60.6 修好暗标读接口后，v6.50.0 遗留的两处「截止之后」口径问题在 S9W2 暗标截止（北京时间 10-31 12:30）前暴露：`useSeaPhase` 没有轮询，而 `sealed→closing`（到点）与 `closing→open`（开标）都只有服务端知道 ⇒ 截止后页面停在「收标中 00:00」、开标后也不自愈；`SideOps` 的 `sealedPhase` 只认 `'sealed'` ⇒ 截止后按钮回落成「海捞签入」，点了必 409 `sea_sealed_phase`（后端自 v6.50.0 起就拦）；海捞页把 `closing` 当 `sealed` 渲染 ⇒ 撤回按钮露在截止后，点了必 409 `sea_deadline_passed`。

**交付**：
- `web/src/lib/queries.ts`：`useSeaPhase` 加 `refetchInterval`，仅在 `sealed`/`closing` 态每 30 秒拉一次（`SEA_PHASE_POLL_MS`）；`open`/`off`/`none` 不轮询。
- `web/src/pages/market/MarketFreePage.tsx`：早退守卫后取 `closing`；横幅「暗标段已截止，等待开标」；提示条拆三段（closing 段说明出标与撤回已关闭、每 30 秒自动刷）；「我的出标」在 closing 时徽标改「已截止」、撤回按钮隐藏。
- `web/src/pages/player/SideOps.tsx`：新增 `sealedClosing`；closing 时按钮只留禁用态「收标已截止 · 等待开标」（不再回落「海捞签入」）、密封标面板的出标/改标/撤回一并禁用并给等待提示、底部状态文案改「（收标已截止，等待开标）」。
- `src/worker/notify.ts`：`sea_sealed_lost` 的 `outbid` 分支改「被别人以同额但更早、或更高的密封标拿下」，与 `openSeaBatch` 的 `new_release_fee DESC, submitted_at ASC, id ASC` 排序口径一致。

**验收（实测）**：`npm run typecheck` 三份 tsconfig 全清；`npm test` **175 文件 / 2837 例**全绿（v6.63.0 基线 175/2836，+1 例 = 同额落败文案断言）；`npm run build` 通过；code-review-skill 复查后去掉一处冗余（closing 徽标重复指定 `sky`，`sealed` 本就是 sky）。判级 **patch**（纯展示 + 文案 + 前端轮询，无规则/存储/契约变更，零迁移）。

**已知边界（未修，留待后续）**：暗标段**开始**那一刻（`unrestricted`/`not_started` → `sealed`）仍无轮询，页面不会自动冒出暗标入口，需手动刷新——客户端拿不到开段时刻，属 v6.50.0 起的既有边界；收标期间每个开着海捞页/球员页的教练每 30 秒一次小查询，量级可忽略。

## v6.63.0 · 徽章 × PlayStyle 全面合并：台账全量派生 + 跨段发放规则 + 位置资格 + 可逆抑制（2026-10-31）

**状态**：**已上线（2026-10-31）**——迁移 `0086` 于 push 前 apply 生产（`Executed 5 commands in 303.32ms`，只读核验与全表对账见顶部摘要段：247/557 终态正确、silver_drift=0 / gold_drift=0）；push `56d00fd..f412485`（7 个提交 = 5 枚收口 + `1f252a5` 类型补字段 + `f412485` 版本号 bump 订正）→ CF Workers Builds 两轮部署，生效 Version **`310624e6-1cae-4ad8-8f1e-e0e03a95c175`** @2026-10-31T04:10:31Z；上线探针全过（`?ps=` 抑制/发放命中、合并清单、统一排序、版本串 6.63.0，详见顶部摘要段）。**生产迁移现状：已到 `0086`**。

**缘起与体检结论**（2026-10-30）：「徽章」=「发放所得的 PlayStyle」，同一域概念被拆成三份存储、两套名字——`game_attrs.PSID1-15`（FC 源快照）、`players.badges_silver/gold`（台账计数，只数发放）、`player_playstyles`（0031 发放明细）。分裂实证：球员库「徽章」列与「PlayStyle」列互斥各显示半个概念；`?ps=` 筛不到发放；`sort=ps` 与 `sort=badges` 各数一份；球员页头部计数与右翼清单两个口径；商店页签叫「徽章」、下拉叫「选 PlayStyle」。探针事实：明细表 33 行、247/557 两处跨段违规（发放判重只做同段去重的三层同根因）。

**用户裁决**（主体五项 + grilling Q1-Q11，两轮修正定案）：① 方案 A 不动存储、统一读侧出口与术语；②「徽章」列退役并入 PlayStyle；③ `?ps=` 覆盖发放所得；④ 排序统一全量；⑤ 🥇×2 🥈×1 与上限全按「FC 自带 + 发放」总和。Q8/Q9 金顶银 = **可逆抑制**（用户先要求「删除」、后裁定「被顶 FC 银不回归无法接受」——两裁决合成：金在银四口径（展示/计数/筛选/meta）消失、金走银自动回归；发放银真删行、FC 银槽留 game_attrs 原貌，`game_attrs` 零写面）。Q10 位置资格单向（外场挡 GK 项 51-56、GK 可见全部）。Q1 商店保留「徽章」俗称、其余场景改 PlayStyle。

**交付**：
- `src/core/playstyle-rules.ts`（新）：`mergedPlaystyleList`（合并清单：FC 槽 + 明细，含抑制与来源角标）、`fullPlaystyleCounts`、`planPlaystylePicks`（自 fc26.ts 迁入并扩展跨段规则：择银遇金三语境挡；成长择金遇发放银自动替换、FC 银派生抑制；商店/中国计划挡）、`fullCountSql`（SQL 同源表达式）、`PlaystyleSource` 补 `'shop'/'external'`。fc26.ts 加 `PS_GK_BASE_IDS` / `playstyleAllowedForPosition`。
- 写路径五处收口为「明细变更后 `recountBadgeStatements`（SQL 实时算，消除计划-执行窗口竞态）」：成长 levelup / 中国计划、商店买徽章与银升金、转会 china 回收、解约（**不再台账归零**——FC 槽计数保留）、导入（major 四步序：折算 → 同段删重 → 重算；minor 也重算）。
- 读路径：`sort=ps` 与 `sort=badges` 同指台账列和（`BADGES_FULL_EXPR`，走 0036 索引）；`?ps=` 逐银值 `槽命中 AND NOT EXISTS 发放金同基础` + `players.id IN` 物化子查询；列表行恒带 15 槽列与合并清单 `playstyles`；详情端点 `player.playstyles`（合并清单）；meta `playstyles` 改全量（形状不变，tour 零代码自愈）。
- 前端：徽章列退役（COL_DEFS 删行、默认列 `['shortlist','marketValue','ps']`、旧偏好/旧 URL 的 badges 键静默收敛）；ps 列吃合并清单；成长选择器跨段规则 + 「替换银版」标注 + 位置收窄；商店双向互斥（保留徽章措辞）；详情右翼与对比页同吃合并清单 + 来源角标；`BADGE_KIND_LABEL` 与 levelup 通知模板改「金/银 PlayStyle」。
- 迁移 `0086`：247 清洗（删发放银 24，557 零变更）、台账 backfill（与 `fullCountSql` 逐字同源锁）、`DROP INDEX idx_players_sort_ps`、config 清 `badge_cap_silver/gold`。
- 管理端 PATCH 退役 `badgesSilver/badgesGold` 直写（步骤 0 盘点新发现的写点，派生值不可直改）。
- GLOSSARY：PlayStyle 域词条 + 「徽章」限定商店语境 + 全量计数词条；tour 仓 `VERSIONS.md` 第 72 行知会 meta 契约内容语义变更（零代码）。

**验收（实测）**：typecheck 三份全清；vitest **175 文件 / 2836 例**全绿（v6.62.0 基线 174/2831）；e2e **29/29**；变异验证 4 靶全命中（删抑制过滤 3 红 / 删择银遇金挡 1 红 / 删 SQL NOT EXISTS 同源锁+运行时锁 2 红 / 位置资格失效 2 红）；code-review-skill 评审 🔴×1（`?ps=` 金值进发放明细 IN 未剥 +100 → 发放金永不命中）已修 + 补端到端锁。测试计划 `docs/test-plans/v6.63.0-playstyle-merge.md`。

**已知后果与边界**：台账语义变更波及所有 `badgesSilver/Gold` 消费方（前端四处、跨仓零消费已证）；中国计划名额按现存 `source='china'` 行数计（被成长金顶掉的 china 银释放名额）；被抑制的 FC 银槽物理上仍被 FC 数据占用（抑制不释放槽位）；历史通知/审计里的「徽章」字样不回改。

计划 `memory/plan-v6.63.0-playstyle-merge.md`（版本号自 v6.62.0 顺延，开工时订正）。

## v6.62.0 · 普通续约免费机会：每合同一次免费改违约金（2026-10-31）

**状态**：**已上线（2026-10-31）**——push `6141102..4cd2d52`（分支 `feat/v6.62.0-renewal-free` → `main`，6 个提交：`eb42144` v6.61.0 docs 存稿 + `7381a2c` 后端+迁移+测试 / `b9b0bf8` 前端 / `fdcb4f6` 评审修复 / `c1be7ba` docs 收口 / `4cd2d52` 海捞复签守护用例补提交），CF Workers Builds 自动部署 Version **`dbc4564d-09d6-47f9-809b-f722159113c5`** @2026-10-31T00:37:29Z；迁移 `0085` 已于 push 前 apply（`Executed 2 commands in 2.67ms`）。判级 minor。上线探针（只读）：生产 `contracts` 517 行 `SUM(free_rc_change_used)=0`（零回填口径正确）、`d1_migrations` 末条 `0085`、`/api/health` 200、线上首页资产 `index-O44TeQIk.js` 与本地 6.62.0 构建同名；TC-P-02/03（首张免费单 apply 后回读、UI 截图）待真实使用后按测试计划核对。**上线后裁决（同日 02:08Z 追加，owner：停审单也要免费）**：兼容口径从「evidence 缺字段按非免费」反转为**按免费兜底**——判定从 `=== true` 放宽为 `!== false`（审核侧 `bypass.approveTransferDeal` 免 30% + 成约侧 `transfers.completeTransfer` amendment 分支 pending 免费 NULL，两处同改）。依据：0085 零回填 DEFAULT 0 ⇒ 旧在途单提交时机会必然未消耗，兜底免费零不公；显式 `false`（used=1 提交的新单）仍收费。三权益闭环：免 30%、保护期不收口、apply 同批消耗（不会白拿两次）。**零迁移零数据批**——停审单此时尚无 pending 行（审核通过开谈判成约时才写），代码兜底即全闭环。TC-RF-10 反转为全链路免费断言，双变异验证（两处各自改回旧判定恰好只红对应段）。生产在途 9 张（探针实测），push `4cd2d52..56d00fd` 随发布线上线（Version `d759a4f8-9450-4bcc-8785-88f56f4f1c0b` @02:08:59Z，纯后端 fix、线上资产同 `index-O44TeQIk.js`）。

**发布轮工程插曲**：① M-02b 海捞复签守护用例曾漏提交（变异时临时写入跑过），发布前补提交 `4cd2d52` 并重跑变异恰红；② 另一会话从 `c1be7ba` 切出 `feat/v6.63.0-playstyle-merge` 并在同一工作区开发（12 源文件 + 6 测试未提交），兜底 fix 的 hunk 曾与其在 `transfers.ts` 共存——按 hunk 撤/恢复分离提交，fix 单独成 commit `8bcbe34`；③ 工作区被污染无法直接证明发布树全绿，用独立 worktree（junction 复用 node_modules）干净验证：typecheck 三份清 + 2,814 例绿 + 2 例 CRLF checkout 伪影（worktree 行尾转换致跨行 `toContain` 失配，主仓 LF 工作区对照 98 例全绿证实）；④ 发布后另一会话把 v6.63.0 前两个提交（含迁移 0086，**待单独授权低峰 apply**）基于 `56d00fd` 续提交——发布线成为其祖先，push fast-forward 互不干扰。

计划 `memory/plan-v6.62.0-renewal-free.md`、测试计划 `docs/test-plans/v6.62.0-renewal-free.md`。

**裁决**（owner m04060 rev4 登记 → rev22 拍板转正，设计稿 §5.6 定稿）：每份合同一次免费改违约金续约，`free_rc_change_used=0` 时下一张续约单**自动**走免费通道——不设经理勾选（保护期延续对俱乐部纯收益，自动不亏）；30% 差额维持**审核通过时扣**（现行流程无独立「接受」时刻，豁免真落点在 `approveTransferDeal` 读 evidence）；**降价同消耗**（免费通道的实质权益是「不收口保护期」，与方向无关——否则「降价白嫖保护期→提价又免费」两次白嫖）；**匹配不刷新**（同「同队改 RC 不算转会」口径，换队照刷）。grilling Q1 收口定稿：续约按 4.4.6 收口保护期，**免费续约是唯一保留保护期的续约**（rev21「重建保护期」叙事作废，否决理由留档设计稿）。

**交付**

- 迁移 `0085`：`contracts` 加 `free_rc_change_used INTEGER NOT NULL DEFAULT 0`（零回填=历史合同全是「还没用过」）；`tests/d1.ts` MIGRATION_FILES 追加。
- 提交侧 `createRcChange`：读列判 `isFree` → `changeFee=0`（余额预检自动跳过）→ evidence/payload 带 `freeRcChange`。
- 审核侧 `approveTransferDeal` case 'rc_change'：evidence `freeRcChange===true` 跳过 `chargeBypassFee`（无流水无审计）；缺字段的历史在途单按非免费。
- amendment 分支（`transfers.ts`）：pending 写 `free_rc_change`；免费时 `protection_ticks_new=NULL`（apply 侧 COALESCE 接住=该项不变）、非免费维持 `=baseTicks`（收口）。
- apply 侧 `applyPendingContractChanges`：免费行同批 `UPDATE contracts SET free_rc_change_used=1`（CASE 内联在 contracts 同一句 UPDATE，天然同批同守卫；demand 行该列恒 0=闹涨薪不消耗）。
- 刷新四路：换队 UPDATE（含 B 买回）、买回桥接两态、海捞 upsert、无归属新签 upsert——全归 0；match 与 A 分支不碰（A 用合同行现值）。
- UI：squad 端点下发 `freeRcAvailable`；DeskTab 续约入口/提交回执按免费态与方向分支；ContractDualView「本次免费」徽标；顺带订正旧保护期口径文案。

**验收**：typecheck 三份全清；vitest **174 文件 / 2,816 例全绿**（v6.61.0 基线 173/2,798，净 +1 文件 / +18 例：新 `tests/free-rc-change.test.ts` 15 例 + ContractDualView 1 例 + DeskTab 2 例）；build 6.62.0；e2e 29/29；本地迁移 0085 落表（幂等轨道）。**变异验证三靶恰红**（按将来最可能重构方式）：审核侧改回无条件 `rcChangeFee` 重算 → TC-RF-01/07 红（免费单被扣款）；换队 UPDATE 与 upsert 漏归 0 → TC-RF-04/A 分支红（残留 used=1）；apply 漏置 1 → TC-RF-01/03 红（免费永不消耗）。**评审（code-review-skill）**：无 🔴；🟡×2 已修（免费降价回执误写「提价不收差额」→ 按方向分支；迁移回滚注释「丢列回到已用」写反 → 订正为「重加列=全员机会重发，重放需知情」）。

**已知边界（登记不改）**：`registration.ts` 的 `freeRcAvailable` 对训练营合同也为 true，但前端续约下拉只收 `contractType==='formal'`，无暴露面；免费通道不改变 RC 边界 / 同窗一次 / `renewalRaise` 谈判基准（TC-RF-11 锁）；「假意接受、旧价卖人」套利按 §5.7 既定登记维持。

## v6.61.0 · 属性成长加成：34 项 = min(99, 初始 + delta) + S9 属性回写批（2026-10-30）

**状态**：**已上线（2026-10-30）**——push `d5889d0..0cde538`（分支 `feat/v6.61.0-attr-growth` → `main`，7 个提交含 v6.60.10-11 的 docs 存稿），CF Workers Builds 自动部署 Version **`bc3c082e-4abe-4df1-ae55-ac0b21d65624`** @2026-10-30T17:17:35Z；迁移 `0084` 已于 push 前 apply（`Executed 2 commands`，config 行 `growth_attr_bonus='1'` 在场）。判级 minor。上线顺序按既定口径：**回写批（用户确认后 6 片落库 + verify 0 差异 + 代际键 1288）→ 0084 apply → push → 代际键再 bump 1289（作废旧代码在 1288 下算出的未加成 L2）→ 生产探针**。**同产物换版**：上线记录提交 `6141102` 随「发布」指令 push（`0cde538..6141102`，2026-10-30T17:47:49Z）再触发一次部署 Version **`b1e14c5a-32d4-433b-ab2c-635f150d5834`**——纯文档提交，线上资产仍 `index-o4xq99j1.js`、health 200、加成探针复验 86 ⇒ **生产最新 Version 以后者为准**。计划 `memory/plan-v6.61.0-growth-attr-bonus.md`、交接 `memory/handoff-v6.61.0-growth-attr-bonus.md`、测试计划 `docs/test-plans/v6.61.0-attr-growth.md`。

**口径**：`delta = max(0, ca − COALESCE(base_ca, ca))`（ROADMAP 既定「涨幅」，不另造字段）、`显示属性 = min(99, 初始属性 + delta)`，只作用于 34 项细分属性（`FC26_GAME_ATTR_COLUMNS` sprintspeed 起切片，含 5 门将键）；缺键/空值透传 null 不造值；`view=initial` 的 caExpr 恒等于 `COALESCE(base_ca, ca)` ⇒ delta 自然归 0；开关 `growth_attr_bonus`（默认 '1'，'0'=三处全回源值）；页面不加「含成长」标注（用户裁决「玩家知道」）。属性表达式全仓只有一份 helper `src/core/growth-attrs.ts`（`growthDelta` / `buffedValue` / `buffedAttrs` / `growthDeltaSql` / `attrValueSql`），列表、区间筛选、属性排序、详情、meta、导出共用。

**交付**

- **任务 1（回写批，本地部分已完、写库等确认）** `scripts/prod-20261025-s9-attr-rewind/`：`gen-rewind-sql.ts` 读 FC26db xlsx（`E:/Downloads/FC26db20251217_fixed.xlsx` Base sheet，平台 v0.2.0 导入源）+ S9 两份 sql 解析出「谁改了哪些键、S9 写入值」，产出 `sql/01-06-rewind.sql`（6 片 / **254 人 / 2,336 键**，每片 ≤50 人，每键一条 `json_extract = S9写入值` 守卫，重放 changes=0）；`rewind-report.md` 含逐人逐键 2,336 行表与分片 sha256。**只读预检两轮全绿**（15:47 宽口径、16:26 严格 typeof 口径）：players 缺行 0 / 守卫键不匹配 0。回滚 = S9 `abilities-update-0{1,2}.sql` 原样重放；S9 的 `rollback/` 在回写后作废。`.gitignore` 忽略本批 `sql/`。
- **任务 2（核心纯函数）** `src/core/growth-attrs.ts` + `tests/growth-attrs.test.ts`（20 例）：delta 边界 / 缺键透传 / 字符串 / 钳 99 / 门将键 / 开关 / SQL 表达式逐字锁。SQL 侧取值 `MIN(99, json_extract + 0 + MAX(0, COALESCE(caExpr,0) − COALESCE(base_ca, ca, 0)))`——标量 min 任一参 NULL 即 NULL ⇒ 缺键透传（替换掉旧 `COALESCE(...+0,0)` 会把缺键当 0、套 delta 就造值的缺陷）；delta 片段两侧 COALESCE 兜住 ca NULL 行。
- **任务 3（开关）** `src/core/config.ts` 注册表 88→89 + 默认 `growth_attr_bonus: '1'`；迁移 `0084_growth_attr_bonus.sql`（INSERT … ON CONFLICT DO NOTHING，照抄 0060 形态）；`tests/d1.ts` MIGRATION_FILES 追加。
- **任务 4（后端）** `src/worker/routes/players.ts`：`buildViewExprs` 出 `deltaSql`（随视图口径，开关关 = '0'）；attr 取值 / `attr_min·max` 区间 / `sort=attr:*` 排序（`COALESCE(…,0)` 保 keyset）三处共用 `attrValueSql`；详情 `gameAttrs` 跑 `buffedAttrs(parsed, growthDelta(ca, base_ca, 开关))`；`/players/meta` 的 attrs 整包加成（SELECT 补 `ca`/`base_ca`，height 不在 34 项内永原样）；**缓存键带开关**：列表 `players:<canonicalQuery>:b{0|1}`、meta `players:meta:<ids>:b{0|1}`（开关切换后 TTL 内不再吐旧口径；roster/count 不依赖开关不加后缀）；路由读一次开关传进 `listPlayers`，键后缀与载荷口径同一次读。老缺陷顺带修正：attr 筛选/取值缺键从「0」改回「null」。
- **任务 5（导出）** `scripts/prod-20261011-s10-export-squad/gen-export.ts`：`DbPlayer`+SELECT 补 `base_ca`；`ATTR34` 改从 growth-attrs 引；`at()` 内部走 `buffedValue`（只有 ATTR34 命中的键加成，PosID/naID/height/weight 复用同口不加成）；`Snapshot.attrBonusEnabled` 随快照落盘（`--verify`/`--diff-prev` 离线复算用快照那份，`--source` 重跑不连库）；`--verify` 新增 34 列逐行 `0 ≤ v ≤ 99` 越界断言；`--diff-prev` B 数值段注明「34 项含平台成长加成」；**旧快照必须重跑**（无 `base_ca` ⇒ delta 0 = 不加成）。
- **任务 6（前端）**：零逻辑改动，详情/列表加成后下发自动跟随；前端无自算 delta（grep 证）。
- 复审（code-review-skill + 独立 agent 复核）：无 🔴；🟡×3 已修（开关单请求双读→键与载荷同源；预检口径改严格 typeof 与 SQL 守卫一致；parseS9 非白名单键从静默跳过改为显式告警 + PSID/RoleID 豁免），🟢 注记 2 处（JS/SQL 异形值分歧按不可达、导出开关字符串口径）。

**验收**：typecheck 三份全清；vitest **173 文件 / 2,798 例全绿**（v6.60.11 基线 172/2,770；新增 `tests/growth-attrs.test.ts` 20 例、`players-library.test.ts` v6.61.0 describe 8 例，config 计数 3 处改 89）；build 6.61.0 成功；导出脚本本地 dry-run 通过。

**上线记录（2026-10-30 探针实测，样本来自生产只读 SELECT）**

- **回写批**：见 `scripts/prod-20261025-s9-attr-rewind/README.md` 留痕节（6 片 254 人 / rows_written 1,016 / 重放幂等 / verify 2,336 键差异 0 / 抽 5 人全 ✓ / 代际键 1287→1288）。
- **线上资产**：`index-o4xq99j1.js` 与本地 6.61.0 构建同名同版本串；`/api/health` 200。
- **三方一致（样本 delta 13 / 8 / 3 / 0）**：fc 73885（fin 初始 73，+13）→ 列表 `attrValue` **86** == 详情 `gameAttrs.finishing` **86** == 导出 xlsx 单元格 **86**；fc 260592（81+8）→ **89** 三方一致；fc 239085（fin 初始 96，+3）→ **99 撞顶封住**，三方一致；fc 231443（delta 0）→ **90** 三方一致。`overallrating` 列均为现值 CA（94/85/90）不受加成影响。
- **门将键加成**：73885 `gkreflexes` 初始 7 → 详情 **20**（7+13）；非 34 项键原样（`height` 185、`CA` 键 72 不动；响应 `ca` 字段恒现值 85）。
- **初始视图**：`?view=initial&attr=finishing&fc_id=73885` → **73**（不加成，delta 自然归 0 验证成立）。
- **meta 契约**：`/api/players/meta?fcIds=73885` → `attrs.finishing` 86、`height` 185 原样。
- **开关双向实测**：config 置 '0'（等 60s isolate memo 过期）→ 列表 / 详情 / meta 三处同时回源值（73 / 96 / 73）；置回 '1' 后恢复 86 / 86。config 行终态 '1'。
- **tour 仓 meta 契约**：赛事仓 `worker/lib/clubMeta.ts` 把 meta 镜像进 `player_meta`（整点 cron）→ `coach.ts` 名册属性行**纯展示**消费，PSID 徽章键与 height 均不在 34 项内、契约形状未变 ⇒ **tour 侧无需发版**，下个整点 meta 同步自动吃到加成值（已核实 2026-10-30）。
- **未跑**：本地 e2e——wrangler dev 本轮环境性挂起（TCP 可连、零请求日志、`/api/health` 同样无响应，重搭仍复现；属运行时层问题，与路由代码无关——health 不经过本轮任何改动路径）。本增量前端零逻辑改动，回归依据以 2,798 单测 + 生产探针为准；e2e 待环境恢复后按测试计划补跑。

## v6.60.11 · 兼任本队教练的管理账号能自己选成长方案（2026-10-30）

**状态**：**已上线（2026-10-30）**——与 v6.60.10 同趟 push `81d9926..d5889d0`（分支 `fix/v6.60.5-forced-fc-growth-perm` → `main`），CF Workers Builds 自动部署 Version `4002b34f-389f-4443-87ce-908f332906be` @2026-10-30T13:33:05.580Z；无迁移、无 schema 变更。判级 patch。起因：用户「我作为超管和里昂教练，怎么不能选我队人的成长方案？」。

**交付**

- `src/worker/routes/growth.ts`：`POST /api/growth/levelup/:playerId` 与 `POST /api/growth/china-playstyles/:playerId` 的闸去掉 `user.role === 'admin' ||`，只按认证中心绑定判（`getBoundClub(user).id === player.club_id`）。没绑队的纯管理账号仍 403，「管理组不能代办」不变；兼任本队教练的管理账号不再被角色一票否决。
- `web/src/pages/Player.tsx`：`GrowthBlock` 的 `canManage` 由 `user?.role === 'coach' && isMine` 改成 `isCoach && isMine`（`isCoach` = 教练或管理组），与服务端同口径。
- 测试：`tests/growth.test.ts` +1 例（管理账号绑定到球员所属俱乐部 → 200 且 CA 78→79；绑别队 → 403）；`web/src/pages/Player.test.tsx` 的 TC-GROWTH-PERM-03 改判「兼任本队教练的管理账号能选方案/发徽章」、新增 TC-GROWTH-PERM-04「绑的不是这支队时仍只读」。
- 同轮生产数据：`config.squad_min` 19 → 20（脚本 `scripts/prod-20261030-squad-limits-revert/04-squad-min-20.sql`）。

**验收**：typecheck 三份全清；vitest **172 文件 / 2770 例全绿**。

**遗留**：无。上线回读：入口资产 `index-DNEanvbb.js` + `index-zWdqEd9v.css`（与本地构建同哈希）、`/api/health` 三项全 ok、`/api/market/listings` 24 条且强拍 id 19/18/17 在位次 1–3、`config` 四项 `squad_min=20 / squad_max=30 / trainee_max=7 / growthPa87=6`。

## v6.60.10 · 强制挂牌在转会区置顶、卡头「强拍」徽标（2026-10-30）

**状态**：**已上线（2026-10-30）**——与 v6.60.11 同趟 push `81d9926..d5889d0`（分支 `fix/v6.60.5-forced-fc-growth-perm` → `main`），CF Workers Builds 自动部署 Version `4002b34f-389f-4443-87ce-908f332906be` @2026-10-30T13:33:05.580Z；无迁移、无 schema 变更。判级 patch。起因：用户「发布，随后做“强制挂牌在转会区始终排在最前”」，同轮追加「＜87 且 PA≥87 且未练满可成长改回6个，一线队改回30人上限，训练营改回7人上限」。

**交付**

- `src/worker/routes/market.ts`：卡柜排序 `ORDER BY l.id DESC` → `ORDER BY CASE l.type WHEN 'forced' THEN 0 ELSE 1 END, l.id DESC LIMIT 50`，强拍单恒在当页最前、同档内仍按新旧倒序；仍是一条语句。已核全仓无 `cursor` 消费方（`useBoard` / `usePlayerListing` / 管理端市场页都是单次取）。
- `web/src/pages/market/MarketBoardPage.tsx`：卡头 `.badge-stack` 补红色「强拍」徽标（`type === 'forced'`），排在激活徽标之前；浮层与卡头共用的 `listingBadge()` 不动，forced 单在浮层里仍按竞价状态显示。
- 测试：新增 `tests/market-listing-order.test.ts` 3 例（混排取序 / 强拍 id 更小仍置顶 / `status=all` 同口径）；`MarketCard.test.tsx` +1 例锁强拍徽标三态。
- 同轮生产数据（无代码变更）：生产 `config` 回调 `squad_max` 32→30、`trainee_max` 8→7、`ca_pa_limits` 顶级 `growthPa87` 7→6（次级本就是 6）；代码默认值本就是 30/7/6（`src/core/config.ts:125-130`、`src/core/squad-rules.ts:18-19`），故只改数据。SQL 与回滚见 `scripts/prod-20261030-squad-limits-revert/`；`CONFIG_TTL_MS = 60_000`，一分钟内全边缘生效。

**验收**：typecheck 三份全清；vitest **172 文件 / 2768 例全绿**；build `index-16jJxkri.js` 714.95 kB / gzip 225.72 kB、CSS `index-zWdqEd9v.css`（与 v6.60.9 同哈希）。

**遗留**：无。上线回读：`/api/market/listings` 24 条在售，类型序列前三为 `forced,forced,forced`（id 19/18/17），其后按 id 降序；卡头徽标随资产 `index-DNEanvbb.js` 上线。

## v6.60.9 · 挂牌卡窄屏 CA/PA 挪到价格三行右边（2026-10-30）

**状态**：**已上线（2026-10-30）**——push `2cf8df6..81d9926`（分支 `fix/v6.60.5-forced-fc-growth-perm` → `main`，同趟带上 v6.60.8 的上线记录 `b1d1c46`），CF Workers Builds 自动部署 Version `1d276ba6-462f-44e7-b3af-6c32c29f1874` @2026-10-30T13:00:23.546Z；无迁移、无 schema 变更。判级 patch。起因：用户「挂牌卡窄屏把CAPA模块放在挂牌价当前最高出价次数的右边，以节省纵向空间」。

**交付**

- `web/src/pages/market/MarketBoardPage.tsx`：`.mkt-rail`（CA/PA）与 `.mkt-rows`（挂牌价 / 当前最高 / 出价次数）包进新容器 `.mkt-card-mid`；桌面排布与 DOM 顺序都不动，换位只走 CSS。
- `web/src/styles.css`：`.mkt-card-mid` 基规则竖排；`@media (max-width: 760px)` 里翻 `row`、`.mkt-rail{order:1;flex:0 0 auto}` 换到右侧、`.mkt-rows{flex:1 1 auto;min-width:0}` 吃左侧，rail 的左边框当分隔线。真机几何：375 卡片高 258 → 191.4（省 66px）；320 行宽 142px、无行内溢出、文档零横向溢出；1440 仍竖排。
- 测试：`MarketCard.test.tsx` +1 例锁容器与 DOM 顺序；新增 `tests/market-card-narrow-layout.test.ts` 3 例（基规则 / ≤760 块三条声明 / JSX 归属）。

**验收**：typecheck 三份全清；vitest **171 文件 / 2764 例全绿**；build `index-BNmzvrwg.js` 714.95 kB / gzip 225.71 kB（原始 714,946 B）、CSS `index-zWdqEd9v.css`；e2e **29/29**（首轮 ⑫ 超时误报，单跑通过、全量重跑全绿）。

**上线回读**：线上入口资产 `index-BNmzvrwg.js` ＋ `index-zWdqEd9v.css`（与本地构建同哈希）；`/api/health` 200；`/api/market/listings` 200。

## v6.60.8 · 挂牌卡队徽与领先买家、浮层首开、CA/PA 配色（2026-10-30）

**状态**：**已上线（2026-10-30）**——push `cf9b74b..2cf8df6`（分支 `fix/v6.60.5-forced-fc-growth-perm` → `main`，与 v6.60.7 同一趟推送），CF Workers Builds 自动部署 Version `7fb2d985-7dfd-435e-857f-225b14305387` @2026-10-30T11:58:58.619Z；无迁移、无 schema 变更。判级 patch。起因：用户「修复转会区卡片队徽显示回退到色块+首字的问题；修复剩余时间右边显示的不是当前领先买家的问题」，随后追加「点击挂牌卡浮层首次开启慢」「挂牌卡的 CA/PA 要对齐五档配色方案」。

**交付**

- `web/src/pages/market/MarketBoardPage.tsx`：卡头/卡脚的 `TeamLogo` 此前没传 `logoKey`，一律回落成「队名哈希色块 + 首字」。改用 `useClubsList()`（`/api/clubs`，服务端 clubs scope 缓存 24h）折 `club_id → logoKey` 映射，`logoOf(clubId)` 下传卡片与浮层；`MarketCard` 新增可选 `logoOf`，浮层 `MarketListingOverlay` 新增可选 `logoOf`（壳与 `OverlayBody` 两层都传，「卖方」行随之出真徽）。真源仍是比赛系统 `team.logo_key`，`clubs.logo_key` 休眠列不读不写；`/market/listings` 这个无 `cachedJson`、公开限流 60 req/60s/IP 的热端点不加读。
- 卡脚右侧（`.mkt-card-foot`）由卖方改成当前领先买家：`领先` 标签（新类 `.mkt-tn-lab`）+ 买家队徽 + 队名，无人出价给「无人领先」（`.mkt-tn.mkt-tn-none`）；卖方身份由卡头承担。与浮层「当前最高」行、`SideOps` 同口径。
- 浮层首开提速：`web/src/lib/queries.ts` 提出 `listingDetailQuery(id)` 供 `useListingDetail` 与新的 `useListingPrefetch()` 共用 key/URL；卡片 `onPointerEnter` / `onPointerDown` / `onFocus` 预取详情（沿用全局 30s staleTime，命中不白重取）。`src/worker/routes/market.ts` 详情端点把 `MAX(amount)` 与 `market_bid_paused` 两条串行 `await` 并进首个 `Promise.all`，从四趟 D1 往返降到两趟（`nextMinBid` 口径与 404 行为不变）。
- `web/src/styles.css`：`.mkt-rail-num` 的 `color: var(--ink)` 与 `.attr-*` 同特异性且后定义，把 CA/PA 档位色压成墨色。按 `.sqc-v.attr-*` 既有写法补 `.mkt-rail-num.attr-bad|weak|mid|solid|good` 五条覆盖，无值占位仍走 `--ink`。
- 测试：`web/src/pages/market/MarketCard.test.tsx` 卡脚口径改写 + 「卡脚领先买家」4 例 + 「详情预取」1 例（共 12 例）；新增 `tests/market-card-attr-tone.test.ts` 2 例，文本级锁住五档覆盖规则存在且排在 `.mkt-rail-num` 基规则之后。

**验收**：typecheck 三份全清；vitest **170 文件 / 2760 例全绿**；build `index-BLrSp8W9.js` 714.95 kB / gzip 225.71 kB（原始 714,946 B）；e2e **29/29**（本地 wrangler 8791 读构建产物）。

**上线回读**：线上入口 `index-BLrSp8W9.js`（与本地构建同哈希）+ `index-Cn8Mlo9O.css`（含 `.mkt-rail-num.attr-good`、`.mkt-tn-lab`），页脚版本 6.60.8；`/api/health` 三项全 ok；`/api/clubs` 200 且 20 支球队 `logoKey` 全非空（队徽出真图的前置）；`/api/market/listings` 200、`/api/market/listings/999999` 仍 404（详情端点并行化后 404 行为不变）。

## v6.60.7 · CPU 队球员可强制拍卖，成交款销毁（2026-10-30）

**状态**：**未上线**——分支 `fix/v6.60.5-forced-fc-growth-perm`，HEAD 为 v6.60.6 文档提交，CPU 改动待提交；无迁移、无 schema 变更。判级 patch。起因：用户「CPU 队球员不参与强制拍卖改掉，可以参与，跟自由身一样」。

**交付**

- `src/worker/bypass.ts`：`inspectForcedAuction` 删除 CPU 队 400 门将，CPU 球员正常出预检与建单；`approveTransferDeal` 对 `from_club_id === null` 或卖方 `is_cpu=1` 的强制拍卖统一按成交价固定 F、跳过 RC 第一步直接谈工资。
- `src/worker/transfers.ts`：owner 查询带 `clubs.is_cpu`；`saleFromClubId` 对 CPU 卖方置空（买方照付、成交款销毁、无卖方流水与税），`moveFromClubId` 仍保留 CPU 队以便把球员摘出；中国徽章回收 / 合同快照 / 需求清理按 `moveFrom` 判断。
- `src/worker/market-settle.ts`：CPU 卖方无人出价不收下架费、不写 `delist_fee`、不造 `forced_no_bid` 解约单，球员留在 CPU 队；普通挂牌与有归属强拍不变。
- `tests/forced-auction.test.ts`：CPU 预检改可挂；原 CPU 400 用例改为「CPU 成交（买方付 6、CPU 零流水、无 transfer_out/tax、球员归买方、新合同 release_fee=6）」与「CPU 无人出价（不下架费/不造解约单/球员留 CPU normal）」。

**验收**：typecheck 三份全清；vitest **169 文件 / 2754 例全绿**；build `index-CO-4PJe-.js` 714.95 kB / gzip 225.70 kB（原始 714,946 B）；e2e **29/29**（本地 wrangler 8791 读构建产物）。

**遗留**：发布需用户明确下令；跨仓通知模板白名单确认不在本版本范围。

## v6.60.6 · 单据详情路由抢占暗标读接口（2026-10-30）

**状态**：**已上线（2026-10-30）**——push `2e1692f..cf9b74b`（分支 `fix/v6.60.5-forced-fc-growth-perm`），CF Workers Builds 自动部署 Version `1742a5c3-11ff-4ed5-b195-13ad24e488c9` @2026-10-30T10:53:51Z；无迁移、无 schema 变更。上线回读：`GET /api/transfers/sea-sealed` 由 400「单据 ID 不对」变 401「未登录」、`GET /api/transfers/999999` 仍 404、`GET /api/transfers/free-agent` 由 400 变 404、`/api/health` 三项全 ok、`/` 200；线上入口资产 `index-DYE0HKG3.js`（本版只改后端，哈希变化来自页脚版本号注入）。判级 patch。起因：用户报「我打开球员页面，显示海捞签入，不是暗标」，随后「发布赶紧」。

**故障机理**：`src/worker/routes/market.ts:1172` 的公开单据详情 `app.get('/transfers/:id')` 随 `marketRoutes` 在 `src/worker/index.ts:77` 先挂、`transfersRoutes` 在 `:80` 后挂，Hono 先命中先赢 ⇒ `GET /api/transfers/sea-sealed` 被当单据 ID，`Number('sea-sealed')` 为 `NaN`，进 `HttpError(400, '单据 ID 不对')`。教练侧 `useSeaPhase`（`web/src/lib/queries.ts:379`，`retry:false`）恒 error ⇒ `SideOps.tsx:205` `sealedPhase` false ⇒ 按钮落到 `:970`「海捞签入」；`MarketFreePage.tsx:61` 因 `data===undefined` 整块不渲染。三个 POST 端点未被抢占，但前端够不到，暗标段当日无法出标。

**交付**

- `src/worker/routes/market.ts:1172`：`app.get('/transfers/:id{[0-9]+}')`，参数限定纯数字，非数字路径交回 `transfersRoutes`；数字单据详情与不存在的 ID（404）行为不变。
- `tests/sea-sealed.test.ts`：`describe('暗标段：阶段与惰性建批')` 首条新增回归用例——`GET /api/transfers/sea-sealed` 必须 200 且 `state==='sealed'`、`batch.id` 对上，同时 `GET /api/transfers/999999` 仍 404。此前该路径只有 POST 覆盖，GET 一律直接调 `loadSeaPhaseView`，所以线上抢占一直没被测试发现。
- 验证：`npx vitest run tests/sea-sealed.test.ts` 29 passed、`npm test` 169 files / 2753 tests 全通过、`npm run typecheck`（三个 tsconfig）无报错。

**生产状态备注**：暗标段首日（窗口 `season=9 / window_seq=2`，时刻表 `transfer_sea_sealed` 两端 absolute，`start_at=2026-10-30T10:35:00.000Z`、`end_at=2026-10-31T04:30:00.000Z`）因批次只由 `loadSeaPhaseView` / `requireOpenBatch` 惰性创建、而读接口被抢占后无人能触发，开段前已用 D1 手工预置批次 `sea_batches.id=1`（`status='sealed'`，`sealed_at=2026-10-30T10:35:27.185Z`，`deadline_at` 与时刻表 `end_at` 逐字符一致），使 `createFreeAgent` 的 `sea_sealed_phase` 明标闸生效。**根因修复后这步手工预置不再需要**；后续版本的待办见「已知问题」：收标期判据应以时刻表为权威源（不依赖批次存在）、管理端补未结算批次兜底、截止后 `closing` 状态的前端回显。

---

## v6.60.5 · 强制拍卖认 FC ID、自由身可挂、期限 X+2；成长入口按归属收口（2026-10-30）

**状态**：**已上线（2026-10-30）**——push `ffbb870..c30a7d0`（分支 `fix/v6.60.5-forced-fc-growth-perm`），CF Workers Builds 自动部署 Version `d5c2a0b1-d9a1-42f8-9ff5-08aa77abd45e` @2026-10-30T10:18:19Z；无迁移、无 schema 变更。生产 `/`、`/players`、`/market`、`/admin/market`、`/api/market/listings`、`/api/players` 全 200，`/api/health` d1/tour_db/kv 全 ok；线上资产 `index-9JmPjVqr.js` 与本地构建一致（714,834 B）。判级 patch。起因：管理端强制拍卖输入球员页 FC ID 报「无归属或不存在」；用户追加「自由身也能强制挂牌，拍卖款销毁」「强拍期限 X 挂 X+2」与「别队教练/管理组能点我的球员成长方案」。

**交付**

- `src/worker/bypass.ts`：`inspectForcedAuction` 平台 ID 优先、回落 `fc_id`；自由身（`club_id IS NULL AND status='free'`）也放行，`findInFlight` 用解析后的平台 id；`createForcedAuction` 首算截止传 `minOffsetDays: 2`，自由身单 `seller_club_id` 留空；`ForcedAuctionReference` 加 `fcId`。自由身成交走 `completeTransfer` 的 `saleFromClubId = null` 分支：买方照付、**成交款销毁**、按成交价新签合同；取消回 `free`，到期无出价不收下架费也不造解约单。
- `src/core/market-rules.ts`：`BidDeadlineInput.minOffsetDays`（默认 1）；`src/worker/routes/market.ts` 创建/出价/列表/详情与 `src/worker/market-settle.ts` 存量回退统一强制拍卖按 2、普通挂牌按 1；列表/详情/我的出价改为 `LEFT JOIN clubs`，自由身卖方展示「自由身」。
- `web/src/pages/admin/MarketPage.tsx`：预检错误可见（去掉静默 catch）、标签/说明改为平台 ID 或 FC ID 且自由身也能强拍；`web/src/lib/api.ts` 同步 `fcId` 与卖方 `id: number | null`。
- `web/src/pages/Player.tsx`：成长方案与中国计划徽章写入口按 `canManage`（仅球员所属俱乐部的教练；管理组也不能代办）显隐，非所属教练（含管理组）只看到说明；服务端 `routes/growth.ts` 无绑定或非所属俱乐部一律 403，管理组不再豁免。

**验收**：typecheck 三份全清；vitest **169 文件 / 2752 例全绿**（`tests/forced-auction.test.ts` 增 FC ID/自由身/X+2、自由身成交与无出价，`tests/market-rules.test.ts` 增 minOffsetDays，`web/src/pages/Player.test.tsx` 增 TC-GROWTH-PERM-01/02/03）；build `index-9JmPjVqr.js` 714.83 kB / gzip 225.69 kB；e2e **29/29**（本地 wrangler 8791 读构建产物）。

**遗留**：上线完成；跨仓通知模板白名单确认不在本版本范围。

## v6.60.4 · 放行即保护期结束（2026-10-30）

**状态**：**已上线（2026-10-30）**——push `51bd43d..4671c36`（分支 `fix/v6.60.3-ca-pa-cap`），CF Workers Builds 自动部署 Version `69aa5509-0f0f-4945-b246-2268d8eb2429` @2026-10-30T08:29:48Z；无迁移、无 API 形状变更。判级 patch。起因：用户口径「放行球员应该是立即结束保护期，不是关窗后」。

**交付**

- `src/worker/demand-ops.ts` `directTrioStatements`：保护期动作由「写 rejection pending 等关窗 apply」改为同批 `UPDATE contracts SET protection_ticks = 0`（挂 OPEN/round/expires 与归属守卫）；rejectDemand、counterDemand 升档、expireDemands 升档三条路径共用。
- `src/worker/transfers.ts` 买回 A 分支：原直拒恢复时不再插入 rejection pending，改为同批把合同保护期置 0（挂 transfer 状态守卫、排在快照恢复之后）；工资/违约金仍原样。
- 文案：`src/worker/notify.ts`、`web/src/pages/market/desk/DemandSection.tsx`、`web/src/pages/player/SideOps.tsx` 全部改「保护期立即结束/已结束」，不再出现「关窗起」。
- 兼容：历史 rejection pending 仍走 `applyPendingContractChanges` 关窗 apply（旧数据不丢）；新操作不再产生 pending。

**验收**：typecheck 三份全清；vitest **169 文件 / 2745 例全绿**（direct/升档：无 rejection pending、`protection_ticks=0` 立即生效、工资/RC 不变；买回 A 分支同步；DemandSection 文案）；build `index-DcqhI3Bf.js` 714.54 kB / gzip 225.60 kB；e2e 不在本版本范围（纯后端状态机 + 文案）。生产 `/`、`/market`、`/api/health` 全 200（d1/tour_db/kv 全 ok）；线上资产与本地逐字节一致（714,540 B，含 `6.60.4`）。

**遗留**：无。

## v6.60.3 · 成长 CA 不得超过 PA（2026-10-30）

**状态**：**已上线（2026-10-30）**——push `7d14dd4..556cbb2`（分支 `fix/v6.60.3-ca-pa-cap`），CF Workers Builds 自动部署 Version `b0680776-2eae-4346-ae29-a0afaec6c836` @2026-10-30T08:04:16Z；无迁移、无 schema/API 形状变更。判级 patch（P0 竞速修复）。依据用户口径：「成长不能超过PA」「执行成长后 CA＞PA 的压到 PA，但带徽章的成长不受影响」。

**交付**

- `src/worker/growth.ts` `applyLevelUp`：SELECT 补 `ca/pa`；`caGain = pa/ca 缺失 ? plan.ca : max(0, min(plan.ca, pa-ca))`；SQL `ca = MIN(COALESCE(pa, ca + ?), ca + ?)` 双保险；`appliedPlan` 只截断 CA，银/金徽章数量与级数消费不变；审计同时记 `plan`（实际）与 `requestedCa`（原方案）。
- 生产订正：`players.id=42`（W. Pacho，club 33）S9W2 三次 +1CA 升级后 92/90；回退本窗三次升级：CA 92→89、levels_applied 3→0、growth_xp 34 与徽章保留，删除 levelup 事件 id 7941/7948/7949，写 `growth_levelup_rollback` 审计（windowSeq=2）。订正后 `ca > pa` 行数 0。

**验收**：typecheck 三份全清；`tests/growth.test.ts` **28 例全绿**（TC-GROWTH-PA-01 80/81 两次升级 +1/+0 停在 81；TC-GROWTH-PA-02 到顶后方案仍发 1 银徽章、CA 仍 81）；全量套件在新增 PA-02 前 **169 文件 / 2744 例全绿**；build `index-DB3FXRkK.js` 714.55 kB / gzip 225.61 kB，线上逐字节一致（714,552 B，含 `6.60.3`）；`/api/health` 200。

**遗留**：无（保护期「立即结束」是同日另一项修复，另行记录）。

## v6.60.2 · 强制拍卖：取消须有归属、无归属成交款销毁（2026-10-30）

**状态**：**已上线（2026-10-30）**——push `dabfccf..f577661`（分支 `fix/v6.60.2-forced-auction-ownership`），CF Workers Builds 自动部署 Version `4b7c5258-7df6-4151-9098-4b1b6d26a98a` @2026-10-30T07:46:32Z；无迁移、无 API 形状变更。判级 patch。起因：用户中途口径「强制拍卖取消必须有归属的限制，无归属球员拍卖得到的钱是走销毁」。

**交付**

- 取消闸：`src/worker/bypass.ts` `cancelForcedAuction` 查 listing + 球员归属；卖家为空、球员 `club_id IS NULL` 或已不等于卖家 → 409「球员已无归属或已不在原俱乐部，不能取消强制拍卖」；球员还原 UPDATE 增加 `club_id = 卖家 AND status='listed'` 守卫，避免把无归属球员改成 `normal`；审计带 `sellerClubId`。
- 成交建单：`src/worker/market-settle.ts` `settleListingForReview` 对强制拍卖按当前球员归属决定 `from_club_id`——球员已无归属写 NULL，让成交款进入「无卖方」路径。
- 过户：`src/worker/transfers.ts` `completeTransfer` 增加归属校验（强制拍卖只允许仍归原卖家或已无归属；变成别队 409），以 `saleFromClubId` 统一卖方账务与球员落位：无归属时不记 `transfer_out`/`transfer_tax`（钱销毁），球员从 NULL 落到买方，并按谈判条款新签/复活合同；审计标 `proceedsDestroyed`。

**验收**：typecheck 三份全清；vitest **169 文件 / 2743 例全绿**（`tests/forced-auction.test.ts` 新增两条：无归属取消 409 且 listing/球员状态不变；无归属成交买方 -5m、卖方 `transfer_out`/`transfer_tax` 均为 0、球员与合同落买方）；build `index-Bur5g9dD.js` 714.55 kB / gzip 225.61 kB；e2e **29/29**。生产 `/`、`/market`、`/api/health` 全 200（d1/tour_db/kv 全 ok），管理端强制拍卖预检匿名 401；线上资产与本地构建逐字节一致（714,552 B，含 `6.60.2`）；部署后复核生产券账（巴黎 5 / 利物浦 15）、318 人 XP 4307.5、球员 2 free 均未被改动。

**遗留**：无（生产发券/XP/bypass 解约已另行执行并留审计，与本版本代码变更分开）。

## v6.60.1 · 球员页角色带恢复（2026-10-29）

**状态**：**已上线（2026-10-29）**——push `b4468a5..49bafcd`（分支 `fix/v6.60.1-player-roles`），CF Workers Builds 自动部署 Version `14f48584-68d0-48d8-83e3-aa85da1b15d5` @2026-10-29T14:43:33Z；纯前端展示修复，无后端/迁移/契约变化。判级 patch。起因：用户报告「UI 重排后球员的 roles 被丢弃了」。

**交付**

- 根因：v6.56.0 全页重排（`f5f2453`）把属性页签头部的 `RoleID1–5` 角色带整块删除，提交说明称「位置 chips / 角色带……已上移顶卡与右翼」，实际只搬了位置 chips 与热区图，角色带没有落点；此后只有 `PlayerCompare` 还渲染 `role-chips`。
- 修复：`web/src/pages/Player.tsx` 恢复 `roles` 派生（`RoleID1..5` → `roleChs`，空槽过滤）并在顶卡 hero 增加 `.player-hero-roles` 一行（`角色` 标签 + chips）；`+` / `++` 沿用 `role-plus` / `role-plusplus`；无有效角色整条不渲染。`web/src/styles.css` 增加该行 flex-wrap 样式，320 档随行换行。
- 语义边界：FIT 卡展示「最合适的位置 / 角色」推荐，顶卡展示球员当前装备角色，两者并存不互相替代。

**验收**：typecheck 三份全清；vitest **169 文件 / 2741 例全绿**（新增 `web/src/pages/Player.test.tsx` 的 TC-PLAYER-ROLE-01/02）；build `web/dist/assets/index-pp6VPxdP.js` **714.55 kB / gzip 225.61 kB**；e2e **29/29**（本地 `npm run dev` 8791 读构建产物）。生产 `/api/health` 200（d1/tour_db/kv 全 ok）；线上资产与本地构建逐字节一致（714,552 B）；`/players/17`（重定向 `/players/230621`）实渲染顶卡「角色 GK 门将 ++」（`role-chip role-plusplus`），1280 与 320 两档均无横向溢出。

**遗留**：无。

## v6.60.0 · 激活通知截图弹窗（2026-10-29）

**状态**：**已上线（2026-10-29）**——push `186f087..373bd7a`（分支 `feat/v6.60.0-activation-proof-dialog`），CF Workers Builds 自动部署 Version `44b7e14d-696e-438b-ba80-b91dae4780b6` @2026-10-29T13:53:55Z；无迁移、无 schema 变更，也无后端/契约变更，沿用 `POST /api/media/activation` → `POST /api/market/activations`。判级 minor（激活流程新增强制截图引导，用户可见）。依据用户同日要求：激活前必须先在 QQ 私信对方主教练并上传激活通知截图，把规则与检查项做成弹窗一次讲清。

**交付**

- 新组件 `web/src/pages/market/ActivationProofDialog.tsx`：拖拽/点选 png、jpg、webp（≤5MB），object URL 预览、重新选择（换图/卸载都 revoke）；按空文件 / 类型 / 体积顺序校验，错误就地 `role="alert"` 显示并清空选择；只有「确认激活」才 `await onConfirm(file)`，提交中锁 Esc/遮罩/取消/重选，失败留在弹窗可重试。
- 文案：标题「上传激活通知截图」；说明先 QQ 私信对方主教练；三项检查（你的俱乐部名 / 球员名 / 「竞价结束后请选择是否匹配」）；`myClubName` 存在时用真实队名与球员名拼示例，否则回退规则原文。
- 入口收敛：`MarketActivationPage` 的 `proofTarget` 改存球员对象，点「激活」直接开弹窗（删除隐藏 file input / `onProofChosen` / 旧证据制长说明）；`SideOps` 两处「激活」（非卖品 / 别队普通球员）共用同一弹窗，删除 `proofFile`、内嵌文件框与 `activatePanel`，新增 `proofOpen` 与 `confirmActivation`；`Player.tsx` 传 `myClubName`/`opponentClubName`。
- 成功后沿用原链路：市场页 `setProofTarget(null)` + `onActivated` + 失效 `['market','activatable']` / `['market','board']`；SideOps `refreshAfterMutation()` + 提示「激活挂牌已提交：5 分钟内出首价才算数。」。`styles.css` 新增 `.proof-*` 样式。

**验收**：typecheck 三份全清；vitest **169 文件 / 2739 例全绿**（较 v6.59.0 基线 167/2724 净 +2 文件 / +15 例；`ActivationProofDialog.test.tsx` 11 例覆盖空/类型/5MB 边界、拖拽多文件取第一、换图 revoke、取消不发请求、失败重试、提交中锁关闭；市场页 2 例与 SideOps 5 例覆盖真实提交链与成功提示）；build `web/dist/assets/index-Ck8kRwo1.js` **714.14 kB / gzip 225.52 kB**；e2e **29/29**（本地 `npm run dev` 8791 读构建产物；5173 被另一会话占用，未另起 dev:web）。code-review 无阻断项，补测后复跑全量。测试计划 `docs/test-plans/v6.60.0-activation-proof-dialog.md`。生产冒烟：`/`、`/players`、`/market`、`/shop`、`/ledger` 与 `/api/health` 全 200（d1/tour_db/kv 全 ok），激活端点匿名 401；线上 `index-Ck8kRwo1.js` 与本地构建逐字节一致（714,139 B，含三处新文案与 `6.60.0` 版本串）。上线记录文档提交触发同构重部署 Version `832f9492-4733-4f3a-9fae-047f4276b7b5` @2026-10-29T13:57:16Z，前端资产哈希不变。

**遗留**：上线后需手机真机手测相册选图、桌面拖拽与失败重试（e2e 不覆盖真实相册）。

## v6.59.0 · 消费中心「球场与冠名」页签 + 子设施档位上限 + 队壳首窗（2026-10-29）

**状态**：**已上线（2026-10-29）**——push `1db7dee..f584130`（分支 `feat/v6.59.0-venue-tab`），CF Workers Builds 自动部署 Version `bab2d987-cc20-420b-ad55-20e62cc8bfb5` @2026-10-29T08:16:13Z（此后仅文档提交的同构重部署，前端资产哈希不变）；无迁移、无 schema 变更。判级 minor（页结构、施工规则、队壳窗口均有用户可见变化；`build-info` 仅新增响应字段，向后兼容）。依据用户同日消费中心改造要求：设施经营与冠名市场合成独立首屏页签、球场升级不再拿座位卡人、子设施上限与球场级别对齐、医疗中心暂不开放、队壳只在赛季第 1 窗。

**交付**

- 页签：「球场与冠名」排第一（`ShopTab='venue'`，`?tab=venue` 深链），设施经营 + 冠名市场两卡从主栏底部迁入；其余页签保持原三态分支，不再渲染两卡。
- 球场升级：删 `upgradeStadiumTier` 的座位下限闸（原「容量不足：升入 X 至少要 N 座」），`nextTier.capacityOk` 随之移除；前端文案「（建议达到 N 座）」，按钮只分「未开放 / 升级」。
- 档位编号：面向用户整体 +1（库内 `tier=0` → 社区级 (1)），设施卡当前/下一档/开放进度与主场档案（`VenueTab`）四处统一；(X) 只加在球场档位名后。
- 子设施：`facilityCapForTier(tier)=min(5,tier+1)` 进 `stadium-ops`，越限 400「已达当前球场档位上限（N 级），升级球场后可继续升级」；`build-info` 回 `facilityCap`、每项 `cap/canUpgrade`；前端到限「已达上限（升级球场后解锁）」，5 级才「满级」；五条改为独立行 + 效果说明（商业 +0.1m/万观众、转播 +0.3m、草皮收入 +10%/受损 −15%、青训涨粉 +3%/青训活动 +10%），医疗中心隐藏（后端 key 与等级保留）。
- 队壳：`createClubOrder` 的 `club_shell` 分支加 `getOpenWindow` 第 1 窗闸（409 `shell_first_window`，无窗仍走通用「转会窗口没开」）；`ShellCard` 增 `firstWindow`，按钮禁用与 title 同口径。

**验收**：typecheck 三份全清；vitest **167 文件 / 2724 例全绿**；build `index-CPlHw6a3.js` 710.75 kB / gzip 222.89 kB；e2e **29/29**（⑱ 校验页签顺序、`?tab=venue` 卡片归属、375 下 6 页签横滑与 `.facility-row` 四行零溢出）。测试计划 `docs/test-plans/v6.59.0-venue-tab-shell-window.md`；回归落点 `tests/stadium-ops.test.ts`（删下限 / 档位上限 / build-info）、`tests/shop-orders.test.ts` TC-A13、`web/src/pages/shop/venueCards.test.tsx`、`tests/mobile-baseline.test.ts` TC-SHOP-02。

**遗留**：医疗中心无常驻数值效果（本轮只隐藏 UI，直调 `/api/club/facilities/upgrade` 仍可升，留待设计）；子设施 5 级封顶与球场最高档 5 一致，后续若扩档需同步 `facilityCapForTier`。

## v6.58.1 · FIT 卡展示修复（色块/百分号/门将口径）+ 候选名单按钮配色（2026-10-29）

**状态**：**已上线（2026-10-29）**——push `250c375..29be48b`（分支 `fix/v6.58.1-fit-display`），CF Workers Builds 自动部署，前端资产 `index-C1cbOFAR.js`；生产 `/api/health` 200，`/players/17` FIT 四行 99% / 92% / 85% / 0%、分数背景透明。tour v5.11.1 同日发布（`78ad9c2..b007f62`）。判级 patch（纯展示修复，无契约与数据变更）。依据用户同日截图反馈：FIT 卡数字变成色块、需加百分号、门将外场位置应为 0 且三槽位从 85% 起；「加入候选名单」按钮色需与「加入对比」一致。

**修复**

- 色块根因：v6.58.0 的分数/进度条也带 `.fit-dot-*` 类，而该类的 `background` 铺满 span、`color` 又同色 ⇒ 数字成纯色方块。改为 `.fit-tone-good|mid|low` 只上色（文字/条），`.fit-dot-*` 只保留圆点；分数统一 `%` 后缀。
- 门将口径（用户追加「tour 那边的计算公式也要对齐」后升级为引擎级）：`fitTile` 对门将群把三槽个人内百分位映射到 85–99（99/92/85）、外场槽位统一 0%（不再隐藏）；场上群球员的 GK 槽位仍无档。展示层 `gkDisplayTile` 删除。tour 仓同口径修复 v5.11.1（`shared/fitScore.ts` / `fitTileTip` 门将外场文案 / `fitBenchTopTags` 按槽位族跳过跨群），club 移植件逐字同步，`fit-dual-run.fixture.json` 按 tour 新引擎（`3e6e91f`）重生成。
- 「加入候选名单」由 `btn btn-sm btn-ghost` 改 `btn btn-sm`（主色 #a4612c），`.on` 态 `--terracotta-deep`。

**验收**：club typecheck 三份全清；vitest **167 文件 / 2722 例全绿**（`Player.test.tsx` 镜像展示口径；引擎测试与对拍快照同步，新增门将外场 tip 用例）；e2e **29/29**；build `index-C1cbOFAR.js` 710.74 kB / gzip 224.25 kB。tour typecheck 两份全清、vitest **57 文件 / 697 例通过（7 跳过）**、build `index-hxiuqAVQ.js` 501.63 kB / gzip 161.97 kB。本地实测（生产 Donnarumma 属性）：四行 99% / 92% / 85% / 0%，`.fit-score` 背景透明；登录态候选名单按钮 `rgb(164, 97, 44)` 与「加入对比」一致。

## v6.58.0 · 候选名单（FM shortlist）+ 消费券俱乐部级券账（2026-10-29）

**状态**：**已上线（2026-10-29）**——push `b712c32..e16c74f`（17 个提交），CF Workers Builds 部署 Version `81ee3c18-cc28-455e-a8b0-ceb1d73b4595` @2026-10-29T05:22:31Z；迁移 `0082` 于 push 前 apply、`0083` 在确认线上版本后 apply（各 7 / 5 条语句全绿）。上线对账：生产 20 俱乐部 / 18 账户 / 18 球场，旧列 `build_credit` 本就全 0 ⇒ `migrate` 流水 0 条、券余额 0，`vouchers` vs `SUM(voucher_entries)` **零差异**。冒烟：`/api/health` 200（d1/tour_db/kv 全 ok）、公开页与 `/api/players` 200、`/api/players?shortlist=1` 401、`/api/club/vouchers` 401、`POST /api/admin/vouchers/grant` 匿名 401、前端资产 `index-F1ljf5ws.js`。跨仓通知模板白名单（`shortlist_*` 三模板，与 `demand_*` 同款）仍待办。判级 minor（新增用户可见能力；建设券升格为券账、旧列清零，无跨仓契约破坏）。依据 `memory/plan-v6.58.0-shortlist-voucher.md`、`docs/test-plans/v6.58.0-shortlist-voucher.md`。

**交付**：① 候选名单——`player_shortlist`（cap `shortlist_cap` 默认 30）+ 五端点（列表/ids/加入/备注/移出），加入用一条 SQL 同时拦重复与上限（409 区分），`?shortlist=1` 走 EXISTS 绕公开缓存；球员库星标列（登录可见）、「只看候选名单」筛选、球员页 SideOps 开关、球队台 ShortlistCard。② 三事件站内信 `shortlist_listed`/`sold`/`released`：收藏者俱乐部收、操作方排除，五条成交路径收敛 `completeTransfer`、解约挂 `completeTermination`。③ 券账——`ledger_accounts.vouchers` + `voucher_entries`（`voucherMovement` 与 `ledger.ts` 同构：账户 upsert 批首幂等闸+守卫、流水 `changes()>0`、`balance_after` 同批复算）；建设支出/返还切券账，事件发券改 `event_grant`，工单先券后钱+双退各自回原；财政账本「消费券流水」页签；管理端发券端点（全量/指定、`requestId` 幂等）+ 俱乐部页入口。④ 迁移 `0082` 建表加列、`0083` 幂等搬运 `build_credit` 并清零。⑤（同日追加裁决）强制拍卖到期/窗尾无人出价按解约处置：球员下海（去归属变自由身）+ 本窗不可海捞，10% 下架费照收，收口复用 `completeTermination`；球员页 FIT 卡改展示个人内百分位（三档依据），不显示绝对分。

**验收**：typecheck 三份全清；vitest **167 文件 / 2721 例全绿**（v6.57.2 基线 164/2696；含 7 例 code-review 回归）；e2e **29/29**（本地 `--var AUTH_MODE:shared`；⚠️ 默认 oidc 下 `__Host-` cookie 在 127.0.0.1 被 Chrome 丢弃，e2e 会话种不进去，属环境口径非代码）；build 成功（`index-F1ljf5ws.js` 710.67 kB / gzip 224.22 kB）；`ledger-audit-lock` 扩到 `voucherMovement` 写入者；变异 **7/7 命中**（删幂等闸、删券守卫、双退漏券、删 cap、删操作方排除、漏截止字段、漏解约路径），其中「漏截止字段」首轮空转（只断言标签），已把 TC-N-001 补强为「截止时刻按 `fmtBeijingMinute` 的真值」后命中。e2e 捡出并修复 `ids` 端点缺 `entries` 导致的球员页白屏。

**code-review 修复（2 🔴 + 11 🟡，同日完成）**：🔴 券余额等值守卫在 REAL 上精确比较（0.4/0.11 余额施工永久 409）→ 删等值守卫、金额/余额 `ROUND(…,2)`、`0083` 搬运同步取整；🔴 上线顺序丢券 → runbook 改「0082 → 部署 → 0083」。🟡 零券不落 0 元 `build_use`；事件负券按可用券截断、工单负券按 0 抵；强拍解约失败清理半成品单；候选列表补 `fcId`；发券逐家审计 + 分片 + `granted/replayed`（`all=true` 跳过 CPU）；发券 UI `requestId` 打开表单即固定；候选通知有界并发 8；三处候选操作接 toast；券流水游标翻页；`GLOSSARY` 补事件发放；FIT 档位函数去掉字符串裁剪；星标/移出去掉双拉。新增回归 TC-B-003 / TC-V-004 / TC-V-005 / TC-O-004 / TC-G-002（发券部分重放）/ TC-S-001 fcId 断言与事件负券用例。

**遗留**：跨仓通知模板白名单（`shortlist_*`）确认待办；`GLOSSARY.md` 工作区仍有他会话的「球员要求」段未提交（本版只提交了「消费券」词条补「事件发放」一行）。

---
## v6.57.2 · 球员页窄屏操作区前置 + fit 图例删除（2026-10-29）

**状态**：**已随 2026-10-29 批次上线**（见本节末上线记录）。判级 patch，两项用户裁决：① 窄屏（≤1050）**只把 SideOps 操作区**提到主列之前（位置分布 / 身份徽章 / PlayStyles 三卡留底部），宽屏布局不动；② FIT 卡底部图例说明文字整段删除。

**上线记录（2026-10-29，用户授权「apply 并 push」）**：迁移 **`0081` 已于 push 前 apply 到生产**（`Executed 7 commands in 1.82ms`；只读核验：待应用清零、`fund_holds_bid/offer/sea_sealed_guard` 三触发器在场且 SQL 全部含 `expected_income_rate` 额度式）；随后 push `0fa1141..b712c32`（**24 个提交**，v6.55.0 / v6.56.0 / v6.57.0 / v6.57.1 / v6.57.2 整批）触发 CF Workers Builds 自动部署，生产 Version **`a05fb061-4ca1-4d6c-b587-ae592fb30c3d`**（2026-10-29T01:39:20Z，Source `Unknown (deployment)`）；线上入口资产 `index-BhPVQkXy.js` / `index-BgtFgYw9.css` 与本地 6.57.2 重建产物逐字同名（线上 JS 版本串 `6.57.2`、含 v6.57.0 特征串）；上线回读 `/api/health` / `/api/players?limit=1` / `/api/market/listings` / `/api/clubs` / `/api/squads` 全 200。⚠️ 工具口径留痕：`wrangler deployments list`（4.131.1）的列表是**旧→新**排序、最新部署在尾部——本次曾据首行误判「未部署」，以线上资产版本串为准纠正。

**交付**：`web/src/pages/Player.tsx` 右翼拆两个 aside——`player-wing-ops`（只装 SideOps）与 `player-wing-rest`（三卡），DOM 保持 main→ops→rest（宽屏阅读序与 tab 序不变）；`web/src/styles.css` 的 `.player-wings` 改 `grid-template-areas`：宽屏 `'main ops'/'main rest'`（`gap: 14px 18px`，行距 14 延续原翼内 flex 间距）、≤1050 块改 `'ops'/'main'/'rest'` + `gap: 18px`（延续原窄屏间距），1050 单列规则保留（`tests/mobile-baseline.test.ts` 的断点锁仍绿）；fit-legend JSX 与死样式一并删除；`Player.test.tsx` TC-C-FIT-01 改锁 `.fit-legend` 不渲染。**SideOps.tsx 函数体零改动**（v6.56.0 约束保持）。

**验收**：typecheck 三份全清；vitest **164 文件 / 2696 例全绿**；e2e **29/29**（smoke 1280 的 `wingFirst`=side-ops 与 `wingRight` 几何断言自然通过）；320 / 760 / 1440 截图目验——截图样本按用户要求换**有位置热区**的球员（posChips 取 `PosID1-4` 键；上次 e2e 抽到无热区球员致位置分布卡整卡不渲染），本轮样本阿七 `fc_id=999999`（`game_attrs` 含 `PosID1:25/PosID2:23`，热区 ST/RW 高亮在场）；320 四页零横向溢出。测试计划 `docs/test-plans/v6.57.2-narrow-ops-first.md`。留痕：定向合并跑曾现 2 例偶发时序红，单跑/复跑全绿、与本改动无关。

---

## v6.57.1 · 收口审：三组终验 + 变异验证捡出的修复 + 性能口径补测（2026-10-29）

**状态**：**已随 2026-10-29 批次上线**（0081 已于 push 前 apply，见 v6.57.2 节上线记录）。判级 patch（对 v6.55.0 / v6.56.0 / v6.57.0 三个本地提交的收口审，由 dynamic-workflows 工作流执行：三组终验与 code-review 四评审并行 → 三计划变异串行 → 分诊 → 修复与门禁循环 → e2e/视口二轮 → 收口提交；全程工人模型 GLM-5.3-Flash，GLM-5.3 周额度中断后按用户预案降级）。

**终验与变异（只读，产出 31 条发现）**：三组终验对照设计稿/测试计划逐条审 `git show` 全量 diff——v6.55 终验 9 条 / v6.57 终验 7 条 / v6.56 终验 13 条 / code-review 终审 2 条。变异验证 38 条逐条执行（改一处 → 定向跑 → 核对变红的正是该断言 → 还原），命中 29（v6.55 9/10 · v6.56 12/14 · v6.57 8/14）；未命中 9 条逐一归因——大部分转为测试缺口由补强提交闭合，两条（TC-A-014 路由形态锁、TC-B-021②）经实证判定为用例形态问题/预言不可观测。分诊：须修 15 / 不修 18。

**修复（13 个提交）**：
- `11380fc` fix(finance)：config 注册 `expected_income_rate` 键（`CONFIG_KEYS`/`CONFIG_DEFAULTS`，默认 `'1.0'`）——此前运营 PUT 调 k 一律 400「未注册的 config 键」，设计「k 留给运营调」落空；连带 `tests/market-rounds.test.ts` 键数锁 86→87（198/198 复验绿）。
- `b0e42ca` test(finance)：TC-B 补强——**EXPLAIN QUERY PLAN 结构锁**（`tests/expected-income.test.ts:431`，三来源基表必须走 `idx_transfers_from` / `idx_listings_seller` / `idx_bids_listing_amount`，删任一索引即红）+ TC-B-038 作废/静默超时三向合取（P0）+ TC-B-003/004/005b/007/013/019 半边用例补齐。
- `8427363` test(offer)：TC-A 补强——occupy 非卖品守卫源码文本锁（原「删掉那行无用例红」）+ TC-A-012 多笔清单断言（同球员两条 intent：卖方 intentsMine=2、买方各 1）+ TC-A-010 dup 409 无幽灵冻结残留断言 + d1 测试夹具挂出 sqlText。
- `440eff8` fix(web)：报价/还价/接受弹层（OffersSection）与解约确认区（SideOps）补「本次动用预期收入」行——v6.57.0 设计 §2.3 漏掉的两组确认弹层。
- `05aae9c` fix(web)：恢复被激活挂牌球员的「挂牌中」可见性（重排把 IdentityFlags 收窄到 `transferListed`，而激活批只置 `status='listed'` 不置 `transfer_listed`，旧顶卡有此展示、重排后丢失）+ 属性页签空态（整页签挂 gameAttrs 门曾把主列掏空）。
- `4978541` / `83d348c` fix(web)：视口复核员看图发现的两处窄屏问题（横滑页签路由切换后滚进视野 / ≤360 顶栏首行两端收档恢复间距）。
- `d0944b1` test(web)：**TC-C-005（P0）收口**——fit 对拍从「写死 tour 仓绝对路径、本机即恒 skip、零台机器受保护」改**快照制常开锁**；`aa77c48` 补 role.json 反推跨检（TC-C-003，冻结表与上游零漂移）；`c7a580b` styles.css 规则解析进程内缓存；`a83e6f0` smoke ⑯ 探针判据与 fit 渲染同源（TC-C-024）+ 无 FC 存档空态口径改 TC-C-010（原断言与定稿规格相悖）。
- **提交切分倒置 rebase**：终验发现 v6.55 的 `53f624f` 引用了 v6.57 才落地的符号（`balanceSnapshot` / `credit-line.ts` / `useClubBalance` / `minOfferPriceAdjusted`），单点 checkout typecheck/vitest 必红、bisect 有坑；未推送故 rebase 重写整链（`53f624f`/`078df4c`/`0a4e5b7`/`afb71de` → `c198c52`/`f5f2453`/`694d7ae`/`983d38a`），重写后 v6.55 单点自包含已亲证（`git show c198c52:src/worker/ledger.ts` 含 `balanceSnapshot` 定义、`credit-line.ts` 在场）。

**判定不成立（3 条，实证留痕）**：① TC-B-021② charged 判别变异预言——改回「只判末句 extra_fee」实测 63/63 绿（回查路径使两分支在状态层收敛，「费用静默不扣」不可达；资金风险在守卫本身且既有「批内守卫不过」用例已锁）；② market-rounds TC-CFG-01 钉 86——是 config 修复的连带断言更新，非缺陷；③ smoke.mjs:2750 旧断言——与 TC-C-010 定稿规格相悖，属用例自身问题。

**门禁与 e2e**：typecheck 三份全清；vitest **164 文件 / 2696 例全绿**；build 成功；`npm run test:e2e` **29/29** 两轮（第一轮 29/29 但视口复核发现 3 处布局问题 → 修复重建复跑仍 29/29）；五宽度截图（1440/1051/1049/760/320 × 球员页/转会台/市场/看板）落 `scratch/shots/`，320 零横向溢出。

**性能口径补测（TC-B-018 收尾，`5572710`）**：`scripts/d1-read-audit/probe-expected-income.mjs` 生产只读探针（**SQL 直接 import ledger.ts 真函数，零漂移**）——balance 8/12/2 行读、credit（**触发器写放大单位**，每次 fund_holds 写入重求值一次）7/6/1、breakdown 8/7/2（最长历史/次长/零历史三档）；EXPLAIN 生产取证三来源基表全 `SEARCH` 走索引（contracts 走 `sqlite_autoindex_contracts_1`），与 `tests/expected-income.test.ts:431` 本地锁双口径互证；SCAN 只落在在途行集物化与税率常量行集（受在途单数约束、不随历史增长）；增长轴与部分索引候选登记在 `scripts/d1-read-audit/README.md` 第十二节。全库现状 listings 0 / transfers 28 / fund_holds 36——**基线而非高水位**，交易量上来后应复测。

**不修项（18 条低危）与全量证据**：收口工作流报告卡「遗留项收口报告」（46 条发现逐条证据）。代表性项——`offers.ts:696` 买方预检误绑（原子闸仍正确拦住，仅幽灵并发形态误报文案）、blanket expire 跨窗重复事件（v6.55 之前即如此）、hero hover 级联冲突、「来源球队」/RoleID 角色带从球员页删除无承接（计划清单未列，恢复需产品拍板）。

**并发压测口径（同日补测，`scripts/load/credit-line-load.mjs` + 测试计划 `docs/test-plans/v6.57.1-concurrency-load.md`）**：本地真栈（8791 dev + 真迁移 0081，种子自校准）四组断言全过——① **并发读恒等式**：16×50=800 请求 `available = balance − held + creditLine` 逐响应**零违例**（p50 261.1ms / p95 298.3ms / max 690.6ms / 60.2 req/s，本地 dev 基线口径）；② **额度挤兑**：24 并发出价 ×100m 争同一份额度（压前可支配 1575.1），恰 `floor(1575.1/100)`=**15 单成功、9 单资金拒、零 5xx**、全程 1.16s；③ 压后对账：库内冻结 1500/15 行与快照增量分毫不差、压后可支配 75.1；④ **直库超冻**（绕过 HTTP 的最坏情况）被 0081 触发器 `WHL_BID_REJECT_FUNDS` ABORT。三连跑行为逐字一致（收敛是确定性的）。生产与本地同一触发器代码路径 ⇒ 并发语义结论可迁移；生产延迟数字不在本口径内。

**已知未覆盖**：生产端到端延迟与长稳/疲劳口径（并发语义已由本地真栈压测覆盖，见上；打生产不做）；GLM-5.3（individual-coding-plan）周额度 2026-11-02 重置后，可用其对本轮收口审做一次独立复核（本轮全 Flash 执行）。

---

## v6.57.0 · 预期收入额度线：窗口内预支未到账的卖人收入（2026-10-28）

**状态**：**已随 2026-10-29 批次上线**（0081 已于 push 前 apply，见 v6.57.2 节上线记录）；判级 minor（新能力：额度公式 + 触发器重建 + balance 三字段 + 前端增强档）。设计 `docs/superpowers/specs/2026-10-27-expected-income-credit-line-design.md`（v3，三轮审查全消化）、测试计划 `docs/test-plans/v6.57.0-expected-income-credit-line.md`（38 TC）。

**裁决**（设计 §0，2026-10-27 用户拍板）：额度来源 = 竞价领先出价 + 待审/谈判中**成交类**单（type 白名单）；落空自然收缩（实时公式不预入账，负可用挡冻结型支出）；折扣率 k=1.0；作用面 = 转会类全部消费点（球场扩建/商场工单明确排除，保持现金口径）；展示走增强档（余额端点新字段 + 弹层动用额）。

**交付（`0a4e5b7`，22 文件）**：迁移 **`0081`**（0005/0063/0070 三个资金触发器重建：资金式接 creditLine 子查询、全部 NULL 可达闸位包死（幽灵挂牌/无账本行/幽灵标从 fail-open 改拒）、非资金闸逐字保留；`tests/d1.ts` MIGRATION_FILES 已追加）；`ledger.ts` 公式单点定义（`balanceSnapshot` / `expectedIncomeBreakdown` / `creditLineGuard`，触发器内嵌同段文本、`tests/expected-income.test.ts` 文本锁 + 行为锁双兜）；`GET /api/club/balance` 统一走 ledger（响应加 expectedIncome / creditLine / available）；`chargeBypassFee` 批内守卫同步接额度（堵「预检放行、扣款 409 死锁且重试永不过」）+ settled/extra_fee 双守卫任一判定（堵静默失败）；offers 三处 + sea/market 资金文案标明含额度；前端 `web/src/lib/credit-line.ts`（动用额 = max(0, 支出 − (balance − held + 本人本单旧冻结))，回加口径与 market/offers×2/sea-sealed 四处服务端预检同源）、Ledger/转会台余额行「可支配 X m（含预期收入 Y m）」+ 负可用中性红字（不写「预期收入已收缩」）、MarketBoardPage/ListingsBidsSection 两处前端自算收编、出价/海捞暗标明标/续约/匹配确认区「本次动用预期收入 W m」。**stadium-ops / shop-ops 现金口径一行不动**（Q4 排除的回归锁 = 两组既有测试保持绿）。

**验收**：typecheck 三份全清；全量 vitest **164 文件 / 2679 例（2676 通过 + 3 skip）全绿**；build 成功（`index-BNEPNJzQ.js` 702.48 kB / gzip 222.15 kB）。同源锁覆盖：额度足放行/来源落空拒绝、config 缺行 1.0 与写 'abc' 归 0 两层一致、删 k 项/删 type 过滤/恢复只判末句各定向变异必红、0081 与 ledger.ts 片段逐字文本锁。**待办**：0081 生产 apply 另行授权（先 apply 再 push）；e2e 冒烟 + 弹层真机复核留给主会话收口。

---

## v6.56.0 · 球员页全页重排 + fit 适配度引擎移植（2026-10-28）

**状态**：**已随 2026-10-29 批次上线**（见 v6.57.2 节上线记录）；判级 minor（新页面结构 + 新展示能力）。计划 `memory/plan-v6.55.0-attr-head-relayout.md`（按裁决改号 v6.56.0）、测试计划 `docs/test-plans/v6.56.0-attr-head-relayout.md`（25 TC）。

**交付（`078df4c`，17 文件 +2819 行）**：**fit 引擎移植**——自 tour 仓 `shared/` 复制 `fitScore.ts`（207 行，fitProfileAll/fitTile/fitTileTip 双指标：个人内百分位 + 联盟绝对分）与 `roleFit.ts`（826 行，49 槽权重冻结表 + RoleID/PosID 映射）进 `web/src/lib/fit/`，断言逐字迁移（roleFit 源核对改用本仓 `ref/playstyle.json` 真源，比 tour 冻结表更硬）；新增 `fit-parity.test.ts` 全量快照双跑（固定种子确定性 fixture 对 tour 引擎逐字段比对，tour 仓不在场自动 skip）。**球员页重排**——顶卡 hero（贴纸卡框精髓：名字/官方缩写/标记 + CA/PA/身价大数字 + 位置 chips + 花式/逆足/声望/体型 quads + 🥇🥈 + 经纪人/队徽 64/对比入口）+ 双翼 grid `minmax(0,1fr) | 300px`：主列五页签默认属性（雷达 350 宽 + fit 卡前 4 槽三态色点 85/50），右翼 SideOps 置顶 + 热区 + 身份徽章卡 + PlayStyles 卡；旧 `.attr-head` 三列 / `.star-line` / `.dossier` 布局规则退役，1050 双翼临界断点由 `tests/mobile-baseline.test.ts` 静态锁改写钉死；AttrRadar/PositionHeatmap 只动尺寸注释（语义零变化回归锁）。

**验收**：typecheck 三份全清；全量 vitest 164 文件 / 2679 例全绿；build 成功。**待办**：四视口截图复核（1440/1050 两侧/760/320）与 320 零横向溢出 e2e 留给主会话收口。

---

## v6.55.0 · 标价↔最低报价自动对齐 + 意向单多笔并存·开窗择一（2026-10-28）

**状态**：**已随 2026-10-29 批次上线**（见 v6.57.2 节上线记录）；判级 minor（新规则语义）；零迁移零生产写（生产快照：在途 intent 9 条/9 球员、违例 0、同买方并存 0——无需数据订正）。设计 `docs/superpowers/specs/2026-10-27-intent-multi-and-price-align-design.md`、测试计划 `docs/test-plans/v6.55.0-intent-multi-and-price-align.md`（31 TC）。

**交付（`53f624f`，18 文件）**：**标价对齐**——`setOfferSettings` 旧值分流：新标价低于库中旧标价（含首挂 NULL）⇒ 最低报价自动对齐降至新标价（响应 `minOfferPriceAdjusted{from,to}`，前端回灌草稿 null→''）；标价未动或上升（是底线越界）⇒ 维持 400；对齐支位于全部区间校验之后；审计仅对齐时追加 `minAlignedTo`（对齐值 = 公开标价，无私密信息，严格 toEqual 与 `not.toContain('40')` 哨兵不弱化）。**意向单多笔并存**——唯一性球员级放宽为买方级（enterIntent NOT EXISTS 加 buyer 维度、dup 预检扩 `IN ('pending','intent')`）；确认/开窗同意的 occupy 叠双闸（同球员悬挂 accepted + 非卖品赛跑）；fulfill 批新增收口 UPDATE（同球员其余 intent → expired，守卫 `EXISTS(listed)`，blanket 释放/事件两条复用语句自动覆盖）；落选方收 `offer_intent_lost`（NOTIFY_META 43→44，深链落「我送出的」）；`finalizeOffer` 后三条挂终态守卫（堵撤回/确认赛跑时误释放赢家冻结的资金洞）；`rollbackGhostOffer` 幽灵单回滚；开窗提醒 LIMIT 200 OFFSET 翻页取全 + 按 (player) 聚合（卖方一条 N 家择一、买方各一条竞争提示，N=1 文案不变）。竞态复现用手测 Proxy 拦 D1 在单线程里造毫秒窗（非卖品赛跑 / 终态守卫两组）。

**验收**：typecheck 三份全清；全量 vitest 164 文件 / 2679 例全绿；build 成功。测试计划点名的待补 TC（校验顺序 A-004 / 对齐边界 A-005 / SideOps 组件 A-007 / 同球员 205 买方跨翻页 A-027 / OffersSection 多 intent hint A-031 / 落选徽章）全部落成自动化用例。**待办**：变异清单逐条执行 + e2e 冒烟留给主会话收口。

---

## v6.54.1 · 收口审捡出的市场域修复：标价区间与挂牌同规、边界取整、toast/z-index（2026-10-26）

**状态**：**本地实现完成，未 push / 未 deploy，随 v6.54.0 同批上线**；判级 patch。测试计划 `docs/test-plans/v6.54.1-transfer-price-bounds.md`。v6.54.0 收口审发现的市场域独立缺陷（与闹涨薪无耦合），零迁移。

**交付（`67b37b4`，12 文件）**：`setOfferSettings` 标价区间改用 `listingPriceBounds`（下限 = max(1, ⌈min(0.5×违约金, 0.5×身价)⌉)，堵「标价 1m + 达线自动同意绕开挂牌五折底线」）；挂牌/标价/最低报价上限一律 `floor`、下限 `ceil`（`market-rules.ts` / `offer-rules.ts`，整数报价体系边界不露小数）；前端新增 `web/src/lib/transfer-bounds.ts`（SideOps 报价面板与挂牌面板共用区间提示）、toast 定时器挂 ref（修连发提前抹掉 + 卸载后 `setToast` 抛错）、toast z-index 100 → 950（修被 ≤760 底部抽屉压住）。收口修复工遗留的 `offers.ts` 标价区间调用空值类型错误由主会话补齐（无违约金合同 → 既有 400 兜底）。

**验收**：typecheck 三份全清；`tests/offers.test.ts` + `tests/market-rules.test.ts` + `tests/offer-rules.test.ts`（首份直接断言 `minOfferPriceBounds`）定向绿；全量随 v6.54.0 终验 154 文件 / 2578 例全绿。补交漏提交的 `web/src/lib/transfer-bounds.test.ts`（`8c92f89`，+1 文件 / +5 例）与评审修复 `3ae29c7`（transfer-bounds 改派生 `src/core` 单一出处，不再复制取整公式；SideOps 区间提示缩进订正）后 **2026-10-26 19:0x 复跑实测：typecheck 三份 0 error、全量 vitest 155 文件 / 2583 例全绿**；e2e 由实施工作流终验 **29/29 全绿**（本轮我侧首跑 25/29 的 4 个 `page.goto` 超时为环境假红——本地 D1 未 apply 0079/0080 + 僵尸进程占 8791，根因与处置见 v6.54.0 终验行，与本轮改动无关）。

---

## v6.54.0 · 球员主动要求续约/涨薪（闹涨薪）：生成、收件箱、还价、拒绝三件套、关窗生效（2026-10-26）

**状态**：**本地实现完成，未 push / 未 deploy**；迁移 **`0079_renewal_demand.sql`** 与 **`0080_contract_demands_status_expires.sql` 未 apply 生产**（2026-10-26 `npx wrangler d1 migrations list whl-club --remote` 只读查证：两条仍在待应用清单）。判级 **minor**；`package.json` 6.53.5 → **6.54.0**。设计 `docs/superpowers/specs/2026-10-21-player-renewal-demand-design.md`（rev20）、计划 `memory/plan-v6.54.0-renewal-demand.md`、测试计划 `docs/test-plans/v6.54.0-renewal-demand.md`。**发布纪律**：先 apply 0079/0080，再 push——CF Workers Builds 不跑迁移，缺表会让收件箱与 cron 段整链 500。

**裁决（设计 rev20 已拍板，本轮无新拍板）**：① 拒绝后果 = S5+S4″（直拒 = 保护期失效 + 全联盟通告 + 「不满」徽章；谈崩/过期 = 申请挂起 + 下窗按通胀公式必再提）；② 累计第 2 次终局（含 expired，挂牌驱赶除外）升档走直拒三件套；③ 所有合同变更（闹涨薪接受、普通续约改 RC、直拒保护期失效）**关窗才生效**（§5.7）；④ 同窗一次不变量（闹涨薪/续约二选一，任意终局都占本窗额度）；⑤ 一球员同时最多 1 条待生效合同变更；⑥ 回原队按「本窗是否已闹过」分 A/B 两支（A 纯回归、B 按续约谈判，物理面一律延续）；⑦ CPU 队不生成、临时窗不生成。

**交付**

- 迁移 0079（四表：`contract_demands` / `contract_pending_changes` / `contract_demand_attempts` / `transfer_requests`；`transfers` 快照三列）与 0080（`contract_demands` 唯一键/状态口径收口）；两份都已在 `tests/d1.ts` 的 `MIGRATION_FILES`。
- 纯函数 `src/core/demand-rules.ts`；引擎 `src/worker/demand-ops.ts`（生成/还价判定/接受/直拒三件套/过期与 24h 提醒/离队作废/关窗 apply/收件箱读面/挂牌驱赶语句）。
- 教练端路由 `src/worker/routes/contract-demands.ts`（收件箱、accept/counter/preview/reject、`/club/transfer-requests`、`/club/pending-contracts`）。
- 前端：谈判区「球员要求」收件箱与五态卡、`ContractDualView` 双版本合同、SideOps 四态、注册工作台双预检/超帽确认弹窗、窄屏适配（已在 `039fd2f` / `def0c6a` / `e764722` 等提交）。
- **收口审修复（本轮）**：
  1. **生成接线**：`openWindow` 成功后调用 `triggerDemandBatch`（新增返回 `demandsCreated`；失败只吞掉不阻塞开窗），`scheduledTick` 新增 `ensureCurrentWindowDemands`（当前窗无 demand 行才跑）——此前 `triggerDemandBatch` 生产零调用点，整条功能不可达。
  2. **普通续约改关窗生效**（§5.7 / 既有行为变更①）：`completeTransfer` 的 `rc_change` amendment 分支不再即时 UPDATE contracts，改写 `contract_pending_changes(source='renewal', wage_new, release_fee_new, protection_ticks_new=baseTicks, rc_fee, rc_fee_charged_at, effective_window_seq)`；30% 续约费仍在审核通过时即时扣（流水 + 审计幂等），apply 不再扣；4.4.10 窗内回滚改为作废 renewal pending + 退费；`createRcChange` 补「在途 pending → 409」（§5.7 一球员一条）。`match` 不在 §5.7 枚举内，保持即时落库。
  3. **挂牌驱赶**：普通挂牌与管理端强制拍卖在同一批里 `listingDemandStatements`——待处理 demand → `expired` + `void_reason='listing'`（计数侧 `byListing` 过滤，不计累计终局），存续转会申请 → `listed` + 回填 `listing_id` / `last_listing_window_seq`。语句带「球员确已挂牌」存在性守卫。
  4. **「不满」徽章公开可见**：`GET /api/players/:id` 的 `player.unsatisfied` 与 `GET /api/players` 列表行 `unsatisfied`（`transfer_requests.status='released'` 存续）；球员页状态区与球队页阵容卡渲染「不满」（`inlineBadgesOf` 排在「挂牌中」之后）；renewal pending apply 时顺便 `released → resolved`（重签摘除）。
- CHANGELOG 两条 Changed 已分别记录（① 普通续约改关窗生效；② signing 中可再提第二张续约单的旧缺口被堵）。

**验收（本轮实测）**：`npm run typecheck` 在 18:39（改动刚完成时）三份 **0 error**；此后仓库根 typecheck 被另一会话在途的 `src/worker/offers.ts:1011`（v6.54.1 标价区间改造）打成红，该文件与本增量改动集无关、未触碰。`npm run build` 成功（`dist/assets/index-CcG2ixpN.js` 686.04 kB / gzip 218.16 kB）；定向 vitest **16 文件 / 489 例全绿**（bypass-routes 19 / renewal-window 14 / demand-ops 39 / demand-api 20 / window-machine 14 / players-sort-indexes 98 / players-library 59 / market-routes 39 / market-intel 26 / demand-schema 13 / ledger-audit-lock 9 / routes 50 / activation-match 11 / ops-schedule 17 / mobile-baseline 44 / Player.test.tsx 17），**全量 `npm test` 与 e2e 本轮未跑**（由实施工作流统一门禁）。新增回归覆盖：开窗生成 + 生成抛错不阻塞开窗（TC-RD-18 #1/#4）、`ensureCurrentWindowDemands` 幂等补跑（#3）、挂牌驱赶 expired + 申请转 listed、renewal 真实链路写 pending（contracts 不动、`protection_ticks_new=6` 非 NULL、`rc_fee=1.5` 对账）、窗内回滚作废 renewal pending、匿名/他队可见「不满」与 resolved 摘除、在途 pending 续约 409。

**待办 / 已知风险**

- **生产迁移 0079/0080 未 apply**（见上）。
- 跨仓通知白名单（`demand_created` / `demand_deadline` / `demand_resolved` / `demand_rejected_public`）本地无法证实，上线前与插件侧确认（与 `window_signals` 同批）。
- ~~全量测试 / e2e / 变异验证尚未统一执行~~ **终验（2026-10-26）**：全量 vitest **154 文件 / 2578 例全绿**、typecheck 三份全清、build 成功；变异验证 **11/12 锁住**；**e2e 29/29 全绿**（首两轮 2/29 是环境假红：本地 D1 未 apply 0079/0080 + 探针残留的僵尸进程占 8791——`db:migrate:local` + 杀净端口进程树后全绿；经验：e2e 大面积红先查这两样，别先怀疑代码）；增量共 **18 枚提交**（`882e939..aa13e55`，含 v6.54.1 两枚与另一会话补的 transfer-bounds 单一出处派生 + 测试两枚）。**第 12 处变异未锁住 = 真缺口（待 owner 拍板）**：A-direct 买回恢复快照保护期与设计 §5.4「失效延续」机制矛盾——直拒的保护期失效写 pending、离队时按 §5.7 作废，快照记的是剩余值，于是「同窗直拒 → 卖出 → 买回」能洗掉三件套中唯一硬后果（违约金原价可激活）；推荐修法 = **取快照侧修**（离队时存在未生效 rejection pending 则快照保护期列记 0，A/B 分支与隔窗变体一并堵死），配套改 `renewal-window.test.ts` A-direct 断言 8 → 0 并补快照用例。
- 收口审登记未修（见实施报告卡片）：TC-RD-07/17/24 的 payroll 金额断言未落（M9 悬空，关窗顺序实现正确但无测试锁）；§5.7 两条轻修（交易确认页买家知情提示 + 球员本人作废通知）未实现；0079 的 `idx_contract_demands_player` 与 UNIQUE 自动索引完全冗余（D1 写放大，**0079 未 apply，删除零成本**，v6.6.2 fc_id 同款裁决）；`transfer_requests` 缺 `(club_id, status)` 索引（教练端 GET 全表扫，可挂下一枚迁移）。
- 设计 §5.6「普通续约免费机会」与 TC-RD-21（RC cap）属 P1，本版不实现。
- 挂牌驱赶只接了普通挂牌与强制拍卖；激活（`activations.ts`）走的是「球员即将离队」路径，demand 由 `completeTransfer` 的离队作废收口（status='void'，本就不计终局），未额外扩 expired。

---


**状态**：**已上线**（2026-09-29 发布，用户下令「发布」）——push `07f050c..8cf8f12`（7 枚提交，docs 收口枚随行），迁移 `0055`/`0056` 先 apply 生产（`Executed 2 commands in 0.70ms`），CF 自动部署 Version `df0640af-60c2-43c1-a5ba-c25b38a57e02` @2026-09-29T10:09:11Z；上线回读全过（公开端点 200 / 匿名探针 401 / 旧 sign 404 / 线上资产 sha256 与本地一致 / JS 版本串 6.14.0），**生产迁移现状已到 `0056`**。typecheck 三份全清、vitest **60 文件 / 1062 例**全绿（v6.13.0 基线 59/990，净 +1 文件 / +72 例 = 新建 `tests/market-rounds.test.ts`）、build 成功（`index-BbEaJ6rg.js` 611.86 kB / gzip 193.68 kB，修复后重构建）、e2e **11/11**、变异验证 17 处 + 评审修复后 2 处全命中、code-review-skill 全量 diff 评审 P0 1 / P1 3 / P2 4 / P3 6（除登记不改四项外全部修复）。判级 minor（新增用户可见能力；`POST /club/naming/sign` 退役为同仓 web 客户端同批替换、无跨仓消费）。

**缘起与拍板**（用户 2026-09-29 脑暴逐条裁决，计划文件 `memory/plan-v6.14.0-c3.md`；参照插件 `market_service` / `market_rounds` / `market_offers`）：C 块第三块，把 v6.12.0 起恒落空播报的 `offer_spawn` 接成真落库，并把冠名获取唯一化到招商轮报价。拍板：① **只保留报价、废弃主动签约**——`POST /api/club/naming/sign` 与冠名市场品牌直签入口下线；**不管有没有冠名都收报价**（插件排除有冠名队，本仓按用户裁决全员收价）；换冠名二选一「**现合同到期后接替**」（`queued` 待生效态，`uq_market_offer_queued` 一队一接班位）或「**解除当前合约**」（`terminate`，赔付沿用既有口径）；**关窗时触发轮**——下一窗 `windowSeq` 开窗时才定（`openWindow` 可指定任意值）⇒ **轮不绑目标窗口**，`opened_season`/`opened_window` 只记开轮时刻归档，靠 `uq_market_round_open (status) WHERE status='open'` 部分唯一索引保全局最多一个 open 轮。② `offer_spawn` 加 1 条即发种子「品牌上门」（`brand_visit`，池 30 → 31）。③ 随机池选择型占比 76% **先不调**，等真实体感。④ 赞助多层级化四深水区（A 品牌生态 / B 经济引擎 / C 跨系统联动 / D 全服博弈）**全部立项**，四份设计文档已落记忆目录（`design-sponsor-brand-ecology.md` 等 + `MEMORY.md` 索引）；`market_offers` **不预留** `slot_type`，纪律是「轮逻辑不写死 naming 语义」——slot 语义进 `package_json`，将来任何赞助层挂进招商轮都是加数据不改引擎。

**交付**（6 枚本地提交，按序）：

- `ec3fa98` feat(db)：迁移 **`0055_market_rounds.sql`**——`market_rounds (id, opened_season, opened_window, status open/settled, opened_at, settled_at)` + `market_offers (round_id, brand_id, club_id, package_no, amount, windows, package_json, status pending/accepted/queued/expired, created_at, expire_at, claim_token)`；索引 `idx_market_offers_round (round_id, brand_id, club_id)` 唯一（同轮同品牌同队一份）、`uq_market_round_open (status) WHERE status='open'`（全局最多一个 open 轮）、`uq_market_offer_queued (club_id) WHERE status='queued'`（一队一接班位）、`idx_market_offers_club (club_id, status)`；**`0056_event_seed_brand_visit.sql`**（即发种子「品牌上门」，conditions `{"requires_no_naming":true}`、effects `{"offer_spawn":1}`）；`tests/d1.ts` MIGRATION_FILES +2。
- `2159c5a` feat(market)：后端全量。新建 `src/worker/market-ops.ts`——轮生命周期（关窗批清盘：旧轮 `pending` → `expired` + 整轮无人签品牌 heat −`ignored` 钳 [0.5,1.5] → 开新轮）、`pickTargetsForBrand` 三档挑队（头部盯估值最高的 `min(2, offersPerBrand)` 队 / 新兴盯估值中游 / 口碑广撒零报价队兜底；估值 = `namingBaseFee` × 行业系数）、套餐（头部 → 进取 pkg2，其余稳健 pkg1）、TTL = `offerTtlHours` 72h（`ttl ≤ 0` 哨兵 `'9999-12-31'`）、`acceptOffer` 签约状态机（signed / queued / terminated 三分支 + 抢锁批）、`activateQueuedStatements` 转正（三触发点 = 关窗批尾 / 退约路由 / 关窗兜底）、`spawnVisitOffer`（`offer_spawn` 真落库：adopted 且无 active 冠名的品牌按热度加权递价；无开放轮 / 撞唯一索引 → 落空播报语义保留）、`parsePkgJson` 快照（pkgName / baseFee / bonusAmount / betAttend / betFans / brandHeat，合同按报价快照入账）。config：新键 `market_round_rules {offersPerBrand:3, offerTtlHours:72}`（注册表 **71 → 72**）+ `market_heat_rules` 加 `deal: 0.02` / `ignored: -0.03`。`src/worker/routes/clubs.ts`：`quote` 改造（无约回 `{offers}`；有约回 `{contract, tier, satisfyFloor, renewal, offers}`）+ **新 `POST /club/naming/offers/:id/accept`**（body `mode: queued | terminate`）+ **删 `POST /club/naming/sign`**。`src/worker/routes/admin/brands.ts`：`GET /brands/market-round`（轮状态 + 全状态报价流水）+ `POST /brands/market-round/reopen`（手动清盘重开）。`src/worker/event-ops.ts`：`offer_spawn` 从播报改真落库 + 新条件键 `requires_no_naming` 进 `conditionOk` 与 LLM 草稿白名单。`src/worker/notify.ts`：`naming_offer` / `naming_offer_activated` 两模板。关窗批接线：清盘在档位校准之前、批尾转正 + 开轮 + 通知。
- `06637cf` feat(web)：`CoachPanel` 冠名卡「收到的报价」区（无约直签；有约行内二选一 queued / terminate + confirm 赔金提示；queued 显示待接替态）、`BrandsPage` 招商轮区块（轮状态 + 流水表四状态徽标 + 手动重开）、`api.ts` 类型（`ClubOffer` / `NamingOfferAcceptResult` / `NamingQuoteResponse` 改造 / `MarketRound` 系）、`queries.ts`（`useNamingQuote` / `useNamingInvalidation`）、`adminQueries.ts`（`MARKET_ROUND_KEY`）。
- `20eb6ff` docs(test-plans)：`docs/test-plans/v6.14.0-c3.md`（qa-test-planner 设计：**69 TC** = P0 46 / P1 19 / P2 3 / P3 1，16 条变异建议清单，最坏情况口径 10 条）。
- `18634ce` fix(market)：测试轮实测抓出**缺陷 A**——`activateQueuedStatements` 批内「合同 INSERT 在前」使 offer 占坑 UPDATE 的守卫恒假（offer 永停 queued、审计不落、`uq_market_offer_queued` 位永不释放）；修法 = **offer 占坑 UPDATE 提前到合同 INSERT 之前**。
- `2dddef2` fix(market)：code-review 修复（P0 1 / P1 3 / P2 4 / P3 6）。**P0-1** `acceptOffer` 抢锁批守卫不闭环（抢锁赢但下游守卫假 → 半笔提交；抢输方非零改行）→ **`claim_token` 方案**：`market_offers` 加 `claim_token` 列（`0055` 尚未 apply 生产，直接改迁移），signed 路径守卫全上提抢锁句、后续语句统一 claim 守卫、批后按抢锁句 `meta.changes` 判 409「报价已被处理或条件已变化」；terminate 赔款改 `ref('offer', offerId)` 幂等 + claim 守卫。**P1-1** queued 分支撞 `uq_market_offer_queued` 由 500 改预检 409「已有一份待接替报价」；**P1-2** `spawnVisitOffer` 的 NOT EXISTS 去 `status` 谓词（与唯一索引同口径，重发走落空）；**P1-3** 转正语句无条件生成（同批被腾出的冠名位当窗即转正）、`activated` 按构建期过滤喂通知。**P2** actor 透传（`windowHomeStatements` `opts.actor`）/ 赔款复用 `terminatePenaltyOf` / 首轮重开入口移出条件块 / 测试计划补竞态风险行；**P3** quote 无约分支不白读 `stadiums`、`expireAt` 9999 哨兵显示「本轮内有效」。

**有意偏离插件（留痕）**：① 插件排除有冠名队、本仓按用户裁决**全员收价**；② 插件 offer 可议价、本仓**无议价**（一次性报价 + 换约二选一）；③ 本仓关窗无 redo / 强制重算，`seededUnit` 确定性伪随机替代插件 `window_summaries` 重算；④ 轮不绑目标窗口（`opened_*` 只记开轮时刻 + 部分唯一索引保单 open 轮）；⑤ 每品牌每轮固定 `offersPerBrand = 3` 份定向明标，不做暗标 / 先到先得；⑥ 不做 24h 到期提醒；⑦ 多层级赞助本体本轮只出设计文档。

**测试与评审**：测试计划 69 TC 中 **64 条 vitest 覆盖**（TC-UI-01..04 留 e2e / 人工；TC-ACCEPT-16 P3 注入）；**变异验证 17 处全命中**（3 处首轮空转按最坏情况口径补强后命中）+ 评审修复后 2 处（claim 置空、idempotent 翻转，各恰红 1 例）。**缺陷 A 与 `claim_token` 是本增量最有价值的经验**：同批内守卫语句读到的是**上一句执行后的真实行状态**——参照语句排在被改语句之前，守卫恒假（缺陷 A：合同 INSERT 在前，offer 占坑 UPDATE 的 `WHERE status='pending'` 永远读不到「已被本批占用」）；抢锁与后续守卫必须锚在**同一列**（`claim_token` 一次性写入，不许一半锚抢锁句、一半锚业务态），批后还要按抢锁句 `meta.changes` 判 409，否则抢锁赢家与下游守卫不一致会半笔提交（P0-1）。

**验收实测**：`npm run typecheck` 三份 tsconfig 全清（多轮）；vitest 全量 **60 文件 / 1062 例全绿**（v6.13.0 基线 59/990，净 +1 文件 / +72 例 = 新建 `tests/market-rounds.test.ts` 72 例，另加夹具 `tests/market-helpers.ts`（`seedOpenRound` / `seedOffer` / `signViaOffer`）与既有测试改造：config 71→72、event-ops 种子 30→31（9 即发 + 22 选择）、naming-ops 签约用例迁 `signViaOffer`、naming-tiers TC-CFG 72 + TC-QUOTA-03 源码锁迁 `market-ops.ts`）；e2e **11/11**（本机 Chrome，`npm run build` + `npm run dev` 8791）；build 成功（`index-BbEaJ6rg.js` 611.86 kB / gzip 193.68 kB，修复后重构建；发布前以最终版本号下重构建产物为准）。

**已知不改（登记）与残余风险**：`spawnVisitOffer` 的 INSERT 在事件批之外（进程中途挂掉会留孤儿报价）；queued 转正不复查品牌名额；转正审计双路径重复行；terminate 换约残余竞态（名额预检与抢锁之间名额被抢 → 退约成功而无新约，极小概率）。

**发布记录（2026-09-29，用户下令「发布」）**：迁移 `0055`/`0056` 已于 push 前 apply 生产（`Executed 2 commands in 0.70ms`；只读核验：两表 + 3 条 offer 索引含 `uq_market_round_open` / `uq_market_offer_queued` 两个部分唯一 + `brand_visit` 种子 + `claim_token` 列在场，`d1_migrations` 56 条）；push `07f050c..8cf8f12`（7 枚提交 = v6.14.0 六枚 + docs 收口枚随行）触发 CF Workers Builds 自动部署，生产 Version **`df0640af-60c2-43c1-a5ba-c25b38a57e02`** @2026-09-29T10:09:11Z（Source `Unknown (deployment)`）。上线回读：`/api/health` / `/api/players?limit=1` / `/api/clubs` / `/api/squads` / `/api/market/listings` 全 200；匿名探针 `/api/admin/brands/market-round` / `/api/club/naming/quote` / `POST /api/club/naming/offers/1/accept` 均 401（挂载且守卫生效）；旧 `POST /api/club/naming/sign` 404（已下线）；线上入口资产 `index-BbEaJ6rg.js`（sha256 `630cd160…`）与本地构建逐字节一致、线上 JS 版本串 `6.14.0`。**生产迁移现状：已到 `0056`**。

---

## v6.13.0 · C2 冠名深度（档位性格 + 情绪演化 + 品牌主动解约 + 联赛冠军加成）

**状态**：**已上线**（2026-09-28 发布批次：`0054` 先 apply 生产、再 push `77f6eea..07f050c`（14 个提交）触发 CF Workers Builds 自动部署，Version `1e3cc95a-…`；线上资产与本地构建 sha256 逐字节一致、回读 200/401 全过；11 个代码/测试提交 `960cc07`…`a2fda78` + docs 枚；typecheck 三份全清、vitest **59 文件 / 990 例**全绿（基线 58/964）、build 成功（`index-nK5xirMD.js`，6.13.0 版本号下重构建）、e2e **11/11**、变异验证 10 处全命中、code-review-skill 评审无 P0/P1）。判级 minor。发布顺序硬约束（`0054` 先 apply 生产再 push；`brand_pool` 新列未在场时关窗批的档位校准 / 演化 / 报价全都会打在缺列的表上）**已按序执行**。

**缘起与拍板**（用户 2026-09-28 脑暴六问逐条确认，计划文件 `memory/plan-v6.13.0-c2.md`）：D 块收官后按约定顺序进 C2。拍板记录：① Q2 **保事件情绪即时落库**（不回退 v6.12.0），演化只算上座 + 战绩两信号、事件权重 0（避免同一笔事件记两次账）；② Q3 档位**自动校准 + 手动锁档**，头部**准入下限 heat ≥ 1.0**，够格几家算几家、**可空缺**（用户自否了「注水抬热度」方案：通胀不可逆、钳 1.5 顶饱和后下限永久失效）；③ Q4 签约档位名额守卫 **C2 就做**（头部 1 队 / 新兴 2 / 口碑不限，不追溯存量）；④ Q5 冠军加成改判「做」，挂既有赛季结算按钮（赛季末钩子在 `settle-season` 全现成：幂等闸 / 硬阻断 / acknowledged 流程），冠军由 `result_confirmations` 本仓自算积分表、零跨仓依赖；⑤ Q6 **测试约定（长期）**：以后测试统一利用 qa-test-planner 设计，产出 `docs/test-plans/<版本>-<主题>.md`，约定已写入 AGENTS.md 测试节；⑥ 总定调：**插件只当参照系，可玩性与性能上有理由的偏离明确留痕**。

**交付**：

- 迁移 `0054_brand_tiers.sql`：`brand_pool` 加 `tier TEXT NOT NULL DEFAULT '口碑' CHECK (tier IN ('头部','新兴','口碑'))` + `tier_locked INTEGER NOT NULL DEFAULT 0`；种子按校准同规则预设（亚马逊 / 麒麟生物 / 阿迪达斯 → 头部，可口可乐 / 海底捞 → 新兴）。`tests/d1.ts` MIGRATION_FILES 追加。
- config 注册表 **68 → 71**：`market_satisfy_config`（attendWeight 0.5 / resultWeight 0.3 / lineBuffer 0.05 / championSatisfaction 0.1）、`market_tier_profiles`（三档全参数：地板 0.7/0.6/0.5、goodAttend 0.95/0.9/0.85、badAttend 0.6/0.6/0.5、penaltyMult 1.5/1.0/0.75、attendBuff 0.02/0/0、fansBuff 0/0/0.005）、`market_tier_rules`（topSeatRatio 8 / emergingSlots 2 / topHeatFloor 1.0 / emergingHeatFloor 0.9）；`market_heat_rules` 默认加 `champion: 0.10`。三个加载器逐字段兜底，坏值不炸关窗批。
- `src/worker/naming-ops.ts`：`recalibrateTierStatements`（校准只写变档行，省写配额）、`windowWinRate`（formPtsOf 同口径）、`satisfactionDelta` / `clampSatisfaction` / `evolveSatisfactionForClub`（演化语句 + 跌破地板同批追加 terminate 语句，report 带 delta 与信号）、`tierQuotaOf`、signNaming 名额预检 409 + INSERT 原子 COUNT 守卫。
- `src/worker/home.ts` 关窗批接线：批首校准（临时窗不跑）；`evolveFans` 第 7 参 fansBuff 只乘涨粉；冠名块内情绪演化 gated `windows_remaining > 1`；`windowActivityStatements` levels 加 attendBuff；返回 `notifications`（`naming_mood` / `naming_terminated`），`window-machine.ts` 在批提交成功后排队——**批回滚不发假通知**（优于 v6.12.0 window_signals 的批前排法）。
- `src/worker/season-settle.ts`：`leagueStandings` 纯函数 + `championBonusStatements` + `settleSeason` 集成（返回体加 `champion` 明细，跳过 note 进 warnings 触发 acknowledged；批尾 seasons UPDATE 改行才发冠军通知）。
- 管理端：`GET/PATCH /api/admin/brands` 扩 `tier`（枚举校验）/`tierLocked`（0/1），审计带前后档位；`GET /api/club/naming/quote` 透出 `tier` + `quotaLeft`（口碑 null），现约分支随约下发 `satisfyFloor`（前端低情绪预警用）。
- 前端：冠名卡（档位徽标带性格 tooltip、情绪文案改「每窗按上座与战绩演化，冠名类事件即时影响」、低情绪预警红标、签约列表档位徽标 + 名额提示、满额禁签）；BrandsPage 档位下拉 + 锁定复选 + 说明文案；api.ts 类型同步。
- 测试（qa-test-planner 首用）：`docs/test-plans/v6.13.0-c2.md`（TC-TIER / TC-EVO / TC-QUOTA / TC-CHAMP / TC-BUFF / TC-CFG 六域 26 用例 + 变异清单 + 回归套件）+ 新建 `tests/naming-tiers.test.ts` 26 例。

**有意偏离插件（留痕）**：① 事件情绪即时落库不进演化；② 头部准入下限 + 头部可空缺；③ 名额守卫前置签约端点且原子化；④ 低情绪预警 + 档位徽标常驻可见（信号明细放站内信、免新表）；⑤ 性能：只触碰 adopted 品牌（≤30）与 active 合同（≤20），读量百行级/窗；⑥ 冠军判定本仓自算积分表（插件从播报侧拿结果）。

**验收**：typecheck 三份全清；vitest **59 文件 / 990 例**全绿（基线 58/964，净 +1 文件 / +26 例）；build 成功；e2e 11/11。变异验证 **10 处全命中**（校准去准入下限 → TC-TIER-02 红；漏锁档过滤 → TC-TIER-03 红；负向不乘 penaltyMult → TC-EVO-01 红；点球按胜负计 → TC-EVO-02 红（首轮未命中：胜率口径下平负对主队同值，补客队视角断言后命中）；解约判断改 `<=` → TC-EVO-05 红（首轮测试值没踩到边界，改 0.7375 精确落地板后命中）；弃权不按 3:0 计净胜球 → TC-CHAMP-01 红；tiebreak 去净胜球 → TC-CHAMP-02 红（首轮名字序与净胜球序碰巧一致，反序构造后命中）；冠军守卫改恒真 → TC-CHAMP-08 红；fansBuff 乘掉粉分支 → TC-BUFF-02 红；attendBuff 不乘 → TC-BUFF-01 红）。

**抓到并修复的真缺陷**：`signNaming` 对不限额档（口碑）bind `quota ?? 0` 使原子守卫 `COUNT < 0` 恒假——**口碑档品牌签约恒 409**，由 TC-QUOTA-04 首轮即抓出（`0b66220` 修复：不限额档不加子查询）。

**已知不改（登记）**：冠军为 CPU 队 / 无冠名等跳过 note 进 warnings ⇒ 该类赛季每次结算都要带 acknowledged（按计划裁决，接受）；冠军通知在结算批成功后排队，与 D2 事件通知同机制；`winner_team` 列在冠军 SELECT 中冗余保留（ConfirmedRow 形状复用）。

## v6.12.0 · D3 随机事件域（满意度与经营信号消费端 + LLM 草稿工坊 + 种子扩池）

**状态**：**已上线**（2026-09-28 发布批次，Version `55a54d84-…`；typecheck 三份 / vitest 58 文件 964 例 / build / e2e / 变异验证 13 处 / code-review-skill 评审修复）。含迁移 `0051_naming_satisfaction.sql` / `0052_event_seeds_batch2.sql` / `0053_event_drafts.sql`，并**直接编辑了尚未 apply 的 `0047_event_pool.sql`**（窗口期合法：apply 过的迁移一律不改，要改新增文件）——`0045`–`0053` 共 9 枚已于 push 前 apply 到生产。判级 **minor**：新增用户可见能力（冠名卡品牌方情绪 / 经营信号三消费点 / 管理端草稿工坊 / 待选上限），向后兼容。

**缘起与拍板**（用户 2026-09-28 脑暴逐条确认，计划文件 `memory/plan-v6.12.0-d3.md`）：D3 = D 块第三块，把 v6.11.0 选项概率表里标「（v6.12.0 生效）」的三类消费端落库，加上 LLM 草稿与种子扩池。拍板记录：① LLM 做到「文案 + 结构草稿」两档；② LLM 提供方走通用 env 不绑厂商（`LLM_API_BASE` / `LLM_API_KEY`（secret）/ `LLM_MODEL`，未配 503 旁路）；③ 草稿入池用独立草稿表 `event_drafts` 审校，不直改 `event_pool`；④ 满意度展示 = 数值 + 状态标签，文案定稿「**品牌方情绪：低落 / 平静 / 高涨**」（阈值 <0.8 / 0.8–1.2 / >1.2 纯展示，C2 接管行为）；⑤ signals 教练感知 = 全套注记（本仓无关窗汇总通知 ⇒ 落账本 memo + 给有非中性信号的队单发 `window_signals` 通知）；⑥ 同队待选上限 **3 条**（随机达上限跳过计 capped、点名 409）；⑦ 新 6 条种子按我拟草案、用户确认后落库；⑧ 存量 `0047` 种子（未 apply 窗口期）satisfaction 与 signals 都补（摸底订正：`brand_cocreate` / `brand_poach` 插件本就带 satisfaction，实际只补 crisis / anniv 两条）。`offer_spawn` 经用户裁决**挪 C3**（招商轮是它的前置，D3 恒按「无开放招商轮次」落空播报）；satisfaction **只落事件满意度**（三信号演化 / 品牌主动解约 / 档位性格留 C2）。

**交付**：

- 迁移：`0051`（`naming_contracts` 加 `satisfaction REAL NOT NULL DEFAULT 1.0`，钳 [0,2]）；`0052`（新种子 6 条：`legend_visit` 即发 / 4、`sponsor_audit` 即发 / 3 requires_naming、`mascot_debut` 选择 / 5、`adboard_row` 选择 / 4 requires_naming、`wifi_upgrade` 选择 / 4、`city_fair` 选择 / 5——风格对齐 0047、效果按确认草案，池 **24 → 30 条**）；`0053`（`event_drafts` 表：`kind CHECK IN ('text','struct')` + `payload_json` + `source_event_id` + `status CHECK IN ('draft','adopted','discarded')` + `idx_event_drafts_status`）。`0047` 编辑补存量：`brand_crisis` 声援 +0.2/+0.1、切割 −0.4；`brand_anniv` +0.3/+0.15/+0.1/+0.05；`tifo_viral` / `bad_press`（instant）与 `new_wave` / `merch_hit` / `scalper_raid` / `food_fest` / `derby_buzz`（选项分支）补 signals。
- config：`event_clamps` 加 `satisfaction: 0.5`；新键 `event_signals`（`fan_mood` step ±2 / `upkeep` mult 0.5–2 / `fee_mod` mult 0.5–2，带 label，同插件 `SIGNAL_DEFAULTS`）；`event_rules` 加 `maxPending: 3`（钳 0–50，0 = 不限）。注册表 **67 → 68**。
- `src/worker/event-ops.ts`：satisfaction 真落库（钳 ±0.5、`MAX(0, MIN(2, …))`、PENDING_GUARD；无冠名播报「本队没有生效冠名，落空」）；`cleanSignals`（插件 `_clamp_signals` 同口径：未登记名丢弃、非数值丢弃、step 对称钳、mult 区间钳、0 丢弃、全空 null）后入 `effects_json`（`applied.signals`）；`collectWindowSignals`（只认 `resolved`/`expired` 归档窗，step 求和 / mult 连乘后终钳）+ `windowSignalNoteLines` + `queueWindowSignalNotes`；`clampEventDraft`（LLM 结构草稿钳制：event_id 正则、条件白名单 + 区间、效果键逐一钳幅、选项 2–4 / 结果 1–4 / w 1–100、坏草稿 400、返回 `adjustments`）；`pickEvent` 剔除「choice 且 `choiceDeadlineHours<=0` 且无选项」的永久 pending 窄口（随机 + 点名同拦）；待选上限（随机 capped 跳过 / 点名 409）；超时兜底记 **`expired`**（`0048` 注释原义归位，玩家 / 管理员结算仍 `resolved`，读侧 `status<>'pending'` 兼容）；pending 分页口径统一钳 1..50；`resolveEvent` 白读收敛（ctx 与效果依赖只在不跳过时装）。
- 关窗批三消费点：`home.ts` 维护费 ×upkeep（memo 追加「经营信号：维护负担 ×N」）、死忠演化 ×(1+fan_mood/100) 钳 [0, cap]、冠名费经 `naming-ops.ts` 的 `opts.feeFactor` ×fee_mod（memo 追加「经营信号：冠名费 ×N」）；尾部 `queueWindowSignalNotes`。
- LLM 草稿工坊（管理端 only，不进玩家请求路径）：`src/lib/llm.ts`（`llmConfigured` 三变量齐 / `llmChat` OpenAI 兼容 chat/completions 60s 超时 / `llmChatJson` 剥围栏解析；未配 503、网络 / HTTP / 空回包 502 带原文）；`src/worker/routes/admin/events.ts` 扩 6 端点：`GET /events/llm-status`、`POST /events/llm-draft`（text 改写池内事件文案 / struct 按 schema 出 JSON 过 `clampEventDraft`）、`GET /events/drafts`、`PATCH /events/drafts/:id`（审校修订：text 改 template、struct 重过钳制并把新 `adjustments` 并进 note）、`POST /events/drafts/:id/adopt`（text 写 `event_pool.template`——表无 `updated_at` 列不写；struct INSERT `source='custom'`，event_id 撞车 409）、`POST /events/drafts/:id/discard`；全程审计（`event_draft_adopt` / `event_draft_discard` / `event_draft_update`）。
- cron：`runSettleTick` 把超时兜底**挪到通知补发之后并各自 try/catch**（v6.11.0 的可选改进本轮兑现：迁移未 apply 时只挂兜底一环，不再连坐 tick 全停；失败挂返回值 `error` 供手动 tick 排查，`tickChanged` 不看 error）。
- 通知 `notify.ts`：`window_signals` 模板（📶 信号人话注记行）；`event_resolved` 的 `how` 由结算方带「（超时自动结算）」尾注。
- 前端：冠名卡加「品牌方情绪」行（数值 + 低落 / 平静 / 高涨，无冠名不显示）；`EventsPage` 加「草稿工坊」区（LLM 探针决定生成按钮可用性；生成 → 展开修订 → 采纳 / 废弃，struct 以 JSON 文本框修订、服务端重钳）、流水状态列加「超时结算」徽标、capped 文案点名待选上限；`api.ts` 加 `LlmStatus` / `EventDraftStruct` / `AdminEventDraft` / `LlmDraftResult` / `EventDraftAdoptResult` 与 `NamingContract.satisfaction`。
- `tests/d1.ts` MIGRATION_FILES +3（0051/0052/0053）。

**实测与验收**：`npm run typecheck` 三份全清；`npx vitest run` **58 文件 / 964 例全绿**（v6.11.0 基线 57/950；净 +1 文件 / +14 例）；`npm run build` = `dist/assets/index-EzgY4LFq.js` 608.56 kB / gzip 192.56 kB；e2e **11/11**。变异验证 **13 处全命中**（每处定向弄坏、确认红的正是对应断言后还原）：satisfaction 钳幅 1 红 / 无冠名落空 1 红 / signals 清洗 1 红 / upkeep 乘区 1 红 / mood 乘区 1 红 / fee_mod 乘区 1 红 / 待选上限随机路径 1 红 / 点名 409 1 红 / expired 终态 1 红 / `clampEventDraft` weight 钳 1 红 / LLM 503 旁路 1 红 / 采纳守卫 1 红 / PATCH 修订守卫 1 红；**首轮 2 处空转**（upkeep 只锁 memo 没锁金额、llm-status 只测「全配 / 全不配」没测部分配置）按最坏情况口径**补强测试**后命中——维护费信号加金额对账、llm-status 加「缺 model = 未配置」例。

**评审修复**（code-review-skill：无阻塞项）：非草稿行隐藏无效的「查看 / 修订」按钮（展开区只渲染草稿状态，原按钮点了没下文）；`llm-draft` struct 路径移除加载了未用的 `loadEventRules`。

**记为已知、本轮不改**：

- `window_signals` 通知无去重闸：关窗批在 `queueWindowSignalNotes` 之后失败重试会重发同窗信号通知（信号内容本身幂等，只是重复打扰；概率低，留观察）。
- 信号按 occurrence 归档窗收集：选择型拖到归档窗关闭后才结算的信号落在已关窗里、不再被消费（fan_mood ±2 / 乘数 ≤2，幅度小，登记接受）。
- 跨仓待确认（接 v6.11.0 的白名单问题）：`window_signals` 模板同样要确认插件是否按白名单拒收。
- 满意度行为面（三信号演化 / 低于下界主动解约 / 档位性格 `attend_buff`·`fans_buff`）与招商轮留 C2 / C3；`offer_spawn` 等 C3 招商轮建表后接真实落库。

**生效面**：迁移 apply + push 后——教练在冠名卡看到品牌方情绪；冠名类事件真改满意度、舆情类事件经关窗批改维护费 / 冠名费 / 死忠并收到信号通知；同队最多 3 条待选事件，超时兜底记 `expired`；管理员在事件页用 LLM 生成 / 修订 / 采纳事件草稿（`LLM_API_*` 未配则生成置灰，其余功能不受影响）。

---

## v6.11.0 · D2 随机事件域（选择型事件 + 玩家互动 + 超时兜底）

**状态**：**已上线**（2026-09-28 发布批次，Version `55a54d84-…`；typecheck 三份 / vitest / build / 两轮变异验证 / code-review-skill 评审修复）。含迁移 `0050_event_occurrence_reminded.sql`（`event_occurrences` 加 `reminded_at`），已随发布批次 apply 到生产。判级 **minor**：新增用户可见能力（教练端事件卡 / 选项互动 / 到期自动结算 / 通知），向后兼容（加列默认空串，D1 口径与既有流水不动）。注：D1 记录里写的「D2 零迁移」不准确——D2 实际加了 `0050` 一列（非结构性，只是提醒去重闸），选择型的主体字段确实在 `0048` 已建全。

**缘起与裁决**：差异排期 D 块第二块。参考插件 `services/event_engine.py` 的选项结算路径（`_resolve_choice` / `_roll_option`）与倒计时式处理逐条核对后落到本仓。必然改写与裁决（用户）：① 插件靠 `window_summaries` 支持**强制重算**撤销上次流水重记，**本仓关窗无 redo 机制** ⇒ 选项结果改用**确定性伪随机**（`seededUnit([occurrenceId, choiceNo], 0)`）——种子里带 occurrence 与选项号，同一 cell 重放得同结果，无需撤销。② 超时兜底取**净额最差**（`money − maintenance` 最小），不掷概率、不再抽样，保证「逾期 = 最坏」的直觉与可审计性。③ `choiceDeadlineHours = 0` 表示**不设时限、永不自动兜底**（只能玩家自己点），不是「立刻到期」。本轮**不做**：`satisfaction` / `signals` / `offer_spawn` 三类消费端与 LLM 文案（D3 / v6.12.0）、C2/C3 冠名深度。

**交付**：
- 迁移 `src/db/migrations/0050_event_occurrence_reminded.sql`：`ALTER TABLE event_occurrences ADD COLUMN reminded_at TEXT NOT NULL DEFAULT '';`（空串 = 未提醒，非空 = 已提醒时刻，UTC ISO，与 `deadline_at` 同格式）。选择型的其余字段 `0048` 已建全。
- `src/worker/event-ops.ts` 新增：`parseEventOptions`（解析 `options_json`，非法回空数组）、`worstOption`（净额 = `money − maintenance` 取最小，并列按选项号、结果下标升序）、`rollOptionOutcome`（选项内按 `w` 加权抽结果，权重 `max(1, trunc(w))`，抽样种子钉 `[occurrenceId, choiceNo]`）、`renderChoiceText`（选项文案：时限 + 逐条选项 `no. text`）、`shortDeadline`（时限人读化）、`resolveEvent`（玩家选定 / 最差兜底 / 号越界兜底 / 无选项信息跳过；效果语句与状态 UPDATE 放同一批）、`expirePendingEvents`（cron 兜底 + 24h 提醒）、`listClubEvents`（教练端待选 + 最近已结视图）。
- 抽取侧放开：`triggerEventBatch` 的随机路径**不再只抽即发型**（选择型抽中只挂待选、当刻不落效果）；点名触发对选择型同样放行（D1 的「要等 v6.11.0（D2）开放」400 已撤）。
- 端点 `src/worker/routes/clubs.ts`（权限键 `club.squad.manage`）：`GET /api/club/events`、`POST /api/club/events/:id/choose`。路由层先查 occurrence + 事件定义，再拦 404（不存在）/ 403（不属本队）/ 409（已结）/ 400（`choiceNo` 非整数或不在选项表内），然后才交给引擎——引擎层的宽容兜底（超时与无效号路径要用）不适用于玩家自己点错号码。
- cron 接线 `src/worker/index.ts`：`runSettleTick` 加 `expirePendingEvents`；`tickChanged` 加 `events.expired > 0`（兜底会落死忠 / 影响力等公开列，必须触发；24h **提醒**只写 `notifications` 与 `reminded_at`，不算公开数据变更，不进判据以免为站内信白白 purge 缓存）。
- 通知模板 `src/worker/notify.ts`：`event_resolved`（结算回执，含口径与效果）、`event_deadline`（距时限 24h 提醒，注「过期按**资金**最差结果自动结算」）。入队点唯一：`resolveEvent` 尾部（领行成功后）与 `expirePendingEvents` 的提醒段。
- 前端：`web/src/pages/club/CoachPanel.tsx` 新增「事件」卡（待选逐条列选项 + 一键选定、最近已结表）；`web/src/lib/api.ts` 加类型、`queries.ts` 加 `qk.events`；管理端 `web/src/pages/admin/EventsPage.tsx` 点名下拉由「只即发型」放开为全部已启用的，并标出「即发 / 选择」、触发结果加「待选」徽标。

**口径与幂等**：`resolveEvent` 的效果语句与末句状态 UPDATE 放**同一批**，幂等以 occurrence 行的 `pending` 为闸（账本效果走 `ledgerMovement` 的 `guardSql` 叠同一守卫）；并发抢同一行时 UPDATE 改 0 行 ⇒ 409。24h 提醒以 `reminded_at` 自己当闸（`WHERE id = ? AND status = 'pending' AND reminded_at = ''`）⇒ 同一条只提醒一次、并发 / 重放安全。`expirePendingEvents` **只挑 `deadline_at IS NOT NULL`** 的行 ⇒ D1 记录中已知残留的即发型 `pending` 幽灵行不会被误结算，`EVENT_TICK_LIMIT = 50` 每跳封顶。

**评审修复**（code-review-skill 只读代理全量审未提交改动：**无 P0**——不会重复加钱 / 丢钱 / 公开数据错乱；幂等三闸、效果与状态同批、死忠守恒、UTC 字典序比较、React 副作用顺序均正确。规则检查零命中：改动文件无 `as any` / Node builtin / 新运行时依赖，只用 D1 SQLite 方言，`/api/club/events/:id/choose` 落在 `src/lib/cache-policy.ts` 的 `/api/club` 前缀内、中央 purge 已覆盖。共 2 P1 / 6 P2 / 9 P3）：

- **展示侧标注**（P1-1）：`describeEffect` 拆出 `describeEffectPlain` + 第三参 `markPending`，`renderChoiceText` 传 `true` ⇒ `satisfaction` / `signals` / `offer_spawn` 三键在概率表里带「（v6.12.0 生效）」。种子 `src/db/migrations/0047_event_pool.sql` 的 brand 系选项 1 就是「65% 品牌满意度 +0.15」，而这三键本版**一条 SQL 都不产生**（只在 notes 里播报），不标出来等于把没生效的数字当卖点摆给玩家。
- **超时扫描下界**（P2-1）：结算不掉的残行（唯一可达来源「这个俱乐部已经不在册」）会永久留 `pending` 且 deadline 已过期，而扫描是 `ORDER BY id LIMIT 50` ⇒ 积满 50 条后 `expired` 恒为 0、整个超时兜底静默停摆。加 `deadline_at >= now − 7 天` 把伤害限住；**不发明终态**（`0048` 注释把 `expired` 定义成「超时兜底」、实际兜底记 `resolved`，改用它会与注释冲突），终态化留 D3。
- **24h 提醒上界**（P2-2）：查询补 `AND o.deadline_at > ?`，否则会给已经过期的行推「还有不到 24 小时可选（截止 …）」。
- **审计守卫**（P2-3）：`AuditEntry` 加可选 `guardSql` / `guardParams`（`src/lib/audit.ts`：带守卫时改走 `INSERT…SELECT…WHERE`，与 `src/worker/bypass.ts` 手写那版同形），`resolveEvent` 的审计挪到批次**首位**并挂 `PENDING_GUARD`。修的是「并发抢输的一方留下 `after` 快照并未生效的审计行」；顺序不可反——同批内逐条执行，排在状态 UPDATE 之后的守卫读到的已是 `resolved`、恒为假，赢家也会丢审计。SQL 仍只出现在 `lib/audit.ts`，`tests/ledger-audit-lock.test.ts` 的写入点锁未破。
- **`effects_json`**（P2-4）：`resolveEvent` 的 UPDATE 补 `effects_json = ?`（原来恒 `'{}'`）。`0048` 的列注释写明「实际生效的效果（选择型为选中分支的效果）」，管理端 occurrences 视图（`src/worker/routes/admin/events.ts`）读它，即时型本来就写。
- **教练端刷新**（P2-5）：`CoachPanel` 选定事件后补 invalidate `qk.myClub` + `['club','balance']`——事件效果改死忠 / 影响力，而同页「主场档案」卡直接渲染它们（数据来自 `useMyClubOverview()`），与设施升级 / 冠名同口径。
- **概率归一**（P3-1）：`renderChoiceText` 由「把原始 `w` 当百分数」改为按 `total` 归一后 `Math.round`（抽签比的是归一权重，只有「同一选项内权重合计 100」才等价，内置 18 条恰好合计 100、手写种子不保证）；`tests/event-choice.test.ts` 两处写死的断言随之订正为 `100%`。
- **文案口径**（P3-2）：「按最差结果自动结算」→「按**资金**最差结果自动结算」（`worstOption` 只按 `money − maintenance` 净额，不含死忠 / 影响力），四处：触发通知、`event_deadline` 模板、教练端卡片说明与逐条提示。
- **选项去重**（P3-3）：`parseEventOptions` 按 `no` 去重、丢后者。路由结算用 `find` 取第一个同号选项 ⇒ 重复号会让「按钮显示 A、实际结算到另一个 A」，前端 `key={o.no}` 也会撞。
- **绑定参数**（P3-7）：`EVENT_TICK_LIMIT` 由字符串拼进 SQL 改为绑定参数（两条查询）。

**记为已知、本轮不改**：
- **发布顺序耦合**（P1-2）：`runSettleTick` 无 try/catch 且 `expirePendingEvents` 排在 `dispatchPendingNotifications` 之前，若 `0050` 未 apply，引用 `reminded_at` 抛的是普通 SQL 错误（catch 只吃 `HttpError`）⇒ 每 5 分钟 tick 全抛、通知补发与缓存 purge 全停；`tests/d1.ts` 已把 `0050` 加进迁移清单，本地全绿掩盖此风险。**靠纪律解决**（先 apply 再 push），代码不动；「挪到通知之后 + 各自 try/catch」记为可选改进。
- **跨仓待确认**（P2-6）：新模板名 `event_resolved` / `event_deadline` 经 `src/worker/notify.ts` 原样发 `{qq, template, text}` 给 `${SYNC_BASE_URL}/notify`，非 2xx 留 `pending` 而消费端 `LIMIT 50` ⇒ 若插件按模板名白名单拒未知模板，会永久占队头。已核对平台侧注释（文本在平台侧渲染好，插件只负责发 QQ），但**插件仓 grep 不到任何 `/notify` 路由实现**，本地无法证实「未知模板名是否被拒」⇒ 列为待确认。
- **窄口与产品口径**（P3-4 / P3-5 / P3-6 / P3-8 / P3-9）：空 `options` + `choiceDeadlineHours <= 0` ⇒ 永久 pending（默认 72h 时限时 cron 会按「无选项信息，跳过」兜底，故窄）；INSERT occurrence 与 `event_trigger` 审计分两批；视图分页口径不一（pending 硬编码 `LIMIT 20` vs recent 钳 1..50）；空 options 分支前的五次白读；**随机池不再滤即时型**后 `0047` 权重即时型合计 28 / 选择型合计 94 ⇒ 掷中后约 77% 是选择型（此前 0%），且无「同队同时最多 N 条待选」上限 ⇒ D3 一并评估。

**实测与验收**：`npm run typecheck` 三份全清；`npx vitest run` **57 文件 / 950 例全绿**（v6.10.0 基线 56/916；净 +1 文件 / +34 例，全在 `tests/event-choice.test.ts`）；`npm run build` = `dist/assets/index-DLnw5qCr.js` 608.24 kB / gzip 192.43 kB。变异验证两轮：D2 本体 9 处**7 命中**——最差挑成最好 3 红 / 选项内权重被忽略 1 红 / cron 兜底连 `deadline_at IS NULL` 的即发型残留行也吃 1 红 / 路由不拦越界选项号 1 红 / 路由不校验归属 1 红 / 教练端 pending 不看 `event_type` 1 红 / `choiceDeadlineHours=0` 也设时限 1 红；**2 处未命中**（`resolveEvent` 的 UPDATE 闸、24h 提醒的抢闸）：同一不变量各被两道守卫守着（前者有 `row.status !== 'pending'` 早检，后者有查询里 `reminded_at = ''` 过滤），单线程测试不可独立观测——两处守卫注释均写明职责是**并发与重放**防线，不因未命中而删。评审修复新增 7 处**全命中**：展示标注 1 红 / 7 天下界 1 红 / 提醒下界 1 红 / 审计守卫 1 红 / `effects_json` 1 红 / 概率归一 3 红 / 选项去重 1 红。

**生效面**：迁移 apply + push 后——教练（`club.squad.manage`）在球队中心「事件」卡能看到待选事件并选定，距时限 24h 收到提醒，逾期由 cron 按净额最差自动结算并广播回执；管理端事件页点名下拉可对选择型事件直接点名（只挂待选）。

**下一步（待令）**：

- ~~**发布（需用户单独授权）**：① 先把迁移 `0045`–`0050` apply 到生产（生产现停在 `0044`）；② 再 push。**顺序不能反**——`0050` 未 apply 而代码先上线，`expirePendingEvents` 引用 `reminded_at` 会抛普通 SQL 错误，每 5 分钟 tick 全抛、通知补发与缓存 purge 连带全停（见上「发布顺序耦合」）。~~ —— **已于 2026-09-28 执行完毕**：`0045`–`0053` 共 9 枚先 apply 到生产，再 push（最终共 20 个提交，含 v6.12.0），Version `55a54d84-…`（详见顶部「当前版本」段）。
- **D3（v6.12.0）= D 块第三块**：① 三类消费端落库——`satisfaction`（满意度三信号）、`signals`（口碑信号）、`offer_spawn`（挂出报价）：本版这三键**一条 SQL 都不产生**、只在 notes 里播报，展示侧已标「（v6.12.0 生效）」；② LLM 文案，只做**管理端生成 + 落库审校**，不进玩家请求路径；③ 种子池扩到 ~30 条（现 24 条 = 6 即发 + 18 选择）。
- **D3 一并评估的 D2 遗留**：超时残行的**终态化**（`0048` 注释把 `expired` 定义成「超时兜底」而实际兜底记 `resolved`，语义要先统一；本版只加「7 天下界」限伤）；随机池放开选择型后**掷中约 77% 是选择型**（`0047` 权重即时型 28 / 选择型 94），是否要「同队同时最多 N 条待选」的上限；空 `options` + `choiceDeadlineHours <= 0` 的永久 pending 窄口；教练端视图分页口径统一（pending 硬编码 `LIMIT 20` vs recent 钳 1..50）；空 options 分支前的五次白读。
- **待确认（跨仓）**：`event_resolved` / `event_deadline` 两个模板名是否被插件按白名单拒收——平台侧注释写明「文本在平台侧渲染好，插件只负责发 QQ」，但插件仓 grep 不到任何 `/notify` 路由实现，本地无法证实；若确是白名单制，需在插件侧登记两个新模板名。
- **可选改进（未排期）**：`runSettleTick` 给 `expirePendingEvents` 与 `dispatchPendingNotifications` 各自 try/catch，并把超时兜底挪到通知补发之后——让「迁移未 apply」这类故障只影响兜底本身，不再连带停掉通知与缓存 purge。
- **更远**：C2 冠名深度（满意度体系三信号落地 + 品牌主动解约 + 档位性格 `attend_buff` / `fans_buff`）、C3 招商轮。

---

## v6.10.0 · D1 随机事件域（事件池落库 + 管理端触发 + 11 键效果即时结算）

**状态**：**已上线**（2026-09-28 发布批次，Version `55a54d84-…`；typecheck 三份 / vitest / build / 变异验证全过）。含迁移 `0047_event_pool.sql`、`0048_event_occurrences.sql`、`0049_stadium_event_pending.sql`，已随发布批次 apply 到生产。判级 **minor**：新增用户可见能力（管理端事件页 / 通知广播 / 账本事件列 / 主场预置消费），向后兼容（新表新列，既有流水与结算口径不动）。

**缘起与裁决**：差异排期 D 块（随机事件域）第一块。参考插件 `services/event_engine.py` + `services/event_effects.py` 逐字核对后落到本仓；**两仓窗口语义不同导致的必然改写**（用户裁决）——事件**不绑窗口**、发生在赛季进行中、可多次触发，occurrence 行只把触发时所在的 (赛季, 窗) 归档。D 块共三块：**D1（本版）= 事件引擎 + 池 + 管理端触发 + 即时型 + 11 键效果**；D2 = 选项型 + 玩家互动 + 超时兜底（v6.11.0；**此时记为「零迁移」，后订正：D2 实际加了 `0050` 一列 `reminded_at`，非结构性，见上文 v6.11.0 节**）；D3 = 三类消费端（satisfaction / signals / offer_spawn）+ LLM 文案 + 种子扩到 ~30（v6.12.0）。本轮**不做**：选择型事件的触发（表结构已建全，届时零迁移，点名触发会回 400「要等 v6.11.0（D2）开放」）、自定义事件编辑与改 JSON（池只允许启停）、招商轮（C3）、品牌主动解约与档位性格（C2 后段）、LLM 进玩家请求路径（D3 只做管理端生成 + 落库审校）。

**交付**：
- 迁移 `src/db/migrations/0047_event_pool.sql`：`event_pool (id, event_id UNIQUE, name, category, weight, event_type, conditions_json, effects_json, options_json, soft_conditions, template, source, status, created_at)` + **24 条种子**（`INSERT OR IGNORE`，与插件 `DEFAULT_EVENTS` 逐字同：**6 即发**——暴雨滂沱 8 / TIFO出圈 7 / 负面报道 5 / 球场挖出文物 2 / 政府补贴 3 / 安保存漏洞 3；**18 选择**——草皮病害 8 / 灯光故障 6 / 屋顶漏雨 6 / 球迷冲突 5 / 新浪潮 6 / 周边爆款 7 / 黄牛查抄 5 / 美食节 6 / 纪录片 5 / 加播一场 5 / 场馆闹鬼 5 / 演唱会联动 5 / 品牌危机 4 / 品牌周年 4 / 德比热度 6 / VIP包厢 4 / 品牌共创 4 / 品牌挖角 3，含 `requires_activity` / `requires_naming` 条件与 `options_json` 的 `w` 权重分支表）。插件注释写「22 条」是陈旧说法，实测 24 条。
- 迁移 `0048_event_occurrences.sql`：`event_occurrences`（含 `choice_no` / `outcome_json` / `deadline_at` 选择型字段，**一次建全 ⇒ D2 零迁移**）+ 索引 `(club_id, season)`、`(status, deadline_at)`；`0049_stadium_event_pending.sql`：`stadiums` 加 `next_attendance_mod REAL NOT NULL DEFAULT 1` + `next_weather TEXT NOT NULL DEFAULT ''`。
- config 两键（注册表 65 → **67**）：`event_rules`（`{hitProbability:0.4, maxPerClub:1, maxOccurrences:2, softConditionFactor:0.25, choiceDeadlineHours:72}`，逐字段钳制回落）与 `event_clamps`（`{money:8, fansPct:0.05, maintenance:5, brandHeat:0.3, buildCredit:5, influence:10, bookingCancel:2}`，一律取绝对值上界）。
- `src/worker/event-ops.ts`（新建）：`loadEventRules` / `loadEventClamps` / `loadEventPool` / `loadEventContexts`（7 路并行批量装队况：球场列含两个预置列、余额、设施、生效冠名、本窗档期、tour 队 id + 一次近赛果查询；**缺球场行的队全零兜底不跳过，clubs 表里没有的 id 跳过**）；`conditionOk`（min/max tier、min/max capacity（**max_capacity 是本仓补的，插件只有 min**）、min/max fans、min/max balance、`facility_min`、`weather_is`（读 `next_weather` 预置，没预置=不满足）、`last_result`（胜/平/负，弃权按取胜方、点球按平，与 `home.ts formPtsOf` 同口径）、`requires_naming`、`requires_activity`）；`pickEvent`（`status='adopted'` → 已达 `maxOccurrences` 剔除 → 硬条件不满足且 `soft_conditions≠1` 剔除 → 权重 = 满足 ? weight : weight × softConditionFactor → 加权单抽）；`renderEventText`（`{team}` / `{stadium}` 占位替换）；`applyEventEffects`（11 键）；`triggerEventBatch`（每队独立掷 `hitProbability`，`maxPerClub` 次；点名 `eventId` 绕过概率、条件与 `maxOccurrences`）。
- **11 键效果语义**（插件 `EFFECT_SPECS` 同序同钳幅）：`money` → `kind='event'` 流水（ref 锚回 occurrence）；`maintenance` → **本仓改记 `kind='maintenance'`**（草皮损坏同列，拿到独立闸；只钳正向，负值抬 0）；`fans_pct` → `fans×(1+v)` 钳 `[0, capacity]`；`attendance_mod` → `next_attendance_mod` **乘法叠加**钳 `[0.5, 2.0]`；`brand_heat` → 该队生效冠名品牌热度钳 `[clampLow, clampHigh]`，无冠名落空；`build_credit` / `influence` → 直改列（无流水，插件同）；`facility` → `{key, delta}` 收敛 ±1、钳 0–5、行缺失同批补 0 级行；`booking_cancel` → 按 `slot_no` **降序**撤 n 个（`booked_by` 不动）；`booking_gift` → 找首个空槽插入（`booked_by='事件'`）；`weather_set` → 写 `next_weather`（不在 `attendance_model.weather_probabilities` 里则落空不抛）；`satisfaction` / `signals` / `offer_spawn` 三条 **v6.12.0 才落库**，本批在 notes 里留痕播报（不静默吞掉）。
- `src/worker/home.ts`：`matchAttendanceStatements` 消费两个预置列——`next_weather` 非空且合法则**替代现掷天气**（memo 带「（事件预置）」）、`next_attendance_mod` **乘进需求**，同批清零（一次性，只对下一场主场生效）。
- 端点 `src/worker/routes/admin/events.ts`（新建，权限键 `club.clubs.manage`）：`GET /api/admin/events/pool`、`PATCH /api/admin/events/pool/:id`（只收 `adopted|discarded`，审计 `action='event_pool_update'`）、`POST /api/admin/events/trigger`（无参 = 给所有队各掷一次；`clubIds` + `eventId` 点名；缺省取开窗，两窗之间取可见赛季 + 窗号 0，无可见赛季 409）、`GET /api/admin/events/occurrences?season=&limit=`（LEFT JOIN 取队名，倒序，limit 钳 1–200）。
- 前端：`web/src/pages/admin/EventsPage.tsx`（新建，触发区 + 池表启停 + 流水表）+ `App.tsx` 路由 `/admin/events` + `AdminLayout` 导航第 10 项「事件」；`web/src/pages/Ledger.tsx` 加「事件」列（`FINANCE_NAMED_KINDS` 加 `'event'`，可为负）；`api.ts` 加 `LEDGER_KIND_LABELS.event` 与四个管理端类型；`src/worker/notify.ts` 加 `event_triggered` 模板（即时型触发即广播，站内信 + QQ）。

**口径与幂等**：本仓事件**没有关窗批可依附** ⇒ **以 occurrence 行自己当闸**——非账本效果语句一律追加 `AND (SELECT status FROM event_occurrences WHERE id = ?) = 'pending'`（账本效果走 `ledgerMovement` 的 `guardSql` 叠同一守卫），同批末句 `UPDATE event_occurrences SET status='resolved', …`；整批重放安全（账本另有 `(club, kind, ref_type, ref_id)` 查重闸）。批次内自带 `createAuditStatement`（`action='event_trigger'`，`origin` 由入参给 `'user'` / `'cron_tick'`）⇒ `event-ops.ts` **自带审计**，不进 `tests/ledger-audit-lock.test.ts` 的 `NO_OWN_AUDIT` 白名单。预置类效果（`attendance_mod` / `weather_set`）是**一次性**的：下一场主场结算时消费并清零。

**评审修复**（code-review-skill）：① `loadEventContexts` 原先给 `clubIds` 里任何 id 都装上下文 ⇒ 管理端点名写错 id 会留下幽灵 occurrence 与幽灵流水；改为只给 `clubs` 表里真实存在的 id 装（写错 id 静默跳过，响应的 `clubs` 计数即真实参与队数）。② `GET /events/occurrences` 的 `?season=` / `?limit=` 空串原先被 `Number('')` 吃成 0（静默回落到赛季 0 的空列表 / limit 被钳成 1 条）；改为空串按没给算。登记为接受：occurrence 的 INSERT 与效果批不是同一批（INSERT 先跑拿 `last_row_id`），进程中途挂掉会留 `status='pending'` 的即发型残留行——**D2 的 `expirePendingEvents` 必须只挑 `deadline_at IS NOT NULL` 的选择型**，否则会误动这类残留行；无 `stadiums` 行的队效果语句 0 行受影响但 notes 仍照播（插件同形）。

**实测与验收**：`npm run typecheck` 三份全清；`npx vitest run` **56 文件 / 916 例全绿**（v6.9.0 基线 55/873，净 +1 文件 / +43 例，全在新建的 `tests/event-ops.test.ts`）；`npm run build` 成功（`dist/assets/index-Txp-AYZf.js` 605.38 kB / gzip 191.68 kB）。变异验证 **12 处全命中，无空转**：`requires_naming` 条件失效 1 红 / `maxOccurrences` 上限失效 2 红 / money 不钳幅 1 红 / `PENDING_GUARD` 由 `= 'pending'` 改成 `IS NOT NULL` 1 红 / 随机抽取不过滤即发型 1 红 / 撤档取最小档位 1 红 / 弃权按失败方记 1 红 / `home.ts` 不消费 `next_weather` 1 红 / `home.ts` 不乘 `next_attendance_mod` 1 红 / 幽灵队守卫失效 2 红 / `?limit=` 空串回落失效 1 红 / `?season=` 空串回落失效 1 红。

**生效面**：迁移 apply + push 后——管理端侧栏多「事件」页（可按概率触发一轮或点名叫某队上演某事件，池可启停，流水可查），触发即广播站内信/QQ；账本多「事件」列；下一场主场结算会吃到事件预置的上座乘数与天气。**玩家侧入口要等 v6.11.0（D2）**。

---

## v6.9.0 · E 块球场档期（venue_bookings + 5 类活动预订 + 关窗结算入账）

**状态**：**已上线**（2026-09-28 发布批次，Version `55a54d84-…`；typecheck 三份 / vitest / build / 变异验证全过）。含迁移 `0046_venue_bookings.sql`，已随发布批次 apply 到生产。判级 **minor**：新增用户可见能力（教练端档期卡 / 账本活动列 / 关窗结算入账），向后兼容（新表新列，既有流水不动）。

**缘起与裁决**：差异排期 E 块——参考插件（`astrbot_plugin_whleague_revenue_system`）的球场档期域搬到本仓。**确定性伪随机替代插件的强制重算**：插件靠 `window_summaries` 撤销上次流水重记来保证重算一致，本仓关窗无 redo 机制，故改成「档位种子 → 收入/损坏额/损坏判定」三 draw 全确定（同种子同值），重放走账本闸被拦下、结果不变。**账本闸分离**（本仓补，插件无）：活动收入 `kind='activity'` / 草皮损坏 `kind='maintenance'` 都挂 `ref_type='booking'` `ref_id=档位行 id`，与基础维护费的 `('maintenance','window',refId)` 闸互不干扰。本轮**不做**：插件 `open_day` 的 `fans_pct`（插件自身未实现，本仓不补）；档期与比赛日的冲突校验（插件也没有，非比赛日档位是抽象序号）。

**交付**：
- 迁移 `src/db/migrations/0046_venue_bookings.sql`：`venue_bookings (id, club_id, season, window_seq, slot_no, activity_type, booked_by, created_at)` + `UNIQUE (club_id, season, window_seq, slot_no)`（唯一约束自带索引 ⇒ 按队+赛季+窗查档期走索引；插件无索引、本仓靠 UNIQUE 补齐）。
- config 两键（注册表 63 → **65**）：`activity_slots`（默认 `2`，界 0–20）与 `activity_config`（5 类逐字同插件 `_conf_schema.json`：演唱会 3.0–8.0 + 损坏概率 0.15 / 损坏 2.0–5.0、电竞赛事 2.0–4.0、球迷开放日 0.5、青训夏令营 1.0 + 青训系数 0.1、空置 0；**省掉 open_day 的 `fans_pct`**）。
- `src/worker/venue-ops.ts`（新建）：`loadActivityCatalog`（区间上下界成对且上界 ≥ 下界，否则退固定收入；非法单条剔除；全空 → 500）；`seededUnit(seed[], draw)`（FNV-1a `0x811c9dc5` 喂 seed+draw，splitmix32 收尾，返 [0,1)）；`activityIncome(def, type, pitchLevel, youthLevel, rolls)` 与插件 `formula.py:497` **严格同序**（先定收入 → 再判草皮损坏 → 最后 concert ×(1+0.1×pitch_level) / youth_camp ×(1+0.1×youth_level)，round 3 位）；草皮损坏概率按 `pitchDamageProb × max(0, 1 − 0.15×pitch_level)` 减免；`bookingSettlement`（seed = `[club_id, season, window_seq, slot_no]`，draw 0/1/2 = 收入 / 损坏额 / 损坏判定）；`windowActivityStatements`；`bookSlot`（越界 → 400「档位序号应在 1-N 之间」、未知活动 → 400「没有「X」这种活动」、非开窗 → 409；`INSERT ... ON CONFLICT(club_id,season,window_seq,slot_no) DO UPDATE`，返 `{booking, previous}` 供前端提示原档期被取代；可传已加载的 catalog 免重复读配置）。
- `src/worker/home.ts`：关窗批内每队结算档期（`youth`/`pitch` 设施等级改一次批量查询建两 Map，原本只查 youth）；`HomeWindowSummary` 增 `activityClubs` / `activityTotal`（纯报告字段，唯一使用点是 `src/worker/window-machine.ts:230` 的返回类型）。临时窗照算（与维护费/死忠同口径）。
- 端点（`src/worker/routes/clubs.ts`，权限键 `club.squad.manage`，无绑定 403）：`GET /api/club/bookings`（缺省看当前开窗，可用 `?season=&windowSeq=` 查历史——**必须成对给且是整数，给错回 400 不静默换窗**；回 `{clubId, open, season, windowSeq, slots, catalog[{key,name,incomeMin,incomeMax}], bookings}`）；`POST /api/club/bookings`（201 回 `{booking, previous}`；缺 `activityType` 400、开窗不符 409「只能订当前开窗的档期」）。
- 前端：`web/src/pages/club/CoachPanel.tsx` 新增 `BookingsCard`（档位表 + 已排活动 + 预计收入 + 改排下拉，非开窗只读）；`web/src/pages/Ledger.tsx` 加「活动」列（`FINANCE_NAMED_KINDS` 加 `'activity'`，草皮损坏仍归维护费列）；`api.ts` / `queries.ts` 补 `BookingsResponse` / `BookingResult` / `qk.bookings`。

**口径与幂等**：活动收入与草皮损坏**只在窗末随关窗批入账**（预订本身不写账本、免费）；同一档位重复关窗重放时账本闸按 `(kind, 'booking', 档位 id)` 拦下，`windowHomeStatements` 的汇总数是「本窗生成额」口径（与 maintenance/naming 一致，重放不回退）；活动类型可在窗内反复改，改的是同一行（id 不变，闸不变）。

**评审修复**（code-review-skill）：`GET /api/club/bookings` 的显式历史查询参数原先用 `Number(...)` + `Number.isFinite` 判定，`?season=`（空串 → 0）与 `?season=abc` 会静默回落到当前开窗；改为缺一参 → 400「要 season 与 windowSeq 成对给」、非整数 → 400「season / windowSeq 必须是整数」，并把 `getOpenWindow` 收敛成一次调用。登记为接受：关窗批每队多一次档期查询（与同循环内既有的主场/影响力查询形状一致，关窗频率极低）；`bookSlot` 先读 previous 再 upsert 的 TOCTOU 只影响提示文案。

**实测与验收**：`npm run typecheck` 三份全清；`npx vitest run` **55 文件 / 873 例全绿**（v6.8.0 基线 54/859，净 +1 文件 / +14 例，全在新建的 `tests/venue-ops.test.ts` 14 例）；`npm run build` 成功（`dist/assets/index-BxpVjMI6.js` 605.03 kB / gzip 191.61 kB）。变异验证 8 处全命中：草皮等级不降损坏概率 → 1 红；concert 不吃草皮加成 → 1 红；youth_camp 不吃青训加成 → 1 红；`seededUnit` 丢 draw 维度 → 1 红；草皮损坏挂 `ref_type='window'`（撞基础维护费闸）→ 3 红；越界判定改用 `SLOT_MAX` 忽略 `activity_slots` → 3 红；去掉开窗校验 → 1 红；关窗批不并入档期 → 1 红。另：`tests/ledger-audit-lock.test.ts` 的「写账本必须有审计」锁把新文件 `worker/venue-ops.ts` 判为违规，已在白名单 `NO_OWN_AUDIT` 加条目（自动路径并入关窗批的 home 段，ref 锚回档位行，可重建）。

**生效面**：迁移 apply + push 后——教练面板多「主场档期」卡（每队每窗按 `activity_slots` 排活动，收益与草皮损坏窗末进账本）、账本多「活动」列；管理端可在 config 页改档位数与 5 类活动参数。

---

## v6.8.0 · C1 冠名活化（品牌池落库 + 行业系数 + 续约 + 热度动态）

**状态**：**已上线**（2026-09-28 发布批次，Version `55a54d84-…`；typecheck 三份 / vitest / build / 变异验证全过）。含迁移 `0045_brand_pool.sql`，已随发布批次 apply 到生产。判级 **minor**：新增用户可见能力（管理端品牌池页 / 教练端续约 / 行业系数 / 热度演化），向后兼容（既有合同条款是签约快照，不受影响）。

**缘起与裁决**：差异排期 C1 块——参考插件（`astrbot_plugin_whleague_revenue_system`）的冠名域深度搬到本仓。两块**缓议**（用户裁决留 C2）：满意度体系（三信号满意度 / 过低品牌主动解约 / 档位性格 attend_buff·fans_buff）；招商轮（C3）。本轮**不做**：夺冠/成交/被冷落的热度触发（插件里这些挂在事件与市场成交上，归 D 块事件域）、事件 `brand_heat` 效果、插件活动开放日的 `fans_pct`。

**交付**：
- 迁移 `src/db/migrations/0045_brand_pool.sql`：`brand_pool (id, brand UNIQUE, heat, source, status, industry, created_at)` + 7 家种子（`INSERT OR IGNORE`，品牌名/热度/行业与插件 `brand_service.py:17-25` 逐字同：麒麟生物 1.2 医疗 / 阿迪达斯 1.1 运动 / 亚马逊 1.3 科技 / 可口可乐 1.0 饮食 / 海底捞 0.9 饮食 / 星海通讯 0.8 科技 / CVS Health 0.7 医疗）。插件的 `tier` / `packages_json` / `tier_locked` 三列留 C2（档位性格与自定义套餐）。
- config 两键（注册表 61 → **63**）：`naming_industry_factors`（`{医疗:1.2, 运动:1.1, 科技:1.3, 饮食:1.0}`；插件出厂 `market_industry_templates` 是空表 ⇒ 全 1.0，这里给真实默认表；未登记行业回 1.0，非法值剔除）；`market_heat_rules`（`{winStreak:0.03, slump:0.02, clampLow:0.5, clampHigh:1.5}`）。
- `src/worker/naming-ops.ts`：删硬编码 `DEFAULT_BRANDS`，改 `loadAdoptedBrands` 从 `brand_pool WHERE status='adopted'` 读；`quoteBrands` 增品牌数组与行业系数两个入参，`baseFee = round3(namingBaseFee(...) × industryFactor)`；`signNaming` 品牌改查池（弃用品牌 → 400「不在品牌池」）；新增 `renewNaming`（只剩最后 1 窗可续，按当前队况与品牌现热度重算三套餐，原地换约并更新 `started_season/window`；并发守卫 `WHERE id=? AND status='active' AND windows_remaining=1`，0 行 → 409）；新增热度三件套——`loadHeatRules`（缺行/非法回默认）、`brandHeatDelta`（纯函数，近 3 场记号：胜/平/负，全胜 `+winStreak`、全败 `−slump`、其余 null）、`windowBrandHeatStatement`（查近 9 行赛果 → 出 SQL 侧钳制累加语句 `heat = MAX(low, MIN(high, ROUND(heat + delta, 3)))`，同品牌多队同窗互不覆盖，弃用品牌不动）。
- `src/worker/home.ts`：关窗批里冠名分支接热度语句（仅常规窗随收租批走；`tourTeamId` 无映射的队跳过）。
- 端点：`GET /api/club/naming/quote` 有现约时多下发 `renewal`（同品牌按当前队况现算；品牌已弃用则 null）；新增 `POST /api/club/naming/renew`（教练权限键 `club.squad.manage`，与 quote/sign/terminate 同键）；管理端 `GET /api/admin/brands`（列表 + `active_contracts`）、`POST /api/admin/brands`（品牌名 1-20 字、热度界内、行业 ≤10 字，重名 409）、`PATCH /api/admin/brands/:id`（heat / industry / status 部分更新；**弃用守卫**：还有 active 合同 → 409「先等合同到期或解约再弃用」，插件没这校验、本仓补）。三者权限键 `club.clubs.manage`。
- 前端：`web/src/pages/club/CoachPanel.tsx` 冠名卡在 `windowsRemaining === 1` 时渲染续约套餐按钮组（品牌已弃用则提示「无法续约」）；新建 `web/src/pages/admin/BrandsPage.tsx`（内联改行业/热度 + 保存、弃用/恢复带确认、新增自定义品牌表单）+ `App.tsx` 路由 `/admin/brands` + `AdminLayout` 导航第 9 项「品牌池」；`api.ts` 加 `NamingQuoteResponse.renewal`。

**口径与幂等**：热度调整**无独立幂等闸**，靠关窗批第一句窗口状态原子闸（失败整批回滚）——与 fans UPDATE 同机制；点球决胜按平、弃权按取胜方（与 `home.ts formPtsOf:161-162` 战绩口径一致）；不足 3 场不动。合同费用是签约快照，热度只影响之后的报价与续约。

**评审修复**（code-review-skill）：① `GET /admin/brands` 的生效冠名数由按品牌相关子查询改一次 `LEFT JOIN` 聚合（品牌名无索引，7 家会重复扫 `naming_contracts`）；② `PATCH /admin/brands/:id` 空 body / 只带无关字段 → 400（原先会落一次空转 UPDATE 加一条审计）；③ `renewNaming` 审计改为 UPDATE 真改行之后才写（并发 0 行时不再留一条描述未发生变更的审计）。

**实测与验收**：`npm run typecheck` 三份全清；`npx vitest run` **54 文件 / 859 例全绿**（v6.7.0 基线 54/847，净 +12，集中在 `tests/naming-ops.test.ts` 23 例）；`npm run build` 成功。变异验证 5 处：报价去掉行业系数 → **3 红**；续约放开「仅剩 1 窗」限制 → **2 红**；热度演化不钳上限 → **1 红**；连败改成升温 → **2 红**；弃用品牌仍可签约 → **首轮空转（0 红）**，补测试（`signNaming` 弃用品牌 400 + 恢复后可签）后 **1 红**。

**生效面**：迁移 apply + push 后——教练面板 `/clubs/<本队>` 冠名卡出现续约入口（仅剩最后 1 窗时）、管理端侧栏多「品牌池」页；关窗时各队品牌热度按近 3 场演化。

---

## v6.7.0 · B 块可见性（近期主场战报 + 窗口财务汇总）

**状态**：**已上线**（2026-09-28 发布批次，Version `55a54d84-…`）。零迁移、零生产写，本地提交 `51a2380`（feat）+ `5327b27`（评审修复）随发布批次一起推送。

**缘起与裁决**：差异排期 B 块——参考插件的可见性能力搬到网页端，把已落库但用户看不见的数据亮出来。排期即裁决：B1 教练端近期主场收入、B2 窗口/赛季财务聚合；图表不做（内联 SVG 组件以后要用再抽）；UI 只展示当前赛季（API 留 `season` 参数不做切换器）。

**交付**：
- `GET /api/club/home-matches`（`src/worker/routes/clubs.ts`）：最近 10 场主场，`match_attendance` LEFT JOIN `stadiums`（容量→上座率）LEFT JOIN `result_confirmations`（`match_id` UNIQUE 不放大行）。对手恒为 `away_team_id`（attendance 行只在「本队是主队」时写入）；对手名用确认时快照 `rc.away_team`（评审中否掉了跨库查名的初版——AUTH_DB `team.id` 不是 tour 队 id，且快照本来就够）。六态赛果：胜/平/负/点球胜/点球负/弃权胜/弃权负 + 无赛果「待定」；合计金额 round2。
- `GET /api/club/finance-summary?season=`（缺省 `getVisibleSeason()`，非法参数 400）：比赛日按 `match_attendance (season, window_seq)` 聚合（写入时带窗口号，精确）；其余流水按 `created_at` 折叠进 `season_windows [opened_at, closed_at]`（两端含、在开窗口吃掉其后全部），一次折叠覆盖所有 kind，不逐 `ref_type` 猜；窗外流水进 `outside` 不计 totals；closingBalance 按 `(created_at, id)` 取末笔。三条查询 `Promise.all` 并行，流水量级每队数百行。
- 前端：`web/src/lib/queries.ts` 加 `qk.homeMatches` / `qk.financeSummary` + 两个 hook；`web/src/pages/club/CoachPanel.tsx` 新增「近期主场战报」卡（主场档案卡之后、home-only）；`web/src/pages/Ledger.tsx` 新增「窗口财务汇总」卡（教练可见：窗口行 + 赛季合计行，工资/维护费/冠名/富人税固定列 + 其余 kind 归「其他」，窗外流水行外注记）；`web/src/lib/api.ts` 加 `HomeMatchesResponse` / `FinanceSummaryResponse` 类型。

**评审修复（`5327b27`）**：① B2 金额求和统一 round2（与 B1 合计同口径，0.1+0.2 尾差收口）；② `totals.closingBalance` 回退到最后一笔有流水的窗口（末窗无流水不再把真值丢成 null）；③ 前端「冠名」列补 `naming_penalty`（违约罚金，负值），不再落「其他」。

**实测与验收**：typecheck 三份全清；vitest **54 文件 / 847 例全绿**（v6.6.3 基线 53/837，新增 `tests/club-visibility.test.ts` 10 例）；build 成功。变异验证 4 处各恰好 1 红：含端改开区间 → 边界例红；closingBalance 退化按 id → 乱序例红；matchday 漏赛季过滤 → 跨季混入例红；胜负判定取反 → 六态例红。

**生效面**：push 后即可用——教练面板 `/clubs/:id`（本队）新增战报卡，`/ledger` 新增窗口汇总卡。无迁移、无生产写、无配置变更。

---

## v0.1.0 · 地基（纯 Worker + 共享登录 + schema + SPA 壳）

**交付**：
- 纯 Worker 脚手架：wrangler.jsonc（assets + D1 平台库/TOUR_DB 只读 + 共享 KV + R2 + cron 5min + smart placement）、package.json、tsconfig×2、vite、.gitignore
- 共享登录透传：`whl_session` cookie → 共享 KV `sess:{token}` → TOUR_DB user 表 → 角色（admin/coach/viewer，locked=1 只读，must_change_pw 403 引导回赛事系统）
- D1 迁移 0001：§5 全部建表 + §17 索引
- `/api/health`（三资源可达）+ `/api/me`；SPA 壳：TopBar（cocoa+金描边+徽章图+「WHL 经理办公室」）、家族令牌 styles.css、Home 状态页、四个占位页
- core/tax.ts（交易税分段累进+强制拍卖 50%）+ Vitest 首测；徽章图入库

**验收**：wrangler dev 本地起；持赛事系统 cookie 打开自动认人、角色正确；`npm run typecheck && npm test` 绿。

## v0.2.0 · 球队与球员主数据（管理端最小集）

**交付**：
- config 服务（§13 键注册表：D1 config 表唯一来源 + isolate 内存缓存 60s + 涉密键掩码读取）
- 管理端：建俱乐部 / 8 位认证码 / 教练绑定 / 解绑（§3.2）
- **球员导入管线**（TECH_DESIGN §5.4）：FC26db 主源 + FC Editor 队壳通道，前端解析两段式预览确认，upsert 幂等只写 FC 源列，foot/position/prestige/china_plan 归一化，参考表静态 JSON 生成
- 期初余额导入（§14）；球员列表 + 球员卡首版（档案卡 dossier：球员卡 + 合同卷宗 + PSID 徽章小图标渲染）

**验收**：导入真实 FC26db 样例 → 球员卡 CA/PA/位置/国籍/徽章图标正确；绑队走通；运营列不被导入覆盖。

## v0.3.0 · 阵容注册与合规

**交付**：注册名单提交、限额校验（20-30 人含门将 / 训练营 ≤7 / CA·PA 限额梯度 / 工资帽 P1 占位）、注册快照、准入体检报告（P1 首版）。

**验收**：合规名单通过、三种违规名单各被拒且报错可读。

## v0.4.0 · 转会市场（挂牌竞价链）

**交付**：挂牌（价格校验）/ 出价（资金冻结 fund_holds）/ 抬价 / 截止惰性判定 + 顺延（交易日历）/ 无人出价下架费 / 审核队列（成交确认）/ 交易税 / 划款过户（completed 幂等单点）；挂牌板（卡柜）+ 出价历史 + 我的出价（冻结章）。

**验收**：双浏览器走通「挂牌→竞价→截止→审核→过户→账本可查」；并发出价不双花（§16 并发测试）。

## v0.5.0 · 签约谈判（signing）

**交付**：成交确认自动开会话、新 RC 提交（±10/±50% 校验）、E 快照（§6.7 全公式：幂律/续约加薪/sigmoid/衰减）、≤3 轮报价、满意度文案、直败与强约结算、成约即过户（transfer 单 signing→completed）、经纪人档位 + 窗口重掷、§6.10 保密规约落地（服务端隔离模块/API 面收敛/掩码/零注释/测试数值断言）。

**裁决（2026-09-12）**：① 激活成交与普通成交一样走谈判（六条成约路径统一适用，无豁免）；② 所有谈判会话均可在成约前直签训练营合同（固定 0.75m/5m，不占 4.3.4(3) 每窗 2 名下放名额，落库 source=trainee）。

**验收**：谈判三终局（成功/强约/直败）各走通；保密审计清单逐条过（响应无 p/eff/阈值、SPA bundle 无判定常数、日志无判定值）。

**状态**：主体完成（含直签训练营与激活成交入谈判）；窗口重掷随v0.7.0 窗口推进落地。

## v0.6.0 · 旁路操作 + 激活匹配 + 窗口

**交付**：海捞（新 RC 不设限）、续约（改违约金，规则 4.4.6 全套）、解约、激活（一窗一次 + 5 分钟出价窗 + 24h 匹配窗 + 差额销毁）、强制拍卖（1m 挂牌特例）；窗口状态机（open/close/推进前置校验无活跃会话 + 强制结算开关）。

**验收**：六类操作全路径 + 窗内回滚 4.4.10（§16 状态机测试全绿）。

**状态**：主体完成。旁路五入口（/api/transfers/*）+ 市场激活/匹配（首价即成交价、训练营直进待审、正式进 24h 匹配窗、差额审核时销毁）+ 强制拍卖（1m/CA 前六/税 50%）+ 窗口状态机（open/close/前置校验/window_force_settle 强结）+ 4.4.10 窗内回滚（RC+保护期还原+续约费退还）+ 前端全套（球队中心续约/解约、市场海捞与匹配面板、管理端窗口/强制拍卖/旁路审核单据渲染）；配套裁决与假设落 TECH_DESIGN §6.2/6.3/§15。

## v0.7.0 · 财政、赛季与通知（MVP 收口）

**交付**：流水账页（ledger-book）、手动记账兜底、赛季/窗口管理（绑定赛事）、赛果只读同步 + 确认钩子、XP 事件（自动 match_event + 补录）、成长结算首版（升级方案二选一 / 档位核定）、bot 通知（HMAC 投递 + AstrBot 接收插件）、M0 监控报表。

**验收**：PRD §5 MVP 闭环走查剧本全通；通知到达 QQ。

**状态**：主体完成（8 commits：b76ea06…978dcf1，244 测试）。财政流水账+手动记账、赛季建档/绑定赛事、赛果确认（快照幂等+XP 自动钩子）、XP 补录与赛季结算（里程碑/训练营/中国计划）、升级二选一+档位核定、bot 通知（HMAC 投递+AstrBot 接收插件，写入点=赛果确认/升级）、M0 报表；口径裁决落 TECH_DESIGN §15 假设 20-23。「通知到达 QQ」需部署配 SYNC_* 后联调；web 通知收件篮 P1。

## v0.7.1 · 走查修复与球员库（四裁决落地）

**交付**：走查四裁决落地——绑定层级重构（赛事绑赛季、窗口只管转会准入，0014 迁移+绑定管理端多赛事列表）、初始球员库（0015 initial_club_id+当前/初始双视图）、球员页页内页签（档案/属性/成长+六组细分卡/位置矩阵/星级行/角色带/六维雷达门将换轴）、家族用词表清扫+人数/工资卡口径（超上限红、低于下限蓝）；球员库公开页（筛选+keyset 游标分页）。

**验收**：走查问题清单一问一题闭环；code review（code-review-skill）通过。

**状态**：完成（12 commits：63d92db…b651278，259 测试）。裁决与口径落 TECH_DESIGN §11/§15 假设 24-25、PRD 4.7、UI_DESIGN §4.4/§5；review 修复球员库请求竞态与绑定列表排序。推送与部署待需求方确认。

## v1.0.0 · 球队绑定上收认证中心（auth + tour + club 三仓）

**交付**：球队绑定真源上收 auth（推翻 auth TECH_DESIGN §5.3「球队不进 auth」旧裁定并改判记录）——auth 0008 迁移三表（team 目录 / team_bind_code 中央码表 / team_binding 绑定）+ 机器端点五条 HMAC；tour/club 双入口发码烧码写同一张中央表（烧码 auth 单事务原子），两侧旧绑定表休眠保留防回滚、经只读 AUTH_DB 派生读；club 教练判定改「绑定即教练」（auth 对新账号自动发 club.coach，权限点无区分度）；存量迁移脚本 `migrate-team-bindings.mjs` 以 tour team_member 为基准（目录按队名精确匹配，冲突/单边出报告人工裁决）。

**验收**：tour 与 club 绑定/发码互通指向同一绑定关系；一账号一队全生态生效；三仓测试全绿（auth 96 / tour 16 / club 263）。

**状态**：已上线（2026-09-15 部署）。三仓推送（club 8824c42+123846c+7f513ce、auth 32405a6+e5a94d1+47bd100+1eebbb1+726415b、tour 31850c6+471797e）+ code review 通过（修复烧码并发竞速双绑定——条件 INSERT...SELECT 原子闸；register/link 审计同批化）。生产：auth 0008 远端迁移 + 迁移 SQL 已执行（目录 20 队/绑定 10 条/冲突 0/单边 0，club 侧目录关联待 clubs 表有数据后用 /api/team/link 补）；BIND_SECRET 已轮换（AstrBot 插件 bind_secret 需同步，否则 QQ 绑定验签失败）；auth 94cf8114 / tour efc97d59 / club 0303622e，机器端点验签烟测通过（正确密钥进业务层、错密钥 401）。生产补数据：16 支真实俱乐部已建（id=**FC26 TeamID**、name=tour 中文队名，2026-09-18 核对 16/16；原文误记为 tour team id；CPU 4 队当时未建——2026-09-18 更正为应建，见v1.6.0 CPU 待办；`seed-clubs.sql` 存档未提交）并经 /api/team/link 全部关联目录（linked 16/16，里昂→club 2 已验）。

## v1.1.0 · 球员库统一 + FC26 ID 对齐（进行中）

方向已裁决：以 club 球员库为准、tour 只读取（tour 侧不再独立维护球员库）；v1.0.0 已把 auth team 目录（tour_team_id ↔ club_id）建好留路。XP 名字匹配不动。

**FC26 ID 对齐（2026-09-16 已执行）**：球员/球队真源改挂 FC26 数据库 id（用户四裁决：①club `clubs.id` 换 EA id；②tour `team.id` 整体换 id 级联历史；③球员库 18408 人**暂缓导入**，成熟后经 agent 导入；④tour 570 球员同步换 EA id）。执行与验证：

- 匹配：tour 570 球员对 FC26db 18408 人——516 自动匹配 / 54 歧义 / 0 未中（`player-match.json`）；54 歧义后经 s901 阵容表复核全解（`s901-resolve.json`，52 同名唯一命中+2 队籍收窄，`rekey-fc26-s901.sql` 227 句补键已执行），570/570 均 EA id。
- tour 全库重键：team/player 两阶段 temp 中转（`rekey-fc26.sql` 574 句），team_member/entry/auth_code/tactic_submission.slots_json（110 处）/tactic.roster_json（91 处）/match_event/motm_vote 级联；本地彩排（生产快照 `fc26-test-dump.sql`，未提交）FK 违规 0 后生产经 D1 REST `/query` 单事务执行 567 句成功——**`--file` import 通道 defer_foreign_keys 会失效致 FK 回滚，必须走 `--command`/REST 通道**。
- 跨库目录同步：club `clubs.id` 重键 EA、auth `team.tour_team_id`+`team.club_id` 重键（`rekey-cross-auth.sql`，同为两阶段）；终验三库 0 孤儿、auth↔tour↔club 名称 0 不符，里昂 66/66。
- 脚本归档 tour 仓 `scripts/fc26-id-rekey/`。club 仓 `seed-clubs.sql` 已过时（id 已重键，勿再执行）。

**遗留**：`clubs.league_tier` 待需求方给分级（建表语句 tier 仅建时可定）；球员库导入（18408 人）暂缓。

**球员库首灌（2026-09-18 已执行）**：`E:/Downloads/FC26db20251217_fixed.xlsx` 的 `Base` 表（实际 **18407** 数据行，文档旧记 18408 含表头）+ Growth+ 名单，复用端上归一化代码（`src/core/import.ts` 的 `normalizeImportBatch`，按 1000 行切片，与 web 端 `web/src/lib/imports.ts` + `web/src/pages/admin/ImportsPage.tsx` 同口径）离线产 SQL 后 `wrangler d1 execute --file` 逐片直写生产（19 片）；**入库 18301 人**，被校验拦下 30 行（源值缺 `naID`=`#N/A` 与 `FootID`=`Not Found` 两列，本地与在线源均无源可补 → 搁置，生产至今 18301）。工具与报告在 `scripts/players-import/`（`generate-sql.ts` 产片、`overlay-missing.ts` 增量补录、`missing-fields-30.csv` 填值模板、`nation-id-reference.csv` 218 国、`players-import-report.md`），口径见该目录 README。另：主场存量（`scripts/revenue-import/`）16 球场 + 80 设施行同批直写生产；按 `name` 匹配俱乐部的旧脚本 `stadium-import.sql` 已删除（会给 4 支平台无档案球队造 NULL `club_id` 脏行），生产版只剩 `stadium-import-prod.sql`（显式 `club_id`，2026-09-18 执行）。

## v1.2.0 · 分级派生（报名定级，club 单仓）

**交付**：联赛级别不再建队时定死（`clubs.league_tier` 休眠）——当季级别由「auth 目录 club_id↔tour_team_id → season_tournaments 定级赛事（仅 league_premier/league_second，杯赛不参与）→ TOUR_DB entry 报名」三跳派生（`src/worker/tier.ts`，同 request memo）；注册提交派生不到级别 400 拦下（tier_pending），注册页报名状态条（红=未报名提示等待/绿=已报名+级别徽章）；管理端建队删定级单选、列表/注册快照/准入体检改派生显示（体检未报名标 tier_missing），clubs 概览徽章空显「未定级」；建队端点双模（AUTH_DB 未配置回滚通道照旧写休眠列）。

**验收**：升降级=换季报名哪座定级赛事就在哪级，club 库零人工写入；多赛事报名（联赛+杯赛）适配；tier.test.ts 7 用例 + 全量回归。

**状态**：完成（271 测试绿 + build ✓）。裁决与口径落 TECH_DESIGN §5.3/假设 27、PRD 4.3、UI_DESIGN 球队中心。推送与部署待需求方确认；生产上线前提：赛季开始前在 tour 建好甲级/乙级两座定级赛事并完成报名。

## v1.3.0 · 异常告警 + 管理介入 + 批量维护（已完成 1d83315+3aa1795）

**裁决**（2026-09-16）：三域三增量排期=v1.3.0（小件：告警+管理介入+批量维护）→v1.4.0（赛季结算域：奖金自动+结算按钮+忠诚奖金+growable 重判+下季封存）→v1.5.0（主场收入域：收入公式+设施经营+死忠演化，设施数据模型一次建全）；告警=强制审（命中进 review_tasks 打标，钱不动，宁误报不漏报）；管理介入四类全要（任意单据可撤/关+成交裁定扩权+俱乐部转会禁令+面板统一进审核页）；审核页批准可改裁定价。

**交付**：a 属性批量维护（POST /players/batch 整批原子 ≤200 + 前端文本行解析）；b 俱乐部转会禁令（clubs.transfer_ban 端点+守卫点买卖三 POST+谈判/签约，GET 不拦）；c 异常出价告警三判据（大额 review_amount_threshold 默认 40/短窗抬价/步长拉锯，结算时打标 review_tasks+审核页 ⚠️ 徽章，吞错不阻塞）；d 管理介入扩权（撤出价/强制送审/强制作废/强制成交/作废签约+审核页裁定价批准+admin_fee_adjust 审计）。

**验收**：告警命中单据全额进人工审核（资金零自动放行）；管理组可撤/关任意阶段单据且资金解冻球员还原；批量改属性整批原子回滚；禁令俱乐部无法挂牌/出价/签约。

**状态**：a/b/c/d 全部完成，code review 无阻塞项（284 测试绿 + tsc ✓ + build ✓）。

## v1.4.0 · 赛季结算域（已完成 6a9073d+c9aef8c）

**裁决**（2026-09-16）：①奖金分界=逐场即时入账（联赛胜平负/超级杯胜负/小组赛每胜平/淘汰赛晋级）+「赛事完结结算」通用按钮（入场/资格赛保底/小组赛剩余池按胜场占比）；②工资在窗末自动扣（v1.4.0 实现关窗批并入）；③忠诚奖金=现合同 effective_from 起算到结算时点、入俱乐部账；④结算前置=硬阻断（窗口未关/审核未清/谈判 active/市场未收尾）+软警示（未确认完赛果 acknowledged=true 确认后放行）。

**交付**：迁移 0017（seasons.age_cap + season_tournaments.stage_settled_at + 赛果快照补两队 tour id/stage_kind）；config 新键 prize_table/loyalty_tiers；prizes.ts 即时入账（AUTH_DB 目录映射 club_id，ledgerMovement 幂等闸 ref_type 分侧）；season-settle.ts 完结结算（stage_settled_at 原子闸）/赛季结算（忠诚分档+growable 重判+settled）/体检；window-payroll.ts 窗末工资+富人税（税基=扣完工资后余额）并入关窗批；管理端四端点 + 前端建季年龄上限/结算体检/结算按钮/绑定行完结结算。

**验收**：奖金幂等（同场重确认/重结算不双发）；完结结算 409 幂等；结算硬阻断 409、软警示需确认；忠诚档位 [[0.5,5%],[1.5,10%],[2.5,20%]] 取最高档；富人税=max(资金>125→20%，价值>700→5%)；growable=CA<PA 且 age≤本季上限。293 测试绿 + tsc ✓ + build ✓。

**注**：下季封存初始化并入「按季独立」语义（growable 重判在结算批按本季 age_cap 执行，下季建档时再按新上限重判）；死忠演化留位v1.5.0。

## v1.5.0 · 主场收入域（已完成 a4a5dc0 + review 修复）

**裁决**（2026-09-16 两轮拍板）：①收入=赛果确认即时入账三分（维护费/死忠演化留窗末）；②天气按 40/30/20/10 概率确认时掷出固化；③存量=revenue 插件库导出一次性导入；④设施扩建/升级操作先不做留远期（数据模型一次建全）；⑤影响力=球员项按规则 v5.2 公式自动算（0.25/0.13）+队壳/奖励分管理组维护；⑥近3场=平台已确认赛果，点球决胜按平局计；⑦冠名市场/活动档期/主场事件 P2 不做。

**交付**：迁移 0018（stadiums/club_facilities/match_attendance）；config 键 attendance_model（全套系数）+tier_table；worker/home.ts（影响力公式/上座/三分收入/维护费/死忠演化全套纯函数+两入口）；确认钩子④（revenueError 回显）+关窗批并入（closeWindow 返回 home 摘要）；管理端 GET/POST /clubs/:id/stadium + 教练端 /me/club 主场档案；前端俱乐部主场卡+管理端球场编辑卡；scripts/revenue-import/（存量 20 队导出 SQL+报告）。

**验收**：上座/收入/维护费/演化公式与 revenue 插件逐系数一致（tests/home.test.ts 8 用例，rng 注入确定值断言）；确认/关窗幂等双闸；301 测试绿+tsc+build；规则出处=v5.2 §4.1.2/4.1.3+主规则 §5.1（假设 30-33 立档）。

## v1.6.0 · 成长域校准（成长期 / 解约清零 / 中国计划闸门）

**裁决**（2026-09-18，用户逐条给规则）：①只有在玩家队的球员才有成长；②解约立刻恢复初始，口径=**数值归零、历史留档**（用户追问确认）；③里程碑的「累计」只算**当前成长期内**的进+攻——成长期**可手动宣告，也可在开窗时勾选复选框自动宣告**，且**不与窗口绑定**（用户原话：一个赛季可以有多个成长期，通常是两个窗口之间，但有时可能改变）；④中国球员计划 XP 需**在册现行合同**；⑤tour 平台队名带「(CPU)」后缀的队伍自动识别为 CPU 队，其球员无成长。

**交付**：迁移 0019（`growth_periods`：id/season/start_event_id/source/note/declared_by/declared_at）；`worker/growth.ts` 新增 `loadGrowthPeriod`/`listGrowthPeriods`/`growthPeriodStatements`/`growthResetStatements`，里程碑改「当期内 + 最后一次 reset 之后」累计、去重锚改 `milestone:{期号}:{划断序号}:{阈值}`；`worker/transfers.ts` 解约批内清零（`ca=COALESCE(base_ca,ca)`、growth_xp/levels_applied/badges_silver/badges_gold=0）+ reset 划断行；中国计划查询加在册合同 JOIN；`window-machine.ts` `openWindow` 第 5 参 `declareGrowthPeriod` 同批宣告（返回 `growthPeriodDeclared`）；管理端 `GET/POST /api/admin/growth/periods`（审计 `growth_period_declared`）+ `/windows/open` 透传；前端管理端「成长期」面板 + 开窗复选框 + 成长史 `reset` 标签（「解约重置」）。CPU 队规则：`growth.ts` 新增 `isCpuTeam()`（严格半角「(CPU)」后缀），`results.ts` 的队名→俱乐部解析（XP 匹配 `resolve()` 与确认通知 `queueResultNotifications()`）对 CPU 队静默跳过——不计 XP 也不进 `xp.unresolved`（用户裁决：严格匹配，且 CPU 队球员视同海里球员）。

**验收**：成长期三用例（划断后重新累计、手动宣告、开窗勾选同批宣告）+ 多球员里程碑分组回归；**修掉一个 P0 潜伏 bug**——里程碑 totals 查询的 `GROUP BY ge.player_id` 与 `scanRows` 的游标条件拼在同一层，`GROUP BY` 后接 `AND ge.player_id > ?` 会被解析成分组表达式：游标为 0 时全表折成一组、非 0 时在两行间来回跳 → 两名以上有进/助攻事件的球员会**死循环（生产会挂住 worker）**，修法=外层再套一层 `SELECT … FROM (…GROUP BY…) x WHERE x.id > 0`。回归用例已实测能抓住该 bug（换回坏写法即失败）；CPU 队用例（阿森纳 vs 巴塞罗那(CPU)：只记玩家队 XP、CPU 队不进未匹配提示，撤掉守卫即失败）。**309 测试绿 + tsc ✓ + build ✓**。

**待办**：迁移 0019 未 apply 生产、worker 未部署（与 `/me/club` 500 修复同批待部署）。→ **2026-09-19 已办**：0019 已 apply 生产（`d1_migrations` 记到 0020），worker 已由同一批部署上线（线上 `/api/players` 已回 `clubId`/`clubName`、`/api/admin/growth/periods` 有路由被 401 拦下＝v1.6.0 路由在线上）。

**CPU 口径（2026-09-18）**：严格匹配队名半角后缀「(CPU)」（不做全角/大小写容错）+ CPU 队球员无成长（赛果整队静默跳过，已实现）。**2026-09-18 用户更正语义**：CPU 队球员「视同海里球员」只指**转会上视同**（即可海捞）——平台仍要为这 4 支 CPU 队（巴塞罗那(CPU)/曼城(CPU)/RB莱比锡(CPU)/AC米兰(CPU)）建 clubs 行、其球员要带 `club_id`，并且海捞名单查询条件必须相应改造。本节先前的「不建行、按无归属留在海捞池」记载作废。六问细则已全部裁决并落地，见「v2.0.0」。

**CPU 六问的裁决记录（2026-09-18 逐条，来自本节原先的问题清单）**：1) 队名带「(CPU)」后缀、判定沿用 `isCpuTeam` 队名口径（**不加列、不做迁移**）；2) 存量 107 人 `club_id` = **导入逻辑写 + 一次性 SQL 回填**；3) 队 id 用**游戏真 id**（米兰 `131681`/国米 `131682`/拉齐奥 `115841`/亚特兰大 `115845`）+ 对外显示真名；4) `initial_club_id` **删除**（用户裁定「无意义」）；5) CPU 队球员代表 CPU 队出场**维持整队跳过、不计 XP**；6) auth 目录**补 4 行 club_id 但平台入账侧禁止 CPU 队入账**。原「已查明的事实」四条（三处「海里球员 = `club_id IS NULL`」闸门、平台 club id 与 tour 编号两套体系、clubs 无 CPU 标记列、`isCpuTeam` 吃队名）仍然有效，细节见 TECH_DESIGN 假设 36/37。

**六问之前的两项关键澄清**：①平台 `clubs.id` = **FC26 TeamID**（16 支联盟队逐条对上）。**2026-09-19 更正**：原写「tour `team.id` 是另一套内部编号 1–21、4 支 CPU 队在 tour 侧是 id 6/16/19/21」与生产不符——tour 库与 auth 库的 `team` 表实测都已统一到 FC 队 id 空间（20 行：16 支联盟队 `id`/`tour_team_id` 逐条等于平台 `clubs.id`；4 支 CPU 队为 `10`/`47`/`241`/`112172`，其中米兰当时还带 legacy 号 47（须跨号映射到平台 `clubs.id 131681`）——**2026-09-19 已收口**：tour 与 auth 两侧的米兰都改成 `131681`，四个 id 空间（tour `team.id` / auth `tour_team_id` / auth `club_id` / 平台 `clubs.id`）完全一致，见v2.0.0「生产执行」⑥；国米/拉齐奥/亚特兰大 131682/115841/115845 在目录里没有行，仅存在于球员 `game_attrs.TeamID`）。②第三方 fixed 快照里 CPU 队与 4 支 EA 未授权队的编号（241/10/112172/47 与 39/44/46/47）与游戏真表不一致，本轮查清后统一到游戏真 id。

## v2.0.0 · CPU 队与队籍口径（代码已推送，生产数据侧 2026-09-19 已执行）

**裁决**（2026-09-18，承接v1.6.0 的 CPU 六问）：①CPU 队 clubs 行 name = `巴塞罗那(CPU)/曼城(CPU)/RB莱比锡(CPU)/AC米兰(CPU)`（与 tour 队名逐字一致），CPU 判定沿用 `isCpuTeam` 的队名半角「(CPU)」后缀口径——**不加列、不做迁移**；②存量 107 名 CPU 队球员的 `club_id` = **导入逻辑写 + 一次性 SQL 回填**；③4 支 EA 未授权队的队 id 用**游戏真 id**（米兰 `131681`、国米 `131682`、拉齐奥 `115841`、亚特兰大 `115845`）+ **对外显示真名**（用户原话：「球队名仍要是AC Milan。国米，拉齐奥，亚特兰大也是这样的情况，一并解决」）；④`initial_club_id` **删除**（用户：「所以这个无意义，可以去掉这一字段了」）；⑤被海捞签下的 CPU 球员，其代表 CPU 队出场的赛果**维持整队跳过（不计 XP）**；⑥auth 目录**补上 4 行 club_id 但平台入账侧禁止 CPU 队入账**。

**交付**：迁移 0020（`ALTER TABLE players DROP COLUMN initial_club_id`）。`core/fc26.ts` 加 `FC26_TEAM_ID_ALIASES`（39→115845 / 44→131682 / 46→115841 / 47→131681）+ `normalizeTeamId`（legacy 号一次换真号）+ `FC26_CPU_TEAM_IDS`（10/241/112172/131681）；`core/import.ts` 的 `NormalizedPlayer` 增 `clubId`（`clubIdForTeam`：只有 4 支 CPU 队写，其余 NULL），两通道的 `gameAttrs.TeamID`/`teamid` 走归一化；`players-import.ts` 的 `upsertStatement` INSERT 加 `club_id`（`ON CONFLICT DO UPDATE` 不含它，免覆盖认领/解约后的事实归属）。三处「海里球员 = `club_id IS NULL`」闸门放行 CPU 队：海捞名单（`routes/market.ts`，全员附东家名、上限 100→300）、海捞签入（`bypass.ts` `createFreeAgent` 放行并把 `fromClubId` 记成 CPU 队 id——原为 null 时过户守卫 `club_id IS ?` 会更新 0 行、球员摘不走）、通道 C 认领（`contracts-import.ts`，classify 与落库闸同步）。CPU 队不入账：`prizes.ts` 的 `clubIdByTourTeam` 用 `cpuClubIds` 过滤（auth 目录里 club_id 照补，奖金/主场收入不发）、强制拍卖拒绝 CPU 队球员（`bypass.ts` `createForcedAuction`，理由=成交价会记到 CPU 队头上）。`growth.ts` 加 `CPU_CLUB_IDS_SQL`/`cpuClubIds`（SQL 侧 `substr(name, -5) = '(CPU)'`，与 `isCpuTeam` 逐字对齐）。删列出口：`routes/players.ts`（`view=initial` 保留 CA=base_ca、PA=导入值的口径；归属列两视图都打当前归属）+ 前端 `web/src/lib/api.ts`、`pages/{PlayersLibrary,Player,Market}.tsx`；`web/assets/ref/team.json` 补 4 条「真 id → 真名」+ `scripts/gen_ref_json.py` 的 `TEAM_NAME_OVERRIDES`（再生成不丢，旧 id 条目保留给未重键的历史 `game_attrs`）。

**验收**：**316 测试绿 + 三份 tsc 干净 + vite build 通过**。新增 6 组用例：队籍与别名（通道 A 三行落 241/131681/null、通道 B 只换 `game_attrs.teamid` 不写 club_id——最初写错断言即被抓住）、通道 C 认领 CPU 球员（预览 claim、确认后归属）、海捞 CPU 球员全链（名单带东家 → 成约后从 CPU 队摘出 → `ledger_entries` 里 CPU 队 0 流水）、强制拍卖拒绝、平台队打 CPU 队只发平台侧奖金、`clubIdByTourTeam` 过滤；`tests/players-library.test.ts` 四处改造（0015 回填用例保留 + 新增 0020 删列用例）。code review 自查修掉两项：①SQL 侧原用 `LIKE '%(CPU)'`（SQLite 对 ASCII 不区分大小写，会与 `isCpuTeam` 的严格口径分叉）→ 改 `substr(name, -5)`；②海捞名单 `LIMIT 100` 在池里多了 107 名 CPU 球员后会藏掉低 CA 那半截 → 改 300。

**生产执行（2026-09-19，全部逐条复查通过）**：①**补迁移账目**——0016/0017/0018 当初是 `--file` 直跑、`d1_migrations` 只记到 0015，先插回三条记账（`scripts/prod-20260919-increment14/00-migration-bookkeeping.sql`）再 `migrations apply --remote` 走完 0019+0020（复查 `growth_periods` 表在、`players.initial_club_id` 列已无、`d1_migrations` 20 行）；②**4 支 CPU 队 clubs 行**（`01-cpu-clubs.sql`：`10 曼城(CPU)`/`241 巴塞罗那(CPU)`/`112172 RB莱比锡(CPU)`/`131681 AC米兰(CPU)`，status='active'）；③**107 人 `club_id` 回填**（`02-backfill-cpu-club-id.sql`，幂等护栏 `club_id IS NULL`，复查分布 10→26/241→28/112172→29/131681→24）；④**105 人 `game_attrs.TeamID` 重键到游戏真号**（`03-rekey-teamid.sql`，须在 ②③ 之后跑，复查 115841→30/115845→27/131681→24/131682→24、旧号 39/44/46/47 清零）；⑤**auth 目录 4 行 `club_id`**（`04-auth-team-links.sql`，在 auth 仓执行；**注意跨号映射 `tour_team_id 47 → club_id 131681`**，写 47 会绕开 `cpuClubIds` 过滤＝给不存在的俱乐部记账）。worker 与前端由同批 `wrangler deploy` 上线（线上 `/api/players` 已回 `clubId`/`clubName`、无 `initialClubName` ⇒ 0019/0020 删列安全）。五个工件都带回滚语句写在头注释里。⑥**米兰队 id 统一 131681**（`scripts/prod-20260919-milan-rekey/01-tour-rekey-team-id.sql` 在 tour 库、`02-auth-tour-team-id.sql` 在 auth 库）：tour `team.id 47→131681` 连带 `player.team_id` 25 行、`entry.team_id` 2 行（其余 6 张引用 `team(id)` 的表在 47 上 0 行，一并写上作幂等保障）；auth `team.tour_team_id 47→131681`。复查：tour `team` 表 20 行含 `131681 = AC米兰(CPU)` 不含 47、`player.team_id=131681` 25 行、`entry.team_id=131681` 2 行、`audit_log` 里 `target_id=47 AND target_type='match'` 的 10 行**未动**（那是比赛 id 撞号，误改会污染审计）；auth 四支 CPU 队全部 `tour_team_id = club_id`（241/10/112172/131681）。**执行方式有硬约束**：D1 的 `PRAGMA defer_foreign_keys = ON` 在 `--file` 导入通道下失效，父行先改会被 FK 立即拦下并整批回滚 → 必须走 `--command`（本地 D1 用同名结构实测过：无 defer 报 `FOREIGN KEY constraint failed: SQLITE_CONSTRAINT`，带 defer 一次通过，且批中任一语句失败整批回滚不留半成品）。

---

## v2.1.0 · 管理端重构（壳 + 8 子页 + admin 拆分 + config 超管全开 + 暂停出价；2026-09-19 已部署上线）

**裁决**（2026-09-19 脑暴，见 refactor-plan-decisions 记忆）：①管理端从 2993 行单页拆左侧栏壳 + 8 子路由（总览/赛季/球员/导入/转会/俱乐部/财政/系统），React.lazy 分包；②后端 `admin.ts`（1381 行/47 端点）拆 `routes/admin/` 八域，URL 零变；③数据层接 TanStack Query（仅管理端，用户端留v2.2.0）；④新增暂停出价（全局 config 开关 + 单挂牌列，两者都要——用户：「转会干预里增加暂停出价→两者都做」）；⑤config 超管全开零认证中心改动（超管权限点平台侧投影）；⑥批量维护结构化逐行预览，消灭静默剔除。

**交付**（6 个 commit）：`421ca8b` 八域拆分（47 端点逐字节等价，子代理审查通过）；`dd94c5b` 壳 + 8 页（section 原样搬迁，headless h2 计数对基线）；`148cf12` TanStack Query（共享 ADMIN_CLUBS_KEY 四处去重、写后 invalidate）；`a4c4418` ConfirmButton 统一 16 个两段式确认 + usePrompt 替代 2 处 window.prompt + 导入切片泛型助手 + 批量维护逐行预览表；`afc39b7` 暂停出价（迁移 0021 `listings.bid_paused` + config 键 `market_bid_paused` + 4 管理端点 + 出价入口 423 双码 `bid_paused`/`listing_bid_paused` + 板/详情透出 + 用户端禁用提示；语义：只挡新出价，不改变结算时刻）；`3519fea` config 超管全开（独立权限点 `club.config.manage.super`，两登录模式各自投影；GET 明文/PUT 逐键编辑 + 审计 `config_set`，涉密键审计只落掩码）+ `GET /api/admin/overview`（isolate 60s 缓存 + `?fresh=1` 强拉）+ `GET /api/admin/audit-log`（limit 钳 100、action 前缀过滤）+ 系统页编辑/审计日志区 + 总览计数卡 + 顶栏超管徽章。

**验收**：**327 测试绿 + 三份 tsc 干净**（暂停出价 +4 用例、admin-system +7 用例）；本地 D1 已打 0021；headless 冒烟转会/系统/总览页通过。收口 code review 修掉：系统页 config 读取失败误显「读取中…」、总览刷新连发 3 请求（改单次 fetchQuery + fresh=1）、3 处指向旧 admin.ts 的注释。**生产执行（2026-09-19，用户下令部署）**：迁移工件 `scripts/prod-20260919-increment15/001-add-bid-paused.sql`（含回滚语句）；先复查远端 `d1_migrations` 干净（记到 0020）→ `wrangler d1 migrations apply whl-club --remote` 打 0021（复查 `pragma_table_info('listings')` 出现 `bid_paused INTEGER NOT NULL DEFAULT 0`，账目 21 行）→ `npm run build`（构建前清掉本地冒烟残留的 `dist/_headers`，构建后确认不复活）→ `wrangler deploy` 同批上线 worker 与前端，Version `4d03eb57-cfd2-4d85-92e2-aa89f96528e2`（deployments list 尾部确认 100% 生效）。线上抽查：首页 200、`/api/admin/overview`、`/api/admin/config`、`POST /api/admin/market/pause-bids` 未登录均 401（新路由已生效非 404）、index.html 引用的 `index-CaF-le0n.js` 与本次构建产物一致。

---

## v2.2.0 · 用户端重构（Market 拆三页 + 登录守卫 + AuthContext + TanStack Query 铺开 + 注册逐人标红；2026-09-19 本地完成）

**裁决**（refactor-plan-decisions 记忆）：①Market=子路由三页 `/market`（挂牌板+详情出价，公开）、`/market/free`（海捞签入+训练营激活，需登录）、`/market/mine`（挂牌我的球员+我的出价，需登录），seg 子导航切换；②用户页守卫 `RequireUser` 软卡不重定向（沿管理端 AdminLayout 风格），匿名显示对应登录入口（oidc 统一登录 / 兼容模式去赛事系统）；③AuthContext 落地——`/api/me` 全站单点拉取（useQuery `['me']`，staleTime Infinity，登录登出都是整页跳），TopBar/Home/AdminLayout 的 props 钻透退役；④用户端 8 页数据层全接 TanStack Query（key 设计沿用管理端口径，写后精确 invalidate，不引 useMutation）；⑤注册逐人标红——`SquadIssue.playerIds` 后端早有、前端从没用过，改后按球员展开行级红底 + 规则短标签 badge（title 悬浮完整 message），compliance 预检与 422 打回双源生效；⑥worker 侧零改动。

**交付**（7 个 commit）：`92a1d03` AuthContext（lib/auth.tsx，me 拉失败按匿名兜底不卡加载闸）；`25cecc9` RequireUser 守卫（/club /bind /negotiations /ledger + 市场后两页）；`2f5b885` Market 拆三页（875 行单页退役，`pages/market/` 四文件：BoardPage/FreePage/MinePage/shared，区块原样搬迁；三态区分「加载中/无俱乐部/非教练」——首版把两者都落 null 会永远停在「正在确认」，冒烟抓出）；`ddde5c9` 数据层（`lib/queries.ts` 共享 qk：me/club、squad、my-bids、board、listing、free-agents、trainees；游标页 useInfiniteQuery；出价→板+我的出价+详情联动失效，绑队→me/club 失效）；`daf3c93` 注册标红（`row-flagged` 浅红底 + `ISSUE_RULE_LABEL` 七规则短标签；规则级问题 playerIds 为空自然不命中，banner 兜底）；`5dc9152` 收口审查修复（见验收）。

**验收**：**327 测试绿 + 三份 tsc 干净 + build 过**；headless 冒烟：市场三页切换/匿名守卫软卡/注册标红（本地三库种最小数据：auth team+binding、club 赛季+定级赛事+6 人名单+合同+含不可成长训练营的快照、tour 最小 entry 表，体检返回 `trainee_growth playerIds=[9005]` → 阿五行红底+badge 截图确认）/球员库分页钮到底状态正确。**收口 code review 修掉 3 处**：①无限查询 `getNextPageParam` 返回 null 在 v5 里仍算有下一页（只有 undefined 才是到底）→ `?? undefined`，否则最后一页按钮还亮、点了重复拉第一页；②球员库「上一页」不能用 `fetchPreviousPage`（它是往前补页不是回退，页码与行会错位）→ 页码状态 + 缓存回退还原旧游标栈语义；③市场详情切卡保留旧详情（placeholderData keepPreviousData，旧行为）。

---

## v2.3.0 · 体验修缮 + 俱乐部目录工具（2026-09-19 本地完成；2026-09-20 已部署 Version 90bfd78f，生产队籍回填同日执行完毕）

**裁决**（计划 `.zcode/plans/plan-sess_4cad139a-6977-4a40-9531-f7cf24c68499.md`）：①换队壳=换游戏队号（rekey 口径）；②新建俱乐部必填游戏队号+自动建 auth 目录；③多教练同权限、逐个解绑；④队籍回填只写队籍不造合同；⑤徽章筛=具体 PlayStyle 多选；⑥**列显示与筛选双向联动**（筛选激活→列自动加入，取消→自动移除，手动勾选过则手动为准）；⑦年龄快捷预设不做；⑧站内信顺延v2.4.0。

**交付**（9 个 commit）：`15f5950` TopBar 响应式重排（桌面单行、≤640px 品牌用户区/导航两行横滑）；`c158068` 球员库接口扩展（total+新增筛选：身价/声望/成长空间/初始 CA/惯用脚/成长档位/未来之星/中国计划/经纪人档位/PlayStyle 多选/位置四槽多选/34 细分属性区间/合同域全整套：has_contract+周薪+解约金+formal/trainee+成约方式+保护期+效力年限+UID/fc_id 精确查号）；`52bc412` 球员库改版（翻页条上移带「共 N 名 · 共 M 页 · 第 X 页」、每页 20、SoFIFA 式可变列双向联动、更多筛选折叠面板、URL query 持久化、UID 去 fc 前缀）；`09890a8`+`d0d8e3c` 新建俱乐部必填 gameTeamId（TOUR_DB 校验+队名预填+指定 id 建 clubs 行+`authRegisterTeam` upsert 建 auth 目录，失败不回滚可重试；双模 league_tier 保留；GET /clubs 改 bindings 数组+前端多教练逐个解绑）；`54a8e45`+`f9ee04c` 换队号 rekey 预演工具 `scripts/rekey-team/`（三库核查清单+硬闸+01/02/03 SQL 工件+README；f9ee04c 补换壳模式 auth `club_id` UNIQUE 撞号预演闸——`tour_team_id` 空闲但 `club_id` 被占执行期才炸，本地演练双向验证：干扰行在→exit 2 无工件、删→正常产出）；`05c8e06` 16 队队籍回填预检+SQL 工件 `scripts/prod-20260919-roster-backfill/`（444 人幂等 UPDATE，逐行期望数）。

**验收**：**342 测试绿 + 三份 tsc 干净 + build 过**（新增 15 用例：游戏队号三库建档/缺号 404/重号 409/目录失败重试/多教练 bindings/球员库新筛选域）。本地冒烟：新建俱乐部三库落行、多教练双绑定显示与逐个解绑（stale dist 曾误显未绑定，重建后正常）、rekey 演练 A 执行+回滚、演练 B 负向闸 exit 2。收口 code review 修两项：测试夹具统一吃 gameTeamId（10 文件 106 失败→全绿）；rekey 换壳 club_id 撞号闸（上述 f9ee04c）。**Windows 踩坑**：`npx.cmd` spawnSync 无 shell EINVAL（Node 24）→ `execFileSync(process.execPath, [wrangler.js…])`；UNION ALL compound SELECT 实测 ~8 项上限 → 标量子查询别名 `'table.column'` 每批 100。

**待办（已于 2026-09-20 全部完成）**：①push —— v2.3.0 随v2.3.0–24 共 50 个提交一并推送（`9f05116..fe60273`）；②部署 —— 与 bindings 数组、前端 `AdminClubRow` 同代次发布，出 Version `90bfd78f`；③生产执行 16 队 roster backfill（444 人，`scripts/prod-20260919-roster-backfill/`）—— 同日下令执行，444 行写入、复查通过，记录见该目录 README。

---

## v2.4.0 · 站内信 web 收件篮（2026-09-20 本地完成；同日已部署 Version 90bfd78f）

**裁决**：原v2.3.0 顺延至此（v2.3.0 插队批顶替）；写入点不扩——赛果确认与升级两处照旧调 `queueClubNotification`，内部改双通道；未读判定独立列 `read_at`，不复用投递状态 `status`。

**交付**（3 个 commit）：`14af2f3` 服务端——迁移 0022（`notifications.read_at`）；`queueClubNotification` 双通道：每个绑定账号一条 `channel='web'` 行（`status='sent'` 免投递，进收件篮），绑了 QQ 的另加一条 `qq` 投递行（两通道互不挤占，qq_links 未命中的教练也有站内信了）；`dispatchPendingNotifications` 加 `channel='qq'` 过滤双保险；新 `routes/notifications.ts` 三端点（列表 id 倒序游标 30/页 + 未读数、`unread-count`、`read` ids/all 双模式只动本人 web 行幂等）。`104fa97` 前端——`/notifications` 收件篮页（mono 时间 + 模板徽章摘要、未读 sky 蓝点加粗、点行标已读、全部已读、游标「再看 30 条」）+ TopBar 用户区收件篮入口与未读蓝点（60s 轮询 + 聚焦拉取）+ 顺手修 `--cream` 未定义变量（52bc412 潜伏 bug）。`999068d` review 修复——`read` 的 ids 超 D1 单查询绑定参数上限 100 会 500，改按 100 分块 `db.batch`（150 条用例）。

**验收**：**347 测试绿 + 三份 tsc 干净 + build 过**（notify.test.ts 期望全面升级 + 收件篮 5 新用例：本人隔离/游标分页/标已读幂等与他人不可动/分块/投递通道只认 qq）。本地 8791 冒烟：双通道落行、三端点、headless CDP cookie 注入截页——顶栏蓝点、未读徽章、蓝点加粗行逐项目视确认。

---

## v2.5.0 · 设施经营——球场扩建 / 档位升级 / 子设施升级 + 建设券（2026-09-20 本地完成；同日已部署 Version 90bfd78f）

**规则口径**（revenue 插件 README §三/§四 + `_conf_schema.json` + formula.py:407）：扩建 0.1M/100 座、限当前档位座位区间；升级按**当前档** upgrade_cost、需容量 ≥ 新档 min_seats + `stadium_max_open_tier` 开放闸（默认 1，S9 只开 0→1）；子设施五类 0–5 级费用 `3,5,8,12,16`（config 键 `facility_prices` 六位串）。建设支出全额 × `voucher_refund`(0.25) 返建设券，券只抵后续建设支出（先券后钱）；混合支付时账本只记现金，memo 注明券抵。

**交付**（3 个 commit + 1 修复）：`937c68f` 服务端——迁移 0023（`stadiums.build_credit`）；新 `stadium-ops.ts`（扩建/升级/设施升级三操作 + 券拆分 `splitPayment`/`creditRefund`；玩家主动操作全部 `idempotent: false` 关账本幂等闸；三条 UPDATE 各带守护条件，`changes===0` → 409，与全库惯例一致）；`routes/clubs.ts` 四端点（`GET /club/stadium/build-info` 一次拉全预览 + 三个 POST）；config 增 `facility_prices`/`stadium_max_open_tier` 两键（58→59）。`1cf1d8a` 前端——球队中心设施经营卡：扩建输入（100 座步进校验 + 档位余量提示）、档位升级（未开放/容量不足置灰带 title）、五类子设施逐级升级；费用提示券抵与实付，操作后失效 `stadiumBuild`/`myClub`/`balance` 三查询。`fa973a5` 修复——冒烟抓到真 bug：设施升级 batch 漏了 `build_credit` 的 UPDATE，券只进提示不落库；补语句 + 券余额断言。

**验收**：**355 测试绿 + 三份 tsc 干净 + build 过**（stadium-ops.test.ts 8 用例：券拆分/返券、扩建成功与四种闸、升级两档闸、设施升级全链含券余额落库断言、路由冒烟）。本地 8791 冒烟实测闭环：commercial 1→2 级返回 `{cost:5, creditUsed:0.25, cash:4.75, refund:1.25}`，库内 `build_credit 0.25→1.25`、`balance 46.65→41.9`、level=2 全对；headless 截图确认设施经营卡渲染与数据一致。

---

## v2.6.0 · 冠名市场——品牌池报价 / 签约 / 退约 + 窗末收租（2026-09-20 本地完成；同日已部署 Version 90bfd78f）

**前置修复**：`801b422` 账本幂等闸补 club 维度——NOT EXISTS 原按 (kind, ref_type, ref_id) **全局**查重，而窗末结算给每个俱乐部记同 (kind, 'window', refId) 流水，多队关窗 wage/maintenance 只有第一队落账（生产未触发，下次关窗必炸）。闸改按 (club_id, kind, ref_type, ref_id)，全调用方核对无人依赖全局语义，补两俱乐部同 ref 回归用例。

**规则口径**（revenue 插件 brand_service.py / window_service.py / formula.py:462 实读）：品牌池 7 家无排他（多队可签同一品牌）；底价/窗 = (0.5 + 0.3×容量万 + 0.12×死忠万) × 热度，按签约时队况锁定整约；三套餐 稳健 6 窗×0.85 / 进取 2 窗×1.25 / 对赌 4 窗×0.7 + 达线奖金（上座≥0.8 或死忠增长≥0.03，奖金=保底×0.7）；提前解约赔剩余窗口费用 30%（当窗照收，remaining−1 口径）。

**交付**：`390fac4` 服务端——迁移 0024 `naming_contracts`（费用条款快照列化，部分唯一索引拦一队双签）；`naming-ops.ts`（品牌池常量 / 底价 / 三套餐 / sign / terminate / 窗末结算语句）；`windowHomeStatements` 并入收租+窗口递减+到期+对赌奖金（幂等靠前置修复后的账本闸）；`routes/clubs.ts` 三端点（quote 现算报价 / sign / terminate）+ `/me/club` home 加 `namingBrand`；config 单键 `naming_params`（JSON，仿 tier_table），键数 59→60。`d29ffbd` 前端——球队中心冠名卡（无约列品牌×三套餐签约按钮，有约展示条款与剩余窗口、退约 confirm 回显赔金），主场档案标题「品牌·球场名」。

**v1 未做**（跟进插件现行口径：满意度解约在行情演化接入前不生效）：品牌主动解约/满意度、续约、品牌自定义套餐变体、LLM 生成品牌、admin 品牌池管理、行业系数（一律 1.0）、fee_mod 信号系数。

**验收**：**367 测试绿 + 三份 tsc 干净**（naming-ops 11 用例：底价/套餐数值断言、签约快照、双签 409、野品牌 400、窗口闸、赔金计算、最后 1 窗赔金 0、窗末收租/奖金达线四象限/到期 expired；ledger 前置修复回归 2 用例）。本地 8791 冒烟全链：报价数值手算吻合（21000 座/1800 死忠/亚马逊 → 1.497）→ 签约快照 → 主场档案显示「亚马逊·酋长球场」（截图）→ 退约赔金 0.943=3×1.048×0.3、流水 −0.943、状态 terminated。

---

## v2.7.0 · 赛果自动化——cron 自动确认 / 钩子重放 / 人工复核 / auth 审计（2026-09-20 本地完成；同日已部署 Version 90bfd78f）

**P0 修复**：确认钩子原本裸奔——XP/通知在快照落库后同步执行，任一失败把已入档的确认炸掉且 409 挡住重试。`b9dc6db` 把四钩子（XP/通知/奖金/上座）收进 `runHooks` 逐个吞错收集，确认主体不再被钩子拖死。

**交付**：①`autoConfirmResults` 挂进 `runSettleTick`（cron `*/5`）：扫绑定赛事完赛未确认场次逐场入档，actor=0 系统留痕，每轮 cap 20，单场失败计 failed 不挡整轮；config 开关 `results_auto_confirm`（数值口径，0=off），键数 60→61。②`replayHooksForMatch` + `POST /admin/results/:id/replay-hooks`：钩子参数优先取 TOUR_DB 现况（stage_config/winner_team_id 快照表没有，清库时回退快照），幂等靠 XP UNIQUE 锚/奖金账本闸/上座主键。③迁移 0025 `result_confirmations` 加 needs_review/review_note：任一钩子异常或 XP unresolved 非空即标「待复核」（note 截 300）。④auth 三事件审计：auth_login / auth_logout / auth_backchannel_logout（backchannel actor=0），writeAudit 尽力而为不阻塞登录主流程。⑤前端（`54e6797`）：SeasonsPage 已确认列表「复核」列（待复核徽章 title 带 note + 重放钩子按钮 + cron 口径提示语），SystemPage 审计 actor=0 显示「系统」。

**review 修复**：`0463d38` 重放不再重排通知——`queueClubNotification` 无去重锚，原实现重放一次就给绑定账号重复插 web/QQ 行；改为重放跳过通知钩子（notifications 无锚是根因，schema 加锚留待有真实重复需求再议），原确认时通知失败的信号保留在复核标记里不丢。另修 replay 回退快照时 `m.id` 误用确认行 id 的埋雷（未被调用，一并收紧）。

**验收**：**369 测试绿 + 三份 tsc 干净**（results 新增自动确认两用例：干净场 actor=0 入档/开关 off 跳过；unresolved 标复核→补录→replay 清标记且 XP 不双记、通知不重排；oidc 三处审计断言）。本地 8791 全链冒烟：本地 whl 库种裁剪版比赛结构 + 两场完赛（一场全可解析、一场客队「幽灵 FC」不可解析）→ `POST /api/cron/tick` 一次 `confirmed=2 flagged=1` → 快照 confirmed_by=0/needs_review 与 note 全对 → XP 8 事件 6.5 值、上座两行、通知按绑定账号落库 → replay-hooks 两场 201 且二次 tick confirmed=0、XP 总量不变 → SeasonsPage 截图复核列徽章+按钮齐备。**0022-0025 四迁移随下次部署 apply --remote。**

---

## v2.8.0 · 换版机制与导入加固——小/大换版模式 / 合同导入校验 / 预览警告 / CPU 列化（2026-09-20 本地完成；同日已部署 Version 90bfd78f）

**I1 换版模式**（规则 §5.4 / TECH_DESIGN §10.4，`1161ee9`）：导入原 upsert 把 CA 拉回源值但保留 growth_xp/levels/徽章——既非小换版也非大换版的缺陷。`players_import` 加 `mode`：**小换版**（缺省）成长全保留、CA 增量平移（`ca = excluded.ca + max(ca−base_ca, 0)`）；**大换版**经验清零、成长 CA 与徽章各保留 1/3 向上取整（SQLite 整数除法 `(δ+2)/3` 即 ceil）、levels_applied 归零；`base_ca` 都刷到新源值；新插入路径两模式等价。预览统计加 growthPlayers（δ>0 将受影响人数）与 xpToWipe（大换版将清零经验总量）；确认审计批次带 mode。前端导入页加模式选择（大换版红色警示 + armed 二次确认沿用），预览块渲染换版统计与警告表。离线脚本 generate-sql.ts 加 `--mode`（`4ff6634` 分片头与报告记录模式，生产执行可追溯）。**档案划断口径**：成长字段归零 + 审计留痕，不插 growth_events/growth_periods 行（18k 行级插入会打爆 D1 写配额）。

**I3+I4+is_cpu（`9bfacf9`）**：①合同导入 clubId 不存在原本预览放行、落库撞 FK 500——preview/confirm 双 404；②导入管线加 warnings 清单（TeamID/teamid 脏值按无队籍落库但不静默）+ naID 值域 1-1000 挡行（通道 B nationality 同口径）；③迁移 0026 `clubs.is_cpu`（按队名 (CPU) 后缀回填），`cpuClubIds`/`CPU_CLUB_IDS_SQL` 改走列，tour 侧 `isCpuTeam` 队名判定保留；`FC26_CPU_TEAM_IDS` 常量保留（导入源口径）。

**验收**：**376 测试 + 三份 tsc + build 全绿**（新增 import.test.ts 7 用例：naID 值域/TeamID 警告、小换版平移+成长保留、大换版 ceil 折算+清零、δ≤0、新插入等价、mode 400、合同 404、cpuClubIds 走列）。本地 8791 冒烟：两名 δ=5/XP12/银7金2 球员实导——minor → ca 75、成长字段原样；major → ca 72、xp 0、levels 0、银3金1；naID 5000 挡行、坏 clubId 404；导入页模式选择器截图核验。**部署注意：0026 --remote apply 后须核查 `SELECT id,name,is_cpu FROM clubs` 命中 4 支 CPU 队**（回填按队名后缀，若生产队名无后缀则手工 UPDATE）。

---

## v2.8.1 · 性能与守护——排序表达式索引 / 进程内限流 / TTL SWR 缓存 / e2e 冒烟（2026-09-20 本地完成；同日已部署 Version 90bfd78f）

**范围裁决**：脑暴原案是「KV 限流 + KV 缓存」，实测否决——KV 免费档写约 1k 次/天，公开 GET 每请求写计数或刷缓存会打爆写配额。改**进程内**（module 级 Map）实现，代价是 isolate 重启即清、多 isolate 不共享，朋友局流量可接受（口径写在 `src/lib/guard.ts` 头注释）。

**① 排序表达式索引**（`5ab715c`）：球员库排序走 `COALESCE(col, 0)` 表达式 + `id`（`players.ts` SORT_EXPRS），普通列索引匹配不上，18k 行每次全扫排序。迁移 0027 建 4 条 `CREATE INDEX idx_players_sort_{ca,pa,age,market_value} ON players(COALESCE(<col>, 0), id)`。本地 EXPLAIN QUERY PLAN 实证三条查询均 `SCAN players USING COVERING INDEX idx_players_sort_*`（无排序步骤）。influence 排序（表达式内联 config 系数）与 `view=initial` 排序无法静态索引，保持全扫（低频可接受）。

**② 公开 GET 守护**（`ecea30d`）：新增 `src/lib/guard.ts`——`memoryRateLimit(key,limit,windowMs)` 固定窗口限流（Map 超 10k 清过期桶）、`assertPublicRate(c,scope)` 60 req/60s/IP（`CF-Connecting-IP` 回落 `'local'`，超限 429）、`cachedJson(key,ttlMs,loader,ctx?)` TTL+SWR（新鲜直回；过期回旧值 + 后台单飞刷新防击穿；**ttlMs≤0 = 旁路**）、`waitUntilOf(c)`、`resetGuards()`。挂点 `/api/players`（列表体抽成 `listPlayers(c)`）与 `/api/clubs/directory`；TTL 取 `env.PUBLIC_CACHE_TTL_MS`（未配/0 = 旁路，故测试环境天然不缓存），生产 vars 配 20000。

**③ 自审修复**（`18841a6`）：`cacheStore` 原本无淘汰——键来自外部可控的查询串，公开 GET 每换一个查询串就多一条，构造请求能把 isolate 内存堆到 OOM（`rateBuckets` 有 10k 兜底，缓存没有）。加条数上限 64（单条响应 4KB 量级）+ 超限按插入序淘汰最旧（跳过正在刷新的）；键改用 `canonicalQuery` 按参数名排序归一（`?a=1&b=2` 与 `?b=2&a=1` 同一份数据，原本算两个键重复装载）。

**④ e2e 冒烟**（`652b04f`）：`scripts/e2e/smoke.mjs` + `npm run test:e2e`——playwright-core + 系统 Chrome，对 dev 8791 黑盒跑 8 场景：首页渲染、会话生效、公开接口、球员库翻页文案与排序交互、市场页、管理端可达、收件篮、无未捕获前端错误（失败自动截图到 `scratch/`）。会话种子只动本地：cookie `whl_session` → 共享 KV `sess:{token}` → TOUR_DB `user` 表（`wrangler kv key put --local`，绝不用 `--remote`——该命名空间与赛事/竞猜共用）。

**验收**：**387 测试 / 30 文件绿 + 三份 tsc 干净 + build 过**（guard.test.ts 11 用例：限流窗口/分桶、缓存命中、SWR 过期回旧值+单飞、ttl≤0 旁路、61 次请求 429、键归一、超限淘汰；players-library.test.ts 加文件级 `beforeEach(resetGuards)`——该文件密集打 /api/players，不清计数真会撞 60 次限流）。e2e 8/8 通过（rebuild 后复跑）。**部署注意：0027 远端 apply 一次性写 ≈18301×4≈73k rows_written，须择日或当天不叠加其他写**（见 D1 配额口径）。

**遗留**：e2e 跑的是本机 dev 进程（该进程早于 `AUTH_MODE` 变量启动，实际在兼容模式），故只覆盖兼容模式会话路径；OIDC 模式下的登录态场景与 `PUBLIC_CACHE_TTL_MS` 生效路径由单元测试覆盖，未做端到端。重启 dev 后按 `npm run dev` 起的进程会是 OIDC 模式，届时 e2e 需改种 `oidc_session` 行 + `__Host-club_session` cookie（脚本头部注释已写明）。

---

## v2.8.2 · 文档收口——README / AGENTS.md / CHANGELOG / scripts 索引 / TECH_DESIGN 与现状对齐（2026-09-20 本地完成；同日已部署 Version 90bfd78f）

**范围**：不改任何运行时代码，只把仓库文档拉到与代码一致的现状，并清掉过期草稿。盘点发现三处空白——`README.md` 仅 30 字节标题（自 Initial commit 起未动）、无项目级 `AGENTS.md`、无 `CHANGELOG.md`；`TECH_DESIGN.md` 有五处与代码冲突（config 键表缺 5 键、§15 假设未分类、§17.3 仍写 KV SWR 方案、附录 A 通知行过期、§12 通知实现未记双通道）。

**① README 重写**（`cbadbb8`）：定位、文档索引、技术栈、快速开始、常用命令（与 `package.json` 逐条对齐）、绑定资源表（三 D1 + KV + R2 + assets + secret/vars + cron）、迁移章节（27 个文件 0001–0027，只对 `DB`；新增迁移须追加 `tests/d1.ts` 的 `MIGRATION_FILES`）、测试与 e2e、目录结构、部署现状、约定与边界。

**② 项目级 AGENTS.md 新建**（`97ffa68`）：三库权限表、危险清单（deploy / `--remote` 写 / 生产迁移 / `scripts/prod-*` 工件 / 球员库全量重导入 / 30 人补录 / 16 队队籍回填 / push）、开发口径（端口 8791/8795/8792；改前端不 build 看不到；AUTH_MODE 与兼容模式；会话解析在 `src/lib/session.ts`、cookie 名在 `src/lib/oidc.ts`）、测试与迁移纪律、代码与提交规范（Edit/Write 禁终端改文件、core/lib/worker/routes 分层、guard.ts 口径）、文档纪律、当前状态。用户级 AGENTS.md 仍先注入，本文件只做项目收窄。

**③ CHANGELOG.md 新建**（`2d78587`）：Keep a Changelog 风格；本项目按增量推进、以 Cloudflare Version id 标记（仓库无 git tag）。[未发布] = v2.3.0–24（自审后补 24）；[已上线] v2.2.0（`6ed7446c`）与v2.1.0（`4d03eb57`）；早期v0.1.0–14 各一行标题。

**④ scripts/README.md 新建**（`d99ae79`）：按性质分级（只读 / 产工件 / 写生产 / 未执行）+ 顶层脚本表 + 各子目录说明；生产工件状态逐个标注（increment14 已执行、increment15 已执行、milan-rekey 已执行、**roster-backfill 未执行**——该行状态后来在执行回填后已改为「已执行」）；执行纪律：含外键或大事务的工件必须 `--command` 或 D1 REST `/query`（`--file` 通道让 `PRAGMA defer_foreign_keys` 失效，会整批回滚）。

**⑤ TECH_DESIGN 与现状对齐**（`3eec8e2`）：§13 把 `review_amount_threshold`（`40`）与 `bid_pattern_alert`（`{"windowMinutes":30,"maxRaises":3,"colludeRounds":6}`）由「待定」改实值，补 5 个已落地键（`window_force_settle` / `market_bid_paused` / `stadium_max_open_tier` / `naming_params` / `results_auto_confirm`），`facility_prices` 改精确值，表尾补注册表口径（61 条登记 / 唯一键 59 / 无默认键）；§15 加分类口径（已定 / 假设 / 已解决 / 可配置 / 已执行 / 已撤销）并把 27 号归位到 26 号之后；§17.1 补表达式索引规约、§17.3 按 `src/lib/guard.ts` 现状改写（进程内限流 + TTL SWR，明确「不用 KV」的配额理由）；§12 记通知双通道、假设 23 由「假设」改「已定（v2.4.0 补 web 收件篮）」；附录 A 通知行拆为 web 三端点〔18〕与 qq 投递〔6〕，表头加「冻结于v0.7.0 era，v1.0.0+ 不回填」的范围说明。

**⑥ 过期草稿清理**：`handoff-20260916.md`（停在v1.5.0，四仓 HEAD 快照全过期）删除；其中仍有效的三条已迁走——球员库逐队源数据位置与字段口径、导入通道选择（离线脚本产 SQL 走 D1 REST `/query`）、`--file` 通道 FK 陷阱（后两条进 `scripts/README.md`，第一条进本节下方「外部依赖与待输入」表）。

**⑦ 自审修正**（`4de31df` / `b22ef5a`）：逐处核路径 / 命令 / 键名 / 版本号，抓到并修四处事实错——`scripts/README.md` 把球员库首灌写成「未执行」（实为 2026-09-18 已执行入库 18301，靠生产 `SELECT COUNT(*)` 定案）、`README.md` 把待 apply 迁移写成只有 0026/0027（实为 0022–0027）、`README.md` 写 admin 八域（实为九域）、`ROADMAP.md` v1.5.0 段引用已不存在的 `web/src/pages/Admin.tsx`（改指 `web/src/lib/imports.ts` + `web/src/pages/admin/ImportsPage.tsx`）；另把「领先 39 个提交」这类硬编码改成实时口径，并顺手把下方「外部依赖与待输入」里已完成的依赖行（平台 D1、部署子域）改口径、`UI_DESIGN.md` 两处计划路径补上实现落点。

**验收**：文档里每处路径、命令、键名、版本号均以代码或联网只读查证为准（`wrangler deployments list --name whl-club` 实证生产最新 Version = v2.2.0 的 `6ed7446c`，`wrangler d1 migrations list whl-club --remote` 实证生产迁移停在 0021，`SELECT COUNT(*) FROM players` 实证生产 18301 人、缺字段列为空——据此纠正了「球员库首灌未执行」的误记）；`npm test` 387 用例 / 30 文件不变（本轮不碰代码，仅 0027 头注释一行）。

**遗留**：附录 A 只修过期行、不回填v1.0.0+ 新增路由（表头已写明冻结范围）；TECH_DESIGN §15 各条只补落地增量号，未逐条回代码核位置；e2e 仍只覆盖兼容模式会话路径（v2.8.1 遗留）。

**部署（2026-09-20，用户下令执行）**：推送 50 个提交（`9f05116..fe60273`）→ 生产 D1 apply 0022–0027（生产迁移现到 0027，0027 的四条索引一次性写约 7.3 万行）→ `npm run deploy` 出 Version `90bfd78f-fae4-4584-8d52-871486aa46c0`（取代v2.2.0 的 `6ed7446c`）。生产回读：`/api/health` 三资源 ok；`/api/me` 为 oidc 模式；首页与 `/api/clubs/directory`、`/api/players`（含 `sort=ca` 表达式索引路径）200；v2.3.0–23 新增路由（`/api/notifications*`、`/api/club/stadium/build-info`、`/api/club/naming/quote`、`/api/admin/overview`）返回 401 未登录而非 404，确认新代码已上线；0026 的 `clubs.is_cpu` 四个 CPU 队（id 10 / 241 / 112172 / 131681）核对均 `is_cpu=1`。**同日另批**：16 队队籍回填已单独执行完毕（444 行，见v2.3.0 节与 `scripts/prod-20260919-roster-backfill/README.md`）。仍未执行：30 人缺字段补录。

---

## v3.0.0 · 合同期与财政节点改窗刻度——效力/保护期/解约费按常规窗计时 + 窗分型（临时窗）+ 忠诚奖金移入中期窗 + 税最先扣（2026-09-20 本地完成，2026-09-21 随 Version b83ec876 上线）

**范围**：规则以赛季/半赛季为主刻度（4.2.3 工资帽半赛季周期、4.3.1 保护期 1.5 赛季、4.3.2 忠诚奖金按赛季、4.4.4 效力满 3 年免费解约），原实现按自然日折算（`PROTECTION_DAYS = 548` 天、`(now − effective_from) ÷ 365.25` 年），属口径错；本轮把合同期与资金动账节点一并定时点。

**裁决**（2026-09-20 用户逐条拍板）：①窗分型 = 开窗表单复选框「临时窗」，落库 `season_windows.is_temporary`，季初/中期按同赛季非临时窗顺序派生（不落库）；②效力只由**常规窗**关窗推进（每窗 +0.5 赛季），临时窗 +0、赛季结算不推进；③保护期 = 签约后经历 3 个常规窗关窗解除（= 效力 1.5，即 1.5 赛季只保护 2 窗）；④忠诚奖金改在**每赛季中期窗**（同赛季第 2 个非临时窗）关窗时发一次，季初/临时窗不发；⑤满 3 年免费解约 ⇔ 效力 ≥3.0 ⇔ 6 个常规窗；⑥训练营球员无保护期（`protection_ticks` NULL）；⑦续约/匹配把 `protection_ticks` 置为当前窗数（保护期即刻结束）、`service_ticks` 效力基数不动；⑧临时窗关窗只扣富人税 + 维护费（不扣工资、不收冠名租金；维护费按本窗已确认主场数照收）；⑨临时窗不递减冠名剩余窗数（与不收租同步）；⑩冠名前端仍按赛季展示（落库按窗，界面 = 窗数 ÷ 2）；⑪同赛季非临时窗上限 2（第 3 个服务端硬拦 409，要加窗只能勾临时窗）；⑫效力 0 不可被激活（临时窗期间签约者也要等下个常规窗关窗）；⑬保护期显示改二值「保护 / 非保护」；⑭富人税最先扣、税基含未扣工资（`balance` 与 `balance + ΣRC` 两项取多）。

**交付**（5 个 commit）：
- `2120dce` 迁移 `0028_contract_window_ticks.sql`（contracts 加 `service_ticks` NOT NULL DEFAULT 0 / `protection_ticks` / `signed_season` / `signed_window_seq`，season_windows 加 `is_temporary` NOT NULL DEFAULT 0；纯加列、无回填）+ `tests/d1.ts` 的 `MIGRATION_FILES` 追加。
- `2543e05` 判定与写库改窗刻度：`src/core/bypass-rules.ts` 重写为纯函数（`serviceSeasons` / `isProtected` / `protectionTicksFor` / `activationFee` / `terminationFee`）；新增 `src/worker/contract-ticks.ts`（`currentWindow` / `closedRegularTicks` / `windowBaseTicks` / `regularWindowOrdinal`）；`src/worker/{activations,bypass,transfers,contracts-import}.ts` 与 `src/worker/routes/players.ts` 改为按窗刻度读写（导入按 `effective_from` 反查签约基数）；测试 `tests/{bypass-rules,bypass-routes,activation,activation-match,players-library}.test.ts`。
- `71de78d` 关窗批按窗类型分支：`src/worker/window-machine.ts`（开窗 `temporary` 入参 + 常规窗上限 2 硬拦 + 列表带窗类型；关窗按 `is_temporary` 分派并回显 `loyalty`）、`window-payroll.ts`（`chargeWages` + 税最先扣、税基含未扣工资 + `-0` 归一）、`home.ts`（`chargeNaming`，临时窗不收租不递减）、`season-settle.ts`（忠诚奖金抽成 `loyaltyMovements`，幂等 `kind='loyalty' ref_type='window'`）、`routes/admin/market.ts`；测试 `tests/{home,season-settle,window-machine}.test.ts`。
- `fc68060` 前端：`web/src/lib/api.ts` 类型 + `pages/{PlayersLibrary,Player,Club}.tsx`（效力/保护期按赛季展示、保护期二值）+ `pages/admin/{MarketPage,SeasonsPage}.tsx`（临时窗复选框、窗类型列、忠诚奖金回显、冠名按赛季换算）。
- `e74138d` 自审补测：新增 `tests/contract-ticks.test.ts`（6 例）+ 修正两处注释（`regularWindowOrdinal` 对临时窗的返回值、`closedRegularTicks` 的日期串截断口径）。

**验收**：`npm test` **31 文件 / 397 用例全绿**（原基线 30 / 387），`npm run typecheck`（三份 tsconfig）与 `npm run build` 过。自审（code-review-skill 四阶段）无阻断项：全部调用点核对无遗漏（`PROTECTION_DAYS` / `protected_until` / `365.25` 仅剩迁移注释与导入模板映射）；`currentWindow` 与原 `getOpenWindow` 的 SQL 逐字一致（只多读 `is_temporary`），无回归；`settleSeason` 的 `growable` 批次下标在语句数减少后仍正确。

**遗留**：~~`0028` 未 apply~~ → **2026-09-21 已随合同导入批 apply 到生产（生产迁移现到 0028）**；~~worker 仍未部署~~ → **2026-09-21 已随 Version `b83ec876` 上线**（网页面板建合同不再落 DDL 默认刻度）；旧列 `protected_until`（signed_at + 548 天）保留留档、判定不再读；导入历史合同的签约基数按日期串截断，与签约同日关的窗不计（效力算得更年轻，已在 `closedRegularTicks` 注明）；e2e 冒烟未跑（本轮不涉页面结构，仍是v2.8.1 的 8 场景）。

**文档**：TECH_DESIGN §6.3（窗内回滚还原 `protection_ticks`）、§8 窗末结算（临时窗不收冠名租金）、§11 结算段与关窗批（v3.0.0 改口径三条）、§13 `loyalty_tiers` 单位改赛季、§15 假设 13/14 重写为窗刻度 + 新增假设 39（窗分型与效力推进点）/40（临时窗扣费与忠诚奖金中期发）、附录 A 窗口两行与赛季结算行；PRD 合同台账/解约/续约/赛季结算/假设 5；UI_DESIGN 卷宗条款与「收口」文案；README 与 AGENTS.md 的迁移数与测试数；CHANGELOG [未发布] v3.0.0 节。

---

## v3.1.0 · 球员库筛选搬进左栏——筛选/显示列左置 + 表头点排序（29 键）+ 姓名去变音搜索 + 窄屏抽屉（2026-09-21 完成并随 Version b83ec876 上线）

**范围**：球员库（`/players`）的筛选控件原先横铺在表格上方、随表格一起滚走；搜索只做裸 `LIKE`（「sesko」搜不到「Šeško」）；排序只有 6 个键、走下拉框。本轮把筛选与显示列搬进球员列左侧的固定栏（窄屏改抽屉）、搜索走去变音折叠、排序键扩到表头每一列且可点表头排序。**不写任何生产数据**；push 与部署等令（2026-09-21 已下令并执行，见本节的「上线」段与 `CHANGELOG.md` 顶部的 Version 记录）。

**裁决**（2026-09-21 用户一问一题逐条拍板，共 19 项；要点如下）：
① 桌面左栏**可收起**、sticky、定宽 260px，收起态记 `localStorage`；② 窄屏用 **900px 断点的左侧滑出抽屉**（遮罩 / × / Esc 三条关闭路），否决「塌回表格上方」（那正是要省掉的）；③ 排序列 = **表头全部列可点**，两态循环（升 → 降 → 升），`sort`/`order` 继续留 URL；④ 搜索**只做拉丁去变音**，不做中文拼音、不做词序分词、不做容错拼写；⑤ 搜索框**聚焦才预载轻量名册**并本地过滤推荐（不逐键请求），点推荐直接跳 `/players/:id`；⑥ 工具条只留搜索框 + 视图段、**整行 sticky 吸顶**，「筛选（N）」按钮兼作抽屉入口；⑦ 生效条件摘要条常驻、每条 chip 可单独撤销；⑧ 仍是一张 `.card` + 竖向分隔线；⑨ 断点 900px，不动 `.admin-shell` 的 760px；⑩ 验收 = 前端组件测试基建 + e2e 三视口截图。
明确不做：`name_folded` 物化列（只在折叠表撞 D1 深度上限时才换）、引 UI 库、改 `PromptDialog`、改限流数值。

**交付**（18 个 commit = 16 个功能与测试 + 2 个收口文档；10 步 + 3 轮过审修正）：
- `78a8713` 新增 `src/core/name-fold.ts`（`FOLD_SPEC` 码位映射表 + `foldName` / `sqlFold` / `unmappedNameChars` / `describeChars` / `foldNameQuery` / `likeContains` / `foldNamePattern`）+ `tests/name-fold.test.ts` + `scripts/bench-name-fold.mjs`；`d02df47` 过审修正（表项重复检测、链深与 GLOB 守卫的实测说明）。
- `afe3f78` `src/worker/routes/players.ts` 姓名过滤由裸 `LIKE` 改 `sqlFold('players.name') LIKE ? ESCAPE '\'` + `foldNamePattern(q)`，新增 `GET /api/players/roster`（单条 SQL 拼「姓名|俱乐部ID|球员ID」多行文本，`ROSTER_CACHE_TTL_MS = 300_000`），`src/core/import.ts` 加 `warnUnfoldable` 只警告不挡行；`5dc0c12` 过审修正（结构性消除两侧漂移、名册行格式、缓存下限、空白查询词）。
- `03e47a8` 排序键 6 → **29 个** `SORT_KEY_NAMES`，`TEXT_SORT_KEYS = {name, contract_type, source}` 走文本游标 `decodeTextCursor`，`buildSortExprs({caExpr,paExpr,inflExpr})`，27 键 × 升降 × 3 页矩阵测试。
- `a7b92c0` 抽出 `web/src/components/FilterPanel.tsx`（12 props）与 `web/src/lib/players-library.ts`（Filters / EMPTY_FILTERS / RANGE_URL_KEYS / filtersFromUrl / filtersToQuery / COL_DEFS / autoColsFor），`PlayersLibrary.tsx` 853 → 340 行（该提交内；收口时 598 行，后续左栏/抽屉/排序各步增回），行为不变。
- `510fcba` 左栏栅格 `260px minmax(0,1fr)` + sticky + 收起态记 `players-library:side` + 摘要条；`2f954c8` 过审修正（`--topbar-h` 避让顶栏、姓名 chip 同步清搜索缓冲、窄屏兜底、属性三项联动）。
- `80134ae` 表头点排序 + 后端 `attr:<属性键>` 排序键（本步抓到阻断性真 bug，见验收）；`db6b2a3` 过审修正（默认态不再谎报排序列、排序列消失即回落 `sortColumnVisible`、折叠闸补形状变体、属性键单一来源、`parseColsParam`）。
- `776a777` 新增 `web/src/components/PlayerSearchBox.tsx` + `web/src/lib/roster.ts`（`parseRoster` / `suggestPlayers` / `ROSTER_SUGGEST_LIMIT = 8`）。
- `23d37b5` 窄屏抽屉（新增 `web/src/lib/use-media.ts` 的 `useMediaQuery`，走 matchMedia 而非 resize）+ `web/src/components/TopBar.tsx` 用 ResizeObserver 实测回写 `--topbar-h`；`2aa3692` 过审修正（抽屉内不再误吸顶、抬头吸顶、背景 inert、锁滚不横跳、焦点归位）。
- `23f6493` 前端组件测试基建（devDeps jsdom ^29.1.1 / @testing-library/react ^16.3.3 / @testing-library/dom ^10.4.2 / @testing-library/user-event ^14.6.7，package.json 里带 caret；`vitest.config.ts` 加 react 插件、include 扩到 `web/**/*.test.ts(x)`）+ `scripts/e2e/smoke.mjs` 三视口截图场景；`abbe1cb` 排序键表提到 `src/core/players-sort.ts`（零 import）前后端共用同一份 + `tests/core-zero-import.test.ts` 守卫；`30c77fa` 过审修正（Tab 焦点循环补全、摘要条 inert、e2e 断言补强）。
- `a31997f` 与紧随的收口文档提交：`src/core/name-fold.ts` 头注释的悬空引用改指本节；ROADMAP 加本节、CHANGELOG 加 [未发布] v3.1.0 节、README 测试数与 e2e 场景数、AGENTS 当前状态、UI_DESIGN 球员库行、TECH_DESIGN 附录 A 冻结说明。

**验收**：`npm test` **36 文件 / 481 用例全绿**（原基线 31 / 397），`npm run typecheck`（三份 tsconfig）与 `npx vite build` 过（index gzip 141.75 kB）；`E2E_PERSIST_TO=.wrangler/rehearsal node scripts/e2e/smoke.mjs` **9/9 场景通过**（原 8）；真浏览器（本机 Chrome，375 / 900 / 1280 三视口）24 项断言全过——抽屉内 106 个 chip 无一被遮挡、表格+工具条+摘要条三块背景区 inert、`role=dialog` + `aria-modal=true`、连按 60 次 Tab 始终留在抽屉内（含顶栏）、已被内层消化的 Esc 不关抽屉、开关前后 `clientWidth` 375→375 无横跳、375↔1280 两个方向的焦点都交还入口按钮、console 错误 0（**真机手测**，探针在 gitignored 的 `scratch/verify-drawer-fix.mjs`，记录见记忆目录 `increment26-execution-state.md`；仓库未落脚本，`scripts/e2e/smoke.mjs` 的窄屏场景只覆盖其中 6 条）。
**两个只有真引擎 / 真浏览器能抓到的真 bug**：① `sqlFold` 的 REPLACE 链撞 **D1 表达式树深度上限 100**（`D1_ERROR: Expression tree is too large (maximum depth 100)`，`?name=` 与 `sort=name` 直接 500；node:sqlite 上限 1000 所以本地单测**测不出**）⇒ 折叠表由 253 项裁到**生产实测 87 项**（18301 行姓名 / 3048 行含非 ASCII 逐位核对），新增 `SQL_FOLD_DEPTH_LIMIT = 100` / `SQL_FOLD_ENTRY_BUDGET = 92` 与 `scripts/check-name-fold-depth.mjs`（改表必跑）；② 焦点循环的清单不能用 `offsetParent !== null` 过滤收起 `<details>` 的内容（Chrome 对收起 details 内元素**不返回 null**），否则真实最后一个可聚焦元素是显示列的 `<summary>`、往后 Tab 无人拦（375 实测第 25 次 Tab 逃到 body）⇒ 改为显式排除 `details:not([open])` 后代、保留其 `:scope > summary`。
另有两条口径修正：`foldName` 只做「查表替换 + ASCII 小写」（删掉 NFD 与整段 toLowerCase，否则库里出现西里尔/希腊大写会「JS 折了 SQL 没折」静默 0 命中）；`unmappedNameChars` 加形状变体判据 `FOLD_SHAPED = /[\p{Z}\p{Pd}\p{Pi}\p{Pf}\p{Cf}]/u`（弯引号/花式空格/不可见字符最容易从网页粘进来，原先直接跳过、永不报警）。`sqlFold` 形态 = `CASE WHEN expr GLOB '*[^ -~]*' THEN lower(<REPLACE 链>) ELSE lower(expr) END`，守卫把 18301 行的每查询成本从 483ms 降到 93ms、语义不变。

**遗留**：窄屏抽屉锁滚仍靠 `body { overflow: hidden }`（iOS 上不彻底，已加 `overscroll-behavior: contain` 兜底，真机未验）；`aria-modal="true"` 而顶栏渲染在 `<Routes>` 之外、不在 inert 区内（已用 Tab 焦点循环把顶栏挡在循环外，未提成共享 inert hook）；e2e 的焦点断言只在窄屏场景覆盖。

**上线**（2026-09-21）：用户下令后推送 39 个提交（`29c8199..d17cbdd`）并部署，Version `b83ec876-9fc7-4c16-8d01-0cba3d8ab5e5`（`wrangler deploy` CLI 回显的 Current Version ID 为 `81e93c74-228f-4fee-9d87-9fecf602d360`，同一批相隔 5 秒）。生产迁移无需 apply（`d1 migrations list --remote` 报 No migrations to apply，已到 0028）。生产回读全部通过：`/api/health` 三资源 ok，`/api/players?sort=name` 200（修复前 500），`?name=sesko` 返回 `B. Šeško`，`/api/players/roster` 200 / 325262 字节，另四个排序键与三个筛选查询全 200。

**文档**：本节 + `CHANGELOG.md` [未发布] v3.1.0 节 + `README.md` 测试数与 e2e 场景数 + `AGENTS.md` 当前状态 + `src/core/name-fold.ts` 头注释（原「见 ROADMAP 的v3.1.0 记录」是悬空引用，由本节补上）+ 记忆目录 `increment26-plan.md` / `increment26-execution-state.md`。

---

## v3.1.1 · 球员库左栏 UI 收口——多选下拉替代 chip 墙 + 区间成对 + PlayStyle 银/金分槽（2026-09-21 已上线，Version `3455087e`）

**范围**：v3.1.0 把筛选搬进左栏后，用户对实际观感提了 8 条反馈——同一行元素没对齐（工具条与左栏各一处）；球员列表上方空白太多；查找框灰字一整句太长；位置是 16 个 chip 铺 5 行；「更多筛选」里同一属性的最大值/最小值各占一行；属性下拉列的是 34 个英文键；「经纪人」叫法像人而不是性格；PlayStyle 与显示列也该是多选下拉。本轮把这 8 条逐条落地，并修掉随第 8 条暴露的**金徽筛选必然 400**。**不写任何生产数据、不碰缓存 / 限流 / 查询行为**。

**裁决**（2026-09-21 用户一问一题逐条拍板，共 13 项；要点如下）：
① 同行对齐走**控件行组件化**（工具条与左栏共用一套行布局与统一高度），不做零散 margin 微调；② 表格上方空白 = **摘要条与翻页条合并成一行** + **无筛选时不渲染摘要条**（「未设筛选条件」占位取消）；③ 搜索框灰字**只保留「查找」**；④ 属性下拉 label 改「属性」、选项写**中文名**、按**七组小标题**分组；⑤ 区间上下限：凡同一属性的最大/最小**合并成一对、一行两列**（左最小、右最大）；⑥ 「经纪人」→「**经纪人性格**」（仅筛选面板 label 与档案页；摘要条 chip 与表格列名仍叫「经纪人」）；⑦ 位置改**多选下拉**、**只放 12 个码位**（四个组 chip 下线，一键选「后卫」的能力随之消失，用户接受）；⑧ PlayStyle 也改多选下拉、**不带搜索框**、顶层分「**银徽章 / 金徽章**」两段（各 36 项）、段内按 EA 六类分组；⑨ **金徽不再算命中**（筛银徽章只看银槽 ⇒ 这是后端行为改动）；⑩ 显示列改同一个多选下拉；⑪ 摘要条粒度：**位置一条、银徽章一条、金徽章一条**（点 × 清掉整类），区间上下限仍各一条 chip（删一个不带走另一个）；⑫ 多选面板用**原生 Popover API**（进 top layer，不被窄屏抽屉裁切）；⑬ **生产读消耗的量化与治理整条挪到v3.2.0**——原计划第一步是打生产实测，但 2026-09-21 当日 D1 读额度已超限（免费档按 UTC 零点归零），用户裁决「步骤一先搁置」。
明确不做：不改缓存 / 限流数值、不改除 ps 外的后端语义、不引 UI 库、不动 `.admin-shell` 的 760px 断点、不写生产数据。

**交付**（6 个 commit，每步一 commit + code-review-skill 过审）：
- `f09c957` 步骤 1：控件行统一（`:root --control-h: 34px` + `.control-row`，`.library-controls` 只留外边距）+ 搜索框占位改「查找」。
- `c14bd71` 步骤 2：`web/src/lib/ref.ts` 导出 `ATTR_LABELS`（34 项中文名）与 `ATTR_GROUPS`（七组），档案页删掉两份本地副本改为 import；`FilterPanel.tsx` 删 `num()` 工厂、新增 `pair(minKey, maxKey, label, hint?)` 渲染一行两列（区间 7 对 + 属性 1 对 + 合同 3 对），属性下拉改「属性」+ `<optgroup>` 七组 + 中文名，「经纪人」→「经纪人性格」；新增 `web/src/lib/ref.test.ts`（与 `ATTR_KEYS` 逐序全等、无重复）。
- `24efb8e` 步骤 3：新增 `web/src/components/MultiSelect.tsx`（Popover / 自管 open 态 / 三条关闭路 / 位置现算），位置（12 码位）与显示列（18 列）接入，`POSITION_GROUPS` 与 `.lib-cols` 下线；新增 `MultiSelect.test.tsx` 6 例。
- `92bdc55` 步骤 4：`src/core/fc26.ts` 出 `PS_SLOT_COUNT = 15` / `PS_SILVER_SLOT_COUNT = 12` / `PS_GOLD_BASE = 100` / `isPlaystyleId` / `isGoldPlaystyleId`；后端 ps 过滤改为**银值只比银槽、金值只比金槽**（白名单「银 1-99 ∪ 金 101-199」，去重 + 上限 100 项）；前端 `filtersFromUrl` / `filtersToQuery` 两侧同步用同一判据；PlayStyle 面板改银/金两段（各 36 项、段内六类）；`web/src/pages/Player.tsx` 与 `ref.ts` 的写死槽位口径改走常量。
- `53ef515` 步骤 5：摘要条与翻页条合并成 `.lib-bar` 一行（chips 靠左、翻页 `margin-left:auto` 靠右），无筛选不渲染摘要条；`filterChips` 的位置与银/金各合成一条 chip（`psChipName` 去掉参考表自带的 `" +"` 后缀）；`scripts/e2e/smoke.mjs` ④ 断言随之改写。
- `016a1ba` 步骤 6：多选面板**下方不足 220px 时翻到触发器上方贴底**（落位抽成导出纯函数 `panelPlacement`，新增 4 例单测）+ 窄屏勾选框标签 `white-space: nowrap` + e2e ⑧ 新增面板几何/命中、同行控件底边对齐、翻页条按线上量级量页面横向溢出三组探针。

**验收**：`npm run typecheck`（三份 tsconfig）全清；`npx vitest run` **38 文件 / 497 用例全绿**（v3.1.0 收口时 36 / 481，本增量 +2 文件 / +16 例：`ref.test.ts` 3 + `MultiSelect.test.tsx` 10 + 页面与 lib 的改写）；`npm run build` 成功（部署产物 `web/dist/assets/index-C3PsHajD.js` 451.03 kB / gzip 142.93 kB + `index-C87Bz2k9.css`）；`npm run test:e2e` **9/9 场景通过**（⑧ 三视口 1280×900 / 900×800 / 375×812）。e2e 新增断言的实测输出：`desktop 工具条 3 对 / 左栏 2 对，底边偏差 []`（对齐从「看着别扭」变成可失败的硬断言）、`位置 触发器底 403 面板 409–843（视口 900）`、`PlayStyle 触发器底 800 面板 8–760（视口 800）`、`翻页条：高度 30，页面 1265/1280`。真浏览器截图（`scratch/e2e-players-{desktop,tablet,mobile}[-multiselect[-ps]].png`，8 张）逐张复核：工具条三件套与左栏两行底边齐平、摘要条与翻页条合并成表格正上方一行、位置/显示列/PlayStyle 均为下拉、375px 抽屉里 CA/PA/成长空间/初始 CA/年龄/身价/影响力 各一行两列。

**两个只有真浏览器能抓到的真 bug**：① **多选面板掉出视口**：把 PlayStyle 触发器滚到抽屉下沿后，面板落在 806–966 而视口高 800，掉在视口外、点不到也滚不到 ⇒ 加向上翻转；且**落位必须在 `showPopover()` 之后**——之前面板命中 `[popover]:not(:popover-open)`、UA 样式是 `display:none`，`offsetWidth` / `scrollHeight` 量到 0，「面板想要多高」恒为 0，翻转几乎永不触发（改用常量 `MIN_PANEL_ROOM = 220` 判据正是为了绕开这个坑，评审抓出后已修）。② **375px 抽屉里勾选框标签被拆成三行**：`.lib-adv-grid .field.check` 被 `flex: 1 1 96px` 压到 96px，「仅未来之星」渲染成「仅未 / 来之 / 星」⇒ `white-space: nowrap`。
另有两条 e2e 断言被评审判定为**空洞**（`pagerProbe` 断 `scrollWidth > clientWidth` 不可能失败，CJK 会换行；同行判据按 `top` 归行会跳过底边对齐但顶边不同的成对控件）⇒ 改为「页面级横向溢出」与「纵向相交归行 + 只比底边 + 断言量到非空」，并把「同行控件 N 对」打进日志以证非空集。

**上线（2026-09-21）**：7 个提交推送（`89e039d..30c7cdc`，`git rev-list --count origin/main..HEAD` = 0）；`npm run deploy` 成功（Total Upload 526.87 KiB / gzip 125.02 KiB，绑 5 资源 + `AUTH_MODE=oidc` + `PUBLIC_CACHE_TTL_MS=20000`，custom domain `club.whleague.win` + cron `*/5 * * * *`）。`wrangler deploy` CLI 回显 `ff9c2e91-25a0-4ce1-be19-d9b50bc0a136`，`wrangler deployments status --name whl-club` 显示生产 100% 流量 Version **`3455087e-4bdb-4a63-b40f-8df943d80892`**（2026-09-21T17:13:35Z）——与v3.1.0 一样，CLI 回显的 Current Version ID 与 deployments status 里的 Version 是两个值。

**部署后回读失败的真实原因（重要，非本增量引入）**：`/api/health` 200、`/api/clubs/directory` 200，但 `/api/players?limit=1` / `?sort=name` / `?ps=25` / `?ps=125` / `/api/players/roster` / `/api/players/1` **一律 500**（体 54 字节的统一兜底文案）。逐层排查确认是 **D1 免费档当日行读配额已耗尽**：临时把 `src/worker/index.ts` 的 onError 加上 `__diag` 字段、用 `npx wrangler dev --remote`（本地代码 + 生产绑定）打 `GET /api/players?limit=1`，拿到 `D1_ERROR: Your account has exceeded D1's free tier daily row read limit…`（该诊断补丁已还原，未部署）。旁证：Cloudflare 分析 API 的 `workersInvocationsAdaptive` 显示 `scriptThrewException` **自 2026-09-21T15:20:22Z 起**、其后每 5 分钟一条（cron 也全失败），**比本次部署早约 2 小时**；`d1AnalyticsAdaptiveGroups` 显示当日 whl-club `rowsRead` **4,350,235** / readQueries 5311（免费档上限 500 万行/日）。管理通道（`wrangler d1 execute --remote`）不受该限制，故 `SELECT COUNT(*) FROM players` = 18301、主列表 SELECT 原样都能跑通 —— **用管理通道或 `/api/health` 判断 D1 是否可用会得到假阳性**（`/api/clubs/directory` 的缓存键是固定串，`?x=1` 仍命中同一条目，且 stale 刷新分支 `.catch(() => {})` 吞掉 loader 错误）。限额按 UTC 零点归零 ⇒ 最小化生产回读（`/api/health` + `?sort=name` + `?ps=25` + `?ps=125`，≤6 请求）**顺延到额度归零之后**，未阻塞部署。
**回读已补做（2026-09-22T00:01:52Z = 本地 08:01，归零后 1 分 52 秒）**：`/api/health`（三资源 ok）、`/api/players?sort=name&limit=1`、`?ps=25`、`?ps=125`、`?ps=1,101`、`/api/players/roster`（321693 字节）**六个端点全部 200**，`?sort=name` 200 也证明v3.1.0 的折叠表达式深度修复在生产生效。另花 2 次请求（合计 8 次，超出原预算 2 次）做语义实测：`?ps=125&limit=3` 返回 `total=4`、三行全部命中金槽 `PSID13=125` 且银槽无 25；`?ps=25&limit=3` 返回 `total=650`、行内 25 只出现在银槽（`PSID4` / `PSID3` / `PSID1`），这些球员的金槽值（142 / 103）**没有**被银值查询捞出来 ⇒ **「银值只比银槽、金值只比金槽」的新语义在生产成立**（列表响应形状 `{players, total, nextCursor}`）。cron 最后一次失败为 2026-09-21T23:55:17Z，**00:00:34Z 起恢复成功**（`workersInvocationsAdaptive`）。排查副作用一条：Cloudflare 分析 API 用的 wrangler OAuth 令牌于 2026-09-21T18:13:20Z 过期，`npx wrangler whoami` 会刷新它，之后 GraphQL 才可用。

**遗留**：① **球员库 D1 读消耗的量化与治理**（v3.2.0，含本增量被挪走的那部分）；② 档案页只渲染银槽 `PSID1-7` 与金槽 `PSID13-15`，而筛选与导入口径是银槽 1-12 ⇒ 落在 `PSID8-12` 的银徽章「可筛不可见」（**v3.2.1 已修**：档案页按槽位扫全 15 槽）；③ 摘要条「筛选（N）」数的是 chip 条数，位置选 12 个仍显示 1（chip 粒度合并的必然结果，**v3.2.1 裁决维持现状**）；④ 多选面板内联 `maxHeight` 会覆盖 CSS 的 `min(70vh, 480px)`，内容超高时面板可长过 480px（**v3.2.1 已修**：上限收到组件常量，CSS 那条死规则删除）；⑤ 1280 宽下表格里「Baseline Utd」「20.00 m」「2金7银」会折行（列宽所致，非本轮引入；**v3.2.1 已修**：球员库单元格一律不折行，改由容器横向滚动）。

**文档**：本节 + `CHANGELOG.md` [未发布] v3.1.1 节 + `UI_DESIGN.md` 球员库行 + `TECH_DESIGN.md` 的 PlayStyle 槽位口径（原写「银槽 1-7 / 金槽 13 起」，改为「15 槽 = 银 1-12 + 金 13-15」）+ `README.md` 测试数与 e2e 场景描述 + `AGENTS.md` 当前状态。

---

## v3.2.0 · 球员库 D1 读消耗的量化与治理（2026-09-22 已上线，Version `7c5b5879`）

**范围**：9/21 事故（免费档 5,000,000 行/日读配额耗尽、`/api/players*` 全 500、cron 每 5 分钟失败）的根治。已确认的读放大：默认浏览一页 = 主查询 7 行 + COUNT 18,763 行（**COUNT 占 99.96%**，且每翻一页重算整表）；筛选/排序形状全表扫约 55,000 行/次。D1 按**扫描行数**计费，只有能让查询走索引并提前停下的改动才真降读量。本增量做四件事：量化、去 COUNT、缓存层治理（分级 TTL + 边缘缓存 + 写路径主动失效）、物化昂贵形状；并把全站其余读面一并普查。**不做**：不新增线上观测端点、不新增回归门禁、不动除本主题外的后端语义。

**裁决**（2026-09-22 用户一问一题逐条拍板，共 14 项；要点如下）：
① 量化手段 = `wrangler d1 execute --remote` 复刻形状读 `meta.rows_read` + 生产合成探针（不选 D1 analytics 归因、不选本地 EXPLAIN）；② **COUNT 去掉**，UI 改游标式；③ 启用**边缘 Cache API**（跨 isolate）；④ 查询侧走**物化高频表达式列**；⑤ 公开列表**彻底不带 total**，另开 CRON_KEY 守卫的内部计数端点；⑥ 物化清单「**先测再定**」；⑦ 分页条**保留按钮式、只换文案**；⑧ 前端加 **staleTime**、页大小保持 20；⑨ **全站读面普查**；⑩ **分级兜底 TTL：名册 / 俱乐部目录 24h + 球员列表 1h，配写路径主动 purge**（先经「只用 purge」vs「长 TTL + purge」对比后定稿：purge 管新鲜度、TTL 只管失效兜底；名册单次 18,301 行，300s 兜底最坏 288 次/日 = 527 万行/日会单独爆掉预算，故固定键给 24h 并靠写后精确删保新鲜）；⑪ purge 用**代际键（scope epoch）**（`/api/players` 键空间 = 筛选 × 排序 × cursor，无穷且 Cache API 无前缀删除，按键枚举不可行）；⑫ 尽全力治理，实在不行升档；⑬ 验收 = **单形状上限 + 容量推演**（日均指标作废——系统未正式投用，当前频次分布无意义）；⑭ 交付 = 脚本 + 报告落 repo。

**技术路径**：
- **量化**：新脚本 `scripts/measure-d1-reads.mjs` 对形状跑 `d1 execute --remote --json` 读 `meta.rows_read`。**SQL 不手抄**——用 Hono 的 `app.request()` 调真实路由 + 假 D1 捕获路由实际执行的 SQL 与绑定参数（手抄必然与线上漂移且静默失真；这样步骤 7 复测直接复用）。最终测 **30 形状 + 6 探针**。
- **去 COUNT**：删 `players.ts:610-617` 的 COUNT 与响应 `total`；密钥校验抽成 `assertCronKey(c)` 到 `src/lib/guard.ts`，新增内部端点 `GET /api/cron/players-count`。
- **缓存**：新增 `src/lib/cache-policy.ts`（scope → TTL 表：列表 1h / 名册 24h / 俱乐部目录 24h + `EPOCH_FAIL_SHORT_MS = 60_000`）；`guard.ts` 的 `cachedJson` 加 L2 边缘层，键 `${scope}:v${epoch}:${canonicalQuery}`，epoch 读 KV（isolate 记忆 5s，**读失败 fail-short 按 60s**）；**TTL 由自写的 `x-cached-at` 头判定**，不依赖 Cache API 对 `Cache-Control` 的实现；`purgeScope()` = epoch+1（跨 colo 全局失效，L1/L2 同时失效），固定键顺手 `cache.delete` 精确删。
- **purge 挂钩**：**不在 27 个含写语句的文件里逐个接**（实测 27 个，散接必漏）——只挂两处：`src/worker/index.ts` 的 middleware（非 GET 且 2xx 时按路径前缀表 purge）+ `scheduled()`（tick 真改了列表可见数据时才 purge；只写通知不触发）。
- **物化**：阈值写死——单次 ≥10,000 行且能被 UI 触发 ⇒ 做；≥10,000 但不可触发 ⇒ 记豁免理由；<10,000 ⇒ 不动。单日写入预算 ≤6 万行（免费档 10 万，留 40% 给业务写）⇒ **每天最多 3 条索引**（每条 18,301 行写）。步骤 1 已把 29 个排序键分类（见报告 5.1）：4 个已有 0027 索引、16 个可建 players 单表表达式索引、7 个**不能**（在 `ct.*` / 依赖 `season_windows` 子查询 / 内联运行时 config 系数）、`name` 因 87 项链需先过深度体检、`attr:*` 34 键需物化子表。**第一批（3 条 = 54,903 行写）取 `prestige` / `club` / `status`**（**已于步骤 4 执行**，见下方步骤 4 记录）——理由是表达式最安全（单表纯列/COALESCE/CASE，不像 `ps` 有 15 项链、`name` 有 87 项链）且都在前端默认列/排序下拉里可见；**不按热度选**（用户已裁决当前频次数据无意义）。其余登记「已量化、待配额」分天清单，每批后跑 `--only=<形状>` 复测。迁移 `0029_*`，索引尾列带 `id`，物化表达式与 `buildSortExprs` 共用常量。
- **前端**：QueryClient 加 `staleTime: 30_000`（球员库列表 60s）。（分页条文案原定本步，但 `total` 契约在步骤 2 就变了、不改文案页面会显示 NaN ⇒ **已随步骤 2 完成**，步骤 5 只剩 `staleTime`。）

**分步**（每步一 commit + code-review-skill 过审）：0 基线 + 额度核查 + 计划落盘 → 1 测量与报告 → 2 去 COUNT + total 契约 + 内部计数端点 → 3 分级缓存 + 边缘缓存 + 代际键 + 中心化 purge → 4 物化列/索引（迁移 0029）→ 5 前端 staleTime（分页文案已随步骤 2 完成）→ 6 全站读面普查与处置（**已完成 2026-09-22**：`free-agents` 36,274 → 843 行、`admin-overview` 的全表 COUNT 接入两级缓存；见下方步骤 6 记录）→ 7 验收复测 + 部署 + 最小化回读（**已完成 2026-09-22**：部署与最小化回读随步骤 0–5 提前做过一次，步骤 6 上线后又做了一次全量验收复测 + 8 请求回读；见下方「部署与回读」与「步骤 7 记录」）→ 8 文档与记忆收口（**已完成 2026-09-22**：repo 五份文档 + 记忆四处；见下方步骤 8 记录）。

**验收标准**：主指标 = **单形状上限**（步骤 1 实测后修正：默认浏览一页 ≤70 行，现 18,819 ⇒ 去 COUNT 后 56、命中缓存 0；有索引的排序/筛选形状 ≤70 行，实测 22–64；无索引的排序/筛选形状目标 ≤1,000 行且**必须靠新建索引达成**，本增量因写配额只能覆盖第一批，未覆盖的逐条写豁免理由）；**容量推演**替代实测日均（`5,000,000 ÷ 单次读量 = 每日可承受请求数`）；`npm run typecheck` 三份 tsconfig 全清、`npx vitest run` 全绿、`npm run test:e2e` 全绿、`npm run build` 成功；筛选/排序/分页结果与改前逐条一致（除 total 移除与分页条文案）。

**风险点**：① `caches.default` 在 wrangler dev/miniflare 与生产行为可能不同 ⇒ 步骤 3 第一件事实测，不支持则旁路；② 边缘缓存按 colo 存储，`cache.delete` 只作用于当前 colo（跨 colo 靠 epoch，这正是选代际键的原因）；③ 写配额（物化 + 建索引 ≤6 万行/日，超了分天）；④ 去 total 是信息损失（运维可查内部端点）；⑤ purge 漏接 ⇒ 列表最长陈旧 1h、固定键 24h（有界、自愈），报告给「写路径 → purge 映射表」；⑥ 测量本身花生产读配额（开工时实测 UTC 2026-09-22 平台库已读 167,528 行 = 3.4%，余量充足）；⑦ 物化列与查询表达式分叉 ⇒ 共用常量 + 单测锁死；⑧ 1h/24h 兜底意味着 **purge 是新鲜度的唯一保证**，fail-short 与映射表不得省略；⑨ 升档兜底（Workers Paid $5/月，读 25B/月）本增量不自行执行，届时回报用户；⑩ **生产 `whl-club` 原本没有配 `CRON_KEY`**（步骤 2 实测 `wrangler secret list` 只有 `AUTH_BIND_SECRET`）⇒ `POST /api/cron/tick` 的密钥守卫在生产是 fail-open（每次触发跑 settleOverdue 的 11 条 config 读 + 5 组 listing 扫）。**已由用户裁决并修复（2026-09-22）**：配好 `CRON_KEY` secret，新计数端点与 tick 都真正受守卫保护；tick 保持默认语义（未配时放行便于本地联调）、计数端点保持 fail-closed + 只认 `X-Cron-Key` 头。

**步骤 0 记录（2026-09-22）**：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **38 文件 / 497 例全绿**；工作区干净（HEAD `994ded9`）。当日 D1 额度核查（GraphQL `d1AnalyticsAdaptiveGroups`，UTC 2026-09-22）：whl-club 读 167,528 行（3.4%）/ 73 次读查询、写 0；whl（赛事库）2,641 行；whl-auth 6 行 ⇒ 余量充足。查额度前 `npx wrangler whoami` 刷新过 OAuth 令牌（该令牌 2026-09-21T18:13:20Z 曾过期）。

**步骤 1 记录（2026-09-22）**：新增 `scripts/measure-d1-reads.mjs`（用 Hono 的 `app.request()` 调真实路由 + 假 D1 捕获实际 SQL 与绑定参数，内联后打生产读 `meta.rows_read`；**不手抄 SQL**，所以步骤 7 复测直接复用）+ 报告 `scripts/d1-read-audit/README.md` + 原始数据 `measurements.json`（**30 形状 + 6 探针**，累计读约 118 万行 = 免费档 24%；逐形状最新值合计 1,084,282 行）。实测要点：① 默认浏览一页 18,819 行中 **COUNT 占 18,763（99.7%）**、主查询仅 56；② 无索引排序主查询 **37,635 行**；③ 全表扫 + 排序是 **2 行/行**（18,301 → 36,602），不带排序 1 行/行；④ **受控探针证明两个 LEFT JOIN 成本为 0**（同样扫描 + 排序，加不加 JOIN 都是 36,602），真实主查询多出的 1,033 行来源未隔离（未解释项，占该形状 2%）；⑤ **「两段式查询能砍一半」实测只省 2.6%（36,654），假设不成立** ⇒ 全表扫形状的唯一出路是走索引提前停下；⑥ 0027 表达式索引实测有效：`ca` 58 / `pa` 61 / `age` 22 / `market_value` 22 对比无索引 37,635 = **降 99.8%**；⑦ **索引不是「有列索引就行」**：`sort=club` / `sort=status` 的排序表达式是 `COALESCE(club_id,0)` / CASE 权重 ⇒ 列索引失配、实测仍 37,635；`view=initial` 把 ca 换成 `COALESCE(base_ca, ca)` ⇒ 0027 索引立刻失效（61 → 37,635）；`ca_min=` 区间筛选同样不匹配 0027 的 `COALESCE(col,0)` 表达式索引；反之 `club_id=free`（`IS NULL`）能吃上 `idx_players_club`，主查询只读 22 行；⑧ 最贵单次形状 = **11 个全表扫排序 56,398–56,400 行**（免费档下单独跑只能承受 **88 次/日**）+ 姓名查找 36,606 行（`LIKE '%x%'` 用不了 B-tree，只能上 FTS5）。**两处计划偏差已记录**：(a) 验收目标「默认浏览一页 ≤20 行」按实测**不可达**（21 行输出 × 约 2.7 行/行 ⇒ 下限约 56），改 ≤70；(b) 物化阈值「≥10,000 且可触发 ⇒ 做」与写配额冲突（每条索引 18,301 行写、免费档 10 万/日、计划自留 ≤6 万 ⇒ **每天最多 3 条**；5.1 表里可建单表表达式索引的排序键 16 个、加上筛选列与 34 个 attr 键全做要 120 万+行写、至少 20 天），步骤 4 改为**按前端默认暴露面分批、分天执行**，其余登记为「已量化、待配额」。只读评审（code-review-skill，无 🔴）修掉了报告里 9 处数字/口径问题（无索引排序键数、6 个键其实**不能**建静态表达式索引、join 成本断言超出证据、验收下限自相矛盾等），评审结论已全部并入 `scripts/d1-read-audit/README.md` 第五节。

**步骤 2 记录（2026-09-22）**：去 COUNT + total 契约 + 内部计数端点。
- **后端**（`src/worker/routes/players.ts`）：筛选块整段抽成 `buildPlayerFilters(c, exprs)`（返回 `filters / filterArgs / attrValueExpr / psSlotSelects`；**cursor 条件仍只在 `listPlayers` 里拼**，计数端点不需要它）；列表删掉那条整表 COUNT、响应去 `total`（改 `{ players, nextCursor }`）；新增视图口径单一来源 `buildViewExprs(c)`（view 校验 + `influenceCoefs` + `caExpr/paExpr/inflExpr/coefs`），列表与计数共用（`coefs` 一并返回，响应里的 influence 用 JS 镜像算，必须与 SQL 表达式同源）；新增导出 `countPlayers(c)`，复算同一份 filters 跑原 COUNT。
- **守卫**：`src/lib/guard.ts` 新增 `assertCronKey(c, opts)`（把原 `/api/cron/tick` 的内联校验抽出来，默认语义不变：`X-Cron-Key` 或 `?key=`、未配 secret 放行）；`src/worker/index.ts` 新增 `GET /api/cron/players-count`，**收紧为 `{ allowUnset: false, queryKey: false }`** —— 实测生产 `whl-club` 只有 `AUTH_BIND_SECRET`、**没有 `CRON_KEY`**（`npx wrangler secret list`，2026-09-22），放行等于公开一个每次 18,763 行的读放大器；只认头是为了不让 GET 把密钥写进访问日志。
- **前端**：`web/src/lib/api.ts` 的 `PlayersLibraryResponse` 去 `total`；`web/src/pages/PlayersLibrary.tsx` 删 `total/totalPages`，改 `loadedCount`（各页 players 长度之和）+ `hasNextPage`，分页条文案 = `第 K 页 · 已加载 N 名 · 还有更多 / 已到末页`（**原定步骤 5 的文案随契约变更提前到这里 ⇒ 步骤 5 只剩 staleTime**）。
- **等价性验证**（一次性脚本，`scratch/` 已 gitignore）：`scratch/eq-check.mjs` 同时 import 改前（`git show HEAD:` 的副本）与改后路由，用假 D1 抓各自**实际执行的 SQL** 比对 ⇒ **28 个列表形状的主查询 SQL 与绑定参数逐字全等**（改前每形状 2 条语句 → 改后 1 条；roster 1 条、detail 4 条不变）；`scratch/eq-count.mjs` 把 `countPlayers` 挂最小 Hono app、打同一份形状 ⇒ **28 个形状的 COUNT SQL 与参数全等**。踩坑：两个 app 实例共用模块级缓存（config 服务、guard 的 cacheStore）⇒ 两次捕获之间必须 `resetGuards()`；COUNT 判别式必须锚在语句开头，因为主查询 SELECT 列表里内联的 `CURRENT_TICKS_SQL` 自带 `COUNT(*)`；`src/worker/index.ts` 因 `src/worker/authClient.ts` 的 TS 参数属性在 Node strip-only 模式下 import 不了（`ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`），故计数端点用最小 Hono app 复现。
- **测试**：`tests/players-library.test.ts` 计数用例改走 `count17`（带 `X-Cron-Key`），新增「未配 CRON_KEY ⇒ 403（fail-closed）」与「`?key=` 连对的也不收（只认头）」；`tests/guard.test.ts` 两条缓存用例的观测量从 `total` 换成 `players.length` + `status=listed` 筛选；`web/src/pages/PlayersLibrary.test.tsx` 新增游标式分页条两例（`nextCursor` 有值 ⇒「还有更多」+ 点下一页真去取下一页且 URL 带 `cursor=`；为 null ⇒「已到末页」+ 按钮禁用且点击不发请求）；`scripts/e2e/smoke.mjs` ③ 断言 `!('total' in pj)`、④ 分页文案正则与探针替换文案同步。
- **验收**：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **38 文件 / 501 例全绿**（步骤 1 后基线 497）；`npm run build` 成功（`web/dist/assets/index-CtmI3UpL.js` 451.04 kB / gzip 142.93 kB）；`npm run test:e2e` **9/9 通过**。
- **生产 CRON_KEY（2026-09-22，用户裁决「保留 key」后执行）**：`npx wrangler secret put CRON_KEY --name whl-club` 配好 32 字节随机密钥（值不入库，本地 `.dev.vars` 同值、已 gitignore）。`wrangler secret list` 现为 `AUTH_BIND_SECRET` + `CRON_KEY`。**副作用与验证**：配 secret 会立刻生成一个新生产版本（Source `Secret Change`，代码不变）⇒ 生产 Version 由 `3455087e` 变为 **`31c58da7-6611-4634-8c22-678a0f9e6876`**（2026-09-22T02:17:47Z，100% 流量）；生产 `POST /api/cron/tick` 无密钥实测 **403 `{"error":"cron 密钥不对"}`**（敞口已关）、`/api/health` 200；本地 8791 实测计数端点：无密钥 403、`X-Cron-Key` 头 200 `{"count":9}`、`?key=` 403（header-only 生效）。注意：**fail-closed 的计数端点要等v3.2.0 部署后才在生产存在**，此刻生产上并没有这个端点。
- **只读评审（code-review-skill）**：**无 🔴、结论可合入**；4 条 🟡 全部处理 —— ① 计数端点 fail-open + 读放大 ⇒ 改 fail-closed + 只认头（并实测确认生产没配 CRON_KEY）；② `?key=` 会把密钥写进访问日志 ⇒ 同上；③ 列表与计数的表达式装配重复、将来必分叉 ⇒ 抽 `buildViewExprs`；④ 新分页文案缺点击/组件测试 ⇒ 补两例。评审确认：`buildPlayerFilters` 是逐字搬移、`filterArgs` 与占位符 lockstep、`nextCursor` 判定逻辑未动、`guard.test.ts` 改写后仍是真的回归护栏（非空洞断言）、全仓无其它 `total` 消费者。

**步骤 3 记录（2026-09-22）**：分级缓存 + 边缘 Cache API + 代际键 purge + 中心化挂钩。
- **前置实测（排除计划风险 ①）**：临时在 `src/worker/index.ts` 加 `GET /api/__probe/cache` 探针（put/match/delete + 合成 URL），用 `npx wrangler dev --remote --port 8803`（本地代码 + 生产绑定、不部署）打四次：`hasCaches: true`；put→match 往返成功（`content-type: application/json` 保留）；**第二次请求 `matchBefore` 非 null（243ms）⇒ L2 跨请求/跨 isolate 在边缘真的命中**；`delete` 生效。探针已还原（未进提交）。
- **新增 `src/lib/cache-policy.ts`（口径单一来源）**：`CACHE_TTL_MS = { players: 1h, roster: 24h, clubs: 24h }`、`EPOCH_FAIL_SHORT_MS = 60_000`、`EPOCH_MEMO_MS = 5_000`、`PUBLIC_SCOPES`、`ttlForScope(scope, override)`（显式给数含 0 就照它，否则回落分级表）、`WRITE_SCOPE_PREFIXES`（8 条前缀 → 全部三个 scope，含 `/api/growth`）、`scopesForWritePath(path)`（**按路径段边界**匹配：`/api/club` 命中 `/api/club/squad`，**不**命中 `/api/clubs/directory`）。表里每条写路径都给全部三个 scope 的理由写在注释里：市场/转会/协商/注册都会改 `contracts`（→ 列表的合同列、名册的归属），`/api/growth/levelup/:id` 会 `UPDATE players` 的 `ca`/`badges_*`（列表的档位与影响力吃这几个字段），管理端几乎什么都能改。刻意**不列**的：`/api/notifications`（只写 notifications）、`/api/auth`（只写会话）。
- **`src/lib/guard.ts`**：新增 L2 边缘层（合成 URL 作键 `https://cache.whl-club.internal/<encodeURIComponent(key)>`，TTL 写在 `cache-control: max-age`，全程 try/catch —— `caches` 缺失（Node/vitest 实测 `typeof caches === 'undefined'`）或写失败都只当少一次复用）；代际键 `${scope}:v${epoch}:${key}`；`getCacheEpoch(env)`（isolate 记忆 5s；KV 读失败 ⇒ `degraded`，本次请求按 `min(ttl, 60s)` 处理，即 fail-short）；`purgePublicCaches(env)`（一次 KV 读 + 一次 KV 写 + 清 L1）。`cachedJson` 新签名带 `{ scope, env, ctx }`：ttl≤0 旁路最先判 → 读版本号 → L1 新鲜直回 → 过期走 SWR（单飞 + `ctx.waitUntil`）→ L1 未命中问 L2（命中只回填 L1）→ 否则 loader + 回填 L1 + 写 L2。
- **两处偏离计划字面（都有实测理由，已记录）**：(a) `wrangler.jsonc` **删掉** `PUBLIC_CACHE_TTL_MS: "20000"`（计划写「20000 → 3600000」）——一个全局数字无法同时服务「键空间无穷的列表」与「固定键单次 18,301 行的名册」，生产口径改由分级表承载，变量退化为显式覆盖（测试配 `'0'`）；(b) **公开缓存共用一个版本号 `cache:epoch:public`**（计划写「缓存键带 scope 版本号」）——`WRITE_SCOPE_PREFIXES` 里每条写路径都命中全部三个 scope，分开存只会让一次 purge 花三次 KV 写、而三个版本号永远同步移动；KV 是**与登录会话共用**的绑定、免费档仅 1000 写/天，拿「用户登不上去」的风险换零收益不划算。新增测试锁死「一次 purge 只花一次 KV 写」。
- **`src/worker/index.ts` 中心化挂钩**：`app.use('/api/*', …)` 注册在**所有 `app.route()` 之前**（Hono 的 compose 里路由返回响应就结束链路，注册在后面根本不执行）；判据 = 非 GET/HEAD + 响应 2xx + 路径前缀命中 ⇒ `purgePublicCaches`（有 `executionCtx` 就 `waitUntil`，否则就地 await）。`scheduled()` 改为 tick 真改了**公开数据**才 purge：`tickChanged` 只看 `settleOverdue` 的 `{settled,delisted,voided,notesUpdated,healed}`（挂牌结算写 `contracts`/`players.club_id`，正是列表的合同列与名册归属），**刻意不看** `notify`（只写 notifications）与 `autoResults`（只写 result_confirmations）——它们不在公开 scope 里，算进来会让每个 tick 都可能白 purge 一次，而每次 purge 之后第一个名册请求就要全表扫 18,301 行（288 次/天 ≈ 527 万行，单这一项就吃掉免费档）。
- **路由**：`players` 列表用 `ttlForScope('players', …)`、roster 用 `ttlForScope('roster', …)`（**删掉本地 `ROSTER_CACHE_TTL_MS = 300_000` 常量**，注释写明 300s 时每天 288 次 × 18,301 行 = 527 万行会单独打爆免费档）、`clubs` 目录用 `ttlForScope('clubs', …)`，三处都传 `{ scope, env, ctx }`。
- **测试**：`tests/guard.test.ts` 从 12 例扩到 **23 例**——`ttlForScope` 分级/覆盖/非法值回落、`scopesForWritePath` 段边界（含 `/api/clubs/directory`、`/api/notifications/read` 不被捞、`/api/growth/levelup/7` 被捞）、**默认分级 TTL（不配变量）同 query 第二次命中缓存**、`purgePublicCaches` 直接调用后列表立刻见新数据、**middleware 端到端**（`POST /api/cron/tick` 2xx ⇒ 自动 purge；404 ⇒ 不 purge；GET ⇒ 不改版本号）、fail-short（KV 抛错 ⇒ `degraded` 且 61s 就刷新而不是等 1h）、**后台刷新失败仍复位 `refreshing`**（否则该 entry 永久停在刷新中、此后过期也再不刷新）、**L2 打桩**（清 L1 模拟换 isolate 仍从 L2 命中；purge 后旧代际键不可达；`caches` 缺失时静默旁路）、一次 purge 只花一次 KV 写。`freshEnv()` 的 `SESSION_KV` 从 `{} as never` 换成真实 KV 桩。`tests/{players-library,routes}.test.ts` 的 env 显式加 `PUBLIC_CACHE_TTL_MS: '0'`（此前靠「未配即旁路」的旧默认，新默认是分级 TTL）；`tests/growth.test.ts` 未改（它只打未缓存的 `/api/players/:id/growth`）。
- **验收**：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **38 文件 / 513 例全绿**（步骤 2 后基线 501）；`npm run build` 成功（`web/dist/assets/index-CtmI3UpL.js` 451.04 kB / gzip 142.93 kB，与步骤 2 同 hash——本步无前端改动）；本地 8791 + `npm run test:e2e` **9/9 通过**（含三视口探针与截图）。
- **只读评审（code-review-skill）**：**无 🔴**，判定「设计方向与 fail-short、单飞、代际键这些细节都成立」，2 条 🟡 + 2 条 🟢 全部处理 —— ① `/api/growth` 是写路径却漏在 `WRITE_SCOPE_PREFIXES` 外（`POST /growth/levelup/:id` 会 `UPDATE players` 的 `ca`/`badges_*`）⇒ 补进前缀表并加断言；② `tickChanged` 原递归收集所有数字过宽（`notify.checked` 残留待发通知即 >0）⇒ 收窄到 settle 字段（本次进一步把 `autoResults` 也排除，理由见上）；③ 🟢 后台刷新失败不复位 `refreshing` ⇒ 该 entry 永久停在刷新中、此后一直伺服陈旧值（**非本步引入，但 1h/24h 长 TTL 把后果从 5 分钟放到 24 小时**）⇒ 加 `.finally` 复位 + 补回归用例；④ 🟢 `max(本地记忆, KV 现值)+1` 不能完全防并发回退（需两个并发 purge + 错位陈旧读，影响有界、下次 purge 自愈）⇒ 注释记录。评审核对通过：middleware 位置与 `c.res` 时机（Hono `compose` 在每个 handler 层级 catch，`HttpError` 由 `onError` 转成对应 status，**写失败不会 purge**）、单一代际键的理由成立、`cacheStore.clear()` 无误清、L2 与 L1 的 `l2Put` TTL 一致、无漏加 `'0'` 的测试文件。

**步骤 4 记录（2026-09-22）**：排序表达式索引第一批（迁移 `0029`）+ 同源锁死测试。
- **迁移 `src/db/migrations/0029_players_sort_indexes_batch2.sql`**：三条表达式索引 `idx_players_sort_prestige`（`COALESCE(prestige, 0), id`）、`idx_players_sort_club`（`COALESCE(club_id, 0), id`）、`idx_players_sort_status`（`CASE status WHEN … END, id`）。选它们的理由见报告 §5.3：表达式最安全（不像 `ps` 有 15 项链、`name` 有 87 项链）+ 前端默认列/排序下拉直接可见；**不按热度选**（系统未正式投用，用户已裁决频次数据无意义）。尾列一律带 `id`——keyset 游标是 (排序键, id) 双列比较，缺了它带 cursor 的页仍会临时排序。
- **本地探针先证明再上线**（`scratch/idx-probe.mjs`，node:sqlite 合成 20,000 名球员 + 30 队 + contracts + season_windows）：建索引前三个排序都是 `SCAN players … USE TEMP B-TREE FOR ORDER BY`；建索引后 `SCAN players USING INDEX …` 且**无临时排序**，**带游标的页同样吃索引**（OR 形式与行值形式游标的字节码逐条相同）；索引体积 59–60 页。踩坑：node:sqlite 没有 `generate_series`（编译选项），要 JS 循环插数据。
- **同源锁死测试** `tests/players-sort-indexes.test.ts`（22 例）：用「记录型 D1 包装」调**真实路由** `/api/players?sort=<键>&limit=1` 抓下主查询 SQL，再对测试库跑 `EXPLAIN QUERY PLAN`，断言 `USING INDEX idx_players_sort_<键>` 且不含 `TEMP B-TREE`（无筛选 / 带游标 / `order=asc` 三种），覆盖 0027 四条 + 0029 三条共 7 个键。表达式索引只在表达式树逐字相等时才生效，排序表达式一改索引就**静默失效**（读量涨约 1000 倍，而接口返回一模一样、功能测试全绿）——这条测试就是防那个静默失效。**做过变异验证**：把 `0029` 的 status CASE 里 `trainee`/`free` 权重对调，两个 status 用例立刻红（退回全表扫），改回即绿 ⇒ 断言不是空洞的。`tests/d1.ts` 的 `MIGRATION_FILES` 追加 `0029_players_sort_indexes_batch2.sql`。
- **生产应用**：`wrangler d1 migrations list whl-club --remote` 只列出 0029（生产在 0028）；`migrations apply --remote` 执行 4 条命令 112ms（三条 `CREATE INDEX` + 一条迁移记账）。当天 whl-club 写量 0 行、读 152 万行（30.5%，是步骤 1 测量本身的消耗），54,903 行写卡在自留的 6 万/日预算内。本地 `.wrangler/state/v3` 用 `d1 execute --local --file=` 手工补同三条（本地 `d1_migrations` 表是空的，迁移命令不可用）。
- **生产复测（同一脚本、同一 URL）**：`sort=prestige` 56,398 → **53 行**、`sort=club` 56,398 → **43**、`sort=status` 56,398 → **22**（降 99.9%），单次耗时 1.4–2.0ms（原 135–152ms）⇒ 验收目标「无索引形状 ≤1,000 行」在这三个形状上达成。剩余 8 个全表扫排序键仍 37,635 行/次（`view=initial&sort=ca`、`wage`、`name`、`ps`、`influence`、`uid`、`years`、`protected`），登记为「已量化、待配额」分天清单（剩余 13 个可建索引的键 ≈238k 行写 ≈4 天）。
- **测量脚本修正**：报表列原写「其中 COUNT」= 第 2 条起的语句，步骤 2 去掉 COUNT 后这个列名会把主查询读量标成 COUNT ⇒ 改为按 SQL 文本归类（列表判据 `LEFT JOIN clubs cc`、计数判据锚定 `^\s*SELECT COUNT\(\*\) AS n FROM players`——主查询内联的 `CURRENT_TICKS_SQL` 自带 `COUNT(*)`，不锚定会误判），列名改「列表 | 计数 | 其它」；三个已建索引的形状标签同步更新。报告 `scripts/d1-read-audit/README.md` 新增 §3.1 复测节、§5.1 分类表加「0029 已建」行、§5.3 建议 2 标注已执行。
- **验收**：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **39 文件 / 535 例全绿**（步骤 3 后基线 38/513，本步 +22）；`npm run build` 成功（`web/dist/assets/index-CtmI3UpL.js` 451.04 kB / gzip 142.93 kB，无前端改动故与步骤 3 同 hash）；本地 8791 + `npm run test:e2e` **9/9 通过**。
- **只读评审（code-review-skill）**：结论可合入、无 🔴，独立复核了三条索引表达式与查询表达式逐字等价（SQLite 对唯一表上的裸列名与限定名解析到同一表达式，0027 也是裸列名写法）、测试确实在跑 SQL（`ttlForScope('players','0')` 返回 0 ⇒ `cachedJson` 旁路 L1/L2；`resetGuards()` 清限流桶与缓存）且断言非空洞。3 条 🟡 已全部处置：① `README.md` 迁移计数与生产迁移状态过期（28→29 个文件、`0028`→`0029`，`AGENTS.md` 同步）——已改，并补一句「迁移一旦 apply 到生产就不得再改」的纪律（`0029` 已 apply，此后要改只能新增 `0030`，否则线上记账与新环境重放漂移）；② 测试只锁了默认降序、且**「同一列既筛选又排序」时索引服务不了排序**——已补 `order=asc` 用例（7 个键，测试 15→22 例），缺口本身经本地 `EXPLAIN QUERY PLAN` 实测确认（`WHERE status=? ORDER BY <status CASE>` 与 `WHERE club_id=? ORDER BY COALESCE(club_id,0)` 都退回临时排序，因为筛选条件写的是裸列、与排序表达式不是同一个表达式；`ca>=?` 因范围筛选 + 同源表达式反而两条都吃上），**读量受命中行数约束而非全表扫故不阻断**，已写入报告 §3.1 的「已知缺口」并登记为后续候选（要收掉得让筛选也用 `COALESCE(club_id,0)`，会改变 `club_id IS NULL` 的语义）；③ `measurements.json` 里三条复测条目的 `label` 与新增字段缺失（JSON 是脚本改标签**之前**跑出来的）——已用现行脚本重跑那三个形状（约 120 行读）刷新，并在报告 §6 写明字段分层口径（有 `list_rows`/`count_rows` 的是步骤 2 之后的产物，没有的只有 `statements`/`metas`/`rows_read_total`）。
- **写放大（评审 🟢，未量化，记录）**：三条索引对**后续** players 写路径（球员导入/全量重导、`growth` 的 `UPDATE players`、转会改 `club_id`/`status`）有长期写放大，目前只记录了 apply 期的 54,903 行；免费档日写 10 万行，将来大批量重导前要按「写行数 × 索引数」估一次。

**步骤 5 记录（2026-09-22）**：前端请求节流（`staleTime`）。分页条文案已随步骤 2 的契约变更完成，所以本步只剩节流一件事。
- **`web/src/main.tsx`**：QueryClient 全局默认加 `staleTime: 30_000`（保留v2.1.0 的 `retry: false`、`refetchOnWindowFocus: false`）。理由：同一页反复挂载、切走再回来不该重发请求——每次未命中都是 D1 实读；而写路径有两条保险（前端显式改数据处仍走 `invalidateQueries`，它绕过 `staleTime` 强制重取；服务端有写路径代际键 purge）。
- **`web/src/pages/PlayersLibrary.tsx`**：列表 `useInfiniteQuery` 加 `staleTime: 60_000`（query 级覆盖客户端默认）。列表每页都是实读（默认浏览 56 行/页，贵形状数千行），60s 内复用已加载的页。
- **新测试**（`web/src/pages/PlayersLibrary.test.tsx` 新增 describe「v3.2.0：列表 staleTime」）：用**同一个 QueryClient**（只关 `retry`，保留默认 `gcTime`，否则卸载即回收、测的就成了 gcTime）渲染 → 卸载 → 再渲染，断言 `/api/players?` 请求次数仍是 1；另一例用假计时器（`vi.useFakeTimers({ shouldAdvanceTime: true })`）把时钟推过 60s 后重新挂载，断言这次**必须**重取——只测「新鲜期内不重取」的话，`staleTime` 误设成 `Infinity` 也能过。**做过变异验证**：删掉 `staleTime: 60_000` 第一例立刻红；改成 `Infinity` 第二例立刻红 ⇒ 两条断言都不是空洞的。
- **只读评审（code-review-skill）**：结论「可合入、无 🔴」；语义面逐条核对通过（query 级覆盖客户端默认、新鲜期重新挂载不发请求、`invalidateQueries` 绕过 `staleTime`、`refetchInterval` 不受 `staleTime` 影响、客户端 30s/60s 均短于服务端分级 TTL ⇒ 方向安全）。两条 🟡 是「既存瑕疵被本改动放大」，本步顺手修掉：
  - `web/src/pages/admin/FinancePage.tsx`：期初导入与手动记账成功后只 `setResult`，不失效别的页面——管理员随即切到流水账页会在 30s 内看不到刚入的账。两处各补 `void qc.invalidateQueries({ queryKey: ['club', 'balance'] })` 与 `{ queryKey: ['ledger'] }`（`Ledger.tsx` 的键是 `['club','balance']` 与 `['ledger', kind]`）。
  - `web/src/pages/market/MarketFreePage.tsx`：海捞申请成功后不失效 `qk.freeAgents`（同文件 `ActivateSection` 有失效先例）。补 `void qc.invalidateQueries({ queryKey: qk.freeAgents })`。
  - 🟢 记录未改：聚焦重取在 30s 内被抑制（`useUnreadCount` 的 60s 轮询本身不受影响）；列表 60s 与全局 30s 的粒度差是有意的。
- **诚实记录**：全局那 30s 没有直接测试（`main.tsx` 在模块加载时就 `createRoot(...).render`，jsdom 里没法只 import 取它的 QueryClient），被锁住的是真正要紧的那条——球员库列表的 60s。

**部署与回读（2026-09-22，步骤 0–5 一起上线；原计划在步骤 7，经用户指示提前）**：
- 推送 `994ded9..dbf55c7`（6 个提交），`git rev-list --count origin/main..HEAD` = 0。
- `npm run deploy`：Total Upload **532.29 KiB / gzip 126.89 KiB**（上传 18 文件、5 个已存在），绑 5 资源 + `AUTH_MODE=oidc` + `OIDC_ISSUER` + `OIDC_CLIENT_ID`（**vars 里已无 `PUBLIC_CACHE_TTL_MS`**，符合步骤 3 的口径改动），custom domain `club.whleague.win` + cron `*/5 * * * *`，CLI 回显 `Current Version ID: 4d6119f4-aa22-47ea-979b-ce9a46c6736f`。
- `npx wrangler deployments status --name whl-club`：生产 100% 流量 Version **`91635aca-92d3-4921-8208-d9f7912aaec7`**（Created 2026-09-22T04:19:18Z）。**与v3.1.0/v3.1.1 一样，CLI 回显与 deployments status 是两个值**（`4d6119f4-…` vs `91635aca-…`）。
- 最小化回读 8 个请求（`scratch/readback28.mjs`）**全部符合预期**：`/api/health` 三资源 ok；`/api/players?limit=1` **响应已无 `total`** 且带 `nextCursor`（步骤 2 的契约在生产生效）；`?sort=name`、`?sort=prestige`、`?ps=125` 全 200；`/api/cron/players-count` 无密钥 **403 `cron 密钥不对`**、带 `X-Cron-Key` **200 `count=18301`**（fail-closed 守卫在生产生效）；`/api/players/roster` 200。
- 线上前端产物核对：live `/players` 的 HTML 引用 **`index-DZu3s6Fn.js` + `index-C87Bz2k9.css`**，与本地 `web/dist/assets/` 同名 ⇒ 部署的正是本次构建。
- 迁移：本步无新迁移（`0029` 已在步骤 4 apply），部署后 `d1 migrations list whl-club --remote` 仍报 No migrations to apply。
- **步骤 7 的剩余部分**：只有「部署后按形状复测一遍读量」（步骤 4 已复测三条索引形状；去 COUNT 后的默认浏览 56 行/次已在步骤 1 后的本地路径验证，生产侧随这次回读间接确认），以及增量收尾时的最小化回读记录。
- **验收**：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **39 文件 / 537 例全绿**（步骤 4 后基线 39/535，本步 +2）；`npm run build` 成功（`web/dist/assets/index-DZu3s6Fn.js` 451.07 kB / gzip 142.94 kB）；本地 8791 + `npm run test:e2e` **9/9 通过**。

**步骤 6 记录（2026-09-22）**：全站读面普查与两个 ≥10,000 行的读面处置。
- **普查工具**：新增 `scripts/measure-surface-reads.mjs`（18 个 URL 读面 + 展开的 3 个 cron 任务 = 21 条），与 `measure-d1-reads.mjs` 共用新抽出的 `scripts/d1-read-audit/harness.mjs`（真实路由 + 假 D1 抓 SQL + 内联参数 + 打生产读 `meta.rows_read`）。三个方法要点：① **每个读面跑在独立进程**（`--only=<id>`）——`src/core/config.ts` 把 config 读在 isolate 内缓存 60s，同进程连跑会把后面读面的配置读量抹成 0；② **只执行 SELECT**（`selectOnly`）——GET 里也可能藏写语句（`/api/market/*` 每次请求前先跑 `settleOverdue`），原样打生产就是真写；③ **鉴权靠假会话**——假 D1 对 `oidc_session` 查询回管理员 claims + 请求带 `cookie: __Host-club_session=probe-token`，否则 `requireUser`/`requireAdmin` 在 401 处提前退出、一条业务 SQL 都抓不到（可行性已在开工前单独验证）。
- **普查结果**（`scripts/d1-read-audit/surface-measurements.json`）：**`GET /api/market/free-agents` 36,274 行/次是全站最大读放大器**（教练可触发、无缓存）；`GET /api/admin/overview` 18,449 行/次（含 `SELECT COUNT(*) FROM players` 18,301，仅管理端）；**其余全部 ≤105 行**（`/api/me/club` 105、`/api/club/squad` 65、`/api/clubs/directory` 20、notifications 15、market 各端点 1–11 …）；cron 三段合计 82 行/轮 × 288 轮/日 ≈ 2.4 万行/日（可忽略），其中 `dispatchPendingNotifications` 在生产是 **0 语句**（未配 `SYNC_BASE_URL` ⇒ `skipped:'unconfigured'` 空转）。
- **处置一 `/api/market/free-agents`：36,274 → 843 行/次（降 97.7%）、37.5 → 8.3ms**。病灶是 `WHERE (p.club_id IS NULL OR p.club_id IN (CPU 子查询)) … ORDER BY p.ca DESC LIMIT 300` 撞上「生产 97% 球员无归属」⇒ `MULTI-INDEX OR` + 临时排序，必须读全部 17,731 行。**先试索引失败**：迁移 `0030` 建 `idx_players_club_ca ON players(club_id, ca DESC, id)` 后单独重测仍 36,271 行（本地探针逐个试 4 种列组合，没有一条能消掉 `TEMP B-TREE`）。**改写成两层**：① 拆 `UNION ALL` 两分支（无归属 / CPU 队）⇒ 19,141，无归属支 300 行达标、CPU 支仍 18,540；② 把 CPU 支写成 **`FROM clubs cp CROSS JOIN players p ON p.club_id = cp.id`**（clubs 表当驱动、固定连接顺序）⇒ 计划变 `SCAN cp | SEARCH p USING INDEX idx_players_club`、**239 行**，结果与旧版逐行一致。变体对照：`JOIN`（非 CROSS）仍 18,982、加 `INDEXED BY` 仍 239（不需要索引提示）。**同源锁死**：`tests/market-routes.test.ts` 新增「海捞名单查询计划」用例，用真实路由 SQL 跑 `EXPLAIN QUERY PLAN`，断言含 `idx_players_club_ca`、含 `SCAN cp`、**不含 `MULTI-INDEX OR`**；**变异验证**（`CROSS JOIN` 换回 `LEFT JOIN` ⇒ 用例立刻红）。SQLite 坑：复合 SELECT 的分支不能自带 `ORDER BY`/`LIMIT`（报 `ORDER BY clause should come after UNION ALL not before`），每个分支必须包一层子查询。
- **处置二 `/api/admin/overview`：冷缓存 18,449 行不变，治理的是频次**。新增 `countAllPlayers(c)`（`src/worker/routes/players.ts`），把那条全表 COUNT 挂到**公开列表同一个 scope `players`** 的两级缓存上 ⇒ 与列表共享同一份代际键、写路径 purge 一起失效，1h 内多 isolate 只算一次、命中即 0 行。带筛选的总数仍走内部端点，不共用本缓存。**新测试**（`tests/admin-system.test.ts`）用记录型 D1 计数该 SQL：隔掉 isolate 缓存（`resetOverviewCache()`）后再请求，`players` 数字仍正确且该 SQL 只跑过一次；**变异验证**（换回直连 COUNT ⇒ `expected 2 to be 1` 立刻红）。
- **写配额（计划偏差，记录）**：`0030` 那条索引 18,301 行写；apply 前当日已因 `0029` 用掉 54,915（54.9%），加上它到约 **73.2k/100k（73%）**，**超出计划自留的「≤6 万行/日」**——接受的依据是系统未正式投用、当日业务写为 0。生产 apply：`d1 migrations apply whl-club --remote` → `Executed 2 commands in 43.30ms`，`idx_players_club_ca` 已确认存在（生产现有 10 个 `idx_players%` 索引）。本地 `.wrangler/state/v3` 的 `0030` 于收尾时手工补建（`--local --file=…` 报 `already exists` ⇒ 现与生产同为 10 条 `idx_players%` 索引；本地 `d1_migrations` 表为空、`db:migrate:local` 不可用，只能手工补）。
- **顺带修掉的工具障碍**：`src/worker/authClient.ts` 的 `AuthApiError` 原用 TS **参数属性**（`constructor(public code: string, …)`）——那是唯一需要「代码生成」的 TS 语法，Node 的类型剥离不支持（`ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`）⇒ 凡 import 它的模块在 Node 里都加载不了，`/api/clubs/directory`、`/api/me/club`、`/api/club/balance`、`/api/club/ledger`、`/api/club/stadium/build-info` 五个读面抓不到 SQL。改成显式字段赋值后 18 个读面全部可测。
- **登记未做**：海捞池已是 17,731 人而 `LIMIT 300` 无分页、无筛选（路由注释「约 107 人 + 190+」早已失真）⇒「除 CA 最高的 300 人外都看不到」是**产品级问题**，本增量只治读量，不动契约。
- **文档**：报告新增第七节「全站读面普查与处置」（普查表 + 两个处置的完整证据链 + 工具障碍）；`scripts/README.md` 索引补三行（两支测量脚本 + `d1-read-audit/`）。
- **只读评审（code-review-skill，结论「可合入」）**：无 🔴、无 🟡，5 条 🟢。评审**独立复核通过**的关键项：用合成库 + 25 组随机数据把旧/新 free-agents SQL 的 top-300 逐字节比对（**25/25 全等**，证明等价、无重复、无漏行；`UNION ALL` 分支必须包子查询这条写法必要且正确）；`test` 的 EQP 断言在 400/20、17731/107、0/0、5/0 四种规模下性质稳定、对「删索引 / 退回 `IN (子查询)` / 漏 CPU 支」会变红；`CPU_CLUB_IDS_SQL` 删除无断链（`src/worker/contracts-import.ts:13`/`:252` 仍在用）；`MIGRATION_FILES` 已登记 `0030`；`countAllPlayers` 与列表同 scope 的 purge 链路成立（KV 单键 bump 跨 isolate 生效）；`authClient` 改写严格等价且全仓无同类残留；测试 fixture 加 `PUBLIC_CACHE_TTL_MS: '0'` **不是假绿**（该文件本就只验 isolate 层，两级缓存由 `tests/guard.test.ts` 覆盖）。🟢 处置：① `selectOnly` 原本放行整个 `WITH`（`WITH … DELETE/UPDATE/INSERT` 在 SQLite 里合法 ⇒ 等于把写语句送上生产）⇒ **已收紧为「`SELECT`，或 `WITH` 且不含写动词」并单测过 9 种入参**；② `measure-surface-reads.mjs` 的 `who` 字段从未被读取（鉴权一律用探针管理员会话）⇒ 加注释说明它是「谁能触发」的文档字段、不参与鉴权；③ 报告补一句「本地空库与远端生产读数不可混读」（`target` 字段即此口径）；④ `?fresh=1` 不刷新 players 数字属已知取舍（已注释登记）；⑤ 重构后 `captureSurface` 会附带 cookie 与 `TOUR_DB`/`AUTH_DB` —— 重构时已用 `--local --dump` 与重构前基线逐条 `diff` 过 30 个形状（SQL 逐字相同），故无需复验。
- **验收**：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **39 文件 / 539 例全绿**（步骤 5 后基线 39/537，本步 +2）；**诚实记录**：全量运行中出现过**一次未复现的偶发失败**（538/539，当时未捕获用例名；测试不依赖本步新增的脚本，随后 4 次全量 + 3 次前端子集运行均全绿）；`npm run build` 成功（`web/dist/assets/index-DZu3s6Fn.js` 451.07 kB / gzip 142.94 kB，与步骤 5 同 hash ⇒ 本步无前端改动）；本地 8791 + `npm run test:e2e` **9/9 通过**；本地 D1 已手工补建 `0030`（现与生产同为 10 条 `idx_players%` 索引）。

**步骤 7 记录（2026-09-22）**：验收复测（30 形状）+ 步骤 6 上线 + 最小化回读。
- **全量验收复测**：`node scripts/measure-d1-reads.mjs --json-out=scripts/d1-read-audit/measurements-after.json` ⇒ **本次仅耗 338,980 行**（步骤 1 是 118 万，因为 COUNT 已不在）。逐条「改前 → 现在」表写入报告 **§3.2**。要点：默认浏览一页 18,819 → **56**（第 5 页 18,815 → 52、初始视图 → 56、`sort=id` → 56）；0027 四条 18,785–18,824 → **22 / 22 / 58 / 61**；0029 三条 56,398 → **53 / 43 / 22**；筛选 `club_id=5` 127 → 64、`club_id=free` 17,754 → 22、`status=normal` 1,090 → 58、`growable=1` 18,683 → 95、`position=ST` 18,507 → 110、`ps=25` 18,629 → 293、`attr=sprintspeed≥80` 18,593 → 88、`ca_min=80` 18,638 → 56；名册 18,301（命中 0，治理频次）、详情 4 不变。
- **未达标与豁免（逐条写入报告 §5.5）**：8 个全表扫排序键 56,398–56,400 → **37,635–37,637**（只降 33% = 纯去 COUNT），姓名查找 36,606 → **18,304**。豁免理由分三类：① **下一批候选**（形态允许静态索引，只差写配额，每条 18,301 行写）——`view=initial&sort=ca`（ca 被换成 `COALESCE(base_ca, ca)`，与 0027 的 `COALESCE(ca, 0)` 是两个表达式 ⇒ 索引静默失配）、`sort=uid`、`sort=ps`（15 项链，须先过表达式树深度体检）、`sort=name`（87 项链折叠）；② **不能静态索引**——`wage`/`release_fee`/`contract_type`/`source` 键在 `ct.*`，`years`/`protected` 还内联 `CURRENT_TICKS_SQL`（随赛季推进变化），`influence` 内联运行时 config 系数（系数一改索引即失效）；③ **根本用不了 B-tree**——姓名查找是 `LIKE '%sesko%'` 子串匹配，唯一出路是 FTS5 trigram（独立主题、登记），`attr:<键>` 34 键需物化子表。无索引的筛选形状（`growable=1` 95 / `position=ST` 110 / `ps=25` 293 / `attr≥80` 88）虽 >70 但未列豁免：它们没有可用索引且读量受命中行数约束，已随去 COUNT 从 1.8 万降到百级。
- **容量推演**：免费档 5,000,000 行/日下，默认浏览一页从 **265 次/日** 升到 **89,285 次/日**；最贵的仍可触发形状（37,635 行的 `sort=name`，只在用户点表头姓名列时发生）**133 次/日**。主指标（默认浏览 ≤70、有索引形状 ≤70）全部达成。
- **部署**：先 push 步骤 6（`28bd8ba..d4aebc2`），再 `npm run deploy` ⇒ Total Upload **533.53 KiB / gzip 127.46 KiB**、Worker Startup 2ms、绑定 5 资源 + 3 个 vars（`AUTH_MODE`/`OIDC_ISSUER`/`OIDC_CLIENT_ID`，vars 里仍无 `PUBLIC_CACHE_TTL_MS`）、custom domain + cron 不变；`No updated asset files to upload`（前端产物与步骤 5 同 hash）。CLI 回显 `7cb80a9b-c213-4ed2-b2f3-183c304808ec` vs `deployments status` 的 **Version `7c5b5879-0003-421c-9bf2-6026a4674afe`**（Created 2026-09-22T05:25:16Z）——**又一个两值对照**（v3.1.0 `81e93c74` vs `b83ec876`；v3.1.1 `ff9c2e91` vs `3455087e`；本次 `7cb80a9b` vs `7c5b5879`）。
- **最小化回读（8 请求，全部符合预期）**：`/api/health` 200；`/api/players?limit=1` 200 且**响应已无 `total`**、`nextCursor="1"`；`?sort=prestige&limit=1` 200 `nextCursor="5~22"`；`?sort=status&limit=1` 200 `nextCursor="4~18301"`（权重 4 = free）；`/api/players/roster` 200（321,693 字节）；`/api/clubs/directory` 200；`/api/market/free-agents` **401 `未登录`**、`/api/admin/overview` **401 `未登录`**（两者都需会话，401 而非 500 ⇒ 改写后的海捞名单查询与 overview 都未破坏路由）。
- **额度**（`scratch/quota-check.mjs`，UTC 2026-09-22）：whl-club 读 **1,993,427 行（39.9%）**、写 **73,220 行（73.2%）**（写量含 0029 的 54,915 + 0030 的 18,301）。首次运行报 `getaddrinfo ENOTFOUND api.cloudflare.com`（已知 wrangler 网络抖动）⇒ 重试即过。
- **文档**：报告新增 §3.2（30 形状改前/改后验收表 + 容量推演）与 §5.5（未达标形状豁免清单），标题与 §一 补「治理后现状见 §3.2/§5.5」的指引。

**步骤 8 记录（2026-09-22）**：文档与记忆收口（纯文档提交）。
- **repo 五处**：`CHANGELOG.md` 顶部新增v3.2.0 上线条目（新增/变更/修复/验收/待办 五段，含测量机件三约束、计数端点 fail-closed、分级缓存与代际键、`0029`/`0030`、同源锁死测试、去 `total` 契约、海捞改写、`AuthApiError` 改写、三个假阳性判据、验收数字与遗留）；`README.md` 四处（测试数 38/497 → **39/539**、迁移文件 29 → **30** 且 apply 段补 `0029`/`0030` 与写配额提醒、生产状态行改为最新 Version `7c5b5879` 并补v3.2.0 回读结论「列表无 `total`、一次 56 行」、本地坑①补 `0029`/`0030` 的手工补法）；`AGENTS.md` 两处（生产 Version 行补 `7c5b5879` 与两值对照第三组、v3.2.0 条目由「进行中」改「已全流程收口」）；`UI_DESIGN.md` 翻页条改游标式文案（不显示总数）；`TECH_DESIGN.md` 三处（§17.1 索引规约补 `0029`/`0030` 与三条纪律、§17.2 第 3 条补「响应契约不带 `total`」并新增第 7/8 条——不能静态索引就换写法（含 `CROSS JOIN` 实例）、判断 D1 可用性的三个假阳性判据、附录 A 冻结范围补 `GET /api/cron/players-count`）。
- **记忆四处**：新建 `increment28-execution-state.md`（缘起/交付链/关键机件/验收数字/遗留）；`MEMORY.md` 插入索引行并把v3.2.0 计划行改「已全部落地」；`club-platform-project-state.md`（frontmatter description + 新增 2026-09-22 节）；`club-platform-d1-quota.md`（description + 治理成效与三条新纪律段）。



## v3.2.1 · 球员库 UI 缺陷收口——档案页 15 槽徽章 + 多选面板高度上限 + 表格不折行（2026-09-22 已上线，Version `627508e5`）

**缘起**：v3.1.1 遗留的五条 UI 瑕疵里，用户 m12257 指令「**建索引先搁置，因为今日写限额不足；海捞池后续会有新调整；球员库 UI 小瑕疵可以现在修**」⇒ 本增量只修球员库 UI 瑕疵，索引与海捞池契约都不动。

**范围**：三处真实缺陷 + 两处口径同步。① **档案页徽章槽位**：`web/src/pages/Player.tsx:336` 硬编码 `['PSID1'…'PSID7','PSID13','PSID14','PSID15']` + `i < 7 ? i + 1 : 13 + (i - 7)` 推槽号，而筛选/导入/后端口径是银槽 `PSID1-12` + 金槽 `PSID13-15`（`src/core/fc26.ts` 的 `PS_SLOT_COUNT = 15` / `PS_SILVER_SLOT_COUNT = 12`）⇒ 落在 `PSID8-12` 的银徽章「可筛不可见」（生产槽位分布实测：PSID8 = 3 人、PSID9-12 = 0 人，今天最多影响 3 人，但是真口径缺陷；列表徽章列读的是台账列 `players.badges_silver/badges_gold`，所以会出现「列表 8 银、档案页只列 7 个」）。② **多选面板高度上限**：`web/src/components/MultiSelect.tsx` 的 `place()` 每次把 `maxHeight: Math.max(160, 可用空间)` 写进内联样式、无 480px/70vh 上限 ⇒ `web/src/styles.css` 的 `.multiselect-panel { max-height: min(70vh, 480px) }` 是死规则（1200px 高窗口、触发器靠上时面板会被拉到约 1100px）。③ **表格折行**：`styles.css` 的 `th` 有 `white-space: nowrap`、**`td` 没有**，默认 12 列（FIXED 10 + 默认 `DEFAULT_COLS = ['marketValue','badges']`）挤在约 980px ⇒「Baseline Utd」「20.00 m」按空格断、「2金7银」按 CJK 任意断。**不做**：不建索引（用户指令搁置）、不动海捞池契约、不写生产数据、不动 `.admin-shell` 的 760px 断点、不改 `badge_cap_silver` 口径、不跑生产 API 回读。

**裁决**（2026-09-22 用户一问一题，共 5 项）：① 档案页徽章区 = 「**扩到 15 + 金徽区别，但有多少渲染多少，不渲染『未设置』**」；② 表格折行 = 「**所有单元格都不换行**」（第一问答「没懂」⇒ 用 ASCII 图重问）；③ 多选面板高度上限 = 「**JS 守上限**」（上限收进组件常量、删掉 CSS 那条死规则）；④ 摘要条「筛选（N）」计数 = 「**维持现状：数摘要条条数**」（只在文档里把「已接受」改写为「已裁决维持现状」）；⑤ 金徽视觉区分沿用既有的 `.ps-gold` + 🥇/🥈 + title「（金）」（`Player.tsx` 早有，无需新增）。

**分步**（每步一 commit + code-review-skill 过审）：0 基线 → 1 档案页 15 槽（`e3b5033`）→ 2 多选面板高度上限（`da875f1`，评审修正 `b8739d5`）→ 3 表格不折行（`fa29934`）→ 4 文档与记忆收口 → 5 推送 + 部署 + 前端产物核对。

**验收标准**：三处改动在真浏览器可见且不外溢（e2e 三视口 1280×900 / 900×800 / 375×812 全绿）；每处改动都做**变异验证**（断言必须能变红）；`npm run typecheck` 三份 tsconfig 全清、`npx vitest run` 全绿、`npm run build` 成功、`npm run test:e2e` 9/9；部署后线上 `/players` HTML 引用的 JS hash 与本地 `web/dist/assets/` 同名。

**风险点**：① 「所有单元格都不折行」的直接代价是**横向滚动**——实测表格最小宽 **876px** vs 桌面容器 854px（约 22px 横滚）、移动端容器 290px 必然横滚；已按用户裁决接受，代价记在 UI_DESIGN 与本文件。② 本机 D1 夹具只有 9 名球员、名字短，折行在本地**复现不出来** ⇒ e2e 那组断言锁的是口径（computed `white-space`）而不是布局，已在探针注释与提交信息里诚实标注。③ `MultiSelect` 的面板上限用 `innerHeight`，而 CSS `70vh` 在移动端指的是 large viewport ⇒ 两者在移动端有细微差异（记录未改）。

**步骤 0 记录（2026-09-22）**：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **39 文件 / 539 例全绿**（16.38s）；`git status --short` 空、HEAD `76aaeb9`。

**步骤 1 记录（2026-09-22，commit `e3b5033`，5 文件）**：档案页徽章扫全 15 槽，槽位键由槽数派生。
- `src/core/fc26.ts`：在 `PS_SLOT_COUNT` 与 `PS_SILVER_SLOT_COUNT` 之间新增 `export const PS_SLOT_KEYS: readonly string[] = Array.from({ length: PS_SLOT_COUNT }, (_, i) => `PSID${i + 1}`)` —— 原先档案页手抄 `PSID1-7` + `PSID13-15`，与 `PS_SLOT_COUNT = 15` 无关联，所以增删槽位必然漂移；改为派生后两边同一个来源。
- `web/src/lib/ref.ts`：新增 `export interface PlaystyleBadgeSlot { psid: number; slot: number; gold: boolean }` 与 `export function playstyleBadges(attrs)` —— `PS_SLOT_KEYS.flatMap` 扫全 15 槽，`Number.isInteger(psid) && psid > 0` 才收（空值 / `0` / `'abc'` 都不产出条目），`gold: playstyleIsGold(psid, slot)`，`slot = i + 1`（**1 起**）。
- `web/src/pages/Player.tsx`：删掉硬编码数组与 `i < 7 ? i + 1 : 13 + (i - 7)` 推导，改 `const playstyles = playstyleBadges(attrs)`；`PlaystyleBadge` 的 props 收窄为 `{ psid, gold }`（`slot` 只用于渲染 key），金徽区分沿用既有的 `.ps-gold` + 🥇/🥈 + title「（金）」。
- 测试 `web/src/lib/ref.test.ts` 新增 4 例：扫全 15 槽（`{PSID8: 25, PSID12: 7}` ⇒ `[{25,8,false},{7,12,false}]`，正是原先渲染不到的两槽）；金/银判定（含「金段 ID 落银槽」、`PSID15 = 156`）；空槽不产出（`{}` / `0` / `null` / `undefined` / 非数字）；槽位键与 core 同源（长度 = `PS_SLOT_COUNT`、首 `PSID1`、尾 `PSID15`、全部是 `FC26_GAME_ATTR_COLUMNS` 成员）。**变异验证**：`PS_SLOT_KEYS.flatMap` 改 `PS_SLOT_KEYS.slice(0, 7).flatMap` ⇒ 前两例立刻红（已还原）。
- **顺带修掉一个真 bug（`tests/core-zero-import.test.ts`）**：零依赖守卫的判据 `/^\s*(import|export\s+.*from)/` 会把 `export const PS_SLOT_KEYS: readonly string[] = Array.from(` 判成依赖（`from` 命中了 `Array.from`），报 `这些模块会被打进前端 bundle，不能有依赖: expected [ Array(1) ] to deeply equal []`。改为抽出 `function hasStaticDependency(line)`：`/^\s*import/` ∥ `/^\s*export[^'"]*from\s+['"]/` ∥ `/(?:import|require)\s*\(/`（**判据必须带引号**，否则 `Array.from(` 之类又被命中；第三条不锚行首是为了抓 `await import('./x')`，代价是注释/字符串里的 `import(` 也会命中 —— 宁枉勿纵），并新增判据自测 1 例（正向 6 + 反向 2）。已知边界（沿用原判据）：多行 `export {
…
} from '…'` 抓不到。
- 验收：typecheck 清；`npx vitest run` **39 文件 / 544 例全绿**；`npm run build` 成功（`web/dist/assets/index-DRPp0z40.js` 451.08 kB / gzip 142.97 kB）。

**步骤 2 记录（2026-09-22，commit `da875f1` + 评审修正 `b8739d5`）**：多选面板高度上限交回组件。
- `web/src/components/MultiSelect.tsx`：新增 `PANEL_MAX_PX = 480` / `PANEL_MAX_VH = 0.7`，`panelPlacement` 里的 `maxHeight` 改为 `Math.max(MIN_PANEL_HEIGHT, Math.min(room, cap))`，`cap = Math.min(PANEL_MAX_PX, view.height * PANEL_MAX_VH)`；注释记下「视口高 < 约 229px 时 `0.7×高` 会小于兜底 160，兜底优先」。
- `web/src/styles.css`：`.multiselect-panel` 删掉 `max-height: min(70vh, 480px)`（该规则从未生效：`place()` 在 `open` 后**无条件**调用、每次开面板/滚动/缩放都写内联 `maxHeight`），原位留注释指向组件常量。全仓再无其它 `max-height` 来源。
- 测试 `web/src/components/MultiSelect.test.tsx`：`panelPlacement` 用例由 12 例变 12 例（改 3 加 2）——下方充足 / 贴底翻转 / 半缝翻转三例的 `maxHeight` 由「可用空间」改为 **480**；新增「高视口 1400 仍 480」「极矮视口 400 由 70vh 收口到 280」；视口 120 仍兜底 160 不变。**变异验证**：`cap` 改 `Number.POSITIVE_INFINITY` ⇒ 5 例红（已还原）。
- **评审 3 条 🟡**：① 守卫判据自测没钉住「抓不到」的边界 ⇒ 补非行首动态 import 判据 + 2 例自测（自测现 10 个 expect）；② `TECH_DESIGN.md`/`CHANGELOG.md`/`ROADMAP.md` 三处旧口径 ⇒ 步骤 4 改；③ **真口径 bug**：`web/src/pages/PlayersLibrary.tsx` 的 `psNames` 用 `.map((v, slot) => …)` 的 **0 起下标**当槽号传给 `playstyleIsGold(psid, slot)`，而后者语义是 **1 起** ⇒ 下标 12（= `PSID13` 金槽）走不到金槽分支，银段 ID 落在金槽时列表显示成银、与档案页 🥇 不一致（仅异常数据可见）⇒ 改为 `playstyleIsGold(v, slot + 1)` 并把 `psNames` 改为 `export`，`web/src/pages/PlayersLibrary.test.tsx` 新增 describe「psNames：槽号从 1 起」4 例。**变异验证**：改回 `slot` ⇒ 恰好 1 例红。
- 评审 🟢 已采纳：`Player.tsx` 的 `PlaystyleBadge` props 收窄、删掉 `type PlaystyleBadgeSlot` 的 import。🟢 仅记录：commit message 里「正向 5 例/反向 2 例」实为 6/2；`Number.isInteger` 比旧 `isFinite` 严；`PANEL_MAX_VH` 用 `innerHeight` 而 CSS `70vh` 在移动端是 large viewport。
- 真浏览器复核（e2e 三视口探针）：平板上 PlayStyle 面板 280–760（**被 480 封顶**）、移动端 292–772 —— 上限确实生效。
- 验收：typecheck 清；`npx vitest run` **39 文件 / 546 例全绿**。

**步骤 3 记录（2026-09-22，commit `fa29934`）**：球员库表格单元格一律不折行。
- `web/src/styles.css`：在 `.lib-bar` 块之后新增 `.library-main td { white-space: nowrap; }`（`th` 早已 `nowrap`）。作用域限定球员库，管理员页表格靠折行塞长文案不受影响；列宽不够由 `.table-wrap` 的 `overflow-x: auto` 承担（该容器早已存在）。
- `scripts/e2e/smoke.mjs`：新增 `tableLayoutProbe()` + `assertTableNoWrap(label, t)`，在场景 ⑧ 的三个视口末尾调用；断言 `cells > 0`、`notNowrap === 0`、表头 `nowrap`、容器 `overflow-x ∈ {auto, scroll}`，并打印表格宽 / 容器宽。**变异验证**：临时把规则改成注释 ⇒ 三视口量到「非 nowrap 108」、场景 ⑧ 报 `desktop：有 108 个单元格仍会折行`、9 → 8/9（已还原）。
- 实测证据：**108 个单元格**全部单行；表格最小宽 **876px** vs 容器桌面 854 / 平板 815 / 移动 290 ⇒ 桌面约 22px 横滚、移动端必然横滚；页面级不溢出（由 `pagerProbe` 的 `!pager.pageOverflow` 把关）。**诚实边界**（已写进探针注释与提交信息）：本机夹具只有 9 名球员、名字短，折行复现不出来 ⇒ 这组断言锁的是口径（computed 值），不是布局。
- 验收：typecheck 清；`npx vitest run` **39 文件 / 550 例全绿**；`npm run build` 成功（`web/dist/assets/index-C_n2o0KE.js` 451.12 kB / gzip 143.00 kB + `index-D-qmdoLZ.css` 27.62 kB / gzip 6.36 kB）；`npm run test:e2e` **9/9**。

**步骤 4 记录（2026-09-22，纯文档提交）**：文档与记忆收口。
- `ROADMAP.md`：新增本节；并把v3.1.1 遗留五条**逐条改口径**（② `PSID8-12` 可筛不可见 → **v3.2.1 已修**、③ 摘要条「筛选（N）」→ **v3.2.1 裁决维持现状**、④ 面板 `maxHeight` 顶掉 CSS 上限 → **已修**、⑤ 1280 宽折行 → **已修**；① D1 读消耗那条第 282 行早前已改为「v3.2.0」）。
- `TECH_DESIGN.md`（徽章闭环决策表第 10 条）：末尾「已知渲染口径差：档案页只渲染银槽 `PSID1-7` 与金槽 `PSID13-15` ⇒ `PSID8-12` 可筛不可见」整句替换为「**渲染口径（v3.2.1 收口）**：档案页与列表都按槽位渲染**全 15 槽**……与筛选/导入同源（`PS_SLOT_KEYS` 由 `PS_SLOT_COUNT` 派生）；槽号是 **1 起**（列表 `psNames` 的数组下标须 `+1` 再传 `playstyleIsGold`）。徽章墙的「🥈 x/15」那个 **15 是台账计数上限** `badge_cap_silver`（config，DDL CHECK 0..15），与「12 个银槽」是两个口径，别混」—— 这处正是只读评审 🟡2 指出的三处旧口径之一。
- `UI_DESIGN.md`：球员详情行补「按槽位渲染全 15 槽（银 `PSID1-12` + 金 `PSID13-15`），只渲染有值的槽、不给空槽占位」；球员库行末尾的版本注记改为「（v3.1.0 改版、v3.1.1 收口、v3.2.1 补表格与槽位口径）」并补两句：**单元格一律不折行**（列宽不够改由 `.table-wrap` 横向滚动，实测表格最小宽 876px vs 桌面容器 854px）、**多选面板高度上限由组件守**（480px / 70vh）。
- `CHANGELOG.md`：顶部新增 `## [未发布] · v3.2.1 …（2026-09-22 本地完成，待部署）`（新增/变更/修复/验收/待办 五段）；并把v3.1.1 条目里那句「（既存问题，本增量不修）」改为「（既存问题，v3.1.1 未修；**v3.2.1 已修**）」。
- `AGENTS.md`：当前状态补v3.2.1 一行（本地完成、4 commit `e3b5033`/`da875f1`/`b8739d5`/`fa29934`、未推送未部署、5 项裁决与两个顺带修的 bug）。
- 记忆目录（`~/.zcode/cli/memories/projects/whl-club-operations-platform-59a36e78dc8d8fb3/memory/`）：新建 `increment29-plan.md`（评审指出的缺失：5 项裁决 + 5 步 + 边界 + 验收口径）与 `increment29-execution-state.md`（缘起/交付链/三处缺陷根因/三处修法/实测数字/两个顺带修的 bug/遗留）；`MEMORY.md` 顶部插两行索引；`club-platform-project-state.md` 的 frontmatter description 追加v3.2.1 段并新增「2026-09-22：v3.2.1」节。
- 验收：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **39 文件 / 550 例全绿**（纯文档改动不影响）；`git status --short` 仅剩本次 5 个文档文件。

**步骤 5 记录（2026-09-22）**：推送 + 部署 + 前端产物核对（本增量无后端改动，**刻意不跑生产 API 回读**以省 D1 读额度；当日写额度已用 73.2%）。
- `git push origin main` ⇒ `76aaeb9..91bc2d3`（5 个提交：`e3b5033`/`da875f1`/`b8739d5`/`fa29934`/`91bc2d3`），`git rev-list --count origin/main..HEAD` = 0。
- `npm run deploy` **第一次失败**：`Unable to resolve Cloudflare's API hostname (api.cloudflare.com or dash.cloudflare.com)`（既知的 wrangler → CF API DNS 抖动，与v3.1.1/v3.2.0 同源）；**重试一次即成功** ⇒ Total Upload **533.62 KiB / gzip 127.47 KiB**、`Uploaded 19 files (4 already uploaded)`、绑 5 资源 + vars 不变、custom domain + cron 不变。
- Version 口径：`wrangler deploy` CLI 回显 Current Version ID **`627508e5-f7c6-4e6d-90a2-5f95a82466bb`**；`wrangler deployments status --name whl-club` 的 Version 也是 **`627508e5-…`**（Created 2026-09-22T07:02:52Z，Author `p_h_han@foxmail.com`）—— **v3.1.0/v3.1.1/v3.2.0 每次都出现的「CLI 回显 ≠ deployments status」两值现象，本增量首次不成立**（上一版仍为 `7c5b5879-…`）。
- 线上核对（不消耗 D1 读）：`GET https://club.whleague.win/players` 的 HTML 引用 `assets/index-C_n2o0KE.js` + `assets/index-D-qmdoLZ.css`，与本地 `web/dist/assets/` **同名** ⇒ v3.2.1 前端已确认上线。
- 验收（步骤 3 后已跑，纯文档改动不影响）：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **39 文件 / 550 例全绿**；`npm run build` 成功；`npm run test:e2e` **9/9**。


---

## v3.3.0 · 球员面板专项整改——术语三改 + 合同卷宗对齐 + 六维图与 PlayStyles 归位 + 徽章×PlayStyle 合并 + 转会记录页签（2026-09-22 已上线，Version `d266036d`）

**缘起**：用户 m00004 一次下达六项球员面板整改（术语口径、合同卷宗排版、属性文案、布局归位、徽章与 PlayStyle 合并、转会记录功能）。前四项是 UI/文案，后两项要动数据层与端点。

**范围与交付**：① **术语三改全系统对齐**——「到顶」→「非成长」、「经纪人档位」→「经纪人性格」、「档案」→「合同」（限指代球员合同页签/成长记录的那批文案与注释）、「效力球队」→「来源球队」；② **合同卷宗左右对齐与字体**——新增 `.dossier-table` 作用域（标签列定宽 6.5em、值列统一左对齐、数值列等宽 `tabular-nums`）；③ **六维雷达从属性页搬到左栏球员卡下方**（新增 `.dossier-side` 纵列 + `.radar-card`，axes/values 计算上提到页面级）；④ **PlayStyles 从属性页尾部搬进属性网格第二行空位**（网格桌面固定 `repeat(4,1fr)`、`.ps-card` 跨两列、900px 以下两列）；⑤ **徽章 × PlayStyle 合并**（见下）；⑥ **转会记录页签**（见下）。

**第 5 项（数据层核心）**：原「徽章」只是 `players.badges_silver/badges_gold` 两个计数、PlayStyle 身份由管理组在 FC 阵容文件里人工落实，两边天然会漂。本增量把身份收回平台：
- `src/core/fc26.ts` 新增 `PS_GRANTABLE_BASE_IDS`（**36 项基础 ID**：1-8 / 11-16 / 21-26 / 31-35 / 41-45 / 51-56，与 `web/assets/ref/playstyle.json` 银段逐项一致；金徽 ID 严格 = 基础 +100）与 `isGrantablePlaystyleId` / `playstyleIdOf` / `playstyleKindOf` / `playstyleSlotRange` / `nextFreePlaystyleSlot` / `playstyleSlotsOf` / `mergePlaystyleSlots` / `planPlaystylePicks`。
- 迁移 `0031_player_playstyles.sql` 建明细表：`player_id / slot(1-15) / kind(silver|gold) / psid(基础 ID 1-99) / source(growth|china|manual) / granted_by / created_at`，`UNIQUE(player_id,slot)` + `UNIQUE(player_id,kind,psid)` + 段界 CHECK（银 1-12 / 金 13-15），并把 `config.badge_cap_silver` 由 15 改写成 **12**。
- `applyLevelUp` 加第 5 参 `picks`：带徽章的方案**必须一次选满**（数量须与方案一致、白名单内、同段不重复、未被 FC 源同段占用、槽位有空），台账与明细同批写。
- 新端点 `POST /api/growth/china-playstyles/:playerId`：把一直没人读的 `china_badges`（默认 3）落成真发放，名额一次发满、`source='china'`。
- 回收：`completeTransfer` 成约时删 `source='china'` 明细并同步减台账（**转出方为空的海捞是签入不是离队，不动**）；`completeTermination` 解约时删该球员全部明细。
- 大换版折算：`FOLD_PLAYSTYLES_SQL`（窗口函数 CTE 先算排名再删，避免 DELETE 自引用本表）每 kind 留最早 `ceil(n/3)` 行，`generate-sql.ts` 拼在最后一片末尾。
- `GET /api/players/:id/growth` 返回 `playstyleDetails` 与 `player.chinaPlaystyles {quota,granted,left}`；属性页列表 = FC 源槽 ∪ 明细（按 kind+基础 ID 去重，FC 源优先）。

**第 6 项**：`GET /api/players/:id/transfers`（只列 `status='completed'`，LEFT JOIN clubs 出双方队名，最近 50 条）+ 球员详情第 4 页签「转会记录」；`TRANSFER_TYPE_LABEL` 从 `web/src/pages/admin/MarketPage.tsx` 抽到 `web/src/lib/ref.ts` 共用。

**裁决**：① 术语「摘要条 chip 与表格列名仍叫『经纪人』」沿用v3.1.1 裁决（不动）；② 主题名「复古档案室」、容器名「档案卡 `.dossier`」、「主场/球场档案」不是本轮口径对象；③ 上限口径**统一为 12 银**（此前 `TECH_DESIGN.md` 写「15 与 12 是两个口径，别混」，本增量改写）；④ 明细行 `psid` **存基础 ID**、金徽由 `kind` 表示（读出来用 `playstyleIdOf` 还原）；⑤ 中国计划发放**同时加台账**，离队回收时同步减。

**边界（计划期，不做）**：不部署、不 push、不 apply 生产迁移、不重导入球员库、不重建 players 表、不加依赖、不做顺手重构、不改 DDL CHECK(0..15)、不 clamp 历史台账。**注**：前三项为计划期边界，已于步骤 9 按用户明确指令（「推送部署」）执行。

**分步**（每步一 commit）：1 术语三改（`f4d4a68`，21 文件）→ 2+4 合同卷宗对齐与布局归位（`e74148f`）→ 5 core（`de3c04c`）→ 5 worker（`60c8dd5`）→ 6 worker 端点（`1c44506`）→ 5+6 web（`d38b39f`）→ 评审修复（`6bd9138`）→ 文档收口（本节）。

**验收标准**：六项在真浏览器可见且不外溢；每处改动做**变异验证**（断言必须能变红）；`npm run typecheck` 三份 tsconfig 全清、`npx vitest run` 全绿、`npm run build` 成功、`npm run test:e2e` 9/9；`code-review-skill` 过审。

**步骤 1–4 记录（2026-09-22）**：术语三改（`f4d4a68`，21 文件，纯文案/注释；**例外保持原貌**：CHANGELOG/ROADMAP 历史条目、`PRD.md:5` 版本行、已 apply 的迁移注释、`scripts/prod-*/README`，以及「主场/球场档案」语义）；合同卷宗与布局（`e74148f`，`web/src/pages/Player.tsx` + `web/src/styles.css`）——诊断是「全局 `.mono` 规则不存在，而 `td.num` 自带右对齐+等宽」⇒ 三行 `td.mono` 与两行金额字体/对齐不一致，故新增 `.dossier-table` 作用域统一左对齐并给数值列补等宽；雷达搬到 `.dossier-side` 下的 `.radar-card`，PlayStyles 成为 `.attr-group-grid` 第 7 项（`.ps-card` 跨两列）。真浏览器复核（1440×1000 / 820×1100）：合同页签 7 行全左对齐、数值列等宽；属性页网格恰 4 列、第二行 = DEF/PHY + PS 卡；左栏雷达卡常驻；820px 下网格两列。

**步骤 5–6 记录（2026-09-22）**：core `de3c04c`（白名单与槽位口径 + `badge_cap_silver` 默认改 12 + `web/src/lib/ref.ts` 的 `playstyleBadges` 改走 `playstyleSlotsOf` + 新增 `tests/playstyles.test.ts` 12 例）；worker `60c8dd5`（迁移 0031 + `tests/d1.ts` 登记 + growth 发放/回收/折算 + 中国计划端点 + 上限 12 落点）；worker 端点 `1c44506`（`GET /players/:id/transfers` + 4 例）；web `d38b39f`（选择器、中国计划发放块、转会页签、类型层、样式）。真浏览器复核（本地 8791，球员 9100）：点方案 2 展开 **35 个银选项**（36 − 已拥有 PSID1），选满后其余 disabled；确认后 `GET /growth` 复核 ca 76→78、明细落 `{slot:2,silver,psid:2,source:'growth'}`（**跳过被 FC PSID1 占用的槽 1**）；中国计划选 3 个发放后徽章墙 🥈 4/12、明细 3 行 `source='china'`、`granted_by=1`；属性页实测 `gridTemplateColumns = 198.1px ×4`、PS 卡跨两列、卡内 5 银 + 1 金（FC PSID13=102 与银「吊射」共存）；转会页签 6 列无横向溢出。

**步骤 7 记录（2026-09-22，commit `6bd9138`）**：`code-review-skill` 过审后修 1 个真实缺陷 + 5 条记录不改。
- 🟡 **真缺陷（已修）**：`src/worker/transfers.ts` 的 china 明细回收原先只 gate 在 `!amendment`，于是**海捞真自由身**（`type='free_agent'` 且 `from_club_id IS NULL`）会被当成离队 —— 签入即删掉他的 china 明细并扣台账。改为 `amendment || transfer.from_club_id === null ? 0 : (COUNT…)`（从 CPU 队摘人 `from_club_id` 不为空，照旧回收）。回归测试 `tests/bypass-routes.test.ts` 新增「海捞真自由身是签入不是离队」，**变异验证**（去掉守卫）⇒ 两行 china 明细被删、断言变红。
- 🟢 **记录不改**（遗留）：① 台账可能 > 12（历史 cap 15 遗留），徽章墙会显示「🥈 15/12」（迁移注释已声明历史台账不 clamp）；② `Player.tsx` 徽章墙分母 12/3 是硬编码，改 config 不跟随（增量前也是硬编码）；③ 方案卡 `disabled={busy || (armedPlan === i && !picksReady)}` 让 `choosePlan` 里「先选满再确认」那条 toast 在 UI 上不可达（防御性死代码）；④ 双击发放/升级会撞 UNIQUE 让第二个请求 500，不会写脏数据；⑤ `resolvePlaystylePicks` 对「0 徽章方案」直接返回 `[]`，多传的 picks 被静默忽略（无状态变化）。

**步骤 8 记录（2026-09-22，纯文档提交）**：文档与记忆收口 —— `TECH_DESIGN.md`（决策表第 10 条把「15 与 12 是两个口径，别混」改写为**已统一**并补发放/回收口径、`player_playstyles` DDL 入 §5 建表清单、§10.2/§10.4 补 picks 与明细折算、§5.4 upsert 幂等段补明细列、config 表 `badge_cap_silver` 改 12、端点表加 2 行）；`UI_DESIGN.md` 球员详情行改为四页签 + 左栏雷达卡 + PS 卡嵌网格 + 徽章墙 x/12；`ROADMAP.md` 本节；`CHANGELOG.md` 顶部新增v3.3.0 条目；`AGENTS.md` 当前状态补一行；记忆目录新建 `increment30-plan.md` / `increment30-execution-state.md`。

**验收（步骤 1–7 实测）**：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **40 文件 / 573 例全绿**（v3.2.1 基线 39/550 ⇒ core +12、worker 测试改 2 加 4 + 中国计划 3 + 折算 1 + 回收 1 + 海捞回归 1）；`npm run build` 成功（`web/dist/assets/index-C56W4cF9.js` 457.55 kB / gzip 145.20 kB）；变异验证 4 处（`flatMap` 类改动、槽号、折算 SQL、海捞守卫）均能变红。

**步骤 9 记录（2026-09-22，推送 + 部署 + 生产迁移）**：用户明确下令「推送部署」后执行。
- 推送：`git push origin main` ⇒ `5394268..da7a1f6`（8 个提交），`git rev-list --left-right --count origin/main...HEAD` = `0 0`。
- 生产迁移：`npx wrangler d1 migrations list whl-club --remote` 只报 `0031_player_playstyles.sql` 一条待应用（生产原在 0030）⇒ `npx wrangler d1 migrations apply whl-club --remote`（非交互环境自动确认）**Executed 4 commands in 4.46ms，✅**。**先迁移后部署**：旧版 worker 不引用 `player_playstyles`，故无窗口期。
- 迁移后只读核对：`sqlite_master` 里表与索引各 1（`tbl=1`/`idx=1`）；`SELECT value FROM config WHERE key='badge_cap_silver'` = **null** —— 生产 `config` 本来就没有这一行，迁移里那条 `UPDATE` 空转，上限由代码默认值（`CONFIG_DEFAULTS`，本增量已改 12）生效；`SELECT COUNT(*) FROM player_playstyles` = 0（功能刚上线，尚无明细）。
- 部署：`npm run deploy`（build + `wrangler deploy`）⇒ **Version `d266036d-aa2e-43be-94ac-7f40972df7bb`**（2026-09-22T11:42:02Z，100% 流量；`deployments list` 记录与 CLI 回显一致）；产物 `index-C56W4cF9.js` 457.55 kB / gzip 145.20 kB、`index-Dp9bc019.css`；Worker Startup Time 3 ms、Total Upload 545.23 KiB / gzip 130.54 KiB。
- **线上只读核对**（4 次请求，未做全量回读以省 D1 读额度）：`https://club.whleague.win/players` HTML 引用 `assets/index-C56W4cF9.js`（与本地产物同名）；`GET /api/players/1/transfers` ⇒ `{"transfers":[]}`（新端点通、球员 1 存在未 404）；`GET /api/players/1/growth` ⇒ 顶层键 `player,playstyleDetails,events`、`playstyleDetails: []`、`player.chinaPlaystyles = {quota:3,granted:0,left:3}`（新字段与新配额口径均生效）；`GET /api/players?badges_silver_min=13` ⇒ **400「badges_silver_min 应为 0-12」**（上限 15→12 已上线）；`GET /api/players/99999999/transfers` ⇒ 404。

**待办**：① 上述 5 条 🟢 遗留；② PlayStyle 图标资产包仍待供给（缺图降级 🥇🥈）；③ 生产库 `player_playstyles` 目前 0 行 —— 首次真实发放（升级选徽章方案 / 中国计划）建议人工跟一单核对明细落槽。


## v3.4.0 · 球队页（公开列表 + 登录详情 + 自家队中心合并）

**状态**：2026-09-22 完成步骤 0–12（含 11a 结构分析整改与 11b 样式整改），**已推送并部署上线**（推送 `466df81..d759b86` 16 个提交 + `d759b86..2ad239b` 1 个；生产 Version `7a178d81-dccc-4696-a7d7-7d8c61eaa683` → `64020454-405c-479a-9a62-8197444f4f52` / `adb3a5ae-dbc5-4648-bf62-383e1108923d`）。**本增量不含迁移**（0032 在步骤 1 被裁掉），故推送无生产 DDL 耦合；生产迁移仍到 0031。

**缘起**：用户 m12793 下达「新增球队页（列表 + 详情）」，并特别要求注意性能、省 D1 额度。经脑暴发散 → 一问一题裁决（Q1–Q17）→ 技术路径与用户操作动线 → 计划。计划稿 v1 被拒后修订重交（编号因v3.3.0 已占用改为 31，迁移号改 0032，后又在步骤 1 裁掉）。

**范围与交付**：公开 **`/clubs`** 列表页；需登录的 **`/clubs/:id`** 详情页；**`/club` 改重定向**到自家队详情，原「我的球队中心」（`web/src/pages/Club.tsx`，897 行）整体搬进详情页教练区块；入口四处；新增 `GET /api/clubs`、`GET /api/clubs/:id`（+ `GET /api/clubs/:id/standing`）、`GET /api/media/*` 三个端点。
**不做**：改球员库或市场读面契约、国籍分布、详情页财政与主场组、改 `clubFormPts` 代码、引图表库、写生产数据、动 `.admin-shell` 断点。

**技术路径**
- **① `GET /api/clubs`（公开）** —— 一次算完 20 队：固定 4 条 whl-club 语句 + AUTH_DB/TOUR_DB 各 1~2 条，**无逐队查询**；clubs scope 缓存（24h）+ `assertPublicRate('clubs')`。聚合 `CLUB_SQUAD_AGG_SQL` 带 `WHERE club_id IS NOT NULL` ⇒ SQLite 改写成范围扫跳过 17,731 行 NULL（**实测读 1,032 行**，全表 18,301）；`contracts.player_id` 是 UNIQUE ⇒ LEFT JOIN 无扇出。响应 `{ clubs: [{ id, name, isCpu, tier, logoKey, squad:{senior,trainee}, avgCa, totalValue, totalWage }] }`。`tier.ts` 抽出 `loadLeagueList`（`derive` 内部改用它，SQL 逐字不变）并新增 `deriveClubTiers` 批量派生：**一队双定级**（单队 `derive` 会抛 500）在批量里降级 `null` + `console.warn`，AUTH_DB 映射冲突也降级告警、**不 last-wins**。队徽取比赛系统 `team.logo_key`（本平台 `clubs.logo_key` 全仓无人写无人渲染）。
- **② `GET /api/clubs/:id`（需登录，同一 clubs scope）** —— 队头 + 阵容结构 + 合同结构 + 转会往来 + 近期战绩；阵容**一条语句**取全队（走 `idx_players_club_ca`）在 JS 里算三个维度分布，避免三条 GROUP BY。战绩绑**比赛系统队 id**（`result_confirmations` 存的是 tour team id，见迁移 0017），90 分钟口径、双弃权双方各记负。排名走代理 `GET /api/clubs/:id/standing`：`TOUR_API_BASE` 未配即降级且**零查库**，失败不落缓存（`StandingUnavailable`）、响应体限 2MB。**验收冷算 151 行（club 1）/ 165 行（club 9，生产阵容最大 37 人）**，排名 11 行，均远低于 500 行线。
- **③ `GET /api/media/*`（公开）** —— 镜像比赛系统的公开媒体路由，**只读不写**，key 白名单 `/^(team|tournament)\/\d+\//` + 长度 ≤1024；边缘缓存（`caches.default`，jsdom/node 无 `caches` 时静默旁路）命中即返，`immutable` + ETag + `waitUntil(cache.put)`；残缺百分号编码不接住就是匿名 500，已 catch 回 `{error:'not_found'}`。**本路由不碰任何 D1**，是球队页里唯一的零 D1 读面。走本域而非直连比赛系统的理由：R2 桶 `whl-media` 已绑定本 Worker（`MEDIA`），同源取图省一次跨站请求与 DNS，也无 CORS / 混内容问题。**不加 `assertPublicRate`**：零 D1 读且命中边缘缓存后连 R2 都不打，而限流是 60/min/IP，一屏 20 个队徽会被正常浏览打成 429（比赛系统同样不限流）。
- **前端** —— `web/src/pages/Clubs.tsx`（按顶级/次级/未定级三段出卡片，生产 20 队一屏放得下 ⇒ 无筛选无分页；整卡链 `/clubs/:id`；空段整段不渲染）；`web/src/pages/ClubDetail.tsx`（三组结构分析，每组「三格主指标 + 一行语义明细」，见下方步骤 11a）；`web/src/components/TeamLogo.tsx`（有 logoKey 出 `<img>` 走 `mediaUrl()`，否则按队名哈希出首字色块，同队三处同色）；路由 `/clubs` 进公开组、`/clubs/:id` 进 `RequireUser` 组、`/club` 改 `<Navigate>`。

**裁决（Q1–Q17）**：列表公开 / 详情需登录；列表 4 指标（阵容人数拆一线队+训练营、平均 CA、总身价、工资总额）；按分级分段卡片；详情三组（阵容/运营/战绩），**不含财政与主场**；统一 `/clubs/:id` 且 `/club` 重定向；分级批量派生、未定级归第三段；队徽参照 tour 平台、镜像其 media 路由；入口四处；CPU 队显示带标记；训练营 = `players.status='trainee'`；结构分析全要，**年龄用 CSS 自绘柱状图不引图表库**；教练区块仅「已登录且绑定该队」渲染；**Q17 = 球队页 URL id 一律用平台库 `clubs.id`**（长期有效，已写进 `AGENTS.md`）。术语沿用v3.3.0：非成长 / 经纪人性格 / 合同 / 来源球队。

**分步**（每步一 commit + code-review-skill 过审）：0 生产只读事实核对 + 计划落盘（计划在 `.zcode/plans/plan-sess_4cad139a-6977-4a40-9531-f7cf24c68499.md`，`.zcode/` 已 gitignore）→ 1 读量实测（`70dc811`）→ 2 媒体路由（`e0411de`）→ 3 列表端点（`5dbfe41`）→ 4 `TeamLogo` + `/clubs` 列表页（`a84c748`）→ 5 入口四处（`779ee6b`）→ 6 详情端点 + 读量证据（`5b90031` + `32068be`）→ 7 详情页（`00092b4`）→ 8 教练区块迁移 + `/club` 重定向（`57e68a6`）→ 9 `clubFormPts` 只读核对（`829063f`）→ 10 文档收口（本节）。另有 `545ad90` 把 Q17 写进 `AGENTS.md`。

**步骤 1 记录（2026-09-22，`70dc811`）**：读量量化后**裁掉迁移 0032**。原计划给 `players` 建部分覆盖索引 `WHERE club_id IS NOT NULL`（索引内约 570 条），实测发现 `WHERE club_id IS NOT NULL` 的聚合本来就只读 1,032 行（SQLite 直接范围扫跳过 17,731 行 NULL），索引收益不足以抵一条生产 DDL ⇒ 本增量零迁移。

**步骤 6–8 的关键手法**：读量实测不靠估算，而是**调真实路由抓 SQL**（`mountApp` + 自带假 D1 按 SQL 文本回生产同形的值），逐条 `inlineParams` 后打生产 `--remote --json`（工件 `scripts/d1-read-audit/measure-club-detail.mjs` + `club-detail-measurements.json`）。评审抓到并修掉的真缺陷：**CSS 类名冲突污染球员档案页** —— 新追加的 `.pos-chip` 与 `web/src/pages/Player.tsx:568` 在用的 `.pos-chip-main` 同特异性且位置更晚 ⇒ 覆盖其 `background:var(--ink)` 而 `color:var(--paper)` 仍生效，球员页第一个位置徽章变浅底浅字不可读；修法是新增类一律带 `club-` 前缀。另一处是 `/club` 重定向把「请求失败」当成「未绑定」（`useMyClub` 在 `isError` 时 `club: null`，而全局 `retry: false` ⇒ 一次失败即终态），会把绑着队的教练送去写着「一账号只能绑一支队」的 `/bind`；修法是 `MyClubState` 新增 `failed` 并让壳在该状态下留在原地报错。

**步骤 9 记录（2026-09-22，`829063f`，本增量的最重要结论）**：`clubFormPts` 的「真 bug」**被证伪**。
- 语义上确实是两套 id：`result_confirmations.home_team_id / away_team_id` 存**比赛系统队 id**（迁移 0017 原话「赛果快照补两队 tour team id」，写入源是 `results.ts` 从 TOUR_DB 读出的 `TourMatchRow`），而 `clubFormPts` 绑的是 **club id**。
- 但生产实测（2026-09-22）：AUTH_DB `team` 表 20 行**逐队 `club_id` = `tour_team_id`**（1/2/5/9/10/11/13/14/21/33/45/66/73/241/243/280/449/110374/112172/131681 全等）；`result_confirmations` 69 行的队 id 全落在这 20 个值内，**20 队各有 6–7 条已确认赛果**。⇒ 函数**算得出真值**，`form_coef_table` 取的是真实战绩档、`evolveFans` 的 ≥7 / ≤1 分支会触发。此前「命中恒 0 ⇒ 战绩系数恒 1.0」的结论**是错的**。
- 定性为**潜伏缺陷，非现行故障**：历史上确有真实失效窗口 —— 米兰的 `tour_team_id` 长期是 legacy 47 而 `club_id` 是 131681，直到 2026-09-19 rekey 才统一，那段时间本函数对米兰恒返中性 4。将来若新增 club 的 id 不等于其 tour 队 id，本函数会**静默退化成「永远中性」**。
- 处置：按计划**不改代码行为**，只订正两处注释（`src/worker/home.ts` 的 `clubFormPts` 上方、`src/worker/routes/clubs.ts` 的 `CLUB_FORM_SQL` 上方），写明 id 语义、生产实测的巧合与正确写法（照 `prizes.ts` 的 `clubIdByTourTeam` 先映射）。

**步骤 11 记录（2026-09-22，e2e 三视口 + 全量验收）**：`scripts/e2e/smoke.mjs` 新增场景 **⑨「球队页三视口：列表分段 / 详情三组 / 结构图不溢出」**（1280×900 / 900×800 / 375×812）与 **⑩「匿名看详情给登录引导且不泄露；`/club` 取不到球队时不误跳 `/bind`」**，原 ⑨ 顺延为 ⑪。
- **本机必须打桩**：本地 TOUR_DB（`whl`）的 `team` 表是**旧 schema**（无 `logo_key`、无 `club_id`，只有 4 行）⇒ `GET /api/clubs` 与 `GET /api/clubs/:id` 在本机必然 500（`D1_ERROR: no such column: logo_key`，抛在 `loadTeamLogos`），是环境陈旧而非代码回归。故球队页读端点用 `page.route()` 回夹具（打完即撤），其余请求仍走真服务端；判据仍是**真浏览器里的渲染与几何**（jsdom 量不到）。`/api/me/club` 也打桩，但理由不是「本地取不到」——它只读 AUTH_DB `team_binding`/`team` 与 whl-club，本机其实 200 带 club，打桩是为造出「非教练观众」与「取不到」两种受控情形。
- **匿名那条踩到的坑**：本地 `AUTH_MODE=oidc`，匿名进站先被「无感同步登录态」探针（`web/src/lib/auth.tsx:23` 的 `syncProbe` → `/api/auth/sync`）整页跳走，本机认证中心不在接入名单 ⇒ 停在登录错误页，`RequireUser` 的软提示分支根本走不到。修法：匿名 context 里把 `/api/me` 钉成 `{user:null, authMode:'shared', authHome:null}`（无 syncProbe）。
- **评审 4 条遗留全部修掉**：🔴「结构图几何断言恒真」（`.band-bar` 是 `.band-track` 的百分比宽子元素，且全局 `* { box-sizing: border-box }` ⇒ `bar.right ≤ track.right ≤ chart.right` 由盒模型保证，任何回归都抓不到）改为量**图表与所在卡片的边界**与**图表自身的 `scrollWidth`**；三处注释失真订正（本地 TOUR_DB 不是空库、`/api/me/club` 不是取不到）；⑩ 自己桩的 500 改为**自己认领**（从 `badResponses` 里 splice 掉），不再依赖 ⑪ 的噪声白名单兜底，并新增「桩真被请求到」的计数断言；⑩ 的 `.club-block count === 0` 补上「且无错误横幅」，把「被守卫挡下」与「加载失败」分开。

**步骤 11a 记录（2026-09-22，详情页结构分析整改，用户 m14999 批准）**：用户对结构分析的展示方式连续下整改令 —— 位置分布 `GK CB CM ST` 是错的应改四档、年龄与 CA 档位重定、并要求「**年龄与 CA 应该是水平条形图或直方图**」且「**若干行数据也没有层次，没有主次，展示方式很差劲**」。经脑暴（bounded 型）与两轮 AskUserQuestion 定案，**硬约束是配色只用站点既有调色板变量**（`--terracotta` / `#f3ead9` / `--border` / `--muted` / `--ink`，不新造颜色）。
- **位置分布：不用图示**（`src/core/fc26.ts` 新增 `POSITION_GROUP_BY_POSITION` 与 `POSITION_GROUPS`），出**门将/后卫/中场/前锋四档恒出**（「0 门将」本身是信号），档内细位按 `POSITION_BY_ID` 顺序拼 `CM 1 · CDM 1`；`byPosition` 契约由 `{position,count}[]` 改为 `{key,label,count,detail}[]`。
- **年龄结构：等宽 3 岁箱 + 竖直直方图**（`Histogram`，`AGE_BANDS` 改 `≤18 / 19–21 / 22–24 / 25–27 / 28–30 / ≥31`）。**已知代价**：直方图的前提是等宽箱，故「成长年龄上限」（生产 `age_cap = 25`）**不再是档界**；因此不需要新增 `getVisibleSeasonCap`，档位是纯常量。柱高 = 人数 / 最高档人数，0 人档不设 `min-height`（给 0 画 2px 会假装有 1 人），人数标在柱顶故不画 y 轴。
- **CA 结构：横向占比条**（`ShareBar`，`CA_BANDS` 改 `90+ / 85–89 / 80–84 / 70–79 / <70`，**降序**）。分母是**全队人数**而非「各档之和」（有人缺 CA 时条长之和 <100% 是实话），带 0–100% 刻度轴与行尾绝对人数。档界 70/80/84/90 与游戏自己的「能力等级」阶梯对齐（`src/core/negotiation-rules.ts` 的 `ratingLevel` 十档是 60/65/70/75/80/84/87/90/93，也是谈判等级与身价/工资的定价依据）；因档不等宽（70–79 宽 10、80–84 宽 5）故用横条讲「档位」而不是用直方图讲「数值分箱」。→ **步骤 11b 已改为「一根 100% 堆叠条 + 图例」，见下。**
- **效力年限**（`byYears`）保持原普通升序横向柱状图（`BandChart`），不参与改造。
- **三组指标重排**：删掉等权 10 格 `.club-stats` 网格，改为 `.club-hero`（**三格主指标**，左侧 2px terracotta 竖线、dd 21px/600 等宽数字）+ `.club-detail-line`（**一行语义明细**，按「能力 / 资产 / 荣誉」分组带粗体前缀）。阵容组主 = 阵容人数（+N 青训）/ 平均 CA / 总身价；运营组主 = 在册合同 / 保护期内 / 未保护；战绩组主 = 名次 / 积分（扣分副标）/ 胜平负。`.club-stats`/`.club-stat` 保留给 `ImportPreviewBlock` 与 `CoachPanel` 用。
- **无障碍口径**：四张图都用 `<ul>/<li>` 而不是 `role="img"`（后者会把整棵子树当装饰，档位标签与人数读不到），图形部分 `aria-hidden="true"`。
- **变异验证**：把 CA 条分母改成「按最大档归一」⇒ 只有「CA 占比」那条红；把直方图柱高改成「按总人数归一」⇒ 只有「年龄直方图」那条红；把 `.club-share` 加 `min-width: 2000px` ⇒ e2e ⑨ 在 desktop 就报「有结构图超出所在卡片」（**证几何断言非恒真**）。三处均定向变红、其余全绿。

**步骤 11b 记录（2026-09-22，详情页结构分析样式整改，用户 m15308/m15319）**：用户看图后提四条 —— 「三个主要数字下的其他数据小字与上方过于割裂；直方图长宽比失衡，难看；横向条形图是让你画成一个水平柱子展示比例的；右侧空白区域没有利用好，难看」，并明确更正「**不是换展示项目，是样式上太割裂**」（即不得增删数据项，只改样式）。四条处置：
- **割裂 ⇒ `.club-summary`**：主指标与明细行搬进同一块淡奶油底（`--cream`）+ 左侧 3px `--terracotta` 竖线 + 右侧圆角。**`.club-hero-item` 去掉逐格 `border-left`**（逐格画线让每个数字各成一张小卡，而下面那行小字没有线，正是「割裂」的来源），`.club-detail-line` 去掉 `border-top` 与 `padding-top`，整块只留一道左线。
- **长宽比 ⇒ 直方图变高**：`.club-histogram` 去掉 `max-width: 460px`（宽度交给图排列宽，约 370px），`.club-hist-track` 高度 72px → **128px**。原状 460×72 是 6.4:1 的扁条、每列还是 76×72 的方块；现约 370×128 = 2.9:1，每列高略大于宽。
- **CA ⇒ 一根 100% 堆叠条**：`ShareBar` 重写为 `.club-share-plot`（0–100% 刻度轴 + `.club-share-stack` > `.club-share-seg`）+ `.club-share-legend`（**五档恒出**，色块 + 档名 + `N 人 · X%`）。段宽分母仍是全队人数，**只渲染 count>0 的档**（0 宽段无意义）；段色是同一 `--terracotta` 的深浅阶梯（内联 `opacity`，取 `SEG_ALPHA = [1, 0.82, 0.63, 0.44, 0.27]`，越强的档越深），**颜色仍只来自 CSS**。缺 CA 的人没填满的那截由米色底板显出。
- **右侧空白 ⇒ `.club-figures` 与 `.club-split`**：阵容组三张图进 `.club-figures`（`repeat(auto-fit, minmax(260px,1fr))`）⇒ 宽屏三列铺满卡片；运营组用 `.club-split`（左 = 合同结构 summary、右 = 效力年限图，900px 折一列）。`.band-chart` 也去掉 `max-width: 460px`（否则并排时右列空一截）。
- **顺带两处实测缺陷**：`.band-label` 宽 4.5em → **6.5em + `nowrap`**（「3 赛季及以上」这类档名在 4.5em 下折成两行，图立刻变丑）；`BandChart` 的 **0 人档不再渲染 `.band-bar`**（它有 `min-width: 2px`，给 0 画 2px 会读成「有一点」——与直方图 0 人不出柱同一口径）。
- **测试同步**：`web/src/pages/ClubDetail.test.tsx` 的 CA 用例改断 `.club-share-seg`（宽度只对非零档）+ `.club-share-legend-row`（五档、title 与 `N 人 · X%`）；`scripts/e2e/smoke.mjs` ⑨ 改量 `.club-share-stack`/`.club-share-seg`/`.club-share-legend-row`，几何遍历清单扩为 `['.club-figures','.club-split','.club-histogram','.club-share-plot','.band-chart']`（并排容器也会被网格轨道撑破，图自己不会滚）。
- **变异验证**：把 `ShareBar` 的 `denom` 由全队人数改成「按最大档归一」⇒ 只有 CA 那条用例红（21 绿）；变异前后 build hash 逐字节一致（`index-DdVd-lyb.js`）。
- **未采纳**：运营组左列 summary 下方仍有约 150px 卡片留白（右列效力年限图更高）；改成居中/拉伸都更难看，判定为可接受的留白。

**步骤 12 记录（推送 + 部署 + 最小化回读）**：
- **推送**：用户 m15490「先推送部署再说」下令后执行。`git push origin main` → `466df81..d759b86`（v3.4.0 的 16 个提交），随后 totalValue 修复再推 `d759b86..2ad239b`。推送前用 `git diff --stat origin/main..HEAD -- src/db/migrations` 确认为空 ⇒ 零迁移。**本机沙箱会拦网络**：`npx wrangler ...` 报 `Unable to resolve Cloudflare's API hostname`，需 `dangerouslyDisableSandbox` **并加 `NODE_OPTIONS=--dns-result-order=ipv4first`**（`nslookup` 先回 IPv6，Node 默认 verbatim 顺序导致解析失败）。
- **部署**：`NODE_OPTIONS=--dns-result-order=ipv4first npm run deploy`（= `build && wrangler deploy`），上传 19 个资产、Total Upload 567.39 KiB / gzip 136.51 KiB。生产迁移查得 **「✅ No migrations to apply!」⇒ 已在 0031**（AGENTS.md 里「生产原在 0030」的说法已过时）。生产 vars 含 `TOUR_API_BASE="https://whleague.win"`（排名代理基址已配好）。
- **回读（2026-09-22）**：`https://club.whleague.win/` 200，首页资产 `index-DdVd-lyb.js` + `index-BT5YAIcz.css` 与本地 build 逐字一致；匿名 `GET /api/clubs/1` → **401**（符合裁决 Q1）；`GET /api/clubs` → 200、**20 队**、`logoKey` 20/20 非空、`squad.senior` 23–37、`avgCa` 77.6–83.4、`totalWage` 有真实值（如利物浦 73.55）；4 支 CPU 队（131681 米兰 / 112172 莱比锡 / 241 巴萨 / 10 曼城）`totalWage` 与 `totalValue` 均 0（无合同，符合预期）。
- **回读抓到一个生产可见缺陷（已修，commit `2ad239b`）**：20 队 `totalValue` **全为 0**（含 31 人、avgCa 80.7 的佛罗伦萨），而 `totalWage` 有真实值 ⇒ 列表页第 3 项指标「总身价」全站显示 `0.00 m`。生产只读实测根因：`SELECT COUNT(*) AS total, SUM(CASE WHEN market_value IS NULL THEN 1 ELSE 0 END) AS nulls, SUM(market_value) FROM players` → `{"total":18301,"nulls":18301,"zeros":0,"sumv":0}` ⇒ **`players.market_value` 生产 18,301 行全 NULL**（该列是运营列，`src/core/import.ts:3` 明写导入「绝不触碰运营列（status/contracts/badges/growth/market_value/agent_tier）」，只有 admin PATCH 会写）。缺陷本身在聚合口径：`CLUB_SQUAD_AGG_SQL` 写 `SUM(COALESCE(p.market_value, 0))`，把「没人录过」压成 0 这个具体的假话。**球员库早就处理对了**（`web/src/pages/PlayersLibrary.tsx:58` 的 `money(x: number | null)` 对 null 回 `—`）。修法：聚合改 `SUM(p.market_value)`（全 NULL 时 SUM 出 NULL）、两处 `totalValue` 类型改 `number | null` 并 `?? null`、详情页改「全队都没录身价 ⇒ null」、前端 `money(null)` 回 `—`；**`totalWage` 口径不变**（CPU 队无合同 ⇒ 0 是真话）。测试：`tests/clubs-list.test.ts` 新增「无身价队」（2 人有合同无 market_value ⇒ `totalValue` null / `totalWage` 5）+ 空队由 `toBe(0)` 改 `toBeNull()`，`tests/clubs-detail.test.ts` 新增同类用例，`web/src/pages/Clubs.test.tsx` 新增 `metric(card,label)` 辅助断言 CPU 卡「总身价 `—` / 工资总额 `0.00 m`」，`web/src/pages/ClubDetail.test.tsx` 新增「全队都没录身价时显示 —」，e2e ⑨ 新增巴萨卡「总身价 = `—`」断言。变异验证两条定向变红（后端改回 `COALESCE`、前端 `money(club.totalValue ?? 0)`）后复绿。重新部署后生产复验：20 队 `totalValue` 全 `null`，首页资产 `index-C7pOcE6p.js` 与本地逐字一致。
- **观察到的版本记录怪象（非本增量引入）**：`wrangler deployments list` 显示每次 `wrangler deploy` 会落**两条**部署记录（v3.4.0 为 `67938a92-…` 17:42:21 与 `7a178d81-…` 17:42:22；修复那次为 `64020454-…` 17:58:08 与 `adb3a5ae-…` 17:58:17，CLI 回显的是前者、`deployments status` 的当前版是后者）。两次产物一致（线上资产 hash 与本地 build 相同），故不影响行为。

**验收（步骤 1–12 实测）**：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **46 文件 / 642 例全绿**（v3.3.0 基线 40/573 ⇒ 本增量 +6 文件 / +69 例）；`npm run build` 成功（`web/dist/assets/index-C7pOcE6p.js` **474.57 kB / gzip 149.44 kB**、`index-BT5YAIcz.css` 34.57 kB / gzip 7.58 kB）；`npm run test:e2e` **11/11 通过**（三视口；新增球队页两场景）。变异验证多处（教练区块身份判定、`/club` 两个 Navigate 目标、`failed` 分支、`平均成长空间`、积分榜 TTL、CA 条分母、直方图归一、图表溢出、后端 `COALESCE`、前端 `money(totalValue ?? 0)`）均能定向变红。

**待办**：① `players.market_value` 生产 18,301 行全 NULL 且无录入入口 ⇒ 球队页「总身价」指标全站恒显示 `—`（产品级待决：运营补录 / 给派生公式 / 撤掉该指标，见步骤 12）；② `CoachPanel`（874 行）搬迁后无专属组件测试，只有经详情页的 2 条冒烟断言（搬迁前就存在的覆盖薄弱）；③ `clubFormPts` 的 id 口径可择机改成显式映射（见步骤 9）；④ 顶栏「球队中心」tab 仍指向 `/club`，重定向后高亮落在「球队」tab —— 已接受（给 TopBar 加 `useMyClub()` 会让每个登录用户每次加载多打一次 `/api/me/club`，与省 D1 额度主线相悖）；⑤ 年龄档界不再包含当季 `age_cap`（步骤 11a 的已知代价，等宽箱优先）；⑥ 本机 e2e 的球队页读端点仍是打桩（本地 TOUR_DB `team` 表 schema 陈旧），若将来本地库补到与生产同形，可撤桩改成真端到端；⑦ 运营组左列留白约 150px（步骤 11b 已知取舍）。


## v4.0.0 · 球员名口径改造——FC26 派生显示名 + 球衣号归属转移 + 档案页按 fc_id 寻址

**状态**：2026-09-23 完成步骤 1–8（8 个提交），本地全绿（typecheck 三份 / vitest **47 文件 659 例** / build / e2e **11/11**）。~~**未推送、未部署**（生产迁移仍到 0031），等令~~ —— **已订正**：本增量代码随v5.0.1 于 2026-09-23 推送并部署（`2ad239b..5ae73e8`，生产迁移 0032/0033 同轮 apply），生产数据由v6.0.0 落库。跨仓部分（赛事平台转只读 + 阵容同步）另立v5.0.0。

**缘起**：用户 m01803「开工」，任务 = 球员名口径改造（显示名取自 FC26 存档）+ 球衣号归属从赛事平台转回本平台 + 球员档案页 URL 改 fc_id + 两系统阵容同步 + D1 读额度优化。基线经两轮重查修订（计划稿假设 HEAD=`466df81`，实测已到 `d759b86` ⇒ v3.4.0 球队页已推送部署，本增量编号由 31 改 32、迁移号仍 0032/0033）。

**范围与交付**
- 迁移 `0032_players_display_name_number.sql`：`players` 加 `first_name` / `last_name` / `common_name` / `display_name` / `number` 五列（全 TEXT）。
- `scripts/player-names/`：`derive.mjs`（读 FC26 存档 + 三份远端只读查询，产出落库 SQL）+ `load.mjs`（逐条语句写 D1）+ `README.md`。
- 迁移 `0033_players_name_sort_index.sql`：姓名排序表达式索引（排序键换显示名后同源重建）。
- 端点：`POST /api/club/players/:id/number`（球衣号，仅所属俱乐部教练）；`GET /players/:id` 与 `/transfers`、`/growth` 三个读端点改按 **fc_id** 寻址（内部 id 回落）；列表/详情/roster/市场/谈判/审核/球队页等 11 个携带球员名的面全部出显示名。
- 前端：球员档案页 URL 自动规范化到 fc_id、标题补官方缩写名小字；11 处球员链接统一走 `playerPath()`；合同页签恒有「球衣号」行（教练可改）；阵容表加只读号码列；谈判成约后弹「给新援定号」（可跳过）。

**不做**：动 `players.name` 语义（仍是 FC26db 官方缩写名，导入对齐键仍是 fc_id）、给导入模板换显示名、赛事平台侧改动（属v5.0.0）、生产数据落库（`load.mjs --remote` 需双开关 + 用户授权）。

**技术路径**
- **① 显示名派生（三源优先级）** —— `commonname 原样 || (名 && 姓 ? 名+' '+姓) || cards.csv 完整人名（同 pid 多行名字矛盾则弃用） || 空`，空交回 SQL 回落 `players.name`。三源：`E:/FC26 LE v26.3.5/player_presets/base_players.csv`（22,348 行 × 149 列，四个文本姓名列**全空**，只有 nameid：`playerid`=0 / `firstnameid`=114 / `lastnameid`=145 / `playerjerseynameid`=146 / `commonnameid`=147）、`E:/FST存档修改器编辑器v1.2.0/config/playernames.txt`（UTF-16LE，41,190 条，max nameid 41,189）、`E:/FC26 LE v26.3.5/player_presets/cards.csv`（24,731 行，法定全名，18,850 个 pid）。**cards 只能兜底不能当主口径**：与赛事系统逐字命中只有 418/570（`Cristiano Ronaldo dos Santos Aveiro` vs tour `Cristiano Ronaldo`、`Li Hao` vs `Hao Li` 语序不同），且 21 个 pid 的多行名字自相矛盾。**不加「补姓」启发式**：俱乐部 149 个 commonname 里 51 人本就是单词（`Ederson`/`Rodrygo`/`Gabriel`/`Antony`/`Marquinhos`），tour 也正是这么写的，补姓会把它们全改坏（`Ederson` → `Ederson Santana de Moraes`）。
- **② 显示名贯通（口径只此一处）** —— 新建 `src/core/player-name.ts`：`sqlDisplayName(table = 'players')` → `COALESCE(${table}.display_name, ${table}.name)`、`rowDisplayName(row)` → `row.display_name ?? row.name`。列表/详情/roster/市场/谈判/审核/球队页转会/结算通知/导入报错文案共 11 个面改用它；**故意不改** `src/worker/players-import.ts`（FC26 官方缩写名是导入对齐键 fc_id 的伴生语义，导入模板里就是它）与 `src/worker/results.ts` 读的 TOUR_DB `player.name`（那是 tour 自己的全名）。列表行同时出 `officialName`（= `players.name`），前端在两者不同时出小字。**搜索必须两列 OR**：`` (`${sqlFold(sqlDisplayName())} LIKE ? ESCAPE '\\' OR ${sqlFold('players.name')} LIKE ? ESCAPE '\\') `` 同一 pattern 推两次 —— 只看显示名则按姓搜不到几百个单词显示名的人（`Ederson`/`Isaac`），只看 `name` 则 `Erling Haaland` 搜不到。
- **③ fc_id 寻址** —— 新建 `src/worker/player-ref.ts`：`firstPlayerByRef<T>(db, columns, ref)` 先 `WHERE fc_id = ?` 点查、未命中再 `WHERE id = ?`。fc_id 空间 19541–279948 与内部 id 1–18301 零重叠，但**不靠区间判断**；两次都是唯一索引点查（实测 `SEARCH players USING COVERING INDEX sqlite_autoindex_players_2 (fc_id=?)` / `USING INTEGER PRIMARY KEY (rowid=?)`），保留 id 回落是因为老分享链接与前端缓存里可能还是内部 id。**写端点一律只收内部 id**（调用方手上有详情载荷的 `id`）。前端新增 `web/src/lib/player-link.ts` 的 `playerPath(p) => /players/${p.fcId ?? p.id}`，11 处链接全走它（散在 11 处手写模板串必漂移）；名册第三段 `COALESCE(fc_id, id)` 与它同源，`RosterEntry.id` 随之改名 `fcId`。
- **④ 迁移 0033（同源表达式索引）** —— 排序键从「折叠的官方缩写名」换成「折叠的显示名」后，`sort=name` 原本就是 37,635 行/次全表扫（`scripts/d1-read-audit/README.md:64` 明写「无索引 + 折叠表达式」，0027 只覆盖 ca/pa/age/market_value、0029 只覆盖 prestige/club/status），所以这不是「让已有索引失效」而是继续裸奔 ⇒ 补 `idx_players_sort_name`。**两个非显然约束**：SQLite **禁止索引表达式里出现限定列名**（`COALESCE(players.display_name, players.name)` 报 `the "." operator prohibited in index expressions`）⇒ 索引侧写非限定名 `COALESCE(display_name, name)`，而限定名查询表达式**仍能命中**（实测 ORDER BY 形状 `SCAN players USING INDEX idx_probe_name_fold`、游标形状 `SEARCH … USING INDEX … (<expr>>?)`），同源性靠 EXPLAIN 锁死而非文本比对；NAME_FOLD 87 项链深贴 D1 上限 100，建索引前用真引擎实测过（WHERE / ORDER BY / 游标三种形状 + CREATE INDEX 全过）。尾列 `id` 是 keyset 游标 `(排序键, id)` 双列比较所需。
- **⑤ 球衣号归属转移** —— 号码原属赛事平台（`whl.player.number`，570 行全有值、纯整数、1–99），本增量搬回本平台：端点校验整数 1–99、同俱乐部不重复（查后写，理由写在注释里：`players` 是全局表，唯一索引只认列与常量、不认关联子查询，做不出「按 club_id 分区唯一」，20 队 / 570 人规模一次点查足够）、`null`/`''` = 清号（正常操作）、写 `audit_log`、`AND club_id = ?` 写闸。**换队/解约即清号**（球衣号是俱乐部的东西，留着旧号会让「同队不重复」在两个队之间打架），`contracts-import` 的认领 UPDATE 同样清。缓存不用手接：`src/lib/cache-policy.ts` 的 `WRITE_SCOPE_PREFIXES` 含 `['/api/club', PUBLIC_SCOPES]`，`POST /api/club/players/:id/number` 自动三 scope 全 purge。
- **⑥ 比赛结果按 fc_id 认人** —— `src/worker/results.ts` 的 `recordAutoXpForMatch` 原先靠 `club_id + name` 等值匹配，而 tour 存完整人名、本库存官方缩写名 ⇒ 两侧写法不同的人会漏。改为先 `WHERE fc_id = ?`（**不按 club_id 过滤** —— 事件归属的是「这个人」，转会后旧比赛仍算他的成长）、`??` 再姓名回落。队名仍按「队名 = 俱乐部名」解（零封要的是当场那支队的防守位置表）。
- **⑦ 落库脚本** —— `derive.mjs` 产出 `out/display_name.sql`（17,470 条 / 959,842 B，每 1,000 行一条 `WITH v(fc,fn,ln,cn,dn) AS (VALUES …) UPDATE … FROM v WHERE players.fc_id = v.fc`）、`out/number.sql`（570 条）、`out/display-names.csv`（审计表）；空值写 NULL 而非空串（否则 `COALESCE` 不回落）。`load.mjs` 按单引号切语句（人名里的分号不会切断、`''` 转义安全）、逐条写临时文件走 `--file`（Windows 命令行放不下 50KB 的 `--command`）、`--dry-run` / `--local` / `--remote --yes-prod`（双开关）。

**裁决**：`players.name` 语义不变、显示处一律 `COALESCE(display_name, name)`；显示名规则 = commonname 优先（不加补姓启发式）；cards.csv 只作兜底；`/players/:id` 的 `:id` 用裸数字 fc_id（内部 id 回落，前端 replace 成规范 URL）；号码 1–99、同队不重复、换队/解约清空；号码明细存基础 ID（v3.3.0 的 `player_playstyles` 口径不变）；赛事平台球员表转只读（v5.0.0）。

**分步**（每步一 commit）：1 迁移 0032 + `tests/d1.ts`（`c07c18a`）→ 2 派生脚本（`54a98ef`）→ 3 显示名贯通后端 + 4 fc_id 寻址（`341c7cd`）→ 迁移 0033 + 排序索引锁死测试（`e2d81ed`）→ 5 号码端点与三处 UI（`097cd34`）→ 6 链接改 fcId + 官方名小字 + 旧 id 替换（`6135bbc`）→ 7 results 按 fc_id 归属（`770875b`）→ 8 验收复测 + 文档收口（本节）→ 评审修复（`0e6a524`）。另有 `0dd0784` / `c46d11c` 两个提交是v3.4.0 的文档收口订正。

**步骤 2 记录（派生实测）**：18,301 人 → 显示名 **17,470**（commonname 2,548 / 名+姓 14,527 / cards 兜底 395 / 空 831），回落 `players.name` 831；**570 名俱乐部球员全部有显示名**（149 / 420 / 1）；球衣号 **570/570** 按 fc_id 归属、归属不一致 **0**。派生不出的 1,236 人缺口全在球员库长尾：base_players.csv 引用了 29,638 个 nameid，其中 1,170 个 > 41,189（FC26 后期补丁新增，本机字典没有），FC25 的 `playernames.csv` 实测 0 命中。570 人里与 tour 逐字不一致 5 例（`Son Heung Min` 语序、`Fornals`、`Abde`、`Cristhian Mosquera`、`Fernandez-Pardo`），是 tour 自己的短名/语序，**后续跨系统同步以 FC26 派生名为准**。

**步骤 8 记录（验收与三处真缺陷）**
- 本地 dev D1（`.wrangler/state/v3/d1`）**缺 0032/0033**（`d1_migrations` 只有 5 行、`players` 无新列）⇒ e2e 首跑 7/11 失败、`/api/players` 500。`npm run db:migrate:local` 会因 `table players already exists` 失败（本地库是手工快照），解法是单跑两个迁移文件 `npx wrangler d1 execute whl-club --local --file=…`。补齐后 e2e **11/11 全绿**。
- **评审发现并逐条实测确认的三个真缺陷（`0e6a524`）**：① `derive.mjs` 产出 `BEGIN;`/`COMMIT;` 而 **D1 拒收 SQL 事务控制语句**（`please use the state.storage.transaction() … instead of the SQL BEGIN TRANSACTION or SAVEPOINT statements`，本地与远端一样），`load.mjs` 逐条发送 ⇒ 第一条就抛错、一条都落不了库（fail-closed，不脏数据）；② `number.sql` 的 CTE 列数不匹配（声明 6 列只给 2 值）；③ `load.mjs` 用 `spawnSync('npx.cmd')`，**Node 24 在 Windows 上直接 `EINVAL`**（`.cmd`/`.bat` 现在必须带 `shell`），改用 `process.execPath` 跑 `node_modules/wrangler/bin/wrangler.js`。另修 `load.mjs` 语句计数器（传的是 `{sql,bytes}` 对象，永远 0）+ 加事务控制语句守卫，`0032` 回滚注释补「先 `DROP INDEX idx_players_sort_name`」（`display_name` 被 0033 引用，不先删索引列删不掉）。
- **落库链路端到端实测**：`--local --numbers` 19 条语句全部执行、**重复执行结果不变**；fc 20801 落成 `display_name='Cristiano Ronaldo'` / `number='7'`（与 tour 一致），不在派生集里的行（fc 999999）五列保持 NULL 未被碰。
- **不可见字符事故**：手打 0033 的索引表达式时静默丢了 5 个不可见字符（长度 1789 vs 应为 1794）⇒ 改用 node 从 `sqlFold()` 生成该行落盘并验证 byte-exact。项目惯例同样反对源码里放原始不可见字符（`tests/players-library.test.ts:607-608` 注释，测试里用 `char(769)`/`char(173)` 构造）。
- **浏览器实测（本地 8791）**：`/players/9501`（内部 id）URL 自动变 `/players/260001`（fc_id）、标题出显示名 + 官方缩写名小字；`display_name` 为 NULL 的人不出小字；球员库列表链接实测走 fc_id；合同页签恒有「球衣号」行；`?name=erling` / `?name=haaland` / `?name=odegaard` 双列搜索都命中且未触发 D1 表达式深度上限。
- **dev server 坑**：反复 `(npx wrangler dev &)` 会留多个 workerd 进程，端口 LISTENING 但请求全挂死（curl 000、日志已 Ready）⇒ 用 PowerShell 按命令行匹配 `wrangler|workerd|miniflare` 全杀后只起一个；`cachedJson` 的 L1 缓存（players scope TTL 1h）在进程内，种完数据必须重启才能看到。

**验收（步骤 1–8 实测）**：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **47 文件 / 659 例全绿**（v3.4.0 基线 46/642 ⇒ +1 文件 / +17 例）；`npm run build` 成功（`web/dist/assets/index-Bco7kOHW.js` **477.77 kB / gzip 150.38 kB**，v3.4.0 基线 474.57 kB）；`npm run test:e2e` **11/11 通过**（补齐本地迁移后）。变异验证四处均能定向变红：`idx_players_sort_name` 的表达式错一个字符（`'), 'Ó'` → `'), 'O'`）退化成 `TEMP B-TREE`；`results.ts` 的 `WHERE fc_id = ?` 加 `AND 0` ⇒ fc_id 归属用例失败；`transfers.ts` 两处 `number = NULL` 删掉 ⇒ 换队/解约两条用例各失败；球员链接回落顺序反转 ⇒ 新增的 ClubDetail 两条用例失败。

**待办**：① v5.0.0（跨仓：赛事平台球员表转只读、四写端点下线、阵容同步、`GET /api/squads`），需单独授权部署；② ✅ **已做**（v6.0.0）：生产落库已执行，生产 `players` 五列计数 17,470 / 17,329 / 17,099 / 2,549 与球衣号 570 已具值；③ ✅ **已做**（v5.0.1）：生产迁移 0032/0033 于 2026-09-23T09:29Z 一并 apply（`Executed 6 commands` / `Executed 2 commands`）；④ 831 人派生不出显示名（字典缺号长尾），若要补齐需更新版 FC26 字典；⑤ 赛事平台与本平台 5 人姓名写法不一致，同步时以 FC26 派生名为准（清单在 `scripts/player-names/README.md`）。**号码真源已于v6.0.0 由赛事库改为 FC26 存档表（s901）**，见该节。


## v5.0.0 · 名册真源归位——`GET /api/squads` + 赛事平台拉取同步 + 球员写入口下线（跨仓）

**状态**：2026-09-23 完成步骤 9–11（本仓 1 个提交 `aed2f67`，赛事仓 1 个提交 `ffcbc40`），两仓本地全绿。**本仓部分已于 2026-09-23 随v5.0.1 推送并部署**（`/api/squads` 生产 200）；**赛事仓部分亦已部署**（当日 08:37Z / 08:47Z 两次 + tour 侧增量 的 13:02Z 一次），但赛事仓这 4 个提交也已随tour 侧增量 push 到 `origin/main`（见tour 侧增量 节）。步骤 12（部署与上线核对）属危险清单，本轮部署由用户在tour 侧增量 显式下令。

**缘起**：v4.0.0 把球衣号的编辑入口搬回本平台（`POST /api/club/players/:id/number`）之后，赛事系统的 `player` 表（`name` + `number`）就成了第二份真源——两个写者互相覆盖。本增量把名册真源收到本平台：本仓出一个只读的全平台一线队名册端点，赛事仓改为按小时拉取同步，并把赛事仓全部球员写入口下线。

**范围与交付（本仓，步骤 9）**
- 新建 `src/worker/routes/squads.ts`，端点 `GET /api/squads`：一次 JOIN 出 20 队 570 人的一线队名册，返回 `{ squads: [{ clubId, clubName, players: [{ fcId, name, number }] }] }`。公开只读，走 `assertPublicRate(c, 'squads')` + `cachedJson('squads:all', ttlForScope('roster', c.env.PUBLIC_CACHE_TTL_MS), loader, { scope: 'roster', env, ctx })`。挂载在 `src/worker/index.ts`（growthRoutes 之后、notificationsRoutes 之前）。
- 口径：`p.club_id IS NOT NULL AND p.status IN ('normal','listed') AND p.fc_id IS NOT NULL`；姓名走 `sqlDisplayName('p')`（与球员库同一口径，`COALESCE(display_name, name)`）；`ORDER BY c.name, p.fc_id`，JS 线性归并成按队分组（**不做 N+1**）。`fc_id` 为空的行不出——赛事系统按 fc_id 认人，没有 fc_id 就落不了地。
- 新增 `tests/squads.test.ts`（2 例）：① 分组与口径（只出 normal/listed、姓名走 display_name 回落、fc_id 为空不出、自由身不在任何队）；② 省额度（整个请求只发 1 条含 `JOIN clubs` 的 SQL，`fx.captured` 长度 = 1）。

**范围与交付（赛事仓，步骤 10–11）**
- 新建 `worker/lib/clubRoster.ts`：`fetchClubSquads(base)` 拉本端点并逐层校验形状（坏数据抛错）；`syncRosters(db, squads, {dryRun})` 三方对账——club 有/tour 无 → INSERT（**以 fcId 当 `player.id`**）、两队不同 → 改 `team_id`、名与号码以 club 为准 UPDATE、club 无/tour 有 → DELETE（被外键拒绝则保留并进 `kept` 报告，逐条 try/catch 才拿得到是哪一行）；`runRosterSync(env)` 为 cron 入口（配置缺失或失败只记日志、不抛）。
- 三条防御：空快照整体跳过；形状坏抛错不写库；**只对快照里出现过的队做删除**（否则一次拉取失败就会清空别队名单）。另加「同一 fcId 出现在两队 ⇒ 抛错」与「未知队整体跳过」。
- 端点 `POST /api/admin/sync-rosters`（`?dryRun=1` 只算不写；非 dryRun 写 `accountAuditStmt` 审计 `action='player.sync_rosters'`）；`wrangler.jsonc` 加 `triggers.crons = ["0 * * * *"]` 与 `vars.CLUB_API_BASE = "https://club.whleague.win"`（**撤掉这一行 = 同步整体跳过**，可作回滚开关）。
- **球员写入口全部下线**：`POST /:id/players`、`POST /:id/players/bulk`、`PATCH /:id/players/:pid`、`DELETE /:id/players/:pid` 四个端点删除，`src/pages/TeamDetail.tsx` 的录入 / 批量导入 / 改名 / 删除 UI 换成只读名单表（附说明：名单由俱乐部平台同步，签约解约定号改号请到俱乐部平台操作）。队级端点（建队 / 批量建队 / 改名 / 删队 / 队徽）全部保留。

**不做**：动 `players.name` 语义（仍是 FC26db 官方缩写名）、给导入模板换显示名、在赛事仓保留任何球员写路径、生产迁移 apply、生产数据落库、部署（全部需单独下令）。

**验收（步骤 9–11 实测）**
- 本仓：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **48 文件 / 661 例全绿**（v4.0.0 基线 47/659 ⇒ +1 文件 / +2 例）；`npm run build` 成功（`web/dist/assets/index-Bco7kOHW.js` 477.77 kB / gzip 150.38 kB，**与v4.0.0 逐字同 hash** —— 步骤 9 只加后端路由，前端产物不该变）；`npm run test:e2e` **11/11 通过**。
- 赛事仓：`npm run typecheck` 全清；`npx vitest run` **15 文件 / 142 例通过 + 1 文件跳过**（v5.0.0 前基线 14 文件 / 121 例 ⇒ +1 文件 / +21 例，新增 `tests/rosterSync.test.ts`）；`npm run build` 成功（`dist/assets/index-B9HQN9LX.js` 442.52 kB / gzip 143.49 kB）。
- 读量：`EXPLAIN QUERY PLAN` 实测 = `SEARCH p USING INDEX idx_players_status (status=?)` + `SEARCH c USING INTEGER PRIMARY KEY (rowid=?)` + `USE TEMP B-TREE FOR ORDER BY`，**无 `SCAN p`**，读约 570 行。
- 变异验证两处定向变红（赛事仓）：空快照守卫加 `&& false` ⇒ 「空快照整体跳过」用例失败；未知队过滤改成不过滤 ⇒ 「快照里的队本仓一支都没有」用例失败。
- 本地实测：`GET /api/squads` 在 dev（8791）返回真实分组数据；赛事仓同步对账的 10 条用例覆盖首次建行 / 稳态零写 / 换队改名改号 / 删除 / 外键拦下 / 空快照 / 未知队 / 同人两队 / dryRun / 空串号码等价 null。

**踩坑（写进测试注释与记忆）**
- **`instrument(sqlite)` 必须记语句的 `run()` 而不是 `prepare()`** —— `syncRosters` 在 dryRun 下照样把语句 prepare 出来，只是从不执行；一开始记 prepare 会让「dryRun 一行不写」用例误报通过。
- 赛事仓 `tsconfig.json` 只 include `src`/`shared`，**tests 不参与 typecheck**；测试写法是 `import app from "../worker/index"`（无扩展名）+ `app.request(...)`，会话用 KV 的 `sess:tok-admin` + Cookie `whl_session=tok-admin`。
- 默认导出改用 `Object.assign(app, { scheduled(...) })` 而不是换一个对象，**保持默认导出仍是那个 Hono 实例** ⇒ 测试里 `app.request(...)` 一行不用改。

**评审补丁（2026-09-23，两仓各一个提交）**
- 本仓 `d84371d`：`tests/squads.test.ts` 的种子行序改成两队 id 交替 + status 交替。原种子恰好是「插入序 = 期望输出序」，把 `ORDER BY c.name, p.fc_id` 整条删掉测试照样绿（rowid 序与 `idx_players_status` 序都会给出刚好正确的分组）——归并是「相邻行同 club_id 才并组」，正确性完全押在那条 ORDER BY 上，测试却无分辨力。改后变异验证：删掉整条 ORDER BY ⇒ 红（`expected [ '曼城', '阿森纳', '曼城' ] to deeply equal [ '曼城', '阿森纳' ]`）；`ORDER BY c.name` 去掉尾列 ⇒ 红（`expected [ '阿森纳', '曼城' ] to deeply equal [ '曼城', '阿森纳' ]`）。
- 赛事仓 `728f523`：`fetchClubSquads` 补两处防线 —— ① `AbortSignal.timeout(10_000)`（原来没有 signal，对方挂住时 cron 的 catch 永不执行，一行日志都没有，observability 也抓不到）；② 快照里某队 `players: []` 直接抛错（原来只挡 `squads.length === 0`，挡不住「快照非空但某队名单空」——该队会被当成 stale 整队删光）。两条各补一条测试并变异验证定向变红（守卫改 `=== -1` ⇒ `promise resolved "[ { clubId: 10, …(2) } ]" instead of rejecting`；去掉 signal ⇒ 用例 5015ms 超时）。另修正 `kept` 的 reason 文案「有比赛事件/伤停引用，保留」→「有比赛事件引用，保留」。
- 复测：本仓 typecheck 三份清 / vitest **48 文件 661 例**（用例数不变，只改 fixture）；赛事仓 typecheck 清 / vitest **15 文件 144 例通过 + 1 文件跳过**（142 → +2）。

**已知后果（评审查出，本轮不改）**
- 没有一线队球员的俱乐部**整个从 `squads` 数组消失**（不是空数组）。因为赛事仓「只对快照里出现过的队做删除」，一个被清空的队其镜像行永远不会被清掉——失败方向是保留陈旧数据，不是丢数据。
- 赛事仓自动删除球员后，`tactic.roster_json` / `tactic_submission.assign_json` 里会留下悬挂的球员 id（JSON 文本无外键），教练下次保存战术时 `validateAssign` 会抛 400「队长与定位球里点到了不属于该球队的球员」。手工删除时代同样存在，属既有后果；要修得动教练子系统，本轮不碰。
- 赛事仓「伤停随球员级联删除」（`injury.player_id ON DELETE CASCADE`）**实际不可达**：伤停必须挂在一条 `match_event` 上，而 `match_event.player_id` 无 `ON DELETE`（NO ACTION）⇒ 有伤停的球员必然删不掉、行进 `kept`。仅当那个事件的球员后来被清空时，伤停与缺阵记录才会随之消失。
- 赛事仓手动同步端点没有 UI，`/api/health` 也不含上次同步时间 ⇒ 每小时静默失败无处发现；`deleted` 计的是尝试数而非 `meta.changes`；分批 batch 无原子性（注释已声明）。

**待办**：① ✅ **已做**（本仓随v5.0.1 于 2026-09-23 推送部署；赛事仓由tour 侧增量 于同日部署）；② ⚠️ **未跑 dryRun 预演** —— cron 自行在整点执行，首次同步即覆盖（后果见v6.0.0 节）；③ ✅ **已做**（v5.0.1 apply 迁移 / v6.0.0 落库）。


## v5.0.1 · apex 域名收口（排名代理 530 根因）+ 边缘 504 归因（2026-09-23）

**状态**：2026-09-23 完成并上线。3 个提交（`9506d00` / `ea6d717` / `5ae73e8`）已推送（`2ad239b..5ae73e8`，共 18 个提交，含v4.0.0/v5.0.0）并部署（Version **`7a00c107-214b-4ce0-8769-e9bcae7c4a55`**，2026-09-23T09:29:30Z）。**生产迁移 0032/0033 同轮 apply**（用户裁决「先 apply 0032+0033 再整条部署」）。

**缘起**：用户指出 `whleague.win` 是主域 apex，但**不部署任何服务、DNS 也无 A 记录**（`nslookup -type=A whleague.win` 对 8.8.8.8 / 223.5.5.5 / 1.1.1.1 均无答案，`curl` 返回 000），赛事系统的正确入口是 `https://tour.whleague.win` ⇒ **本仓任何指向 apex 的引用都是 bug**。同时要求给 CF 分析 24h 的两处 504（`cache.whl-club.internal` 79 次、`club.whleague.win` 30 次）归因，并明确回答「是否需要改代码」。

**范围与交付（Task A）**
- **生产 5xx 根因**：`wrangler.jsonc` 的 `TOUR_API_BASE` 由 `https://whleague.win` 改为 `https://tour.whleague.win`。原先 `src/worker/routes/clubs.ts:574-575` 用它拼 `${base}/api/public/tournaments/${tournamentId}/standings` ⇒ 生产每次请求 `https://whleague.win/api/public/tournaments/2/standings`，CF 分析 24h 内各 17 次 / 15 次 **530**（cache=dynamic、ua=""）。注意 `clubs.ts:604` 的 `if (!c.env.TOUR_API_BASE) return c.json({ standing: null, note: '排名暂不可用' })` ⇒ **变量缺失会优雅降级，配了死地址才每次真发请求、每次都失败**；症状是球队详情页排名区块永久「排名暂不可用」（`clubs.ts:588-592` catch 转 `StandingUnavailable`，`:613-615` 返回 `{ standing: null, note: e.message }`）而其余区块正常，故长期不显眼。`wrangler.jsonc:62-63` 原注释「与 `src/worker/routes/auth.ts` 的 `TOUR_HOME` 同一个源」一并订正。
- **前端两处用户可见死链**（明面按钮，比排名区块严重）：`web/src/lib/api.ts:70` 的 `TOUR_SITE_URL` 改 `'https://tour.whleague.win/'`，消费点实测 **6 处** —— `web/src/components/TopBar.tsx:92`、`web/src/components/RequireUser.tsx:27`、`web/src/pages/admin/AdminLayout.tsx:45`、`web/src/pages/Home.tsx:24` / `:42` / `:81`。
- **服务端跳转常量**：`src/worker/routes/auth.ts:35` 的 `TOUR_HOME` 改 `'https://tour.whleague.win/'`，用在 `:52` / `:83` / `:274`（三处 `if (!isOidcMode(c.env)) return c.redirect(TOUR_HOME, 302)`）；生产 `AUTH_MODE=oidc` 暂不可达但潜伏，仍改，并同步 `tests/oidc.test.ts:231`（login）与 `:240`（logout）的断言。
- `src/worker/env.ts:27-29` 注释示例改 tour 子域，并补一行「填 apex 不算降级——会真的发请求，每次都 530，排名区块永久不可用」。
- 新增 `tests/domains.test.ts`（6 例）作回归锁：判据 `EFFECTIVE_APEX = /https:\/\/whleague\.win(?![a-z0-9.-])/`（后面不接 `[a-z0-9.-]` ⇒ 子域与注释里的裸 apex 不误伤）；四例锁 `TOUR_API_BASE` / `TOUR_SITE_URL` / `TOUR_HOME` 三个常量（非 apex 且是 `whleague.win` 子域），一例全仓扫描（`src` + `web/src` + `tests` + `wrangler.jsonc` + `web/index.html`，零排除项），一例锁 `src/lib/oidc.ts` 不出现真正的 `Domain=` 赋值且两个 `OIDC_*COOKIE` 都以 `__Host-` 开头。**关键设计**：本文件自己用 `APEX_URL` 拼接、绝不出现连续的 `https://whleague.win` 字面量，所以全仓扫描不需要排除本文件。
- **明确不改**：`src/lib/oidc.ts:6` 注释里的 `Domain=whleague.win` —— 那是 cookie 域属性、跨子域共享会话的前提，apex 在此正确（两个 cookie 都是 `__Host-` 前缀，本身不许设 Domain）。

**不做（Task A）**：赛事仓的 apex 残留注释 —— `WHL-tournament-management-system/worker/routes/oidc.ts:36` 仍写「线上 whleague.win」（实际是 tour 子域）。超本仓范围，只报不改。

**验收（Task A，实测）**
- `npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **49 文件 / 667 例全绿**（v5.0.0 基线 48/661 ⇒ +1 文件 / +6 例）；`npm run build` 成功（`web/dist/assets/index-C6eShBli.js` + `index-CgbAjyeh.css`）；dist 扫描只剩 `https://guess.whleague.win` 与 `https://tour.whleague.win`，无 apex。
- 变异验证（用 /tmp 备份 + sed 改回 apex + 复原，`diff -q` 确认干净）：`wrangler.jsonc` 的 `TOUR_API_BASE` / `api.ts` 的 `TOUR_SITE_URL` / `auth.ts` 的 `TOUR_HOME` 各自改回 apex ⇒ 每次**恰好 2 例红**（对应常量例 + 全仓扫描例）。
- 上线核对：`https://tour.whleague.win/api/public/tournaments/1/standings` 与 `/2/standings` 均 **200**（3403B / 7131B）；`whleague.win` 仍 **000**（无服务，符合前提）；`/api/health`、`/api/clubs`（3694B）、`/api/squads`（29670B）、`/api/players?view=initial`（25806B）、`/api/players/roster`（350268B）全 200；`/api/clubs/1` 与 `/api/clubs/1/standing` 匿名 401（符合裁决）；线上首页资产 `index-C6eShBli.js` + `index-CgbAjyeh.css` 与本地 `web/dist/assets/` 逐字一致；线上 JS 内域名只有 `guess.whleague.win` 与 `tour.whleague.win`。
- **未验证（须在面板/登录态补）**：① `/api/clubs/:id/standing` 端到端（需登录会话，匿名 401），本轮只验证到上游 URL 200 + 部署回显 `env.TOUR_API_BASE ("https://tour.whleague.win")`；② CF 分析里 whleague.win 的 530 是否归零，需按 24h 窗口在面板观察（本机无 CF 分析 API）。

**Task B：边缘 504 归因（结论 = 不需要改代码）**
CF 分析 24h 的两处 504 **都不是用户请求**，而是**边缘 Cache API 自身的操作记录**：
- `cache.whl-club.internal` 79 次：该 host 只由 `src/lib/guard.ts:158` 的 `const L2_ORIGIN = 'https://cache.whl-club.internal/'` 合成（`l2Key()` 用 `new Request(\`${L2_ORIGIN}${encodeURIComponent(key)}\`)`），无 route、无 DNS，客户端不可能访问；分析里的路径正是 `l2Key` 输出格式（`clubs:v1:clubs:standing:112172` 15 次、`players:v1:players:club_id=241&limit=100` 10 次、`clubs:v1:clubs:standing:66` 5 次、`clubs:v1:clubs:standing:131681` 3 次、`clubs:v1:clubs:list` 2 次）。
- `club.whleague.win` 30 次：同属一类，只是键用真实 URL —— `src/worker/routes/media.ts:43` / `:56` 用 `c.req.url` 当边缘缓存键，故它的 Cache API 操作落在 club host 上。这解释了 504 名单**按 host 精确二分**（club 侧清一色 `/api/media/team/<id>/<ts>.png`，零 `/api/clubs*`、零 `/api/players*`）——若真是用户请求超时，登录后必打的 standing 面不可能零 504。签名（空 UA、cache=miss/stale、origin=0）与同 zone 的 `tour.whleague.win` 同档，而后者已定性为边缘缓存自身行为、不改代码。
- 已排除「媒体文件缺失」：`/api/media/team/4/1788576995420.png` 与 `/api/media/team/20/1788577038398.png` 在两个 host 上都 200（671166 / 457017 字节，image/png）。
- **判定：不需要动 `src/lib/cache-policy.ts` 或 `cachedJson`。** standing 的 300s（`STANDING_TTL_MS`，`src/worker/routes/clubs.ts:490`）是全站最短 TTL，也是它在 `.internal` 操作里占多数的原因；5 分钟是排名产品语义，不是配置错。
- **登记两处潜伏风险（本轮不改）**：① 冷回填 `await l2Put(...)` 在响应关键路径上（`src/lib/guard.ts:248`），media 侧已挪进 `waitUntil`（`media.ts:56`）而 JSON 侧没有；② `l2Match` / `l2Put` / `caches.default.match` / R2 `get` / `arrayBuffer` 全无超时（try/catch 只吞 reject、不吞挂起），目前未观察到造成用户可见 504。

**踩坑**
- **直接部署 main 会造成生产事故**：main 比生产基线多 18 个提交（v4.0.0/v5.0.0/v5.0.1），而生产迁移只到 0031。`sqlDisplayName` / `rowDisplayName` 调用点 **32 处分布在 12 个文件**（`src/worker/contracts-import.ts`、`src/worker/bypass.ts`、`src/worker/growth.ts`、`src/worker/negotiations.ts`、`src/worker/routes/market.ts`、`src/worker/routes/players.ts`、`src/worker/routes/growth.ts`、`src/worker/routes/clubs.ts`、`src/worker/routes/squads.ts`、`src/worker/routes/registration.ts`、`src/worker/routes/admin/reviews.ts` + `src/core/player-name.ts` 本体），缺列会让球员库 / 球队页 / squads / market / growth 大面积 500。故本轮先 apply 0032/0033 再整条部署（用户裁决）。
- `wrangler d1 migrations apply --remote` 在非交互上下文会回显「Using fallback value in non-interactive context: yes」并继续，无需 `-y`；0032 报 `Executed 6 commands`（5 条 `ALTER TABLE ADD COLUMN` + 记账）、0033 报 `Executed 2 commands`（155.18ms）。apply 后实测：新增列 **5**、`idx_players_sort_name` 存在 **1**、`display_name` 非空 **0** / 总行 **18301**。
- 迁移 0033 的索引表达式含 **5 个不可见字符**（00ad 软连字符、0301 / 0308 组合记号），由 scripts 侧 `sqlFold()` 生成后落盘，**不得手改或重新格式化那一行**；另 SQLite **禁止索引表达式里出现 `.` 限定列名**（写 `players.display_name` 会报 `the "." operator prohibited in index expressions`）。
- 本机 `wrangler` 走 IPv6 会卡住，需 `NODE_OPTIONS=--dns-result-order=ipv4first`。

**待办**：① CF 分析按 24h 窗口确认 whleague.win 530 归零（需面板）；② ✅ **已做**（v6.0.0，2026-09-23）：生产数据落库已执行（46 条语句全过、`cache:epoch:public` 1→2），`/api/squads` 与 `/api/players` 回读已出显示名与球衣号；③ ✅ **已做**（tour 侧增量，2026-09-23）：赛事仓已部署（`tour.whleague.win` 当日 08:37Z / 08:47Z 两次 + tour 侧增量 的 13:02Z 一次，Version `9c51052f-…`），名册同步 cron 已实际开跑 —— 赛事库 `whl.player` 实测 570 行 / 570 行具号码（`COUNT(DISTINCT number) = 71`）、`id 20801 = Cristiano Ronaldo #7`、`200104 = Heung Min Son #7`，姓名已换成本仓显示名 ⇒ 镜像方向正确。**未跑 `dryRun=1` 核对**（cron 自行在整点执行，未经人工预演）。⚠️ **本轮已实证该 cron 的破坏力**：它按「姓名、号码一律以 club 为准」写库，`/api/squads` 一上线（Version `7a00c107`，2026-09-23T09:29:30Z）就在下一个整点把赛事库 `whl.player` 的 570 个号码刷成我方当时的 NULL 值 ⇒ 号码真源被迫改到本仓侧的 FC26 存档表（s901），详见v6.0.0 节。


## v6.0.0 · 显示名与球衣号落库——号码真源迁到 FC26 存档表（s901）+ D1 写通道整改（2026-09-23）

**状态**：2026-09-23 完成。**生产数据已落库**（46 条语句全部成功、公开缓存版本号 1 → 2），公开接口回读已验证；本轮**没有任何 `src/` 或 `web/src/` 代码改动** ⇒ 落库不经部署即已对用户生效。脚本（`scripts/player-names/`）与文档改动已推送（`3f33aab..d4dcf34`，2 个提交）并部署（Version `835031b5-1ddb-428e-9805-01ce3cc9a3c5`，2026-09-23T12:12:42Z，Source `wrangler`；线上资产与上一版逐字一致，wrangler 报 `No updated asset files to upload`），部署后已复读生产接口。

**缘起**：用户 m00294「显示名和球员号码这一块怎么做」。答复：表结构（迁移 0032 五列 + 0033 表达式索引）与代码（Version `7a00c107`，2026-09-23T09:29:30Z）都已上线，只差数据落库（生产 `display_name` / `first_name` / `number` 计数全 0）。随后用户 m00362「一次做完，提到的小改动也做了」授权整条链路（预检 → 落库 → 缓存失效 → 校验 → 文档/记忆收口），并要求给 `load.mjs` 加 `--purge`。

**范围与交付**
- **生产落库**：`scripts/player-names/load.mjs --remote --yes-prod --numbers --purge` 执行 46 条语句（`display_name.sql` 44 条 / `number.sql` 2 条），无重试、全过。
- **缓存失效**：`load.mjs` 新增 `--purge` —— `wrangler kv key get/put cache:epoch:public --binding SESSION_KV --remote`，读现值 +1（实测 1 → 2）。**这一步不是可选项**：脚本直写 D1 不走 HTTP，`src/worker/index.ts:25-42` 那套「写请求 + 响应 2xx + 路径命中 `WRITE_SCOPE_PREFIXES`」的 purge 中间件根本不触发，而 TTL 是 players 1h / roster 24h / clubs 24h（`src/lib/cache-policy.ts:15-19`，`/api/squads` 用 roster 档）⇒ 不 bump 版本号，公开读最长 24h 才看到新显示名。代际键里带版本号（`src/lib/guard.ts:105` 的 `cache:epoch:public`），bump 一次 L1 + L2 同时作废。
- **号码真源迁移**：`scripts/player-names/derive.mjs` 的球衣号来源由赛事库 `whl.player` 改为 FC26 存档表（见下），产出 `out/number.sql`（570 条）。
- **写通道整改**：`load.mjs` 由 `--file`（D1 异步 import 端点）改走 `--command`（同步 /query 端点）+ 注释行清洗 + 每条失败自动重试 3 次；`derive.mjs` 的 `BATCH` 由 1000 降到 400（每批约 22KB，要塞进 Windows 命令行）。
- **`scripts/player-names/README.md` 整篇重写**：数据源表加 s901、记「赛事系统 `whl.player` 不再是号码来源」、球衣号四级阶梯、生产落库计数与回读结果、`--purge` 存在理由、踩坑清单由两条扩到四条。

**缘起之下的关键转折（号码为什么换源）**：落库前的预检发现**赛事库 `whl.player` 的 570 个号码全空了**，`name` 还与本库 `players.name` **逐字相同 570/570**。定性：赛事仓 `worker/lib/clubRoster.ts`（v5.0.0 步骤 10）的文件头明写「对账语义：姓名、号码一律以 club 为准 → UPDATE」，触发源是赛事仓 `wrangler.jsonc:56-58` 的 `triggers.crons = ["0 * * * *"]`（每小时整点）。时间线闭合：`/api/squads` 系v5.0.0 步骤 9 新增、随v5.0.1 于 09:29:30Z 首次上线 ⇒ 下一个整点赛事侧 cron 拉到该端点，用我方当时的空号码覆盖了它原来的号码，同时把全名换成我方缩写名。**结论：号码不能再从赛事库派生**（那里已经没有真源，且将来每次同步都会以本仓为准再覆盖一次）。D1 时间点回读不可用（`wrangler d1 time-travel info` 能拿到 bookmark，但 REST `/query` 带 `bookmark` 被静默忽略），只能靠外部副本恢复。

**恢复源（号码真源）**：`E:/BaiduNetdiskDownload/FC Editor by decoruiz Alpha v21.5_2/player_tables/s901/splitted` —— 20 个 xlsx，一队一份，文件名 `<FC26 club_id> - <队名>.xlsx`，**表体只有两列且无表头**（第 0 列球衣号、第 1 列球员全名），mtime Sep 5 与赛事库 `player` 行 `created_at` 2026-09-05 吻合。实测 570 人 / 20 队 / 号码空行 0 / 队内重号 0；与赛事仓 Sep16 独立副本 `WHL-tournament-management-system/scripts/fc26-id-rekey/players-dump.json` 按姓名对齐 **570/570 姓名与号码完全一致**，且本库 20 个 `club_id` 的球员数与各队文件逐队相等 ⇒ 两边 `club_id` 同一空间、映射天然 1:1。

**技术路径**
- **① 认人（s901 行 → 本库 fc_id）**：`readS901()` 用 `XLSX.readFile` + `sheet_to_json(sheet, { header: 1, defval: null })`（`xlsx@^0.18.5` 已在 `package.json:24`）；目录不存在、文件名不合 `/^(\d+) - (.+)\.xlsx$/`、球衣号为空一律 `exit 2`。认人按**四级阶梯顺序**执行，每级只认 `hit.length === 1`（`claimed` Set 防重复占用）：逐字相同 → 归一化相同（`normalize()` = 小写 + NFD 去变音符号 + 非字母数字转空格 + 折叠空白）→ 同队同姓唯一（`lastWord()`）→ 队内唯一余量（两侧各剩 1 人）。实测 **逐字 565 / 同队同姓唯一 3 / 队内唯一余量 2 / 未匹配 0**，另逐队对账球员数，`clubCountMismatch = 0`。
- **② 5 例同人异名**（正是v4.0.0 记的那 5 个名称口径差，无新增意外）：club 243 `Cristhian Mosquera`#4 ↔「Mosquera」、club 449 `Fornals`#12 ↔「Pablo Fornals」、club 9 `Fernandez-Pardo`#27 ↔「Matias Fernandez-Pardo」（三例走同队同姓唯一）；club 243 `Son Heung Min`#7 ↔「Heung Min Son」、club 449 `Abde`#15 ↔「Abdessamad Ezzalzouli」（两例走队内唯一余量）。
- **③ 语句形状保持幂等**：`WITH v(fc,fn,ln,cn,dn) AS (VALUES …) UPDATE players SET first_name = COALESCE(v.fn, players.first_name), … display_name = COALESCE(v.dn, players.display_name) FROM v WHERE players.fc_id = v.fc` ⇒ 空值写 NULL 不覆盖已有值，整份可安全重跑（重试也安全）。`splitStatements()` 按单引号切（人名里的分号不会切断、`''` 转义安全）。
- **④ 写通道（本轮的坑）**：`--file` 走 D1 的**异步 import 端点**（wrangler 先 `POST .../import` 再轮询），对**合法** SQL 间歇性报假错 —— 已见 `X [ERROR] {"D1_RESET_DO":true}`、《SQL code did not contain a statement. [code: 7500]》、`syntax error` 且 offset 比文件本身还长、`X [ERROR] {` 截断；同一条语句隔 30 秒重跑就 `success:true / rows_written:400`，换成随机文件名、按 md5 去重与否都无关（wrangler 的 `File already uploaded` 是按内容 etag 去重，不是失败原因）。`WRANGLER_LOG_SANITIZE=false` 抓到的真实请求体证明请求侧完整无误。⇒ 弃用 `--file`，改走 `--command` 同步端点 + 失败重试 3 次（`sleep(2000)` 用 `Atomics.wait` 同步实现）+ `MAX_SQL_CHARS = 30_000` 上限保护。
- **⑤ `--command` 的 yargs 坑**：生成文件每条语句都带文件头注释 `-- 由 scripts/player-names/derive.mjs 生成，请勿手改。`，而 `--command` 的 SQL 以 `--` 开头时 wrangler 的 yargs 会把它当命令行选项，报 `Unknown arguments:  由 scripts/player-names/derive,  由 scripts/playerNames/derive` 并直接打印 help。⇒ `cleanForCommand(sql)` 整行删掉 `^[ \t]*--[^\n]*$` 的注释行（数据行都以 `(` 开头，不会误删）+ 归一化结尾分号。
- **⑥ 顺带修 `derive.mjs --refresh` 在本机崩溃**：`Error: spawnSync npx.cmd EINVAL`（errno -4071，Node v24.12.0），与v4.0.0 评审在 `load.mjs` 修掉的是同一类 bug（当时只修了 load.mjs）⇒ `remote()` 改用 `execFileSync(process.execPath, [WRANGLER, 'd1', 'execute', db, '--remote', '--json', '--command', sql], …)`，`WRANGLER = path.join(HERE, '..', '..', 'node_modules', 'wrangler', 'bin', 'wrangler.js')`，缺失 `exit 2`。
- **⑦ REMOTE 收缩**：删掉 `tour-players`（db `whl`）与 `team-map`（db `whl-auth`）两项，只剩 `players`（db `whl-club`，`SELECT fc_id, name, club_id FROM players ORDER BY fc_id`）。「赛事系统 `player.id` 就是本库 `fc_id`」这个原假设随覆盖事件作废。审计 CSV 表头 `tour_name,tour_number` → `s901_name,s901_number`。退出码改为「球衣号条数 ≠ s901 人数、或队内人数对不上、或有未匹配」⇒ `1`。

**裁决**
- 号码真源 = FC26 存档表 s901（本仓侧独立出处），**不再反读赛事库**；赛事库的号码自此只是下游镜像。
- 显示名口径不动（仍是 `commonname 原样 || 名+姓 || cards.csv || 空回落`），落库 SQL 的 COALESCE 语义不动。
- 写 D1 一律走 `--command`（同步 /query），`--file` 不再使用。
- 落库必须配 `--purge`（bump `cache:epoch:public`），因为它不经过 HTTP 写路径的 purge 中间件。

**分步**：本轮的产出集中在两个脚本 + 一次生产执行，按「预检 → 落库 → 校验」推进，未拆 commit（用户授权「一次做完」）。

**验收（实测）**
- 预检：`load.mjs --dry-run --numbers --purge` ⇒ `display_name.sql: 44 条语句，最大 22645 B` / `number.sql: 2 条语句，最大 7062 B` / `共 46 条语句，977642 B。未连库（--purge 一并跳过）`；只给 `--remote` ⇒ `拒绝执行：写生产必须同时给 --remote --yes-prod。`；`derive.mjs` 全绿退出码 0。
- 落库：`完成 46/46`（**无重试**）+ `公开缓存版本号 1 → 2（L1 + L2 一次作废）`，exit 0；KV 复核 `cache:epoch:public` = `2`。
- 生产计数：`total 18301 / display_name 17470 / first_name 17329 / last_name 17099 / common_name 2549 / number 570`。
- 点查 fc 20801 ⇒ `display_name 'Cristiano Ronaldo'`、`first_name 'C. Ronaldo'`、`last_name 'dos Santos Aveiro'`、`common_name 'Cristiano Ronaldo'`、`number '7'`；五例同人异名落库正确（200104 `Heung Min Son`#7、226456 `Pablo Fornals`#12、264432 `Abdessamad Ezzalzouli`#15、264846 `Mosquera`#4、276048 `Matias Fernandez-Pardo`#27）。
- **独立复算**（按行解析生成 SQL 的 VALUES、处理 `''` 转义）：17,470 数据行、非 NULL 为 fn 17,329 / ln 17,099 / cn 2,548 / dn 17,470、重复 fc 0、行长异常 0。号码侧 570/570 s901 行都能在 `number.sql` 里找到「同 club_id 且持有该号码」的人，异常 0。
- 公开回读：`GET https://club.whleague.win/api/squads` ⇒ 200 / 30,983 B，20 队 570 人、`number !== null` 者 **570**，抽样 `Cristiano Ronaldo`(20801, 7, 尤文图斯)、`Heung Min Son`(200104, 7, 皇家马德里)、`Johnny Cardoso`(259516, 14, 巴黎圣日耳曼)、`Matias Fernandez-Pardo`(276048, 27, 利物浦)；`GET /api/players?limit=2` ⇒ 200，行内含 `name:'Erling Haaland'`（显示名）与 `officialName:'E. Haaland'`（官方缩写名）⇒ 列表小字功能在生产有真值。
- **推送部署后复读**（Version `835031b5-1ddb-428e-9805-01ce3cc9a3c5`，2026-09-23T12:12:42Z）：`/api/health` 200、`/api/squads` 200（31,311 B，20 队 570 人、号码非空 **570**，`Cristiano Ronaldo`(20801,#7,尤文图斯) 与 `Heung Min Son`(200104,#7,皇家马德里) 抽查一致）、`/api/clubs` 200、`/api/players?limit=2` 显示名与 `officialName` 仍具值；线上首页资产 `index-C6eShBli.js` + `index-CgbAjyeh.css` 与本地 `web/dist/assets/` 逐字一致 ⇒ 本轮部署未改变任何用户可见代码。
- 回归：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **49 文件 / 667 例全绿，与v5.0.1 基线逐项一致**（本轮无 `src/` 与 `web/src/` 改动，一致性本身就是证据）。

**两处口径差（已核实无影响，写进 README）**
- `out/display-names.csv` 的 first_name / last_name 非空数（17,897 / 17,198）比落库多：这两列只有 CSV 审计快照在写，SQL 对「显示名取自 commonname」的行不发名/姓；且全仓没有任何代码读这两列（`grep -rn "first_name\|last_name" src/ web/src/` 只命中 `src/core/player-name.ts:5` 的注释）。
- `common_name` 落库 2,549 比 SQL 多 1 行：那一行库里本来就有值，`COALESCE(v.cn, players.common_name)` 按设计不覆盖。

**已知后果**
- **赛事库的号码会在下次同步后被改写一次**：赛事仓 cron（**已于tour 侧增量 开跑**，实测赛事库 `whl.player` 570/570 已具号码、姓名=本仓显示名）会拿 `/api/squads` 的显示名与号码覆盖 `whl.player`（方向正确，号码恢复为 s901 口径、姓名由缩写名变显示名），但这也意味着**本仓是唯一真源，赛事库任何本地改动都会被下一次整点覆写**。
- 831 人回落官方缩写名（字典 `nameid > 41,189` 的 FC26 后期补丁长尾），本轮未动。
- `data/tour-players.json` 缓存已被本轮 `--refresh` 覆盖成空号码版本，不能再当交叉校验源（号码校验源已换成 s901）。

**待办**：① ✅ **已做**：本轮脚本 + 文档改动已推送（`3f33aab..d4dcf34`）并部署（Version `835031b5-…`）；② CF 分析按 24h 窗口确认 whleague.win 530 归零（v5.0.1 遗留，需面板）；③ ✅ **已做**（tour 侧增量，2026-09-23）：赛事仓已部署（含v5.0.0 名册同步代码），整点 cron 已开跑并把本仓显示名与 s901 号码写回赛事库（`whl.player` 570/570 具号码）。
## tour 侧增量 · 赛事仓错误契约收口 + 账号投影对账（tour 单仓，不占本仓版本号；2026-09-23）

**状态**：2026-09-23 部署完成（Version `9c51052f-a50c-44c8-8078-b318fd7f226b`，2026-09-23T13:02:42Z，Source `wrangler`，`Total Upload: 582.96 KiB / gzip: 133.33 KiB`）。**本仓无任何代码改动**（本节是共享台账里的一条，赛事仓自身的权威文档是 `PRD.md` / `TECH_DESIGN.md`，后者已随本轮补 §4.2 与 §8）。赛事仓 2 个提交（`7f4d69a` 代码 + `952f470` 文档）**已 push**（`dee2292..952f470`），连同v5.0.0 的 4 个提交（`ffcbc40` / `aa74ab4` / `728f523` / `f91acc9`）一并补齐，赛事仓 `origin/main` = `952f470`（落后 0）。

**编号说明**：本轮是 **tour 单仓增量**（本仓无任何代码改动），因此**不占本仓版本号**；本文件正文与 `CHANGELOG.md` 一律称它「tour 侧增量」。当时沿用「全项目共享增量号」旧规则记账（该规则已于 2026-09-25 废止，见顶部对照表）：赛事仓那一轮代码注释原写「34」，而本仓同日的 34（apex 域名收口）与 35（显示名与球衣号落库）已被占用 ⇒ 当时回填为「36」，赛事仓 `worker/index.ts`、`worker/routes/oidc.ts`、`tests/oidc.test.ts` 共 6 处标签由 34 改 36。撞号成因：那轮代码写于本地 08:15–08:22Z，当时台账最大号还是 33。

**缘起（2026-09-23 线上 15 连发 500）**：账号真源收口到认证中心后，赛事库 `user` 表没有写入方，而 14 列外键仍指向 `user(id)`（`tactic.created_by` / `match_event.created_by` / `audit_log.actor_user_id` …）⇒ 新账号进站一写就 `FOREIGN KEY constraint failed`。同时 Hono 默认把未捕获异常压成 `text/plain` 的 `Internal Server Error`，前端 `src/api.ts` 的 `res.json()` 解析失败、只剩一句「请求失败（500）」，报错无明细，只能反查 D1 才定位到外键。

**交付（均赛事仓）**
- **① 错误文案收口**：`src/api.ts` 新增 `fallbackMessage(status)`（≥500「服务暂时不可用（N），请稍后重试」/ 404「内容不存在或已被删除」/ 401「登录已过期，请重新登录」/ 403「没有权限执行此操作」/ 其余「请求失败（N）」），并新增 `if (e instanceof TypeError) throw new ApiError("网络异常，请检查网络后重试", 0, "network")`（WebKit 报 `Load failed`、Chromium 报 `Failed to fetch`，原样抛会把英文糊上界面）；worker 侧统一 `{ error, message }` 形状（`worker/routes/portal.ts`「该比赛暂无战报（仅完赛场自动成文）」「该轮暂无综述」「轮次参数不合法」、`worker/routes/interact.ts`「比赛 id 不合法」、`worker/routes/admin/announcements.ts` 的 `bad_request` / `not_found` / `unauthorized` + 中文 message），19 个页面与组件消费。
- **② 500 兜底**：`worker/index.ts` 新增 `app.onError((err, c) => { console.error(...); return c.json({ error: "internal", message: "服务异常，请稍后重试" }, 500); })`；同文件 `scheduled` 在 `ctx.waitUntil(runRosterSync(env))` 之后加 `ctx.waitUntil(runAccountMirror(env))`。
- **③ 账号投影与定时对账**：新增 `worker/lib/accountMirror.ts`（`MIRROR_PASSWORD = "!oidc-no-password"` 哨兵口令；`mirrorAccountStmt` 是 `INSERT INTO user (id, name, password_hash, role, locked, created_at) VALUES (?, ?, ?, 'coach', ?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name, locked = excluded.locked, created_at = excluded.created_at`，**`role` 与 `password_hash` 绝不进 updater**；`runAccountMirror(env)` 对比 `AUTH_DB` 的 account 与本地 `user`，只补行与改名、不删行）；`worker/routes/oidc.ts` 的 callback 改为把账号投影与 `INSERT INTO oidc_session` 放同一批 `c.env.DB.batch([...])` 提交（否则症状是「登录一切正常，进站写存档或报分才撞外键 500」）。配 `scripts/oidc-user-mirror/20260923-backfill-user-13-17.sql`（幂等 `ON CONFLICT(id) DO NOTHING`，回填 user 13–17）。`tests/oidc.test.ts` 新增 3 例（登录回调投影账号 / 定时对账补行与改名且不删行 / 未捕获异常 500 回 JSON 且日志留方法与路径）。

**验收（赛事仓实测）**：`npm run typecheck` 全清；`npx vitest run` **15 文件 / 147 例通过 + 1 文件 7 例跳过**（`tests/admin.live.test.ts` 属基线；v5.0.0 评审后基线 15/144 ⇒ +3 例）；build 成功（`dist/assets/index-CR7ktr7d.js` 444.71 kB / gzip 144.17 kB、`index-C4fgwNax.css` 69.80 kB）；`npx wrangler d1 migrations list whl --remote` ⇒ `✅ No migrations to apply!`。部署后回读：`/api/health` 200、`/api/public/announcement` 200、`/api/public/weekly` 200（`weekStart 2026-09-21` / `played 7` / `goals 20`）；`/api/public/matches/999999/report` ⇒ 404 `{"error":"not_found","message":"该比赛暂无战报（仅完赛场自动成文）"}`、`/api/public/tournaments/999/round/999/1` ⇒ 404 `{"error":"not_found","message":"该轮暂无综述"}` ⇒ 新错误契约在线；线上 `assets/index-CR7ktr7d.js` 内含「服务暂时不可用」「登录已过期，请重新登录」「网络异常，请检查网络后重试」⇒ 新前端文案在线。

**名册同步已实际开跑（本轮顺带核实）**：赛事库 `whl.player` 实测 `{"total":570,"with_number":570,"distinct_num":71}`，`id 20801 = Cristiano Ronaldo / team 45 / #7`、`200104 = Heung Min Son / 243 / #7`、`259516 = Johnny Cardoso / 73 / #14`（**旧 id 241 / 243 已不存在** —— v5.0.0 rekey 后 `player.id` = FC26 playerid）⇒ 本仓显示名与 s901 号码已被赛事库拉回，镜像方向正确。赛事库 `user` 表 17 行，13–17 已由整点对账自行补齐（与回填 SQL 预期逐字一致），1–12 的 `role` 未被改动 ⇒ 回填 SQL **未执行**（已无操作对象，幂等留着当恢复路径）。

**踩坑**：① 门户路由挂在 `/api/public`（`worker/index.ts:32` 的 `app.route("/api/public", portalRoutes)`），**不是 `/api/portal`** —— 探 `/api/portal/*` 会落到无 message 的兜底 404，容易误判「新契约没上线」。② `wrangler deployments list` 列出的 id 是 **deployment id 不是 version id**，看版本要读 JSON 里 `versions[].version_id`。③ `wrangler deployments list --json` 显示赛事仓当日 **08:37:07Z（`71de6d01-…`）与 08:47:45Z（`49563d64-…`）已部署过两次** ⇒ v5.0.0 + 本轮代码在本地提交之前就已经上线（这正是 09:29Z 之后整点 cron 覆盖赛事库号码成立的前提）。

**待办**：① ~~赛事仓 6 个提交是否 push~~ ✅ 已做（2026-09-23 `dee2292..952f470`；**口径更新**：用户同日明确「部署推送都得一块啊」⇒ 此后「部署」即同时授权该仓 push，不再需要第二次指令）；② 赛事仓未提交残留 `.superpowers/` / `.zcodeignore` / `scripts/fc26-id-rekey/prod-snapshot-20260916.sql`（非本轮产物，未动）。


## v6.1.0 · 球队与俱乐部双向建档同步（tour + club 两仓，2026-09-23）

**状态**：**已收口上线**——两仓均已提交、推送并部署（本仓 4 提交 `be28524` / `ce49e77` / `8379508` / `f250c29`，`origin/main` = `f250c29`；赛事仓 4 提交 `ad80d75` / `588f384` / `1ab678a` / `5f07002`，该仓 `origin/main` = `5f07002`）。生产 Version 本仓 **`bd467125-2ccb-4516-86b4-f963bdc5fda6`**（2026-09-23T14:25:21Z，Source `wrangler`；线上首页资产 `index-CpdvAUf3.js` + `index-CgbAjyeh.css` 与本地 `web/dist/assets/` 逐字一致 ⇒ 对账页前端在线）、赛事仓 **`02590a8e-f314-4721-a823-147817a5ce17`**（2026-09-23T14:25:16Z）。两侧均已配 `TEAM_SYNC_SECRET`（`wrangler secret list` 实测；生产无签名探测两侧 `/api/internal/team-upsert` 都回 403 `bad_signature` ⇒ 密钥在位、fail-closed 生效，密钥缺失会回 503 故已排除「未配」）。

**缘起（用户 m00582 原话）**：「探索 club 平台新建俱乐部方式，与之保持一致并实现联动」；随后澄清（m00620 原话）：「联动指的是 tour 平台建立球队后同步 club 平台建立俱乐部，反之亦然」。**机制由用户裁决为「推送 + 对账兼底」**（实时 HMAC 推送 + 对账页兜底存量差异）。

**问题**：球队（`team.id`）与俱乐部（`clubs.id`）本来就是**同一个号**（游戏内球队编号，两库早前一起 rekey 过），但两边只能各建各的 —— 赛事系统建队不登记俱乐部；俱乐部平台建俱乐部又硬性要求「赛事系统里先有这支队」（否则 404「赛事系统里没有这支球队，请先在赛事系统建队」）。谁先建都得手工去另一侧补一次，漏补就出现「有队无俱乐部」或「有俱乐部无队」。

**边界调整（本增量最需要记住的一条）**：v5.0.0 定下「名册只拉不推」，理由写在赛事仓 `worker/lib/clubRoster.ts` 顶部（不必在俱乐部平台里放第二个系统的写入凭据）。本增量对**「球队建档」**这一个写动作破例放开对称推送，**名册仍一行都不推**。三条理由：① 建档是一次性事件不是持续数据流；② 两侧管理端都可能先发起，纯拉取要等 1 小时 cron，而「我刚建的队去哪了」是当场要答案的事；③ 赛事系统读不到俱乐部平台库（只有单向只读），反向拉不出「俱乐部有、赛事无」。赛事仓那段注释已原文保留并补上这次调整的声明。

**交付**
- **对称契约**：`POST /api/internal/team-upsert`，体 `{ id, name, operator? }`，语义是**幂等建档** —— 已有同 id 就 200 回 `{ created:false, nameDiffers }` 且**不覆写**，没有才建。两侧各一个入站端点；出站基址复用既有变量（赛事仓用 `CLUB_API_BASE`，本仓用 `TOUR_API_BASE`），共用一把 `TEAM_SYNC_SECRET`。
- **签名口径**：签名串 `` `POST|${path}|${ts}|${rawBody}` ``、头 `X-Timestamp` / `X-Sign`、HMAC-SHA256 小写 hex、时间窗 ±300s —— 与认证中心 `machine.ts`、本仓 `notify.ts` 完全一致，不另立一套。本仓 `src/worker/notify.ts` 原先私有的 `hmacHex` 抽到新的 `src/lib/hmac.ts` 共用。
- **fail-closed 与可用性优先的分界**：入站未配 `TEAM_SYNC_SECRET` → **503 拒绝**（写端点不能像 `src/lib/guard.ts` 的 `assertCronKey` 那样「没配就放行」）；出站未配或对方不可达 → **不阻断本地操作**，只把结果标失败并在管理端显示红字 + 「同步」重试按钮。
- **本仓（club）改动**：新增 `src/lib/hmac.ts`、`src/worker/tourClient.ts`（`pushTeamToTour`，永不抛错，失败给中文口径）、`src/worker/routes/internal.ts`（入站端点）、`src/worker/routes/admin/teamSync.ts`（`GET /api/admin/team-sync` 三段差异 + `POST /api/admin/team-sync/apply`，**每次重算 diff 再动手**，防照几分钟前的清单盲写）；`src/worker/routes/admin/clubs.ts` 把原 `POST /clubs` 核心抽成 `createClubFromTourTeam()`，`POST /clubs` 改为「赛事系统有 → 原逻辑；没有 → 先推建队，成功再本地建档；推送失败 → 502 且不建档」；`src/worker/env.ts` 加 `TEAM_SYNC_SECRET`；`src/worker/index.ts` 挂 `/api/internal`；**`src/lib/cache-policy.ts` 的 `WRITE_SCOPE_PREFIXES` 加 `/api/internal`**（否则建了俱乐部而公开目录最长陈旧 24h）。
- **赛事仓（tour）改动**：新增 `worker/lib/clubSync.ts`（出站 + 验签）、`worker/lib/teamBulk.ts`（「游戏球队 ID 队名」解析，`NAME_MAX = 40` / `BULK_MAX = 64`）、`worker/routes/internal.ts`；`worker/routes/admin/teams.ts` 建队/批量建队改「ID + 队名」并推送（队名上限 32 → 40 对齐俱乐部侧 `clubs.name`），新增 `POST /:id/sync-club`；`worker/routes/admin/tournaments.ts` 批量报名同样改「ID + 队名」、**改为按 id 认队**（原先按名字），新增 `nameMismatch` 报告；前端 `src/pages/AdminTeams.tsx`（游戏球队 ID 输入 + EA 目录软校验 + 同步按钮/失败红字）、`src/pages/TournamentManage.tsx`；新增 `shared/fc26Teams.json`（由本仓 `web/assets/ref/team.json` 复制，696 条）+ `shared/fc26Teams.ts`（`fc26TeamName` / `isKnownFc26Team`）。
- **对账兜底放本仓**（同时读得到两个库，diff 零成本）：`web/src/pages/admin/ClubsPage.tsx` 新增「球队同步对账」卡片，三段 = 只有赛事有（补建俱乐部）/ 只有俱乐部有（推给赛事）/ 两边名字不同（**只报不改**）。

**验收（实测）**
- 本仓 `npm run typecheck` 全清（三个 tsconfig）；`npx vitest run` **50 文件 / 698 例全通过**（含新增 `tests/team-sync.test.ts` 26 例）。
- 赛事仓 `npm run typecheck` 全清；`npx vitest run` **16 文件 204 例通过 + 1 文件 7 例跳过**（含新增 `tests/clubTeamSync.test.ts` 57 例）。
- **跨仓签名金标准**（两仓各一份，逐字同值）：`GOLDEN_SECRET = "increment-37-golden-secret"` / `GOLDEN_TS = 1767225600` / `GOLDEN_RAW = '{"id":700,"name":"Arsenal","operator":1}'` / `GOLDEN_HEX = "1437a305e893ae6c65364c50cc953a178e1edfa38f2f2040ae961966db065d30"`。hex 是用 `node:crypto` 独立算出的**死值**（不是用被测代码算的），两侧任一方偷改算法/路径/签名串立刻红；两边还各有「入站接受对面那份金标准签名」的用例，证明常量真的互通。
- **真实风险已测出并留痕**（三条）：① **从本仓发起时先推、后本地建档，推送不可撤销** —— 推送成功而本地名字撞车 409 时，赛事系统那支队撤不回来，只能靠对账页的「只有赛事有」列出来处理（`tests/team-sync.test.ts` 的「真实风险」describe 钉住了这条可见性）；② **认证中心 `club_id` 已被别的球队占用**（`club_taken` 400）不阻断建档，`authLinked=false`、俱乐部行照落，管理端可点「重新登记」补；③ **赛事仓 `UNIQUE(org_id, name)`**：入站建档前先单查名字占用并 409 点名「队名「X」已被球队 #N 占用」（原先 catch 里回的是「球队 ID #N 已被占用」，会把俱乐部平台的操作员带偏）。

**明确不做**：改名不联动（只在对账页显示 `nameDiffers`）；删队不联动（本仓没有删除端点）；球员名册仍严格只拉；报名、赛果、账目一律不动；不做无人值守的批量建档任务。

**部署前置**：两侧各 `wrangler secret put TEAM_SYNC_SECRET`（**同值**）。只配一侧的结果是那侧入站 503、出站报「未配置」——不会静默半通。

**待办**：① ~~两仓提交~~ ✅ 已做（本仓 `f250c29`、赛事仓 `5f07002`，两仓工作区干净）；② ~~部署 + 配 `TEAM_SYNC_SECRET`~~ ✅ 已做（2026-09-23 两侧同值配置 + 两仓部署，版本号见本节状态行）；③ **未验证**：部署后实测一条 —— 赛事仓建队 → 本仓 `/api/admin/team-sync` 无差异；本仓建俱乐部（赛事仓无此队）→ 赛事仓 `/api/admin/teams` 能看到该队（两条都需两侧管理端登录态，CLI 拿不到会话，未做）；「两侧密钥同值」也只能靠一次零写 upsert 探测证实（生产写动作，未授权不做）。


## v6.1.1 · Sentry 错误追踪接入（club 试点；2026-09-25）

**状态**：**2026-09-25 已上线**（Version **`b05e86db-…`**，10:24:56Z，Workers Builds 自动部署）。提交三枚：`b859314`（代码 9 文件）→ `6ff6d3e`（文档）→ `a502043`（前端 DSN）。生产 `SENTRY_DSN` 已配（Source `Secret Change`，Version `6066268f-…`，10:01:17Z）；Sentry 账号已建（**EU 区** org，DSN host `ingest.de.sentry.io`，6 项目）；前端 DSN 已填并实测 @sentry/react 进包 gzip 增量 **32.92 KB**（149,563 → 182,479 B，~35KB 硬线内贴线过）；上线回读 `/api/health` 200、`POST /api/cron/sentry-probe` 无 key 403（该路由只在 v6.1.1 代码 ⇒ 新代码生效）、线上首页资产 `index-DwvQl1O1.js` 与本地 dist 逐字一致。**待**：带生产 CRON_KEY 打 probe 在控制台见事件、Crons 页确认 `club-settle-tick` monitor（首个 `*/5` 整点自动创建）。**本仓首个第三方 SaaS 运行时依赖**。判级 patch：观测设施、无用户可见能力。

**缘起**：2026-09-25 脑暴成熟技术方案可用性（结论见记忆 `chart-and-workflow-feasibility.md`），用户拍板「前后端都接（errors-only）、还没有账号、四仓都接入」。定位：2026-09-21 D1 配额事故当时只能靠 cron 日志逐条翻，Sentry 让同类异常主动推送带堆栈。

**交付**
- `wrangler.jsonc`：`compatibility_flags: ["nodejs_compat"]`（SDK 依赖 AsyncLocalStorage；compatibility_date 2025-09-01 已满足硬前提）+ `version_metadata` 绑定（release 自动 = 部署版本 ID，零维护）。
- `src/worker/env.ts`：`SENTRY_DSN?` / `SENTRY_ENVIRONMENT?`（未配 = SDK 不初始化，完全旁路）+ `CF_VERSION_METADATA?`。
- `src/worker/index.ts`：`sentry(app, (env) => ({...}))` 中间件挂在一切中间件与路由之前（`tracesSampleRate: 0` ⇒ errors-only）；`scheduled` 以 `Object.assign(app, { scheduled })` **先挂再插桩**（withSentry 插桩时检查属性存在），cron 从 `ctx.waitUntil` 改为 **`await`**（包装器只 await 函数体本体，waitUntil 里的拒绝躲过捕获也躲过 flush）+ `withMonitor('club-settle-tick')`（Crons check-in：漏跑/超时可见）；新增 `POST /api/cron/sentry-probe`（assertCronKey 守卫，故意抛非 HttpError 的上线验证通道）。既有 `app.onError` 与报错 JSON 形状一字未动。
- `web/src/lib/sentry.ts` + `main.tsx`：`@sentry/react` errors-only eager init（不引 replay/ErrorBoundary），DSN 空串 = 未接入。
- `tests/sentry.test.ts` 3 例（旁路 / 守卫 403 / 探针 500 形状）。

**实现期核实的机制（推广 tour / auth / guess 时照此）**
- `withSentry(optionsFn, handler)` **原地改写** handler 的 fetch/scheduled/email/queue/tail 并返回原对象；`sentry(app, opts)` 返回 MiddlewareHandler 需 `app.use` 挂载，内部对 app 调 withSentry。
- 初始化逐请求发生（`getFinalOptions(optionsCallback(env), env)`）⇒ DSN 后配即生效；过滤用 SDK 默认 `defaultShouldHandleError`：`error.status` 在 300–499 排除（HttpError 业务错误天然不上报），其余全收；敏感字段走内置 denylist。
- wrapped fetch 每请求在 executionCtx 上登记一个 flush drain ⇒ 测试里显式传假 ctx 且精确计数的用例会 +1（`tests/media.test.ts` 放宽为 ≥1 并注明）。
- **前端 DSN 空串时 rollup 把整个 SDK 当死代码摇掉** ⇒ bundle 零增量（同 hash 实测）；填 DSN 那天须实测增量（硬线 ~35KB gzip，超线回退懒加载）。

**评审修掉**：cron 手动 `captureException` 与 `instrumentScheduled` 包装器的自动捕获**必然重复**（每次失败两条同指纹事件，白耗免费档 5k errors/月）——删手动层，只留包装器。

**验收（实测）**：`npm run typecheck` 三份全清；`npx vitest run` **51 文件 / 727 例全绿**（基线 50/724）；`npm run build` 成功，主 bundle `index-BqdBJFJR.js` 477,874 B / gzip 149,563 B **与改动前逐字节同 hash**；`npm run test:e2e` **11/11**（④ 首跑失败系 dev 冷启动偶发超时，复跑两次全过）；`npx wrangler deploy --dry-run` worker 打包通过且 `CF_VERSION_METADATA` 绑定被识别（纯本地构建校验，无部署）。

**四仓蓝图**（约定全文见记忆 `sentry-four-repo-conventions.md`）：一个 Sentry org、6 项目（`whl-{club,tour}-{worker,web}` + `whl-auth-worker` + `whl-guess-worker`；guess 前端无构建不接）；包版本四仓对齐 v11；monitor slug `<repo>-<task>`；nodejs_compat 各仓自加自验；**配额已核对（2026-09-25 官方文档）**：errors 5k/月 = org 级共享池（项目数不限，6 项目共用，防单项目吃光用 per-project rate limit + spike protection 默认开）；免费档全 org 只含 **1 个 cron monitor**（check-in 次数不占 errors 额度、速率 6 check-ins/分钟/monitor 绰绰有余）⇒ **蓝图订正：只留 `club-settle-tick` 挂 withMonitor**，tour/auth/guess 的 cron 在各自 catch 里显式 `captureException`（升付费档再逐个补 monitor）。顺序 tour（同形态复用 + 名册同步/账号镜像的 cron 吞错是最大收益点）→ auth（HTML 错误页保持、无前端 SDK）→ guess（裸 Worker 用 withSentry 包 default export、两 cron 按 `event.cron` 分支）；每仓动工前各自立计划等指令。

**待办**：① 用户注册 Sentry 并建项目给 DSN；② `wrangler secret put SENTRY_DSN` + push + probe 回读（逐项授权）；③ 填 DSN 后重测前端 bundle；④ 免费档额度核对（errors org 级？crons 含否？）。

## v6.2.0 · 球员页展示层改版（六维图 · 队徽 · 术语 · 状态词 · 左栏五态骨架；2026-09-25）

**状态**：代码完成、本地全绿，**已 push 并随 CF 自动部署上线**（本次 push 前的线上 Version `fefd7366-1ebc-48c2-8d5a-2c455868afeb`，2026-09-26T02:31:00Z 已含本版；收口时误记为「未 push 未部署」，2026-09-26 订正）。判级 minor：展示层改版、有用户可见变化；纯前端 + 注释，零迁移、零后端行为变化。原型对照屏（用户已确认）：`player-attrs-v4.html` / `player-side-v5.html`（brainstorm 4466）。

**缘起**：v6.3.0 报价子系统开工前的展示层先行——属性页签头部一直有块空区，六维雷达却占着左栏一整块卡；术语「挂牌板 / 挂牌单」与状态词「正常 / 无归属」两套旧口径收口，给 v6.3.0 的报价按钮矩阵腾出干净地基。

**交付**
- `web/src/pages/Player.tsx`：① `AttrRadar` 压成 **232×156 光图**（viewBox 232×156 / R=48，无卡框无 legend），**轴标签改三字母 + 数值**（`tspan.radar-axis-key` + `tspan.radar-axis-val`）；雷达从左栏 `.radar-card` 移入**属性页签头部右格**，`AttrSheet` 头部改两栏（左 = 标题/位置/角色，右 = 队徽 96px + 12px + 雷达），花式行与属性卡网格保持整宽。② 左栏五态骨架组件 `SideOps`：本队未挂牌 = 报价设置（转会名单 seg / 最低报价输入 + 区间位 / 非卖品 seg，全部禁用）+ 续约/挂牌/解约 + 「我收到的报价」入口；本队挂牌中 = 「转会区 · 本队挂牌中」信息卡（类型/要价/最高出价 + 去转会区/下架 + 「挂牌期间无任何操作」）；别队真人 = 报价/激活；非卖品 = 报价禁用 + 「此球员为非卖品！」；CPU 队/自由身 = 海捞签入。**控件一律禁用，真实数据与动作接线在 v6.3.0**（「非卖品」字段后端还没有，D 态运行时暂不可达）。③ 状态词两表合一：`ref.ts` 的 `STATUS_LABEL`（正常/无归属）删除，统一用 `players-library.ts` 那套（在队/自由身）。④ 队徽与 CPU 判据来自公开 `GET /api/clubs`（`ClubSummary.isCpu`/`logoKey`，与球队页共用 `qk.clubsList` 缓存键，服务端 24h scope 缓存；仅对有归属球员的详情启用）。
- `web/src/styles.css`：删 `.radar-card` / `.radar-card .attr-radar` / `.radar-card .attr-radar-svg` / `.attr-radar` / `.radar-legend` 四条族；`.attr-radar-svg` 改 232px 自适应；新增 `.attr-head` 两栏 grid（≤760px 单列堆叠）、`.radar-axis-key`/`.radar-axis-val`、左栏骨架一族 `.side-*`。
- 术语改名：「挂牌板 / 挂牌单」→「转会区」——界面文案 1 处（`MarketBoardPage.tsx` 的 `<h3>`）+ 注释 6 处（`MarketBoardPage.tsx:1-2`、`queries.ts:84`、`market.ts:1/:82/:255`、`activations.ts:137`）；页面大标题「转会市场」按裁决不动。**全仓 `src/`+`web/src` 已无「挂牌板/挂牌单」**。
- **转会窗门控（用户追加裁决）**：① 五态骨架接公开 `GET /api/seasons/current` 的 `window.status`（新 `useSeasonsCurrent`，`staleTime` 60s），关窗时左栏顶部出「转会窗未开放，转会相关操作暂不可用」提示条——后端**零改动**（挂牌/出价/续约/解约/海捞六类写操作本就有 409 `no_window` 守卫；管理端「开新窗 / 关窗 / 强制关窗」UI 也在 v2.x 已上线，本增量只是把状态同步给球员页）。② **改号也归转会窗管**（用户补令「包括改号也应该在转会期内」）：`POST /api/club/players/:id/number` 加 `getOpenWindow` 守卫（关窗 409 `no_window`，唯一一处后端行为变化）；球员页合同页签关窗时号码编辑入口收起改只读 + 「转会窗未开放，改号要等开窗」提示。测试：既有两个改号用例补开窗种子，新增关窗 409 用例。
- `package.json` 版本 6.1.1 → 6.2.0。

**实测与验收**：typecheck 三份全清；vitest **51 文件 / 728 例全绿**（基线 727，+1 关窗 409 用例）；build 成功（主 bundle gzip 183.15 KB，较 v6.1.1 +0.7 KB）；e2e **11/11**（两轮）。浏览器手测（playwright-core + 本机 Chrome，会话种子复用 e2e 做法，夹具用本地 D1 临时翻转、测后即还原）：A/B/C/CPU-E/自由身 E 五态截图落 `scratch/manual-*.png`，逐态断言期望文本全中 + 侧栏按钮全禁用 + `.radar-card`/`.radar-legend` 计数 0 + 队徽 96px + 375 窄屏零溢出（首测报的 23px 溢出是 resize 不刷新的瞬态假象，fresh load `scrollWidth=375`）；窗关/窗开两态翻转实测提示条与改号入口同步（关窗 409 `no_window` + 提示条 + 号码只读，开窗全数回归）。

**遗留与边界**：D 态（非卖品）后端无字段、运行时不可达，v6.3.0 接线时自动生效；`PlayerDetail.club` 不含 `logoKey`，队徽图 key 借公开球队列表取（自由身无队徽、与列表/详情同色哈希块兜底）；本地夹具两处陈旧已顺手修（TOUR_DB `team` 缺 `logo_key` 列已补；`.wrangler` 本地 D1 缺的 0029/0034/0035/0036 索引已补打）——均只动本地 `.wrangler/state`，不涉生产。v6.3.0 开工时：删禁用态、接真实报价端点、D 态判据接上。

## v6.3.0 · 报价 / 议价子系统（2026-09-26）

**状态**：代码完成、本地全绿，**已 push 并随 CF 自动部署上线**（本次 push 前的线上 Version `fefd7366-1ebc-48c2-8d5a-2c455868afeb`，2026-09-26T02:31:00Z；迁移 `0037` 亦已 apply 到生产——2026-09-26 实测 `migrations list --remote` 待应用项只剩 `0039`。收口时误记为「未 push、0037 未 apply」，同日订正）。判级 minor：新子系统、有用户可见能力。设计定稿：记忆 `design-v6.3.0-offer-negotiation.md`（用户逐节裁决），实施计划 `plan-v6.3.0-offer-subsystem.md`。

**裁决要点**：① 允许多队同时对一球员报价，partial unique 只拦同买方重复；② **同意即挂牌，成交要等过户确认**（用户裁决 2026-09-25：一份报价被同意 = 球员自动挂牌 + 该买方价锁成领先出价，其余 pending 单转 expired 并释放冻结，其买方收「球员已被卖家挂牌」通知）；③ 报价设置三字段互斥（进名单必给最低报价、置非卖品自动拒既有 pending）；④ 报价即冻结（上限 1.5×违约金，与挂牌同源）；⑤ 名单球员收到报价立即自动应答（达线 auto_accept、低于 auto_reject），无名单走人工谈判。

**交付**
- 迁移 `0037_offers.sql`：players 三列 + offers / offer_events 两表 + partial unique `idx_offers_active_pair` + 触发器 `fund_holds_offer_guard`（与 0005 逐字同形，`WHL_OFFER_REJECT_CLOSED/AMOUNT/FUNDS`）。
- `src/core/offer-rules.ts`（纯逻辑）+ `src/worker/offers.ts`（编排：placeOffer / counterOffer / acceptOffer·acceptOfferCore·fulfillAcceptedOffer / rejectOffer / withdrawOffer / expireStaleOffers（含 accepted 无挂牌孤儿单自愈）/ setOfferSettings）+ `src/worker/routes/offers.ts`（7 端点，全部 `requireCoach('club.squad.manage')` + `getBoundClub`，写端点 `assertTradable`）。
- 关键并发设计：占用批（单守卫 UPDATE pending→accepted）+ 履约批（全语句以 `status='accepted' AND listing_id IS NULL` 为守卫、INSERT listings 条件化 + `last_insert_rowid()` 陈值防护），**players UPDATE 必须排在 INSERT listings 之后**（同批内守卫要求 status='normal'，先改后查必然 0 行——node:sqlite 最小复现定位）；买方接受卖方抬价后的还价先补足冻结（触发器只放行 pending，必须在占用批之前）。
- 挂载与缓存：`index.ts` 挂 `/api/offers`；`cache-policy.ts` 的 `WRITE_SCOPE_PREFIXES` 加 `/api/offers` 与 `/api/players`；`market-settle.ts` 的 `settleOverdue` 开头先跑 `expireStaleOffers`（cron / 窗开关 / 读路径全覆盖）。
- 通知 8 模板 + 前端 `/offers` 页（顶栏入口）+ 球员页左栏 `SideOps` 五态接线（拆出 `web/src/pages/player/SideOps.tsx`；草稿 useEffect 只随 `player.id` 重置——保存后数据刷新窗口内不覆盖用户操作）；球员详情响应加 `transferListed / minOfferPrice / notForSale`。
- **随批独立线**：迁移 `0038` 两条排序索引（growth_tier / future_star）+ 筛选侧同源化（`COALESCE(col,0) = ?`，一条索引同时收排序与筛选；测试新增 seek 断言）。

**评审修掉**（code-review 2026-09-26）：🔴 触发器兜底裸错未映射（market 有 `WHL_BID_REJECT_*` 同形 catch 而 offers 漏）→ `mapOfferTriggerError` 映射为可读 4xx + partial unique 撞车 409；🟡 `isMyTurn` / `OFFER_FINAL_STATUSES` / `OFFER_ERROR_CODES` / `runOfferExpiry` 四个零引用导出 → 删；🟡 `/offers` 页 `club?.isCoach` 要等 `/me/club` 回来、加载帧误显「只对教练开放」→ 改用 useAuth 同步角色；🟡 徽章/按钮/通知的「成交」措辞 → 统一「已挂牌 / 同意挂牌 / 自动同意（成交等过户确认）」；🟢 非卖品拒绝通知 amount 空时文案破相；🟢 兄弟单「已挂牌」通知误发给历史 expired 单买方 → 只通知本次转 expired 的；🟢 测试 16 处 `SqlParam` 类型错误（上轮收口漏测 tests tsconfig）。

**实测与验收**：typecheck 三份全清；vitest **52 文件 / 762 例全绿**（v6.2.0 基线 51/728；新增 `tests/offers.test.ts` 26 例，变异验证三件套——删严格抬高 / 删 partial unique / 删触发器各定向变红）；build 成功（主 bundle `index-DFG2gxUk.js` 584.84 KB / gzip 185.35 KB，较 v6.2.0 +2.2 KB）；e2e **11/11**；双会话浏览器手测全链路 PASS（报价 → 收件 → 同意 → 挂牌 B 态 → 非卖品 D 态 → 海捞 E 态 → offer-settings 保存与清回），截图落 `scratch/manual-v63-*.png`；迁移 0037/0038 已在本地 D1 apply。

**遗留与边界**：迁移 0037/0038 生产 apply 与 push 均等用户指令（0037 先 apply 再部署——`transfer_listed` 等三列未就位时详情端点会 500，同 v5.0.1 教训）；本地 dev 库有手测脏数据（球员状态 / 合同 / 账本 / offers / listings 残留），已登记不进提交；海捞池 `LIMIT 300` 契约改造另立增量（用户裁决）。

## v6.3.1 · 财政域留痕补齐与一笔线上订正（2026-09-26）

**状态**：代码完成、本地全绿，**已 push 并随 CF 自动部署上线**（与 v6.3.2 同轮，Version `70ce7423-a61b-44ca-bc1e-b6c58be99370`，2026-09-26T08:26:51Z）；**生产库已订正**（2026-09-26 执行 `scripts/prod-20260926-rollback-stadium-expand/`）。判级 patch：无新能力、无迁移、不改响应契约，只补审计留痕与一次数据订正。

**缘起**：用户令（2026-09-26）「检查财政项目审计留痕，并回滚此 stadium_expand」。生产普查结论（报告落 `scripts/ledger-audit/`）：账本只保证钱对，不保证人认领——除自动奖金（`prize` 98+5 笔）与自动主场收入（`revenue` 55+3 笔）外，生产上唯一一笔支出是慕尼黑1860（club 33）的球场扩建 −0.50M，而 `audit_log` 里**零财政类留痕**，操作人只能靠相邻的 `club_bind actor=13 @2026-09-21T07:38:28.546Z` 反推。

**裁决要点**（用户经 AskUserQuestion 选定）：① 留痕补到「**人类触发**的财政写入」这一档——球场三端点 + 冠名解约 + 审核附加费 + 关窗批汇总；自动路径（比赛日收入 / 逐场奖金）不补 actor，登记为「接受设计，ref 锚回 match/window 可重建」。② 那笔 −0.50M 按**补偿分录**订正：保留原流水（账本只增，删行会破坏 `balance_after` 链），新增一条 `manual_adjust` 指回原流水。被否的两案：新增 `stadium_expand_refund` kind（要改前端标签表）、删原行重算余额链。

**交付**
- 留痕补齐（四处，全部与账本同批 `db.batch`）：`src/worker/stadium-ops.ts` 三函数各加必填末参 `actor`，写 `stadium_expand`（`:141`）/ `stadium_upgrade`（`:206`）/ `facility_upgrade`（`:278`），`target_type='stadium'`，`before` 为改动前三列、`after` 为新值 + `seats`/`cost`/`creditUsed`/`cash`/`refund`；`src/worker/naming-ops.ts` 的 `terminateNaming(env, clubId, actor)` 写 `naming_terminate`（`:215`，赔款 0 也留痕）；`src/worker/bypass.ts` 的 `chargeBypassFee` 加第 7 参 `actor` + 手写条件 INSERT `bypass_fee`（`:83`）；`src/worker/window-machine.ts` 的 `window_close` 审计 `after` 加 `payroll` / `home` 两个汇总键。路由 `src/worker/routes/clubs.ts` 四处自助端点传 `user.id`。
- **手写审计的唯一例外**（`bypass_fee`）：`createAuditStatement` 表达不了 `WHERE`，而该审计必须与账本自己的幂等闸（同 kind + ref_type + ref_id 是否已有流水）及批内余额 / 状态守卫**逐字一致**，否则审核重放或并发动用余额时会留下「钱没扣、审计说扣了」的失实行 ⇒ 审计排在账本**之前**评估同一份库存状态，守卫取末条 `transfers` UPDATE 的 `meta.changes`。
- 同源锁 `tests/ledger-audit-lock.test.ts`（5 例）：静态扫 `src/**` 强制「白名单外凡含 `ledgerMovement(` 的文件必须含审计能力」「白名单文件必须仍在写账本（防豁免区腐烂）」「`INSERT INTO audit_log` 只许 `lib/audit.ts` 与 `worker/bypass.ts`」「四个自助端点必须传 `user.id`」「`window_close` 必须带 `payroll` / `home` 汇总」。
- 报告与工件：`scripts/ledger-audit/README.md`（普查表 + 白名单理由 + 已知次级缺陷 + 生产实证 + 权威锚点）与 `coverage.sql`（10 条只读复核，S3 为 `Σbalance − Σamount = 0` 守恒硬断言）；`scripts/prod-20260926-rollback-stadium-expand/`（`01-precheck` / `02-rollback` / `03-verify` / `99-rollback` / README）。
- 文档：`TECH_DESIGN.md` 新增 **§17.5 财政域留痕覆盖**（三档判据 + 手写例外 + 同源锁 + 次级缺陷）；`scripts/README.md` 加 `ledger-audit/` 与 `prod-20260926-*` 两处索引；`CHANGELOG.md` 记 v6.3.1；`package.json` 6.3.0 → 6.3.1。

**实测与验收**：typecheck 三份全清；vitest **53 文件 / 767 例全绿**（v6.3.0 基线 52/762；新增锁测试 5 例，另有 stadium-ops / naming-ops / window-machine / bypass-routes 四处的留痕行为断言：端点 actor=1、赔款 0 也留痕、`window_close.after` 汇总与逐 kind 流水对账、审核通过留一条而驳回零留痕）；build 成功（主 bundle `index-D8FGDNfM.js` 584.84 KB / gzip 186.22 KB；hash 随 `__APP_VERSION__` 注入的版本号变化，字节数不变）。

**生产执行（2026-09-26，用户授权）**：`01-precheck.sql` 只读快照（162 笔 / 16 户 / 余额合计 715.56；`audit_log` 96 行无财政类）→ `02-rollback.sql` 经 `--file` 单事务执行，`changes=4` / `last_row_id=163` → `03-verify.sql` 十列全中：club 33 容量 **12000**、建设券 **0**、余额 **56.51**、`manual_adjust` **1** 条、原 `stadium_expand` **仍在**、**守恒 `drift = 0`**、流水 **163** 笔（`prize` 103 / `revenue` 58）。新增补偿流水 id=163（`manual_adjust` +0.5，memo「回滚 2026-09-21 球场扩建（原流水 id=141…）」，`balance_after=56.51`）。**不可逆影响面为空**：该队历史最大上座 **10140** < 原容量 12000，扩建从未影响过任何一场的上座与收入，故不追溯重算 `match_attendance` / `revenue`。**不 bump `cache:epoch:public`**：`capacity` 与账本都不在任何 `cachedJson` 公开端点的响应里（clubs 目录/列表/详情/排名、`squads`、players 均不含）。

**遗留与边界**：① cron 触发的审计 `actor` 仍为 NULL（`settleOverdue` 的 `actor = opts.actor ?? null`）或 0（自动赛果确认），本次未修——「无人可归因」是事实，判据是 action 名是否属 cron 专属集合（登记在 `scripts/ledger-audit/README.md` §5-1）；② ~~push 与部署等用户指令（push 到 main 即触发 CF 自动部署）~~ → **已于 2026-09-26 与 v6.3.2 同轮 push 并部署**（Version `70ce7423`）。

## v6.3.2 · 审计来源通道（`origin`）与 actor 契约收口（2026-09-26）

**状态**：代码完成、本地全绿，**已 push 并随 CF 自动部署上线**（Version `70ce7423-a61b-44ca-bc1e-b6c58be99370`，2026-09-26T08:26:51Z）；**生产库：迁移 `0039` 已 apply，历史行 `origin` 回填未执行**（回填工件已就绪，只跑过只读预检）。判级 patch：无新能力、响应契约只增字段与可选过滤参数；**含迁移 `0039`**（加列 + 索引），故部署有顺序约束。

**缘起**：v6.3.1 补齐了「钱动了，谁认领」的人类留痕，但普查暴露两件事：① cron / 惰性结算触发的审计 `actor` 是 NULL 或 0，「无人可归因」与「忘了传 actor」在日志里长得一样（即 v6.3.1 的遗留项 ①）；② `actor` 只能回答「谁做的」，回答不了「**哪条入口**触发的」——同一笔惰性结算，可能是管理员关窗顺手跑的，也可能是某个用户 GET 列表顺手跑的。用户裁决：给 `audit_log` 加 `origin` 列正面回答通道。

**裁决要点**（用户经 AskUserQuestion 选定：②(a) + ①）
- ① **`actor` 契约统一为「人类行为人 id」**：机器行为一律 NULL，`0` 哨兵退役（自动赛果确认 `src/worker/results.ts` 与认证中心全端登出 `src/worker/routes/auth.ts` 原写 0，现写 NULL；`result_confirmations.confirmed_by` 新行写 NULL）。不记 `triggered_by`（触发者 ≠ 行为人，YAGNI），不用负数哨兵（与「不伪造 actor」的立场冲突）。
- ②(a) **新增 `origin` 列**：`'user' | 'cron_tick' | 'lazy_settle' | 'backchannel' | 'machine'`。规则是「**origin 描述哪条入口触发的，不描述谁做的**」⇒ 关窗时管理员触发的惰性结算记 `'user'`（手上就有管理员 actor，v6.3.1 已有 actor 语义，不新造 `'window_close'` 值）；业务 GET 顺手结算记 `'lazy_settle'` 且 **actor 保持 NULL**（不把惰性结算记到触发用户头上）。
- **TS 层必填、DB 层可空**：`AuditEntry.origin` 必填（新增审计点漏写 `origin` 编译不过，这正是「机械补齐约 60 处」的驱动力）；列本身可空——NULL = 迁移前的历史行 / 未知。**不要**改成 `NOT NULL` 再回填假值。

**交付**
- 迁移 `src/db/migrations/0039_audit_origin.sql`：`ALTER TABLE audit_log ADD COLUMN origin TEXT` + `CREATE INDEX idx_audit_log_origin ON audit_log (origin, id DESC)`；`tests/d1.ts` 的 `MIGRATION_FILES` 追加 `0039`（39 个）。
- 底座 `src/lib/audit.ts`：导出 `AuditOrigin` 五值联合类型；`AuditEntry.origin` 必填；INSERT 列序改为 `(actor, action, target_type, target_id, origin, before, after, at)`；头注释写死契约。
- **全部审计写入点声明通道**（约 60 处 / 22 文件）：管理端 / 教练自助 / 玩家操作 ⇒ `user`；`runSettleTick`（cron 与 `POST /api/cron/tick` 共用）与 `autoConfirmResults` ⇒ `cron_tick`；市场 / 报价 / 谈判 GET 顺手结算 ⇒ `lazy_settle`；认证中心全端登出 ⇒ `backchannel`；内部机器通道建队（`src/worker/routes/internal.ts`）⇒ `machine`。共享 helper 一律**穿参**不硬编码：`settleOverdue` / `settleListingForReview` / `expireStaleOffers` / `finalizeOffer` / `rejectOfferCore` / `confirmResult` / `completeTransfer` / `completeTermination` / `rejectTransfer` / `healSettlement` / `createBypassTransfer` / `createClubFromTourTeam`。两处手写 SQL（`src/lib/audit.ts`、`src/worker/bypass.ts` 的 `chargeBypassFee`）列清单同步加 `origin`。
- 读侧与前端：`GET /api/admin/audit-log` 返回 `origin` 并新增 `?origin=` 精确过滤（与既有 `?action=` 前缀过滤并列，AND 语义）；`web/src/lib/api.ts` 的 `AuditEntryRow` 加 `origin: string | null`；`web/src/pages/admin/SystemPage.tsx` 加「来源」下拉 + `AUDIT_ORIGIN_LABELS` 五值中文标签，操作者单元格改为「操作者 · 来源」（NULL 显示「—（历史行）」，`actor === 0` 仍兼容显示「系统」）。
- 同源锁 `tests/ledger-audit-lock.test.ts` 扩 4 例：`src/**` 内 `actor: 0` 哨兵绝迹（正则前后收紧，避开 `factor: 0.85`）、两处手写 `INSERT INTO audit_log` 的列清单必须含 `origin`（tsc 管不到手写 SQL）、`AuditOrigin` 五值在场、四个机器常量确实在 `src/lib/audit.ts` 之外被用上。
- 顺带（用户插入的 UI 请求）：市场板与谈判页的「位置 · CA · PA」行改为「位置 · 年龄 岁 · CA · PA」并去掉 CA/PA 文字标签（`web/src/pages/market/MarketBoardPage.tsx`、`web/src/pages/Negotiations.tsx`，写法对齐球员页的 `{age} 岁`）。
- 文档：`TECH_DESIGN.md` 新增 **§17.6 actor / origin 契约**（两列分工表 + 五值判据 + 部署顺序硬约束），§17.5 的「已知次级缺陷」标为已修；`scripts/ledger-audit/README.md` 覆盖表加 origin 列、§5-1 标已修、§6 补二次普查快照；`coverage.sql` 加 S11 / S12 两条 origin 查询；`scripts/README.md` 加工件索引；`CHANGELOG.md` 记 v6.3.2；`package.json` 6.3.1 → 6.3.2。

**生产只读预检（2026-09-26，`Rows written = 0`）**：`audit_log` 共 **100 行 / max_id 100**，分布 `result_confirm 74（actor=0）` / `auth_login 15` / `auth_backchannel_logout 3（actor=0）` / `season_bind_tournament 3` / `club_bind 3` / `auth_logout 1` / `season_create 1`；**财政类审计仍 0 条**（v6.3.1 的三处人类留痕此后未产生过数据）。回填工件 `scripts/prod-20260926-audit-origin-backfill/`（`01-precheck` / `02-backfill` / `03-verify` / `99-rollback` / README）按四条规则给出期望：`lazy_settle 0` / `cron_tick 74` / `backchannel 3` / `user 23`，合计 100 行、**回填后无 NULL 残留**；第 ④ 条（`actor IS NOT NULL ⇒ user`）的理由是旧代码**只有**机器路径写 `actor = 0`，没有任何机器路径会传非空 actor。

**实测与验收**：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **53 文件 / 772 例全绿**（v6.3.1 基线 53/767，新增 5 = 同源锁 +4、admin-system +1）；全新内存库跑全部 39 个迁移，`audit_log` 末列为 `origin:TEXT`、`idx_audit_log_origin (origin, id DESC)` 在场；`npm run build` 成功（主 bundle `index-Dx2i3s22.js` 584.87 KB / gzip 186.23 KB，hash 随 `__APP_VERSION__` 注入的版本号变化）。**`npm run db:migrate:local` 未跑成**：本地 `.wrangler/state/v3/d1` 被在跑的 dev server（workerd）占用，且该库处于「schema 已在、`d1_migrations` 为空」的陈旧态（报 `table players already exists`），与本次改动无关 ⇒ 0039 的干净落地改由两条路证明：① 全新内存库跑全部迁移（`tests/d1.ts` 的 `applyMigrations` 就是这条路）；② `npx wrangler d1 migrations apply whl-club --local --persist-to scratch/d1-check` —— 39/39 全 ✅，随后查得 `audit_log` 末列为 `origin:TEXT`、索引 SQL 为 `CREATE INDEX idx_audit_log_origin ON audit_log (origin, id DESC)`。

**上线（2026-09-26 已部署，Version `70ce7423-a61b-44ca-bc1e-b6c58be99370`，08:26:51Z）**：**部署顺序硬约束**——代码引用 `origin` 列，而 CF Workers Builds 只跑 `vite build && wrangler deploy`（**无迁移步骤**）⇒ **先 apply 迁移、再 push**。本轮按此执行：① `npx wrangler d1 migrations list whl-club --remote` 实测待应用项只有 `0039_audit_origin.sql`；② `npm run db:migrate:remote` 报 `Executed 3 commands in 2.13ms`、`0039_audit_origin.sql ✅`；③ 生产只读回读 `audit_log` 末列 `origin:TEXT`、`idx_audit_log_origin (origin, id DESC)` 在场、`COUNT(*) = 100` 且 `origin IS NULL = 100`（历史行待回填）；④ `git push origin main`（`eb7adb7..1f6ea16`）；⑤ 线上首页资产由 `index-Ccub4jvf.js` 变为 `index-Dx2i3s22.js`（= 本地 dist 产物）⇒ 部署落地。

**历史行 `origin` 回填（2026-09-26 已执行，用户授权「做历史origin回填」）**：回填前复跑只读预检，工件假设仍成立（`total = 100` / `max_id = 100` / `origin IS NULL = 100` / `origin IS NOT NULL = 0` / `id > 100` 的 NULL 行 0 条 ⇒ 迁移与新代码上线后尚无新审计行写入，`99-rollback.sql` 的 `id <= 100` 边界仍准确）。执行 `02-backfill.sql`（`--yes` 非交互）报 `Total queries executed = 4`、`Rows written = 200`、`sql_duration_ms 4.10`、`changed_db true`；`03-verify.sql` 只读验收**逐项与期望一致**：`total 100` / `null_origin 0` / `user 23` / `cron_tick 74` / `backchannel 3` / `lazy_settle 0` / `machine 0` / `other 0`，反例 `bad1`–`bad4` 全 0。回填后分布：`cron_tick·result_confirm·actor=0` 74（2026-09-20T05:45:06.359Z → 2026-09-25T13:15:37.697Z）、`backchannel·auth_backchannel_logout·actor=0` 3、`user` 23（`auth_login` 15 / `season_bind_tournament` 3 / `club_bind` 3 / `auth_logout` 1 / `season_create` 1）。**刻意未做**：`actor = 0` 的历史哨兵保持原样。**未执行回滚**（不需要）。

## v6.4.0 · 报价设置解耦 + 激活通知证据制 + 竞价截止绝对时刻化（2026-09-26）

**状态**：**已上线（2026-09-26，Version `2c4a81e6-953b-489a-8f54-d36b8982d21c`，11:28:01Z，Workers Builds 自动部署）**——迁移 `0040` / `0041` 已于 push 前 apply 到生产（`Executed 2 commands`；只读核验 listing 新列 2 / player 新列 1 / 触发器 1 全在场），push `6dc0eb5..5d5beb6`（5 个提交）约一分钟后自动部署；上线回读 health / players / market / clubs / squads 全 200，线上首页资产 `index-C68fzOUs.js` 与本地 dist 逐字一致。判级 minor：新增用户可见能力（证据制举报、设置解耦、出价途径）+ 两份迁移。提交五枚：`cbca904`（改动 A）/ `fd4d441`（改动 B+3）/ `8d9ddd3`（改动 4）/ `377ce21`（改动 5+6+7）/ docs 本枚。逐 commit 走过 code-review。

**缘起与裁决**（计划期三轮定稿，裁决原话见 CHANGELOG 同名节）：四项既定整改（A 截止绝对时刻化 / B 报价设置与转会名单解耦 / 3 文案 / 4 激活证据制）+ 三项 UI 改动（5 当前最高带队名 / 6 球员页挂牌出价途径 / 7 右栏默认属性 + 队徽去圆）。计划期完成 D1 性能账（新增读面 ≈ 0）与基线重核（v6.2.0–v6.3.2 已上线、迁移编号顺延 0040/0041、审计 origin 必填）。

**交付**（明细见 CHANGELOG）
- **A**：迁移 0040（listings.`deadline_at` + `activation_proof` + 触发器 `fund_holds_bid_deadline_guard`）；出价落库绝对截止（普通推进带过线守卫）；读路径与惰性结算两级判定（列优先，存量 NULL 回落实时算）。
- **B+3**：迁移 0041（players.`offer_auto`）；`autoRespondKind` 重写（低于线一律 auto_reject 与开关无关；达线且开关开才 auto_accept）；`setOfferSettings` 解耦（线/开关不必进名单，进名单必填线，非卖品压掉线与开关）；SideOps 设置面板常显线与开关；文案去「（成交等过户确认）」与「转会名单」字样。
- **4**：`POST /api/media/activation`（R2 写端点，教练鉴权，5MB 图片）；激活必附 QQ 截图（`listings.activation_proof`）；站内信五模板；举报端点（仅被激活方，建 `activation_report` 核查任务，**不冻结匹配窗、不自动改数据**）；管理端队列分流渲染 + `/resolve` 收口。
- **5+6+7**：列表聚合带 `highestBidder`；`player_id` 过滤参数 + `usePlayerListing`；`MarketBidForm` 共享组件；SideOps「外队挂牌中」分支（修真缺陷：别队挂牌球员此前落 C 态暴露必 4xx 的报价/激活按钮）+ B 态举报入口；右栏默认「属性」页签；`TeamLogo` circle prop（Clubs 列表保留圆形）。

**实测与验收**：typecheck 三份全清；vitest **53 文件 / 779 例全绿**（基线 53/772）；build 成功（`index-C68fzOUs.js` 592.10 KB / gzip 188.26 KB）；e2e **11/11**。D1 新增读面 ≈ 0（列表聚合 +1 条分块查询 ≤90、player_id 过滤零新增形状、举报/上传各 1–2 行写）。

**上线执行（用户指令「上线」）**：按硬约束执行——① `wrangler d1 migrations list --remote` 确认待应用仅 0040/0041 → ② `npm run db:migrate:remote` 报 `Executed 2 commands in 1.39ms`、两条 ✅ → ③ 只读核验 `pragma_table_info` 新列 2+1、触发器 1 全在场 → ④ `git push origin main`（`6dc0eb5..5d5beb6`）→ ⑤ 约 1 分钟后 Workers Builds 出 Version `2c4a81e6-…`（11:28:01Z），回读 health / players / market / clubs / squads 全 200、线上首页资产 `index-C68fzOUs.js` 与本地 dist 逐字一致。

## v6.4.1 · 筛选侧同源化——等值键按排序口径分写法（2026-09-26）

**状态**：代码完成、本地全绿后，**已于 2026-09-26 随 v6.5.0 的推送上线**（push `e95122c..a8bb833`，CF Version `3bea29d7-4cca-403e-b0b1-34ddeae0154a`，2026-09-26T12:45:07Z；收口时误记为「未 push 未部署」，2026-09-27 订正）。纯代码改动，**零迁移、零生产写**。判级 patch：修正 batch 6 引入的条件性回归，不改用户可见行为（结果集逐格相同，仅执行计划与读量变化）。

**缘起**：batch 6（迁移 `0038`）把筛选侧无条件改成与排序表达式同源（`COALESCE(col, 0) = ?`），当次只量了 `sort=growth_tier&growth_tier=3` 一格（18,302 → 1）就把「同源」当成无条件更优。用户要求按最坏情况复核（原话：「`agent_tier` 每个窗口都会重随，总有不是全 2 的时候；`marketvalue` 也会有赋值和改动，重新评估」「测试的时候要以最坏的情况做打算，底线思维」「任何测试都是这样」），复核推翻了原结论。

**裁决（按最坏情况取写法）**
- **区间键一律同源**（`SEARCH … (<expr> op ?)`，命中越少越省），并加 `AND col IS NOT NULL` 守卫 —— `COALESCE` 会把「没录过」算成 0，不加守卫 `market_value<=500` 会把全 NULL 的 18,301 行都算命中。
- **等值键分排序口径**：筛选键 ≠ 排序键 → 同源（`SEARCH (<expr>=?)`，读量 = 命中行数）；筛选键 = 排序键 → **裸列**（`SCAN USING INDEX` 顺索引早停，上界 1 × 表）—— 同源在此时落 `+TEMP B-TREE` 把整个同值组读完再排，上界 **2 × 表**（实测 `growth_tier=1` 36,602、`is_future_star=0` 36,395）。
- 逐格看有 2 格同源更省（`foot=0` 8,877、`growth_tier=3` 1），但那是「命中组小」的运气，值域会变（`agent_tier` 每窗重随、`market_value` 会有赋值与改动）⇒ 按上界取裸列。

**交付**
- `src/worker/routes/players.ts`：`RANGE_PARAMS` 每条加 `src`（同源表达式）+ 区间循环改写；新增 `eqFilter(col, key, value, sortKey)` 与 `parseSortKey(c)`；`growable` / `foot` / `growth_tier` / `is_future_star` 改走 `eqFilter`（`china_plan` 保持裸列）；`countPlayers` 传 `'id'`（COUNT 无 ORDER BY ⇒ 等值键一律同源）。
- `tests/players-sort-indexes.test.ts`：新增 describe「筛选侧与排序表达式索引同源（v6.4.1）」= 5 条区间 SEARCH 锁 + 4 条同键等值「写裸列且不得 TEMP B-TREE」+ 异键同源 SEARCH 锁 + 区间守卫文本锁 + NULL 身价端到端语义锁（自建 3 行夹具）；同时删掉 batch 6 已被设计反转的旧断言。
- `scripts/d1-read-audit/probe-samesource.mjs`（新，只读证据生成器）；`scripts/d1-read-audit/README.md` 追加第八节（机制四条 + 24 行实测矩阵 + 裁决依据 + 净效果逐键 + 语义守卫 + 测试锁 + 复现命令），§5.5 三处订正（两行「已收」数字标为**带条件**、batch 6「配方」补修正）。
- 记忆目录：`d1-index-eval-worstcase.md`（六轴清单 + 机制 + 实测矩阵 + 生产分布快照）、`testing-worstcase-principle.md`（按测试类型的最坏情况口径 + 铁律）。

**实测与验收**：`npm run typecheck` 三份全清；`npx vitest run` **53 文件 / 789 例全绿**（v6.4.0 基线 53/779，净 +10 = 新增 12 − 删掉 2）；变异验证两处 —— `eqFilter` 同键分支失效 ⇒ **恰好 4 例红**、区间守卫删掉 ⇒ **恰好 2 例红**（均非空转）。生产只读复测（管理通道）24 格逐格与 README §8 一致；净效果：`ca>=100` 18,301→**1**、`prestige>=5` 18,301→**15**、`base_ca>=100` 18,301→**1**、`is_future_star=1`+`sort=id` 924→**21**、`growth_tier=1`+同键排序 36,602→**21**、`foot=1`+同键排序 27,726→**21**。

**部署（2026-09-26 已执行）**：无迁移、无生产写 ⇒ push 即上线（CF 自动部署，Version `3bea29d7-4cca-403e-b0b1-34ddeae0154a`）。部署后按 README §6 口径重跑 `scripts/measure-d1-reads.mjs` 更新 `measurements-after.json`；口径订正见 README §8（SQL 抓自本地源码、执行在生产 D1，所以部署前后读数应当一致）。

## v6.5.0 · 球员「标记」属性（🔴🟡🟢）+ 队徽方框修复（2026-09-26）

**状态**：**已上线（2026-09-26，用户指令「推送」）**——迁移 `0042` 已于 push 前 apply 到生产（`Executed 2 commands in 47.58ms` ✅；只读核验索引 SQL 与本地逐字一致）；push `e95122c..a8bb833`（5 个提交 = v6.4.1 的 `f768a01` + 文案 `18f37c8` + v6.5.0 三枚）约 1 分钟后 Workers Builds 自动部署 Version **`3bea29d7-4cca-403e-b0b1-34ddeae0154a`**（12:45:07Z）；上线回读 health / `?marker=ge90` / `sort=marker` / 组合筛选排序 / clubs / squads 全 200，生产列表实测出 `"marker":"ge90"`；线上首页资产 `index-BdMUWht2.js` 与本地 dist 逐字一致（首次比对不一致是因为本地 dist 构建于 bump 版本号之前——`__APP_VERSION__` 注入不同，重构建后一致）。判级 minor：新增用户可见能力（标记列/筛选/排序/球员卡徽标）+ 迁移 `0042`。提交 `0221e29` + `f0e959f`，前者后走过 code-review。

**缘起与裁决**：用户脑暴提出把注册合规的三档限制映射为 🔴🟡🟢 标记展示到球员列表与面板，并探查「能否实时计算而非落库」。三个裁决点（AskUserQuestion + 追加消息）：① **阈值沿用 squad-rules 现行三档**（🔴 ge90=初始CA≥90 / 🟡 ge87=87-89 / 🟢 growth=＜87 且 PA≥87 且可成长；用户最初口径 ≥87/84-86/＜84&PA≥84 与实现不一致，经确认按实现为准）；② **要筛选+排序** ⇒ 后端 CASE 表达式（不落库）+ 迁移 0042 表达式索引随本批建（用户「要随本批建立索引」）；③ 属性名就叫「**标记**」；面板侧标记放**球员卡右上**（用户中途改定）。**实时计算结论成立**：标记是 `COALESCE(base_ca, ca)` + `pa` + `growable` 的纯函数，前端列表响应本就带回全部原料，展示层零存储；只有筛选/排序需要 SQL 表达式与索引。

**交付**（提交 `0221e29` + `f0e959f`，前者后走过 code-review）
- `src/core/squad-rules.ts`：`PlayerMarker` 三值类型 + `MARKER_WEIGHT`（🔴3→🟡2→🟢1→无标记0）+ `markerOf()` 纯函数 + `markerWeightSql(qualified)`（查询侧限定名 / 索引侧非限定名——SQLite 禁止索引表达式里的限定列名，0038 已踩过）；判定与 `checkSquad` 三档计数同口径。
- 迁移 `0042_players_marker_index.sql`：`idx_players_sort_marker` 权重 CASE 表达式索引（尾列带 id 供 keyset 游标）；回滚 `DROP INDEX idx_players_sort_marker`。
- `src/worker/routes/players.ts`：排序键 `marker`（权重 keyset）；筛选 `?marker=ge90,ge87` 逗号多值 → 权重表达式 `IN (…)`（标记是派生值没有裸列，不走 `eqFilter` 双写法）；列表响应 `marker`（JS 侧 `markerOf` 现算，与 view 口径无关）+ 详情响应 `marker`（`PLAYER_DETAIL_COLUMNS` 加 `base_ca`）；`SORT_KEY_NAMES` 29 → 30。
- 前端：`players-library.ts` 加「标记」可选列（`MARKER_EMOJI`/`MARKER_LABEL`）+ 筛选状态 + URL 互转 + 摘要条 chip；`PlayersLibrary.tsx` 列渲染（**不落三档整格空置**，不出「—」）；`FilterPanel.tsx` 「标记」下拉；`Player.tsx` 球员卡右上徽标（悬停出全称，不落档不显示）。
- **队徽方框修复（`f0e959f`）**：v6.4.0 改动 7 把 `border-radius:50%` 抽进 `.team-logo-round` 后，`.team-logo` 常驻的 `1px var(--border)` 在方形徽上显形成方框（圆角时代边框贴圆走所以隐形）；边框跟着圆角搬进 `.team-logo-round`，球队列表圆形徽外观不变。

**实测与验收**：typecheck 三份全清；vitest **53 文件 / 803 例全绿**（v6.4.1 基线 53/789，净 +14 = markerOf 边界 5 + 路由 4 + 同源锁/EXPLAIN 3 + 前端夹具补字段；`INDEXED_SORTS` 19 条）；build 成功；e2e **11/11**（首轮 ④ 抖动为 dev server 冷启动，复跑两轮全过）；本地 D1 已跑 0042（`--local --file`），`/api/players?marker=ge90` 冒烟出 `marker:"ge90"`。**评审发现（定性可接受）**：`sort=marker&marker=ge90` 同键组合落 `TEMP B-TREE FOR ORDER BY`——被排序的只是等值命中组（🔴 组受每队 1 名约束全联盟 ≤20 人、🟡≤~80、🟢≤~120），代价可忽略；标记无裸列，v6.4.1 的裸列写法不适用，EXPLAIN 锁只锁 `sort=marker` 纯排序与 `marker=…` 纯筛选（异键）两形状。

**部署边界（等指令）**：先 apply `0042`（≈18,301 行写，占日配额 18.3%）→ push（CF 自动部署）；部署后量 `marker` 筛选/排序读数落 `measurements-after.json`。

## v6.6.0 · 球员库按角色筛选（五槽 OR，不建索引）（2026-09-26）

**状态**：本地完成（typecheck / vitest / 变异验证全过）后，随 v6.6.1 的推送于 **2026-09-27 一起上线**（push `49e6802..6925cbd`，同一 Version `1f5498c5-569e-41e9-8544-7901c1beae65`；收口时记为「未 push 未部署」，同日订正）。**零迁移、零生产写**。判级 minor：新增用户可见能力（角色筛选下拉 / `?role=` 参数 / 摘要 chip），不改既有结果集。

**缘起与裁决**：用户脑暴提出「球员库按角色筛选」。口径三点：① `+`（1-49）与 `++`（101-149）是同一角色的两档，但**筛选时当两个独立值、互不命中**（照 PlayStyle 银/金裁决），不做家族合并；② **任一槽命中即算**（RoleID1-5 五槽 OR，槽位与档位无对应关系，不能像 ps 那样按槽段切分）；③ 角色下拉放在「更多筛选」的 PlayStyle 旁，分 `角色 +` / `角色 ++` 两段。

用户随后下指令「先做索引批」⇒ 原计划走**路线 A**（5 条部分表达式索引 + `sort=id` 惰性 UNION 驱动，配方见计划 §6.7）。动工前把路线 A 钉死，三条实测把它否掉：

1. **§6.7 的驱动形状带其它筛选会静默漏行**：形状把「其它筛选」留在外层 WHERE、内层 UNION 带 `LIMIT ?`，内层先按 id 截断到前 N 条、外层再筛 ⇒ 只返回「前 N 条里恰好也满足其它筛选」的人，且 `nextCursor` 落在错的 id 上，翻页会跳过角色命中集里第 N 条之后又满足其它筛选的人。**只在「角色是唯一筛选」时正确**。
2. **唯一正确的变体（筛选 + 游标全量下推进 5 支分支）在带 `ct.*` / 非索引筛选时计划退化**：本地真引擎 `EXPLAIN QUERY PLAN` 实测 —— 加 `ct.wage > 0` 后优化器改从 `ct` 驱动（`SCAN ct` + 每支 `USE TEMP B-TREE FOR ORDER BY`）；加非索引 json 筛选后第 1 支落 `SCAN p`。只有「角色唯一筛选」与「纯游标推进」两种情形保持惰性（`SEARCH … USING COVERING INDEX idx_p_prole1..5` + `MERGE (UNION ALL)`，无临时排序）。
3. **即便形状成立，收益方向也反了**：生产只读实测（`role=11`，2,772 人持有）—— §6.7 驱动形状 **21,626 行/次**（生产未建配套索引，内层 5 支各扫一遍全表），五槽 OR 形态靠 `ORDER BY players.id ASC LIMIT 21` **早停只读 188 行/次**。驱动要先花 33,742 行写建 5 条部分索引，才在**稀有角色**上换成「几十行/次」；常见角色反而慢两个数量级。

**裁决 = 路线 C**：纯五槽 OR 普通表达式谓词，不建索引、不做迁移、不消耗 33,742 行写配额（当日账号池余量 81,001 行）。计划 §6.5 原本就建议 C；索引批登记为「**已量化、待配额**」的独立候选（`scripts/d1-read-audit/README.md` §5.3），需要时按计划 §6.7 配方单独成批。

**交付**
- `src/core/fc26.ts`：角色常量与纯函数（`ROLE_SLOT_COUNT` / `ROLE_SLOT_KEYS` / `ROLE_BASE_MAX` / `ROLE_PLUS_BASE` / `ROLE_PLUS_MIN` / `ROLE_PLUS_MAX` / `isRoleId` / `isRolePlusId` / `ROLE_FILTER_MAX_ITEMS`），紧挨 PS 块、照其惯例；**不硬编码 49 项清单**，改由测试对齐 `role.json`。
- `src/worker/routes/players.ts`：`buildPlayerFilters` 加 role 分支（逗号多值 → 去重去 0 → 空 400 / >100 项 400 / 非 `isRoleId` 400 → 五槽 OR，每槽 `json_extract(players.game_attrs, '$.RoleIDn') IN (…)`，args 铺 5 份）；`countPlayers` 自动获得（同一个 `buildPlayerFilters`）。**不动** `ATTR_KEYS`、`players-sort.ts` 白名单、`buildPlayerFilters` 返回形状。
- 前端：`players-library.ts`（`Filters.roles` + `EMPTY_FILTERS.roles` + URL 互转 + 摘要 chip 一条「角色：…」，不拆两段）；`FilterPanel.tsx`（`ROLE_ITEMS` 取 `roleById` 里 `id > 0`，按 `isRolePlusId` 分两段、段内按名字首段位置码分组，与 PlayStyle 下拉并列）；`PlayersLibrary.tsx`（`toggleRole` 照抄 `togglePs`）；`styles.css` 的 `.lib-adv-ps` 改 `flex` + `wrap`（两个下拉并列，放不下换行）。**不加角色列**（`autoColsFor` / `COL_DEFS` 不动）；`ref.ts` 无需改动。
- `tests/players-library.test.ts`：新增 describe「角色筛选（v6.6.0）」7 例 —— 五槽任一命中 / `+` 与 `++` 互不命中 / 槽里脏值 999 与无属性行不误命中 / 与位置叠加是 AND 且计数端点同源 / 参数校验（空·`abc`·0·100·150·7.5·>100 项）/ `isRoleId`·`isRolePlusId` 边界 / `role.json` 对齐（base 1-49、plus 101-149、`id+100` 逐条成对、剥尾缀后名字逐条一致）。
- `scripts/d1-read-audit/probe-role-filter.mjs`（新，只读证据生成器）+ `scripts/d1-read-audit/README.md` §3 / §5.2 / §5.3 / §5.5 订正与新增第九节。

**明确不做**：不做 role 排序（RoleID 数值序无业务含义，要手写权重 `CASE` 并先定语义）；不加角色列；不做 `+`/`++` 家族合并；不动 `ATTR_KEYS` 与 `players-sort.ts` 白名单。

**实测与验收**：`npm run typecheck` 三份全清；`npx vitest run` **53 文件 / 810 例全绿**（v6.5.0 基线 53/803，净 +7 = 新增角色 7 例）；build 成功；e2e **11/11**。变异验证两处 —— role 分支砍成一槽（`ROLE_SLOT_KEYS.slice(0, 1)`）⇒ **3 例红**；值清单改成家族匹配（`IN (n, n+100)`）⇒ **4 例红**；还原后 `diff` 与改前逐字一致。生产只读实测（管理通道，零写）：五槽占用 RoleID1 **18,301** / RoleID2 **9,670** / RoleID3 **4,850** / RoleID4 **881** / RoleID5 **40**；95 个合法值持有中（98 − 3 个 0 持有），46 个持有 <21 人（单页取不满）。角色唯一筛选首屏（`sort=id`、LIMIT 21）行读：持有 1 / 5 人 **18,301**、24 人 **4,455**、130 人 **2,623**、490 人 **873**、2,772 人 **188**；COUNT 恒 ≈18,301。⇒ 常见角色已满足 §5.4 的 ≤1,000 行验收线（靠 `ORDER BY id` 早停），稀有值 >1,000 的逐条进豁免清单。

**部署边界（等指令）**：无迁移、无生产写 ⇒ 直接 push 即可（CF 自动部署）；部署后按 README §6 口径重跑 `scripts/measure-d1-reads.mjs` 补 role 形状到 `measurements-after.json`。

## v6.6.1 · 排序索引 batch 7（`china_plan` / `agent_tier` / `growth_gap` 两个口径）+ 成长空间筛选同源（2026-09-26）

**状态**：**已 push 并随 CF 自动部署上线**（2026-09-27；push `49e6802..6925cbd`，Version `1f5498c5-569e-41e9-8544-7901c1beae65`，Created `2026-09-27T08:11:24Z`）。迁移 `0043` 先于 2026-09-26 apply 到生产（用户放行当日写额度）。判级 patch：结果集逐格不变，只改执行计划与读量，另加 4 条索引。

**缘起与裁决**：`scripts/d1-read-audit/README.md` §5.3 的候选清单还剩 4 个可建索引的键（`growth_gap` / `china_plan` / `agent_tier` / `fc_id`）。用户裁决（原话）「现在是半夜，写额度可以尽可能全用」⇒ 不再受「自留 ≤6 万行/日」约束，按当日写额度排满 **4 条**（4 × 18,301 = 73,204；5 条必超）。选键依据都从当前代码抄：`src/core/players-sort.ts:12-43` 的 `SORT_KEY_NAMES` 里仍未建索引的可建键 = `china_plan` / `agent_tier` / `fc_id` / `growth_gap` / `influence`；四个前端可点表头列（`web/src/lib/players-library.ts:313` growth_gap / `:317` china_plan / `:318` agent_tier / `:321` fc_id）里取前三个。

- **`fc_id` 顺延**：`sqlite_autoindex_players_2` 已让筛选侧 seek，只差排序侧，价值最低。
- **`growth_gap` 两个口径同轮建**：迁移 `0036` 的注释已定下规矩 —— 只建默认视图那条，`view=initial` 仍整表扫（37,635 行/次），等于「同一列维护两条索引的一半工作却只覆盖一半场景」。
- **明确排除**：`influence`（排序表达式是运行时参数化的 `influenceExpr(coefs)`，系数取自库里的 `influence_coef_growable` / `influence_coef_static` ⇒ 系数一改索引即失配）；合同维度键（`wage` / `release_fee` / `contract_type` / `source` / `protected` / `years` 挂在 JOIN 的 `contracts` 上，`players` 索引覆盖不到）。

**交付**
- 迁移 `src/db/migrations/0043_players_sort_indexes_batch7.sql`：`idx_players_sort_china_plan`（`COALESCE(china_plan, 0)`）、`idx_players_sort_agent_tier`（`COALESCE(agent_tier, 0)`）、`idx_players_sort_growth_gap`（`COALESCE(pa, 0) - COALESCE(ca, 0)`）、`idx_players_sort_initial_growth_gap`（初始视图口径的同一差值），均尾列 `id`；表达式侧写**非限定列名**（SQLite 报 `the "." operator prohibited in index expressions`）。
- `tests/d1.ts` 的 `MIGRATION_FILES` 追加 `0043`；`scripts/check-sort-index-feasibility.mjs` 追加 `view-initial-pa` 与 `view-initial-growth-gap` 两条候选，真引擎 **17/17 通过**（零配额）。
- `src/worker/routes/players.ts` 筛选侧同源化：`china_plan` / `agent_tier` 从裸列改走 `eqFilter`（同键裸列、异键同源，口径同 v6.4.1）；`growth_gap` 区间从裸差值改成 `((COALESCE(${paExpr}, 0) - COALESCE(${caExpr}, 0)) ${op} ? AND (${paExpr}) IS NOT NULL AND (${caExpr}) IS NOT NULL)` —— 差值两侧各套一层 `COALESCE` 才与索引首列逐字同源（同源前生产计划是 `SCAN`，同源后变 `SEARCH … USING INDEX`），双侧 `IS NOT NULL` 是**语义守卫**（裸差值任一侧 NULL 整行被排除，套了 `COALESCE` 会把「两边都没录」的行当成 0 放进来）。
- `scripts/measure-d1-reads.mjs`：四条形状标签从「未建索引」改成「0043 表达式索引」，`sort-fc-id` 标注顺延，新增形状 `sort-growth-gap-initial`（`/players?limit=20&view=initial&sort=growth_gap`）。
- `scripts/d1-read-audit/verify-0043.mjs`（新，结构 + EXPLAIN 的只读证据生成器，从 `scratch/` 提升）+ `scripts/d1-read-audit/README.md` §5.3 订正与新增第十节。

**实测与验收**：`npm run typecheck` 三份全清；`npx vitest run` **53 文件 / 826 例全绿**（v6.6.0 台账 53/810）；`tests/players-sort-indexes.test.ts` 本文件 **91 例全绿**。变异验证两处 —— 删掉 growth_gap 的双侧守卫 ⇒ **恰好 2 例红**（守卫文本锁 + NULL 语义夹具）；删掉 `eqFilter` 的同键分支 ⇒ **恰好 6 例红**；均非空转，改动后 `cp` 备份还原。

**生产（2026-09-26）**：apply `echo y | npx wrangler d1 migrations apply whl-club --remote` ⇒ `Executed 5 commands in 215.43ms`、状态 ✅。**实写记账 +73,211 行**（apply 前 `whl-club` 当日写 18,721 → apply 后 **91,932 = 91.9%**；预估 73,228，差 17 是校验开销）。结构核对：`idx_players_sort_%` **19 → 23**、`tbl_name='players'` 的索引 **24 → 28**、`d1_migrations` **43** 条（末条 `0043`）。计划形状：四条纯排序均 `SCAN players USING COVERING INDEX <新索引>`（覆盖索引，只读 21 行）；`growth_gap` 区间 + 同键排序在两个视图口径下各自 `SEARCH players USING INDEX idx_players_sort_growth_gap` / `… USING COVERING INDEX idx_players_sort_initial_growth_gap`；同键等值（`china_plan=1 & sort=china_plan`、`agent_tier=2 & sort=agent_tier`）仍是 `SCAN players USING INDEX …`（裸列写法靠早停，v6.4.1 的裁决不变）。收益：`sort=china_plan` / `sort=agent_tier` / `sort=growth_gap` / `view=initial&sort=growth_gap` 四条 **37,635 → 22 行/次**（各 2 条语句、计数 0，已增量合并进 `measurements-after.json`）。

**部署（2026-09-27 已执行）**：迁移已 apply 到生产 ⇒ push 前不必再跑迁移。push `49e6802..6925cbd`（同轮带上尚未推送的 v6.6.0 三枚提交）触发 CF 自动部署，Version **`1f5498c5-569e-41e9-8544-7901c1beae65`**（Created `2026-09-27T08:11:24Z`）。上线核对：线上入口资产 `assets/index-DWMy6Pr5.js` / `assets/index-BY0ef8kg.css` 与本地在 6.6.1 下 `npm run build` 的产物**逐字同名**、线上 JS 版本串 `6.6.1`；`/api/health`、三个新排序键、`growth_gap_min` 筛选全 200，`/api/offers` 401（私有路由在位）。部署后按 README §6 口径重跑 `measure-d1-reads.mjs`：排序侧四格仍 **22 行/次**；另补测筛选面 6 个形状（README §10），其中 `growth_gap` 区间 + 同键排序两个视图口径 **37,635 → 22** 行/次。

## v6.6.2 · 排序索引 batch 8（`fc_id` 排序侧 + 初始视图 `pa`）+ `fc_id` 筛选保持裸列的实测例外（2026-09-27）

**状态**：迁移 `0044` **已于 2026-09-27 apply 到生产**；**已 push `6925cbd..68fc154` 并随 CF 自动部署上线**（Version `c15bb1ea-5d3c-4619-9730-687e99fbeaae`，2026-09-27T16:25:37Z）。上线核对：线上入口资产 `assets/index-DkUnWIV2.js` / `assets/index-BY0ef8kg.css` 与本地在 6.6.2 下构建的产物**逐字同名**、线上 JS 内含版本串 `6.6.2`；`/api/health`、`/api/players?limit=1`、`?sort=fc_id`、`?view=initial&sort=pa` 全 200，`/api/offers` 401（私有路由在位）。判级 patch：结果集逐格不变，只加 2 条索引（无 `src/` 运行时改动 ⇒ 索引与线上已有的排序表达式同源，**收益即时生效，不需要部署**）。候选清单到此清空，索引批次结束。

**缘起与裁决**：`scripts/d1-read-audit/README.md` §5.3 / §10 的候选清单只剩 2 个可建索引的键（`fc_id` 排序侧、`view=initial` 的 `pa` 变体，2 × 18,301 = 36,602 行写）。当日配额（UTC 2026-09-27T09:19）实测：账号合计读 314,949（6.3%）/ 写 1,032（1.0%）⇒ 写余 98,968 行，两条占 37%。

- 探针 `scratch/probe-batch8.mjs`（只读管理通道，九格）量出 `fc_id` 的现状：纯排序 **36,602 行**（`SCAN players USING INDEX idx_players_club` + 临时排序）、第 2 页游标 **27,175 行**；而它的**筛选**只要 **1 行**（`SEARCH … sqlite_autoindex_players_2 (fc_id=?)`）。
- 两条裁决（详见 CHANGELOG）：① **筛选保持裸列** —— 同源化会认不出 UNIQUE 索引、1 → 18,301 行 ⇒ 给 §8 规则补实测例外「筛选列自带 UNIQUE 索引时必须保持裸列」；② **排序侧建索引**而不是把排序表达式改裸列（方案乙零写、实测纯排序 21 行 / 第 2 页 22 行可用，但 keyset 游标 + 可空列 ⇒ 将来 NULL 会静默漏行）。
- 结构性排除不变：`id`（rowid）、`influence`（运行时参数化系数）、6 个合同维度键（挂 JOIN 的 `contracts`）。

**交付**：迁移 `0044_players_sort_indexes_batch8.sql`（两条索引，注释含选键理由、两条裁决、写代价、回滚语句）；`tests/d1.ts` 追加；`tests/players-sort-indexes.test.ts` 的 `INDEXED_SORTS` **23 → 25**、schema 用例名改「二十五条」、新增 fc_id 例外锁；`scripts/measure-d1-reads.mjs` 两条标签改口径；`scripts/d1-read-audit/verify-0044.mjs`（新）。

**实测与验收**：零配额前置 `scripts/check-sort-index-feasibility.mjs` **17/17 通过**；`npm run typecheck` 三份全清；`npx vitest run` **53 文件 / 833 例全绿**（v6.6.1 台账 53/826，净 +7）；本文件 **98 例全绿**。变异验证：删掉 0044 的 fc_id `CREATE INDEX` ⇒ **恰好 4 例红**；把 fc_id 筛选改成同源 ⇒ **恰好 1 例红**（均非空转）。

**生产（2026-09-27）**：apply ⇒ `Executed 3 commands in 157.33ms`、状态 ✅；**实写 +36,621 行**（当日 `whl-club` 写 268 → **36,889 = 36.9%**；预估 36,602，差 19 是校验开销）。结构：`idx_players_sort_%` **23 → 25**、`players` 索引 **28 → 30**、`d1_migrations` **44**（末条 `0044`）。计划：两条纯排序 `SCAN players USING COVERING INDEX <新索引>`、带 keyset 游标的第 2 页 `SEARCH … USING COVERING INDEX <新索引> (<expr><?`；`fc_id` 裸列筛选仍 `SEARCH … sqlite_autoindex_players_2 (fc_id=?)`（**注意**：同源反例现在也变成 `SEARCH … idx_players_sort_fc_id (<expr>=?)` 而不再是全表扫 —— 新索引给了它一个 seek，但唯一值情形下两者等价，裸列仍「不劣于」）。收益：`sort=fc_id` **36,602 → 24 行/次**、`view=initial&sort=pa` **36,602 → 61 行/次**。

**登记未改**：`view=initial` 只影响排序与显示口径、**不影响 ca/pa 的区间筛选** —— `RANGE_PARAMS` 的 `src` 是写死的存量列（`COALESCE(players.pa, 0)`），而初始视图显示的是 `json PA` ⇒ 初始视图下按 `ca_min=100` 筛会按存量 CA 过滤、却显示初始 CA（用户能看到「显示的 CA 不到 100 的行被筛掉」）。属索引批次之前就有的口径不一致，改它是行为变更，登记待办。

**部署（2026-09-27 已执行）**：本批无运行时改动 ⇒ 收益在 apply 那一刻就已生效；push `6925cbd..68fc154` 把攒下的 docs 提交（v6.6.1 上线记录 + v6.6.2 的 feat 与 docs 两枚）一起带走，CF 自动部署 Version `c15bb1ea-5d3c-4619-9730-687e99fbeaae`（2026-09-27T16:25:37Z）。同一次 push 还带上了另一会话的 `68fc154`（e2e smoke ④ aria-sort 断言改等待式）。

## v6.6.3 · fix 订正：青训等级接入死忠演化 + 战绩查询按 tour 队 id 认人（2026-09-28）

**状态**：零迁移、零生产写、无前端改动。**已随 2026-09-28 发布批次上线**（Version `55a54d84-…`；本地提交 `1dd3924`）。来源：两仓实现差异分析（2026-09-28）排期 A 块（订正块）的两处已知缺陷，其中 home.ts 的战绩口径问题早在该函数注释里登记为「届时修」。

**缘起与裁决**：
- **A1（青训白买）**：`windowHomeStatements` 调 `evolveFans` 没传 `youthLevel`（默认 0），青训设施升到 5 级（累计 44M）对死忠涨粉零作用。纯函数本身已按插件 fans_service 口径支持涨粉系数 ×(1+0.03n)，属纯调用侧缺陷。裁决：批量查一次建 Map（20 队一条 SQL），不逐队加查询；掉粉路径不受青训影响（插件同口径）。
- **A2（战绩口径靠巧合）**：`clubFormPts` 拿 club id 查 `result_confirmations`，而该表 `home_team_id/away_team_id` 存**比赛系统队 id**（迁移 0017）——生产 20/20 两套 id 全等的巧合掩盖（米兰 legacy 47 vs 131681 期间恒返中性 4）。裁决：**把参数语义改对而不是打映射补丁**——`clubFormPts(env, tourTeamId, excludeMatchId)`；确认钩子处 `input.homeTeamId` 现成直接传（零额外查询），窗末结算走新增反向映射；无映射回中性 4 分（与「赛果不足 3 场」同口径，天然降级）；**刻意不做 CPU 队过滤**（`clubIdByTourTeam` 的过滤是发钱闸，战绩是描述性口径，CPU 队的真实赛果照样算）。

**交付**：
- `src/worker/home.ts`：A1 循环前 `SELECT club_id, level FROM club_facilities WHERE facility_key='youth'` 建 Map 传入 `evolveFans`；A2 `clubFormPts` 参数改 tour 队 id + 两个调用点订正；三处过期注释更新（含 clubs.ts 的「别照抄」段改为「已统一」）。
- `src/worker/prizes.ts`：新增 `tourTeamIdsByClub(env, clubIds)`（AUTH_DB 批量反向映射，注释写明与 `clubIdByTourTeam` 的 CPU 过滤差异）。
- `tests/home.test.ts`：+4 例（青训单测 0/3 级与掉粉不变式；窗末青训放大集成；窗末 tour id 真战绩 + 无映射降级集成；确认钩子战绩系数 1.25 集成）。

**实测与验收**：`npm run typecheck` 三份全清；`npx vitest run` **53 文件 / 837 例全绿**（v6.6.2 台账 53/833，净 +4）。变异验证三处各**恰好 1 红**：① 调用侧改回不传青训等级 ⇒ 红「青训 3 级 ×1.09」集成断言；② 窗末调用点改回绑 club id ⇒ 红「club id ≠ tour id 算真战绩」集成断言；③ 确认钩子调用点改回绑 club id ⇒ 红「战绩系数 1.25 上座」集成断言。既有用例（上座 7333 / 维护费 3.6 / 幂等重放）期望值不变——夹具无历史赛果，formPts 仍中性 4。code-review-skill 审查通过（无阻塞项；SQL 全参数化、AUTH_DB 空守卫与既有 helper 同款、映射多行冲突语义与既有 helper 相同）。

**生效面（部署后）**：青训买过的队死忠涨粉速度按等级放大；战绩分从「碰巧正确」变成「按口径正确」——生产当前 20/20 id 相等，故 A2 在生产数值上零变化，纯防将来 rekey/扩队再翻车。

## v6.15.0 · 场次天气预报（revenue 插件触发口径）+ 预留 tour 展示接口（2026-10-01）

**状态**：**已上线（2026-10-01 发布，用户下令「上线」）**：迁移 `0057` 于 push 前 apply 生产（`Executed 3 commands in 1.59ms`，核验 9 列 + 索引在场、`d1_migrations` 57 条）；push `8cf8f12..748803d`（4 提交）触发 CF 自动部署，生产 Version **`20c24c71-b138-481d-a34f-a57365c01605`** @2026-10-01T11:50:15Z（Workers Builds）；上线回读 `/api/health` / 公开 `GET /api/fixtures` 200、匿名 `/api/admin/weather/forecast` 401；线上资产 `index-BdPHY4TL.js`（sha256 `b480af9c…`）与本地 6.15.0 重构建逐字节一致。本地提交 `ee5fd4b` feat + `3d062fc` 评审修复 + `748803d` docs 收口。含迁移 `0057_match_weather.sql`（`match_weather` 表 + `(tournament_id, round)` 索引）。判级 minor（新端点 + 新表 + 确认钩子行为分支，向后兼容：无预报场次行为逐字不变）。

**缘起与裁决**：
- 用户指令「核查现有天气和上座计算，改成和 revenue 插件一样的管理员手动触发按轮随机天气，预留向 tour 平台展示场次天气和球场信息、上座信息的接口」+ 补充「概率等数值在本仓不变化」「不仅是天气类型提前锁定，是整个系数就预先抽」。
- **核查结论**：上座公式/概率/区间/满座 fill 与插件 `formula.py` 已同构（v1.5.0 移植 + 后续对齐），唯一差异是生成时机——本仓赛果确认时逐场现掷（`home.ts`），插件是 `/主场天气 <轮次>` 管理员预报（`fixture_service.forecast_round`）。
- **口径**：① 定位键 `(tournament_id, round)`（tour `match.round` 为整数、跨锦标赛轮号会撞）；season 由 `season_tournaments` 绑定解析（无绑定 409，与赛果确认同口径）。② 预报范围 = 主队可解析且有球场行（`clubIdByTourTeam` 自带 CPU 队过滤）；已预报保留（幂等）、已确认跳过。③ 消费优先级：**事件预置（wx 现抽）> 场次预报（类型 + wx 都取预报落库值，rng 零天气消费）> 现掷**；预报行校验 club_id、消费后保留。④ 预报只覆盖有轮号的联赛式赛程（`match.round` NULL 的淘汰赛场次不在范围，触发四段全空——口径已写进路由注释）。⑤ 公开面 `/api/fixtures` 白名单收窄到「天气 + 球场 + 上座」（收入三件套属经营数据，只进管理端预览——评审 #4）。

**交付**：
- 迁移 `0057`：`match_weather(match_id PK, club_id, season, tournament_id, round, weather, wx_coef, forecast_by, created_at)`；主键 + `ON CONFLICT DO NOTHING` + 分类守卫 + raced 回读四层幂等。
- `src/worker/weather-ops.ts`（新）：`buildRoundView`（预览/触发/公开面共用收集视图）、`previewRound`（零 rng 零落库）、`forecastRound`（逐场 `rollWeather` + `uniform(weather_ranges[weather])` 抽定落库，审计 `weather_forecast` origin='user'，after 记 attempted）、`parseRoundParams`（严格解析：空串/null 不落 0 轮，round 界 [0,200]）。
- `src/worker/routes/admin/weather.ts`（新）：`GET/POST /api/admin/weather/forecast`，权限 `club.registrations.manage`；`src/worker/routes/fixtures.ts`（新）：公开 `GET /api/fixtures?tournament_id=&round=`（`assertPublicRate('fixtures')` + `cachedJson`）；`home.ts` 消费端三档优先级 + memo「（赛前预报）」；`cache-policy.ts` 加 `fixtures` scope（TTL 1h，PUBLIC_SCOPES 3→4，purge 零额外 KV 写）。
- 前端：`SeasonsPage.tsx` 新增「天气预报」卡（赛事下拉 + 轮次 + 预览表 + 生成预报，四段结果横幅）；`api.ts`/`adminQueries.ts` 补类型与 query key。
- 测试计划 `docs/test-plans/v6.15.0-weather-forecast.md`（50 TC = P0 34 / P1 13 / P2 3，10 变异清单，5 最坏情况口径，执行留痕已回填）。

**实测与验收**：typecheck 三份全清；vitest **62 文件 / 1113 例全绿**（基线 60/1062，净 +2 文件 / +51 例：新增 `tests/weather-forecast.test.ts` 33 例 + `tests/fixtures.test.ts` 18 例，含评审修复后补的 TC-PUB-03b）；build 成功；v6.10.0 预置消费既有四例（event-ops.test.ts:989-1033）逐字全绿（无预报路径零行为变化）。**变异验证 5 处全命中**：删预报优先级 4 红 / 幂等破坏红（三层纵深——分类守卫、SQL ON CONFLICT、raced 回读，需双层变异才穿）/ 消费端 wx 改回现场抽 4 红 / fixtures 漏 scope 3 红 / 概率表被调 TC-FC-12 红。**code-review-skill 独立评审**：0 blocking / 5 important / 14 nit，裁决 Comment；5 项 important 全修（严格参数解析、公开白名单收窄、预报行 club_id 错配不展示、测试计划入库时序随收口解决、淘汰赛口径写明）+ 4 项便宜 nit，修复后复测全绿。**最坏情况取数**：并发双触发幂等成立（落库恰 N 行；夹具 500 为单连接事务嵌套产物，生产未实测——已知未测项）；文本 wx_coef（人工改库）→ 收入整批失败进 needsReview，无 NaN 落库；club_id 错配预报不消费。

**已知不改**：淘汰赛（round NULL）无预报能力（口径见上）；`wx_coef`/`weather` 无 CHECK 约束（0057 未 apply 仍可收紧，暂留）；tour 侧消费端与通知/教练端展示未做（预留接口本轮只在本仓开口子）；`ttlForScope(scope,'')` 回 0 为既有行为。

**待办**：迁移 0057 apply 生产 + push 上线等指令；tour 侧接入 `/api/fixtures` 展示另行排期。

## v6.16.0 · 管理端成长批量补录台（按场比赛花名册行内编辑，2026-10-01）

**状态**：**已上线（2026-10-01 发布，用户下令「推送」）**：零迁移零生产写（无需先 apply，直接 push）；push `748803d..7891561`（7 提交 = v6.15.0 发布记录 docs 枚 + v6.16.0 六枚）触发 CF 自动部署，生产 Version **`5cddbf5b-bf51-4e5a-b370-207d9e4ef908`** @2026-10-01T12:38:10Z（Workers Builds）；上线回读 `/api/health` / `/api/clubs` / 公开 `GET /api/fixtures` 全 200，匿名探针 `GET/POST /api/admin/growth/match-entry(/:matchId)` 均 401（挂载且守卫生效）；线上入口资产 `index-DzKR-MbB.js`（sha256 `27ee8e14…`）与本地构建逐字节一致、线上 JS 版本串 `6.16.0`。本地 6 提交：`0330846` docs(test-plans) + `40aae25` feat 后端 + `6febd94` feat 前端 + `81d0d38` chore 版本 bump 6.16.0 + `ff27943` fix 评审。判级 minor（管理端新端点 ×3 + 新页面，向后兼容：单人端点行为逐字不变、无 UI 删除风险——旧表单整块移除但端点保留）。

**缘起与裁决**：用户指令「核查现有成长录入方式。目标：做成像 growth 插件的 webui 相似的录入界面」。核查结论：本仓成长录入原有三条路径——① 自动（赛果确认钩子 `recordAutoXpForMatch`，`results.ts:549`，matchRef=比赛 id）；② 管理端单人补录（`POST /api/admin/growth/events`，一人一事件一表单）；③ 教练端消费升级。补一场 18 人名单要重复操作 18 次。参照件为 `astrbot_plugin_whleague_growth_system`（`C:/Users/bhdjb/whlPointSystem/AstrBot/data/plugins/`）console 页，其中 **fixtures.js 的行内编辑 + 脏检测 + 全部保存**是最重要交互范本。用户裁决：① 版本号 6.16.0（6.15.0 已被天气预报占用）；② **范围只做管理端补录改造，球员卡成长页签不动**（增量 B 被砍）；③ 比赛锚定选真实比赛（result_confirmations，matchRef 与自动通道同锚）；④ 重活派两枚 subagent 并行（后端端点 / 前端页面），主模型负责整合、评审、变异与验收。

**关键机制**：`growth_events` 的 `UNIQUE(player_id, match_ref, event_type)` + `recordGrowthEventStatements`（`growth.ts:137`，XP UPDATE 带 NOT EXISTS 闸 + INSERT ON CONFLICT DO NOTHING）⇒ 补录 `matchRef=String(matchId)` 与自动通道同锚，重复提交天然 no-op、XP 永不重复加、已录值不可覆盖（平台本无删除通道，面板如实锁定并标注）；可计 XP 口径写成一份 SQL 片段 `MATCH_ENTRY_WHERE` 三端点共用（`league_premier`/`league_second` 全阶段 + `champions_cup` `stage_kind='group'` + 排弃权，与 `results.ts:556` 同源）；club 解析同自动钩子口径（队名=`clubs.name`，CPU 队无归属、chip 置灰）。

**交付**：
- 后端（`src/worker/routes/admin/growth.ts`，+325 行）：`GET /api/admin/growth/match-entry`（列表近 50 场，每场带 recorded 事件数 + 双方 clubId 解析 + isCpu 标记）；`GET /api/admin/growth/match-entry/:matchId`（面板：双方花名册 `normal/listed/trainee` + 已录事件预填 + trainee 标记）；`POST /api/admin/growth/match-entry/:matchId`（批量：entries ≤50 行保 D1 每查 100 绑参内、校验全前置整批 400、单 `db.batch` 原子写、审计 `growth_manual_event_batch` 恰一条、响应 `written/duplicates/perPlayer` 用批后 `meta.changes` 实数）。单人端点校验抽 `manualEventOf` 共用（行为逐字不变）。
- 前端：新页 `web/src/pages/admin/GrowthEntryPage.tsx`（~600 行：列表卡 → 行内展开面板 → 主/客队 chip → 花名册行内编辑（出场 checkbox / 评分 7.0–10.0 / 零封 checkbox / 夺回球权 / 扑救 / 进球助攻只读 / 本场 XP 实时复算）→ 基线脏检测 + 未保存确认条 → 单行 + 全部保存（只提交脏行）→ 逐行结果徽标与顶栏合计 → 「查看」全锁定只读标来源）+ `web/src/lib/growth-xp.ts`（复算纯函数，与后端 `xpForEvent` 同口径、头注释互指）+ 侧栏第 3 项「成长录入」+ 路由 `/admin/growth` + `api.ts`/`adminQueries.ts` 类型与 query + `styles.css` entry-panel 块；**PlayersPage 删旧单人补录表单**（档位核定/宣告成长期/赛季结算/批量维护留原地）。
- 测试：`tests/growth-match-entry.test.ts` 17 例（TC-LIST 4 / TC-PANEL 3 / TC-BATCH 10）+ `web/src/lib/growth-xp.test.ts` 10 例；计划 `docs/test-plans/v6.16.0-growth-entry.md`（34 TC = P0 24 / P1 8 / P2 2 + 5 变异清单 + 最坏情况口径）。

**实测与验收**：typecheck 三份全清；vitest **64 文件 / 1140 例全绿**（v6.15.0 基线 62/1113，净 +2 文件 / +27 例）；build 成功（入口资产 `index-DzKR-MbB.js` 611,604 B + `index-BEeZYo1m.css`）；e2e **11/11**。**变异验证 5/5 全命中**：matchRef 改 `manual:` 前缀时间戳 → 5 红（同锚去重是 XP 防重的根）；删 club 归属校验 → 1 红；去 walkover 过滤 → 2 红；训练营球员静默跳过 → 1 红；前端复算评分分档 `>=8`→`>8` → 恰红 TC-UI-XP；撤销全复绿。**code-review**：修 2（entries 上限 50 / 未保存确认条文案——换侧草稿实为保留）+ 1 并发边界写进代码注释（审计 `after.written` 用锚预读，预读与批执行之间同锚并发可差一格；响应 written 用批后实数不受影响）；前端 3 项 🟢 登记不改（锁定 checkbox 不可达防御分支、评分字符串比较 `"8.5"≠"8.50"`、锁定 checkbox 防御条件）。

**已知不改**：已录值不可修改/删除（平台无成长事件删除通道，UI 如实锁定标注来源）；单人端点保留但 UI 口子已删——无比赛关联的补录从此无界面入口（补录必须锚真实比赛）；球员卡成长页签零改动（增量 B 被砍）。

**待办**：进球/助攻的手工补录通道、成长事件删除/纠正通道留待日后评估。

## v6.17.0 · 海捞情报台（成交动态 + CPU 捞人榜 + 球员页海捞判定与定价参照，2026-10-01）

**状态**：**已上线**（2026-10-02 发布：零迁移直接 push `b9ecda1..376ad12`，CF 自动部署生产 Version `e500cbd9-3da8-4b3e-92ef-8cba9cff1671` @2026-10-01T16:15:38Z；上线回读全过——5 基础端点 200、两新端点匿名 401、free-agents 404、公开详情出 `seaSign`/`seaComps` 新字段；详见顶部「当前版本」段）。typecheck 三份全清、vitest **65 文件 / 1169 例**全绿（v6.16.0 基线 64/1140，净 +1 文件 / +29 例 = 新建 `tests/sea-sign-intel.test.ts` 29 例）、build 成功、e2e **11/11**、测试计划 `docs/test-plans/v6.17.0-sea-sign-intel.md`（30 TC = P0 19 / P1 9 / P2 2）、变异验证 **8 处全命中**（P1 修正后 V7 反向回验恰红 1 例）、code-review-skill 独立复跑评审 **P0 0 / P1 1 已修 / P2 2 / P3 3 登记**。判级 minor（新增用户可见能力；`GET /api/market/free-agents` 退役为同仓 web 客户端同批替换——唯一消费 MarketFreePage 名单段换情报台，无跨仓消费）。

**缘起与拍板**（brainstorming 澄清 + 用户裁决，计划文件 `memory/plan-v6.17.0-sea-sign-intel.md`）：登记项「海捞池三类操作按钮」核实发现球员页按归属的操作按钮（解约/续约/报价/海捞）v6.2.0–v6.4.0 已全部上线，用户纠偏真实诉求（m00256）：「感觉有点鸡肋，能不能变成对教练更加有用的差异化功能」。拍板：① 定位 = **海捞主题页三段**（成交动态 / CPU 捞人榜 / 训练营激活原样）；② 差异化功能选**成交参照 + 动态**与 **CPU 性价比榜**，不做「下窗可捞预告」（m00259）；③ **禁签不做内容展示**（m00266：「这个窗签不了，对经理的意义有限」；CPU 榜天然不含禁签球员——禁签只发生在「本窗被解约」的真自由身，CPU 队不解约球员），球员页判定保留禁签作为 reason 之一（拦截解释非内容位）；④ `GET /api/market/free-agents` 端点退役；⑤ 零迁移零生产写。

**交付**（2 枚本地提交）：

- `26ccde0` feat：后端三文件——`src/worker/bypass.ts`（`ensureNotInFlight` 重构为 `findInFlight(db, playerId): 'listing'|'pending'|null` + 抛错壳；新增导出 `SeaSignStage`/`SeaSignVerdict {stage, ok, status, reason, errCode}` 与 `checkSeaSignEligible(db, player, win)`——守卫链 window→ownership→status→banned→listing→pending 原顺序原文案，`createFreeAgent` 改吃 verdict 抛 HttpError，行为逐字不变）；`src/worker/routes/market.ts`（新 `GET /api/market/sea-signs`——`type='free_agent' AND status='completed'` 按 `completed_at DESC, id DESC` LIMIT 30，JOIN players + LEFT JOIN 原东家 + JOIN 捞入队，透出 `newReleaseFee`(=fee) 与 `signFee`(=freeAgentFee(fee))；新 `GET /api/market/cpu-board`——CROSS JOIN clubs 驱动 + `status IN ('free','normal')` + CA DESC LIMIT 500；均 `requireCoach('club.squad.manage')`；删 free-agents 端点与 `FREE_AGENT_LIMIT`）；`src/worker/routes/players.ts`（公开详情新增 `seaSign {eligible, reason}` 与 `seaComps {scope, rows}`——同档 = 成交球员现值 CA BETWEEN ±5 最近 ≤5 笔，空回落全局 ≤3 笔，全空 `scope='none'`）。前端 8 文件：`web/src/lib/api.ts`（SeaSignRow/CpuBoardRow/SeaSignEligibility/SeaCompRow 等，删 FreeAgentRow）、`queries.ts`（`qk.seaSigns`/`qk.cpuBoard` + `useSeaSigns`/`useCpuBoard`）、`MarketFreePage.tsx` 重写「转会市场 · 海捞情报台」三段（成交动态本窗 `win-now` 行高亮 / CPU 榜行内 `(fee*0.3)` 试算 / ActivateSection 逐字未动 / isError banner 错误态）、`SideOps.tsx`（E 态开关改吃 `seaSign.eligible` 不再看 windowOpen + reason 原文展示 + SeaCompsBlock 定价锚；**顺带修旧 bug**：`apiPost<{fee:number}>` 恒 undefined 使海捞费恒显「—」，改用 FreeAgentResult）、`Player.tsx` 传 props、`shared.tsx`「海捞」→「海捞情报」、`MarketMinePage.tsx` 文案、`styles.css`（`.win-now` 行高亮 + `.sea-comps`）。
- docs 收口枚（本批）：ROADMAP 顶部段落链补记（v6.15/v6.16 两版漏更）+ 本节 + CHANGELOG + AGENTS + 版本号 6.16.0→6.17.0。

**评审（code-review-skill 独立复跑：typecheck + 全量测试复跑 + 逐 hunk 核对）**：结论「需修复后发布」。**P1-1（已修）**：`/players/:id` 是公开端点（无限流无缓存），seaComps 在 window/banned/listing/pending 四个 stage 下算完即丢（前端只在「可签 → 展开海捞面板」这一条路径消费）⇒ 一行修 `compsSkip = verdict.stage !== 'ok'`（players.ts:975），TC-COMPS-05 反转口径锁死，V7 反向回验恰红 1 例；同笔修复顺带收窄 P2-1（定价参照聚合不再下发到被拦球员的公开载荷）。**登记已知不改**：① seaComps 情报 SQL 与 sea-signs 端点两处同形，列名/口径改动需同步两处（可抽共享构造器，评审 P2）；② 海捞提交成功后不主动 invalidate `qk.seaSigns`/`qk.cpuBoard`，靠 30s staleTime 兜底（评审 P3）；③ 退役端点注释性残留（`api.ts:789` / `bypass-routes.test.ts:360` / `MarketFreePage.tsx:2` 头注释）为历史说明非死引用；④ sea-signs 无 `(type,status,completed_at)` 索引直接扫 transfers（用户单据全表几百到几千行——三处写入：旁路/竞价成交/激活，零迁移既定口径）；⑤ `seaSign` 判定仍下发公开详情载荷（`/players/:id/transfers` 本就公开 fee，非全新信息面；聚合情报端点均教练门控）。

**读量收益与护栏**：free-agents 退役即净收益（原实测 **36,274 行/次**，全站最大读放大器，ROADMAP §5.5 记录）；cpu-board 实测计划 `SCAN cp`（clubs 驱动）+ `SEARCH p USING idx_players_club`，护栏 TC-BOARD-06 锁 CROSS JOIN 文本 + 不含 `idx_players_status`（退化成普通 JOIN 会塌成扫全部 17,731 自由身，变异 V6 座实）；**守卫链同源**：`checkSeaSignEligible` 就是 `createFreeAgent` 那条链而非镜像，变异 V1/V2/V8 座实禁签/顺序/在途三面联动（V8 同时红 4.4.10 解约拦截——`findInFlight` 共用，后续改动需同步回归）。

## tour 侧增量 · 积分榜重算自愈（tour 单仓，不占本仓版本号；2026-10-15）

**状态**：2026-10-15 部署完成（Version `5cf7decb-c375-49e3-873b-0dc5fbcd6be0`，2026-10-15T23:59:07Z，Source `Unknown (deployment)` —— 赛事仓已接 CF Workers Builds，push 即自动构建部署）。**本仓无任何代码改动**（本节是共享台账里的一条；赛事仓自身的权威文档是 `PRD.md` / `TECH_DESIGN.md`）。赛事仓 3 个提交（`8676d4e` feat(standings) / `6358f42` feat(admin) / `4183832` feat(web)）**已 push**（`81f0643..4183832`，赛事仓 `origin/main` = `4183832`，落后 0）；迁移 `0029_rebuild_pending.sql` 已 apply 生产。设计与实施计划（赛事仓 `docs/`，按该仓 `.gitignore:13` 的 `docs/` 约定不入库）：`docs/superpowers/specs/2026-10-15-standings-rebuild-self-heal-design.md` + `docs/superpowers/plans/2026-10-15-standings-rebuild-self-heal-plan.md`。

**编号说明**：本轮是 **tour 单仓增量**（本仓无任何代码改动），不占本仓版本号；各仓语义化版本自 2026-09-25 起独立，本轮不存在旧「共享增量号」回填问题。

**缘起（2026-10-15 拜仁 vs 曼城终场提交异常）**：用户报告（m13698）「查一下积分榜上为什么没有把拜仁曼城完赛的比赛算进去」（追加 m13793：这场比赛终场提交时网络异常）。取证结论：比赛系统 `match` 193（S9 次级联赛预赛阶段 stage 2，`finished_at` `2026-10-15T14:42:04.663Z`）已标 `finished`，但 stage 2 榜上拜仁（entry 2）与曼城（entry 4）`played` 仍是 7（应 8），下游带入阶段（stage 3/4）沿用旧基数；`audit_log` 里这场比赛**没有 `match_finish` 行**（同一场的 `lineup_proxy_grant` / `lineup_proxy_submit` / `match_start` / `event_create` 等 987–992 行都在）。根因 = 终场提交本就是两段式、D1 无跨语句事务：第一段 `UPDATE match … status='finished'` 立即提交，第二段的榜重算与审计若因超时/实例中断失败，catch 只对 `AdvancerError` 回滚，其它异常直接 500 ⇒ 留下「比赛已完赛、积分榜未重算、无审计行」的半截状态，且库里**没有任何欠账标记**能让它自愈。（用户当日已用「扣分再取消扣分」触发重算修好这场的榜面值；本节把病根堵上。）

**交付（均赛事仓）**
- **① 欠账标记（迁移 `0029_rebuild_pending.sql`）**：新表 `rebuild_pending(stage_id INTEGER PRIMARY KEY, tournament_id, source, created_at, attempts, last_error)`，语义是「后续处理没跑完（榜重算 / 淘汰赛填位 / 下一阶段首轮生成）」，不是「欠一次重算」；同迁移给 `standing` 加 `carried_played`（记带入当时带进来的那个数，源阶段继续开打后不会漂移 ⇒ 对账不误报）。
- **② 守卫模块 `worker/lib/rebuild-guard.ts`**：`runStageRebuildGuard(db, mark, writeStmts, opts)` —— 主写入与欠账标记**同一批**提交；随后就地重放 follow-up（失败自动重试一次），全部成功后**单独一批**销账（自动生成批次必须等榜批次提交后才能构建，所以不能与销账捆在一起）；`AdvancerError` 不重试不降级、原样抛给调用方（调用方回滚主写入并同批删标记）；其它失败记 `attempts` / `last_error`（截 500 字符）并返回 `{ followUpOk: false }`。`healPendingRebuilds(env)` 供 cron 一小时兜底重放。
- **③ 六写入点接线（五类链）**：报分（`worker/routes/admin/scoring.ts`，降级时回 200 + `standingsPending: true`）、带入 PUT 两分支 / 赛程生成两分支 / 删单场 / 删阶段场次（`schedule.ts`，合 `writeAndRebuild`）、扣分 PATCH（`tournaments.ts`，标记阶段 = affected 里 `sort_order` 最小的非淘汰阶段，`resolveRebuildMarkStage`）；`worker/index.ts` 的 `scheduled` 加第三路 `ctx.waitUntil(healPendingRebuilds(env, { autoFill: buildAutoFillStmts }))`。
- **④ 管理端自愈可见性（两端点 + 两处前端）**：`GET /api/admin/tournaments/:id/standings-health`（`{ok, healthy, pending[], mismatches[]}`，对账等式 `played == 本阶段 finished 数 + carried_played`）+ `POST /api/admin/tournaments/:id/rebuild-standings`（body `{stageId?}`，缺省全赛事；**先重算后清账**，审计 action `standings_rebuild`）；前端 `TournamentManage.tsx` 顶部黄条 +「立即重算积分榜」按钮、`MatchesTab.tsx` 报分回执加「比分已记录，积分榜正在补算」。

**验收（赛事仓实测）**：`npm run typecheck`（`tsc --noEmit && tsc -p tsconfig.worker.json --noEmit`）0 error；`npm test` = **52 passed | 1 skipped（53 文件）、628 passed | 7 skipped**（新增 `tests/rebuild.selfheal.test.ts` 15 例：协议与销账 / 瞬时失败重试 / 连失降级 / `AdvancerError` 清标记 / cron 自愈 / 各触发点 / 对账 / `carried_played` 假阳性回归 / 幂等）；`npm run build` ✓（`dist/assets/index-Veqx_ePg.js` 473.88 kB、`TournamentManage-w6IeGqZp.js` 60.03 kB）。迁移 `0029` 已 apply（`Executed 3 commands in 1.48ms`）；生产只读核验：`rebuild_pending` 表在场、`standing` 16 列含 `carried_played`、`carried_played <> 0` 行数 **0**（历史行待补账）。部署后回读：`/api/health` 200；匿名 `GET https://tour.whleague.win/api/admin/tournaments/2/standings-health` ⇒ **401**（新端点已挂载、守卫生效）；公开榜 stage 2 未被扰动（曼城(CPU) `played` 8 / 10 分第 4，拜仁慕尼黑 `played` 8 / 9 分第 5，与 193 事故修复后逐条一致）；线上 `assets/index-Veqx_ePg.js` sha256 `5bacd53d9fc76740d15165ef1876f5f6dbdce7d9cab4e16cb0960fb449343c27`、`assets/TournamentManage-w6IeGqZp.js` sha256 `d368cbc9c8a4cf5ad6d1d85c6619fb6560e77c59dd5597da391f8f41fa5c3889`，与本地 `dist/` 同名文件**逐字节一致**。

**踩坑**：① `standing` 的 INSERT 加到 15 列（含 `carried_played`）却没同步迁移，守卫把「插入失败」静默降级成「榜暂缺」，36 例测试全红 ⇒ 改列清单必须同步迁移。② 一键重算端点初版「先清账后写榜」，批次失败时会账已销、榜未修，又回到静默半截 ⇒ 改为先写榜后清账。③ 带带入阶段的用例必须先建榜再 PUT 带入（带入读的是上游已算出的基数，否则 `carried_played` 算成 0）。④ 守卫内部自带一次重试 ⇒ 测试注入失败要连失两批才降到欠账。

**待办（用户侧一次性操作）**：在赛事管理页点一次「立即重算积分榜」补历史 `carried_played`（当时全 0 ⇒ 带带入的 stage 3/4 会被对账报为不一致、黄条常亮，属预期假阳性）—— **2026-10-16 用户已执行并核验**：生产只读查询 `standing.carried_played <> 0` = **16 行**（stage 3/4 历史带入行已补）、`rebuild_pending` = **0 行**、按 `played == 本阶段 finished 场次 + carried_played` 对账**不一致 0 行** ⇒ 该赛事黄条应已转健康，公开榜数值未变（曼城(CPU) 8 场 10 分第 4 / 拜仁慕尼黑 8 场 9 分第 5）。

**版本收口（2026-10-16）**：赛事仓 `chore(release): 收口 v5.8.0（积分榜重算自愈…）` 提交 `d150f88`（`package.json` 5.7.4 → 5.8.0 + `VERSIONS.md` 第 58 行 + 11 处注释版本串订正）已 push（`4183832..d150f88`）并由 CF Workers Builds 自动部署 Version `1bc9288c-b74a-4431-bd7d-68b13bfbce38`（2026-10-16T10:26:48Z）；回读 `/api/health` 200、线上入口 `assets/index-NQ57Q1kq.js` sha256 `2ec90d7fbc2ffc999954e03aff2ecd23dfa08058cd22a692797eac9aa2f99a3e` 与本地 `dist/` 逐字节一致（页脚版本号随之刷为 v5.8.0）。判级 **minor**（新增管理端端点与用户可见能力）。

## v6.53.4 · 原生表单控件继承站点字体（2026-10-24）

**状态**：**已上线 2026-10-24**（Version `f0889ec2-a4c6-4cb0-ba9d-b59aeace3ee7`；push `a187494..4578e8d`，Workers Builds 自动出包）。判级 **patch**（纯展示层：一条继承规则 + 一条 `.mono` 输入规则；零端点、零迁移、零生产写）；`package.json` 6.53.2 → **6.53.4**（工作区里 6.53.3 已被另一笔未提交的 oidc 会话 TTL 改动占用，本轮不碰 `src/lib/oidc.ts`）。

**缘起**：用户反馈「club 注册工作台和阵容部分没有应用新字体选型」。核查结论是**方案已生效、覆盖有缺口**：线上 `assets/index-a0t867je.css` 与本地 `web/dist` 逐字一致，`h1,h2,h3{font-family:var(--font-display)}` 与 `body{font-family:var(--font-sans)}` 都在；真正漏的是原生表单控件 —— `button` / `select` / `input` 不继承 `body` 字体，Windows 上落到 Arial（中文退标准雅黑、`▾` 退 Cambria Math）。CDP 实测工作台页签 26 个控件里 13 个 Arial：`「一线队 ▾ / 未分配 ▾」` 共 11 颗 `.sqc-assign-btn`、两个「选一名球员…」`select`、续约表单的 `input.mono`；阵容页签只有无文字的 `.user-menu-btn` 命中。

**交付**：`web/src/styles.css` 在 `body` 后加 `button, input, select, textarea { font-family: inherit; }`（字号/字重/颜色/边框不动）；另加 `input.mono, textarea.mono, select.mono { font-family: var(--mono); }`（违约金/报价输入框跟表格数字列同族）。`UI_DESIGN.md` §7.4 增第 3 条硬约束。

**验收实测**：CDP `CSS.getPlatformFontsForNode` —— `.sqc-assign-btn` 由 `Cambria Math + Microsoft YaHei` → `Microsoft YaHei UI`，`select` 由 `Arial + Microsoft YaHei` → `Inter + Microsoft YaHei UI`，两页签 Arial 控件 **13 → 0**；`h3` 仍 `Noto Serif SC SemiBold`、`.sqc-v.num` 仍 `JetBrains Mono`。`npm run typecheck` 三份 0 error；`npm run test` **144 文件 / 2390 例全绿**；`npm run test:e2e` **29/29**；`npm run build` ✓。截图 `C:/tmp/fontwork/fix-{desk,squad}-{1440,375}.png`。

**上线回读**：生产 CSS `assets/index-Sa2bA2mD.css`（96,366 B）含上述两条规则；`noto-serif-sc-600-subset.woff2` 200 / 298,088 B、`inter-latin` 200 / 48,444、`jbmono-latin` 200 / 40,404；匿名 `/players?limit=20` 页脚 **v6.53.4**、8 个可见 `button/select/input` computed 首族全 `Inter`。

**待办**：① `.mono` 全局规则与列宽影响仍另开一轮（本轮只覆盖 `.mono` 输入框）。

## v6.53.2 · 全站字体方案：标题宋体 + 正文 Inter + 数字 JetBrains Mono（2026-10-21）

**状态**：**已上线 2026-10-23**（Version `99ef5fc8-ef3f-4a0a-8457-9b4df1d4deb9`，push `4a6e629..0c4b222`；线上 `assets/index-a0t867je.css` 含三族 `@font-face`，`/fonts/noto-serif-sc-600-subset.woff2` 200 / 298,088 B）。判级 **patch**（纯展示层：字体资产 + `@font-face` + 栈顺序，零端点零迁移零生产写）；`package.json` 6.53.1 → **6.53.2**。计划与裁决 `memory/plan-v6.53.2-font-scheme.md`，测试计划 `docs/test-plans/v6.53.2-font-scheme.md`，字体来源与再生成 `web/public/fonts/README.md`。

**缘起**：用户口径「给这个中文 Web 应用定一套字体方案，从选型到落地」。原状 `web/src/styles.css:69` 是 `font-family: system-ui, -apple-system, 'Segoe UI', 'Microsoft YaHei', sans-serif`，全站无 `@font-face`、无网络字体，标题与正文同族（`h1` 22px、`h3` 17.5px），且 `--mono: ui-monospace, 'JetBrains Mono', …` 把 `ui-monospace` 放在栈首 ⇒ JetBrains 永远轮不到。

**选型裁决**

| # | 角色 | 裁决 | 理由 |
|---|---|---|---|
| F1 | 标题 | Noto Serif SC 600 自托管子集（298KB）→ `Source Han Serif SC / Songti SC / STSong / SimSun` | 视觉母题是复古档案室 / 合同卷宗；22px 与 17.5px 下宋体笔画站得住，系统 SimSun 在 17px 已发虚 |
| F2 | 正文中文 | 系统黑体（PingFang SC / 雅黑 UI / Noto Sans SC），**不自托管** | 中文正文子集也要 300KB+；12–13px 密集表格下系统字体 hinting 更稳 |
| F3 | 正文西文 | Inter 自托管（只覆盖拉丁） | 球员英文名、CA/PA 高频；x-height 与雅黑接近，中英混排不跳 |
| F4 | 数字 | JetBrains Mono 自托管变量字体，**改放栈首** | 修 `ui-monospace` 抢占；`--mono` 降为 `--font-mono` 别名，19 处旧引用不用改 |

不做的三件：不给中文正文加网络字体（同 F2）；不加 `.mono` 全局规则（球员库 `td.mono` 等仍走正文族，改它要动多张表列宽）；不动 `Ledger.tsx:202` 的 `strong.mono`（30px 余额仍是 Inter 700，`.mono` 本来就是死标记）。

**交付**

- `web/src/styles.css`：顶部 5 条 `@font-face`（宋体 600 一条、Inter 与 JetBrains 各 latin / latin-ext 两条带 `unicode-range`，全部 `font-display: swap`）；`:root` 新增 `--font-display` / `--font-sans` / `--font-mono`；`body` 改 `var(--font-sans)`；新增 `h1,h2,h3 { font-family: var(--font-display); font-weight: 600 }`。**标题只写 600**：子集只有这一档，700/800 会触发合成粗体、糊 CJK。
- `web/index.html`：只 preload `inter-latin.woff2`（48KB，`crossorigin`）；298KB 宋体交给 CSS 发现，不跟首屏 JS 抢带宽。
- `web/public/fonts/`：`noto-serif-sc-600-subset.woff2` 298,088 B、`inter-latin.woff2` 48,444 B、`inter-latin-ext.woff2` 74,328 B、`jbmono-latin.woff2` 40,404 B、`jbmono-latin-ext.woff2` 15,196 B + 3 份 OFL + README。
- `scripts/build-serif-subset.py`：下载 `@expo-google-fonts/noto-serif-sc@0.4.4` 的 600 TTF → 扫 `web/src` + `src` + 生产 20 队名 + ASCII/Latin-1/Latin-Ext-A + 标点 → `pyftsubset --flavor=woff2`。当前 2187 字（CJK 1526）；14.8MB 原 TTF 与字符表落 `scripts/.font-cache/`（已 gitignore）。
- `UI_DESIGN.md`：令牌表补三行字体令牌；新增 §7 字体系统（角色 / 文件 / 加载策略 / 两条硬约束）。

**验收实测**：`npm run typecheck` 三份 **0 error**；`npm run test` **144 文件 / 2390 例全绿**；`npm run test:e2e` **29/29**（含 ⑫ 全路由 375×812 零溢出、㉑ 球员页 375 卡内不横滑）；`npm run build` ✓，`dist/fonts/` 5 个 woff2 随 public 拷入。截图对照 1440 / 375 的 `/`、`/players`、`/players/260002`、`/clubs`、`/ledger`、`/market`：标题换宋体后可读、无豆腐块，`Ø` 在子集内；`/players/9502` 仍按既有规则重定向真实 fcId `/players/260002`。抓包核对 `/`、`/players`、`/players/260002`、`/ledger` 四页：每页只命中 3 个 latin 文件（48,444 + 298,088 + 40,404 = **386,936 B**），**无 latin-ext 请求**。fonttools 读回：Inter 子集特性只有 `calt/ccmp/dnom/frac/kern/locl/mark/mkmk/numr/pnum/tnum`，**没有 cv05/cv08**，故不加 `font-feature-settings`（加了是空转）。

**已知副作用**：Inter 比原 `Segoe UI` 略宽，球员库表格 1440 下横向溢出比改造前多约 19px（`.table-wrap` clientW 852 / table 1107，横滚是 v3.3.0 起的既有行为；把 `.mono` 强制 Consolas 只降到 1088，证明与 JetBrains 无关）⇒ 本轮不做列宽手术。

**待办**：① 发布后回写 Version id、线上 `assets/index-*.js` 与 `dist/` 逐字节核对；② 球队改名或界面新增生僻字后重跑 `python scripts/build-serif-subset.py`，否则标题逐字回退 `SimSun`（仍是衬线）；③ `.mono` 全局规则与列宽影响另开一轮评估。

## v6.53.0 · 球场档期 P0（容量驱动收入 + 设施门槛 + 场馆经营页）（2026-10-20）

**状态**：**已上线 2026-10-21**（Version `a7df4fe3-3264-4724-b70a-7ad8c38ca54d`，push `b776ae8..7c4de47`；迁移 `0078` 已于 push 前 apply 生产并回读）。判级 **minor**（新页面 / 新端点 / 新规则 + 迁移 `0078`）；`package.json` 6.52.0 → **6.53.0**。计划文件 `memory/plan-v6.53.0-venue-slots-p0.md`，测试计划 `docs/test-plans/v6.53.0-venue-slots-p0.md`。

**缘起与拍板**：用户锁定「场馆经营」独立页（Q8-1）与「档期窗 = 转会窗」（Q7b=D，不新增窗口体系、不自动开窗）；设计稿 `memory/design-venue-slots-explore.md`。四份工作流在迁移号 / 文件名 / 枚举 / 通知 key / API 形状上的冲突按计划 §0 的 A1–A14 裁决收口：

| # | 裁决 |
|---|---|
| A1/A2/A3 | 迁移 **0078**、文件 `0078_venue_slots_p0.sql`、索引 `idx_season_windows_open` |
| A4 | `venue_policy ∈ {'','money','fans','reputation'}`（空串 = 未选，只预览） |
| A5 | 单槽成本拆分 `cost_base=0.275` + 每座成本；草皮损坏独立掷（期望 0.525），不与成本重复计费 |
| A6 | P0 不新增活动直给死忠；`fans_delta` 只进 schema 与推荐排序（P0 全 0） |
| A7 | 声望 / 上座乘数幂等载体一张表 `venue_window_settlements` |
| A8 | `ops_schedule.consumption` 改锚 `window_open` / `window_close`（仅双 none 时） |
| A9 | 不加 `planned_close_at`；`closesAt = opened_at + window_length_hours`（默认 168h），`venue_reminder_at` 仅去重 |
| A10 | 通知 `venue_window_open` + `venue_slot_reminder`，归 `category='window'`；深链按模板显式判 `/venue` |
| A11 | 新增 `GET/PUT /api/club/venue-plan` + `POST /api/club/venue-plan/preview`，同版删除 `GET/POST /api/club/bookings` |
| A12 | 只用 HTTP 状态码 + 中文 message，不引错误码枚举 |
| A13 | 独立 `/venue` 页 + 首页卡 + 主场页入口；消费中心删 `BookingsCard` |
| A14 | `activity_slots` 语义改「每窗档位上限」，默认 `'4'`，`0` = 关闭档期预订 |

**规则（P0 九项）**

1. **档位按容量派生**：`<15000 → 2`、`15000–29999 → 3`、`≥30000 → 4`，再被 `activity_slots` 钳制（硬上限 20）；无球场行按 2 槽。
2. **容量驱动收入 − 成本栈 + 饱和**：毛收入 = 容量 × 票价 × 利用率（或固定额）× 设施乘数 × 冠名加成 × 声望乘数；同窗同活动饱和 `1 / 0.7 / 0.45 / 0.45` **按同类序位**乘在毛收入上；运营成本按档照付，草皮损坏独立掷。
3. **五类活动 + 设施门槛**：演唱会；电竞（转播 L2）；企业日（商业 L1 + 声望 ≥20，收入 ×(0.5+rep/100)）；青训营（青训 L1）；开放日。预览逐槽给未解锁原因，保存/赠档必须拒。
4. **后果落点**：关窗按槽落三条账本流水（活动收入 `+gross` / 草皮 `−damage` / 运营成本 `−opsCost`）；`venue_window_settlements` 一队一窗一行，重跑不二次加声望/乘数；`evolveFans` 关窗演化沿用既有口径。
5. **入口与两条提醒**：`/venue` 页 + 开窗逐队 `venue_window_open` + 关窗前 `runVenueReminderTick` 对未排满队发 `venue_slot_reminder`。
6. **窗口节奏 + 开关**：迁移第 ⑨ 条把 `consumption` 两端锚到窗口开关；`bookSlot` 保留 `isWindowOpen` + `assertOpOpen`，关窗后 PUT 409。
7. **并发开窗唯一索引**：`idx_season_windows_open` 只允许一个 `status='open'`。
8. **失败开窗不先重掷**：经纪人重掷并入 `openBatch`，并发/失败整批回滚。
9. **验收**：§7.4 六条 + 本期补充（ops 闸、三流水、设施 0 级、C2 基线、前端 375 等）。

**迁移 `0078_venue_slots_p0.sql`**（9 条）：唯一开窗索引 → `venue_reminder_at` → `venue_reputation` → `attendance_mod_matches` → 有界回填（正常 0 行）→ `venue_policy` → `city` → `venue_window_settlements` → `consumption` 锚点。第 1 条放最前：生产若已有 ≥2 个 open 行，迁移在第一条失败、四列一列未加，无半状态。`tests/d1.ts` 已登记。

**数字验收（设计口径 / 单测锁定值）**

- 单槽期望净额（演唱 / 电竞）：35000 **3.75 / 2.15**，22000 **2.06 / 1.24**，17000 **1.41 / 0.89**，12000 **0.76 / 0.54**；青训 0.7；开放日 0.2；企业日 rep20 **0.63**、rep100 **1.35**。
- 饱和：35000 排 4 演唱逐槽 `3.75 / 2.175 / 0.8625 / 0.8625`，合计 **7.65**（无饱和 15.00）；2 演唱 + 2 电竞 ≈ **9.385**；联盟 48 槽全演唱 ≈ **52.59**（单窗口径）。
- C2 模型基线（计划期只读复跑 `--esports=off`）：`incomeLeague=54.62`/窗 ×2 = **109.24m/季**（116.02 已退役）；按档两窗合计 35000 **13.24** / 22000 **7.02** / 17000 **5.29** / 12000 **2.99**。模型含 0.85 预订率等假设，与单槽静态公式分开验收。

**交付**：新建 `src/core/venue.ts`（零 import 公式源）、`src/worker/venue-reminders.ts`、`src/db/migrations/0078_venue_slots_p0.sql`、`web/src/pages/venue/VenuePlanPage.tsx` + `venue-preview.ts` + `venue-plan.css`；重写 `src/worker/venue-ops.ts`；改 `src/worker/home.ts`（`activityTotal` 净现金 + `activityOpsCost` + K=5）、`window-machine.ts`（首窗清零 / 重掷并批 / 开窗通知）、`season-settle.ts`（声望 ×0.9 + 冠军通知读 `seasonsIdx`）、`event-ops.ts`（声望上下文 + 赠档门槛）、`routes/clubs.ts`（三端点、删旧 bookings）、`notify.ts` / `notify-meta.ts` / `config.ts` / `index.ts`；前端 `App.tsx` / `api.ts` / `queries.ts` / `notify-links.ts` / `Home.tsx` / `VenueTab.tsx` / `ShopPage.tsx` / `venueCards.tsx`。测试新增 `venue-core` / `venue-slots-migration` / `venue-reminder` / `venue-preview` / `VenuePlanPage`，并改写既有 venue-ops / home / window-machine / event-ops / season-settle / notify / notify-meta / notify-links / ops-schedule / naming-tiers / config / contract-ticks。

**测试与闸门**：全量 `npm test` **144 文件 / 2390 例全绿**（exit 0，Duration 103.43s；较实现轮 +6 例：PUT 四道闸 / GET 字段契约 / 预览不写库 / 草皮等级降损 / 声望按上座率缩放 / 锁定活动仍计价）；`npm run typecheck` 三份 tsconfig **0 error**；`npm run build` 成功（7.18s）；`npm run db:migrate:local` 二次 apply 输出 `✅ No migrations to apply!`；`npm run test:e2e` **29/29**（含新增 ㉓ 场馆经营）。`scripts/e2e/smoke.mjs` 已加 `/venue` ㉓ 与 `ROUTES` 项；经济模型已入版本库 `scripts/venue/cadence-model.mjs`。

**评审修复轮（实现后四路只读评审）**：修 🔴 两处——保存中仍可改档（成功后 `setDraft({})` 静默清空）与 PUT 四道闸的单测实际打在已无生产调用方的 `bookSlot` 上；🟡 若干——预览失败仍显示旧 totals、历史 `idle` 档显示「已排」、提醒先发后占位、临时窗按 168h 误报、`activity_slots=0` 仍发开窗信、K/钳制硬编码、超界档位清不掉、死类型 `BookingActivityOption/BookingsResponse/BookingResult` 与 `qk.bookings`、GET 契约与「预览不写库」无测试。保留口径：一档固定三条账本流水（含 0 元行）、`venue_window_settlements.bookings` 记档期行数。

**遗留（如实登记）**

- **R3**：事件预置（K=0, mod≠1）与活动同窗时，活动 5 场效果会被事件「一场即清」优先清掉；页脚注「与一次性事件叠加时以事件为准」，P1 若需独立列再做。
- **R4**：企业日声望 ≥20 按每窗 +2~3 点需 2–3 季；保持门槛，试点窗文案注明「需累积声望」。
- **R5**：设施全 0 时只剩演唱会/开放日；保持锁定（P0 验证门槛），采纳率是观察值不是硬门槛。
- **R9**：重掷并入 `openBatch` 后单批语句变多；失败路径用 trigger 覆盖，D1 batch 上限内。
- **R10**：`venue_policy` 只供方针卡；`city` 纯预留，P0 无读写入口。
- **R12**：`consumption` 改锚后商城/冠名/档期一起进窗（设计要求）；运营可临时改回双 none，P1 再评估独立 `venue_booking` op_key。
- 真实并发仅以唯一索引 + 串行/trigger 单测覆盖；QQ 模板白名单在 AstrBot 侧跨仓，本地无法证实。
- **生产 apply / 回读 / push / 部署未执行**；本版不得写 Version id 或「已上线」。

## v6.52.0 · 非成长球员不计成长 XP（数据照收）+ 训练营 / 中国计划 / 里程碑三类结算过滤（2026-10-20）

**状态**：**已上线 2026-10-20**（Version `0386f797-ee98-4f1e-bd3f-98cf809e0918`，push `878ad1b..b776ae8`；迁移 **0077** 已于 push 前 apply 生产）。判级 **minor**（规则变更 + 迁移 `0077` + 存量数据订正）；`package.json` 6.51.13 → **6.52.0**。发布顺序：apply **0077** → 只读回读 → push（CF Workers Builds 自动部署）→ 部署核对，已按序执行。计划文件 `memory/plan-v6.52.0-growth-nongrowable.md`，测试计划 `docs/test-plans/v6.52.0-growth-nongrowable.md`。

**缘起与拍板**（用户 2026-10-19）：m06019「1growable = 0，2后者，3非成长的xp清零，给我计划」⇒ 判定口径 = `growable = 0`、从源头挡、存量 XP 清零；m06100 更正「不，是非成长不计XP，但数据仍然接收，因为有别的功能要用这些数据」⇒ **不禁行、不 400 拒收、OCR 照常预填**（上一版计划的行内禁行 / 后端拒收 / OCR 跳过全部作废）；本轮追加「训练营 / 中国计划 / 里程碑三类结算也过滤」（原「三类也走主闸、事件照写」方案作废）。

**规则（新门槛，PRD 4.6 已补一条）**

- **可成长 = `COALESCE(players.growable, 0) = 1`**；`NULL` 落非成长侧（与 `0042` / `0061` 标记索引、`0035` 排序索引口径一致）。生产实测 18,301 行 `growable ∈ {0,1}`（无 NULL）。
- **①②③⑦ 主闸归零**（录入台批量 / 单人补录 / 自动钩子 / 改值重放）：事件行与 `value` **照写**，`growth_events.xp` 存 0、`players.growth_xp` 不累加。理由：`growth_events` 同时是球员「比赛」tab（`src/worker/player-matches.ts:62`）、成长史（`src/worker/routes/growth.ts:88`）、`duels_won` / `saves` 累计基数、录入台幂等锚的数据源 —— 拦写入会打断这些功能。
- **④⑤⑥ 查询层过滤**（训练营 / 中国计划 / 里程碑）：加 `COALESCE(growable, 0) = 1`，非成长球员连事件行都不产生（历史行保留、不追溯删除）。三类是纯 XP 合成事件、不承载比赛数据 ⇒ 「数据照收」的唯一例外。
- **升级闸门**：`applyLevelUp` 非成长球员恒 **409「非成长球员不能消费升级」**，判定排在 `pending` 之前（清零后 pending 本为 0，先判 pending 新文案不可观测）。
- **待升级收窄**：结算待办表与球员页 `pendingLevelUps` 只算可成长球员（见「实施偏差」）。

**迁移 `0077_growth_nongrowable_reset.sql`**

- 纯数据订正：`UPDATE players SET growth_xp = 0, updated_at = … WHERE COALESCE(growable, 0) = 0 AND COALESCE(growth_xp, 0) <> 0`；`growth_events`、`levels_applied` 一律不动；文件内不写 `BEGIN/COMMIT`（执行器自行包事务）。
- **尾守卫不可省**：只写 `growable = 0` 会匹配 **7,827 行**（值没变 SQLite 也计入 `rows_written`）；带上 `growth_xp <> 0` 只写真正有 XP 的 **≈116 行**，重放 **0 行**（node:sqlite 实测 `changes` 2 → 0）。
- 实际影响（2026-10-20 apply 前实测）：116 名球员 **413 XP** 归零（计划期读数 372，期间旧代码又记了 41）、6 人「待升级」消失；`tests/d1.ts` 的 `MIGRATION_FILES` 已追加（排在 `0076_growth_events_match_ref_index.sql` 之后）。
- **不可精确回滚**（清零前 `growth_xp` ≠ `SUM(growth_events.xp)`：解约/导入清零不删事件、改值重放会改事件 xp），迁移注释给了近似重算 SQL。

**交付**

- `src/worker/growth.ts`：主闸 XP 语句加 `growable` 守卫（`src/worker/growth.ts:151`）；事件 INSERT 的 `xp` 改 `CASE WHEN COALESCE((SELECT growable FROM players WHERE id = ?), 0) = 1 THEN ? ELSE 0 END`（bind 链多一次 `playerId`）；`recordGrowthEvent` 改按事件 INSERT（`results[1]`）判定新入账（非成长球员 XP 语句恒 0 行，仍看 `results[0]` 会把新事件误报 `duplicate`）；三类结算查询过滤（`:334` 训练营 / `:362` 中国计划 / `:406` 里程碑 —— **JOIN `players` 必须留在派生表内层**，外层 `GROUP BY` 后别名叫 `x`、`p` 不在作用域；参数顺序仍 `[period.startEventId, lastId]`）；结算待办表加 `COALESCE(growable, 0) = 1`（`:449-455`）；`applyLevelUp` SELECT 增 `growable` + 闸门（`:631`）。
- `src/worker/routes/admin/growth.ts`：面板 DTO / 批量 SELECT / 单人 SELECT / 花名册 SQL 增 `growable`（比较一律 `=== 1`）；批量在**构造 events 时**归零 `xpOn = xpEligible && growable === 1`（只在 SQL 里归零会让响应 `totalXp` / 逐行 `xp` 与审计 detail 虚报）；单人补录 `creditedXp = growable === 1 ? xp : 0` 同时用于入账 / 审计 `after.xp` / 响应 `xp`；改值重放对非成长球员**跳过 replay**（只改 `value` / `recorded_by`，被改行保持现有 `xp` —— 原 0 仍 0、成长期历史 XP 不抹掉；链上其他行与 `growth_xp` 不动），`growth_xp` 的 UPDATE 另加 `growable` 兜底。
- `src/worker/results.ts`：`granted` 语义固定为「新入账的**成长事件条数**」（非成长球员的事件也计数），字段名与 `web/src/lib/api.ts` 类型不变，只改注释与文案。
- `src/worker/routes/growth.ts`：球员成长载荷补 `growable`，非成长球员 `pendingLevelUps` 恒 0（`:83`）。
- 前端：`web/src/pages/admin/GrowthEntryPage.tsx` 非成长行标灰徽标「非成长 · 不计 XP」（卡片头 + 桌面表格）、`rowXp` 在 `extraXp` 之前 `return 0`、提示条说明录入照收；**输入与截图预填不禁用**。`SeasonsPage.tsx` 赛果确认 toast 改「自动记了 N 条成长事件」。`api.ts` 的 `MatchEntryPlayer` 加 `growable: boolean`。

**实施偏差（如实登记）**：计划 §4.3 原写「`pendingLevelUps` 不按 `growable` 收窄」，实现改为**一并收窄** —— `season-settle` 的重判只改 `growable`、不清 `growth_xp`，不收窄时超龄/练满球员会长期显示「N 次待升级」而点下去必 409；迁移清零只覆盖 apply 那一刻，收窄才覆盖之后的重判。

**测试与闸门**：新增 `tests/growth-nongrowable.test.ts` **22 例**（TC-NG-01a…TC-NG-11b：迁移清零与幂等 / 主闸 / 三类结算 / 自动钩子与 `retryUnresolvedResults` / 录入台批量 / 单人补录 / 改值重放 / 升级闸门 / 消费方（球员比赛 tab + 成长史）/ 前端静态锁 / 迁移注册与隔离）。全量 `npm test` **139 文件 / 2278 例全绿**（v6.51.13 基线 138 / 2256，净 **+1 文件 / +22 例**；复跑耗时 93.62s）。**已跑**：`npm run typecheck`（三份 tsconfig）0 error、`npm run build` ✓、`npm run db:migrate:local`（0077 已应用）；**未跑**：`npm run test:e2e`（需 8791 常驻 dev server）。

**上线记录（2026-10-20）**：① 生产 apply **0077**（`Executed 2 commands in 12.56ms`，写量按 116 行登记）→ 回读：非成长 **7,827 人**、`growth_xp != 0` **0**；可成长 **152 人**仍有 XP；`growth_events` **1,429 条 / 915 XP** 未动；6 人 pending 归 0。② push `878ad1b..b776ae8` → CF 自动部署 Version **`0386f797-ee98-4f1e-bd3f-98cf809e0918`**（100%，2026-10-20T00:25:57Z）。③ 线上入口 `assets/index-DMeaHSCF.js` 与本地构建 sha256 逐字节一致；`/api/health` 200、`/api/players?limit=1` 200。④ 本上线记录为纯文档枚，按纪律只本地 commit 不 push。

**如实登记**：① 翻回可成长不追溯 —— `0 → 1` 后此前 `xp=0` 的行不补发，但 ④⑤⑥ 会按当前 `growable = 1` 恢复产生（里程碑按当前成长期内历史 goal/assist 汇总，可能一次性补发多档）；用户 2026-10-19 裁决「保持现状」，不对称保留。② 历史事件保留 ⇒ `SUM(growth_events.xp)` 与清零后的 `growth_xp` 不再一致（既有口径差异，非本版引入）。③ 训练营里的非成长球员是违规态（体检 `trainee_growth` 会报），本版不额外处理。④ `loadCumulativeBases` 仍按全部历史 `value` 求和（表现统计而非 XP 账本；`xp=0` 无法区分「非成长」与「不计 XP 赛事」）。

## v6.51.13 · 成长录入截图识别：解析按图片内容缓存（选边不再重复调模型）（2026-10-17）

**状态**：**已上线 2026-10-18**（Version `245d6ffa-f415-4aad-9e55-a7527516824f`，push `bba0af8..878ad1b`；与 v6.51.12 同批，`package.json` 6.51.11 → 6.51.13；**无迁移**）。判级 **patch** = 性能与调用量治理（**零契约变更、零前端改动、零提示词改动、模型不变** ⇒ 响应逐字段等价）。

**缘起（用户提问 + 裁决）**：用户 m03336 问「成长录入，截图识别，当到达需要用户选边的分支时，选边后现在的行为难道是再调用一遍 LLM 吗？」—— **是**：前端带 `side` 重发同一张图（`web/src/pages/admin/GrowthEntryPage.tsx:866`），端点无条件先跑 `llmVisionJson`（`src/worker/routes/admin/growth.ts`），`side` 只覆盖队名判定（`forcedSide`）⇒ 每次选边 = 重传 ~0.8 MB 图 + 一次完整识别（几秒）。用户随后裁决「**B**」（服务端按图哈希缓存），并要求收尾避免冗长测试调用（m03369）。

**交付**：`src/worker/routes/admin/growth.ts` 新增解析缓存 —— `OCR_CACHE_TTL_SEC = 600`、`readOcrCache` / `writeOcrCache`（异常全吞）、`cacheKey = 'ocr:' + sha256Hex(image.base64)`；命中即跳过视觉调用；**页签合法才写缓存**（坏结果不缓存 ⇒ 重试仍重打模型）；缓存**只存原始解析**（不存 entries ⇒ 队侧/花名册/预填现算，换边或换场复用同一份都安全）。

**为什么选 B 而非 A**：A（首次解析随错误回传、前端回传）要改错误契约（响应体恒为 `{ error, code }`，`src/worker/index.ts:99-100`）与前端，且载荷活在浏览器内存（刷新即丢、无跨设备复用）；B 零契约变更、零前端改动，缓存不依赖浏览器状态（刷新后重传同图、换设备、换管理员都命中），解析恒由服务端产生且与图片内容绑死（无「图 A + 解析 B」的篡改面）。

**验收数字（发布前补跑全量）**：`npx vitest run` **138 文件 / 2256 例全绿**（净 +4）、`npm run test:e2e` **28 / 28**（dev 8791）、`npm run typecheck`（tsc ×3）**0 error**、`npm run build` ✓。线上入口 `assets/index-DkytDFBO.js` 与本地 `web/dist/` 同名文件 sha256 逐字节一致（`49817fd5bee3f1eeddb5dba91ffd83fad8aa7b1bd34c101a0fdbccb4e2334ae5`）；`/api/health` 200 / 匿名 `/api/admin/brands` 401 / `/api/clubs` 200。测试计划 `docs/test-plans/v6.51.13-ocr-parse-cache.md`。

**留待（待令）**：① 真机体感验证（歧义图选边应从「几秒」降到瞬时）② 缓存 TTL（600 秒）与留存口径若需收紧，改 `OCR_CACHE_TTL_SEC` 即可（无迁移）。

## 生产批 · S9 冠军杯小组赛池 192.5 + 次级入场奖金补至顶级水平（2026-10-17，不占本仓版本号）

**状态**：**已执行（2026-10-17）**。纯数据批（**零代码、零迁移、零 API 变更**）；作用域 = 生产 D1 `whl-club` 的 `config` 一行 upsert + 7 家次级球队账本补发。批次目录 `scripts/prod-20261017-s9-pool-and-entry-topup/`（README 含口径、预检基线、执行记录、逐队净变化、工件 sha256、回滚、遗留）。

**缘起（用户指令）**：①「降低奖金池到192.5」（m03014）②「即本赛季不再留冠军杯小组赛奖池里的剩余部分进行分配」（m03018）③「将次级入场奖金补发到顶级水平」（m03020）；同轮另令给出「点球决胜按平局重新发」**之前**与**之后**的俱乐部财政对比（已答，见 §「财政对比」）。

**交付**
- **池 200 → 192.5**：`src/worker/season-settle.ts:146-156` 的 `remaining = round(pool − paid, 2)`，仅 `remaining > 0 && totalWins > 0` 才按胜场占比分给有胜场的队；S9 `paid = 192.50`（25 胜 × 7.00 + 7 平 × 2.50，弃权判负、`is_cpu` 一侧不计）⇒ `remaining = 0`、本赛季不再分配剩余池（池只有降到 ≤ `paid` 才成为硬上限）。写入 = `config.prize_table` 整串 JSON upsert（SQL 侧 `json_object(...)` 构造；其余字段与 `src/core/config.ts:137-146` 默认逐字一致，生成器自检逐字段比对）；此前该键 **0 行** ⇒ 生效值原为代码默认 200。
- **次级入场补至顶级**：入场奖金赛季末一次性按级别发（顶级 `league_premier.entry` 20 / 次级 `league_second.entry` 7.5，差 2.67 倍 = 设计稿 `memory/design-s9-income-system.md:65` 的 D3 缺陷）；生产 `memo LIKE '%入场%'` **0 笔**（结算未跑）⇒ **现在补差额 12.50 × 7 家 = 87.50M**（不改 config 的 `entry`：用户用词是「补发」；差额 + 结算基础额 7.5 = 20 = 顶级水平；L1 联盟版权池计划取代入场奖金，改 config 会让这笔钱将来发不出去）。名单 7 家（`clubs.is_cpu = 0`）：1 阿森纳 / 2 阿斯顿维拉 / 14 诺丁汉森林 / 21 拜仁慕尼黑 / 243 皇家马德里 / 280 奥林匹亚科斯 / 112172 RB莱比锡；排除 10 曼城(CPU)、131681 AC米兰(CPU)。**CPU 判据取 whl-club `clubs.is_cpu`**——AUTH_DB `team` 里 112172 的名字是历史 CPU 期标签「RB莱比锡(CPU)」，whl-club 里 `name='RB莱比锡'`、`is_cpu=0`、有账本账户 ⇒ 在名单内，与结算 `clubIdByTourTeam`（`src/worker/prizes.ts:60-76` 第 73 行排除 `is_cpu`）口径一致。
- **通道坑（登记）**：`exec-shards.mjs` 把语句塞进 `--command` ⇒ 拒含 `" % & | < >`（`prize_table` JSON 改用 `json_object(...)` 构造、守卫写 `NOT EXISTS`）；生产 `--remote` 偶发 `Assertion failed: !(handle->flags & UV_HANDLE_CLOSING)`（Windows node/libuv 收尾）与 `Proxy environment variables detected` 之后 fetch 失败——**首轮两条写入各撞一次、均已只读复核确认零落库**（`prize_table` 0 行 / `entry_topup` 0 笔）后 `--retry=3` 重跑成功。

**验收数字**
- 预检（只读）：`prize_table` 0 行 / `paid` 192.50 / `entry_topup` 0 笔 / 已结算赛事 0 / 守恒 0 / 全联盟余额 1287.31；7 家批前余额 49.68 / 32.42 / 109.05 / 63.10 / 42.20 / 49.94 / −1.71。
- 执行：`02-config-pool-patch.sql` **changes 2**（审计 1 + upsert 1）、`03-entry-topup.sql` **changes 14**（7 家 × 2 条，无 changes=0）；重放两文件 **16 条全 changes=0**（幂等）。
- 回读：`champions_group` = `{"entry":15,"pool":192.5,"win":7,"draw":2.5}`；`entry_topup` **7 笔 / 87.50**（逐队恰好 1 笔）；守恒 0；全联盟余额 **1374.81（+87.50）**；7 家各 +12.50（112172 由 −1.71 → 10.79 转正）。
- 本地演练（`.wrangler/state` 副本 + `--persist-to`）：写入 → 重放不变 → 回滚归位 → 重放回滚无新增。
- 回滚工件：`rollback/01-undo-entry-topup.sql`（7 笔补偿 −12.50，`manual_adjust` + `ref_type='batch_rollback_entry_topup'`，不删原流水）+ `rollback/02-undo-config-pool.sql`（删 config 行 ⇒ 回代码默认 200）。
- 测试计划 `docs/test-plans/prod-2026-10-17-s9-pool-and-entry-topup.md`（TC-PE-B01..B10）。

**财政对比（回应 m03020，俱乐部级）**：全联盟 1290.81 → 1287.31（点球批后）→ **1374.81（+84.00）**。逐队（`ledger_accounts.balance`，三列 = 点球批前 / 点球批后 / 现在）：

| 俱乐部 | 点球批前 | 点球批后 | 现在 | 合计 | 构成 |
|---|---|---|---|---|---|
| 1 阿森纳 | 49.68 | 49.68 | **62.18** | +12.50 | 入场补发 |
| 2 阿斯顿维拉 | 29.92 | 32.42 | **44.92** | +15.00 | 点球 +2.50 / 入场 +12.50 |
| 5 切尔西 | 34.81 | 34.81 | 34.81 | 0 | — |
| 9 利物浦 | 135.32 | 135.32 | 135.32 | 0 | — |
| 10 曼城(CPU) | — | — | — | 0 | CPU，无账本账户 |
| 11 曼联 | 92.62 | 95.12 | **95.12** | +2.50 | 点球 +2.50 |
| 13 纽卡斯尔联 | 78.07 | 78.07 | 78.07 | 0 | — |
| 14 诺丁汉森林 | 109.05 | 109.05 | **121.55** | +12.50 | 入场补发 |
| 21 拜仁慕尼黑 | 60.60 | 63.10 | **75.60** | +15.00 | 点球 +2.50 / 入场 +12.50 |
| 33 慕尼黑1860 | 95.98 | 95.98 | 95.98 | 0 | — |
| 45 尤文图斯 | 110.59 | 113.09 | **113.09** | +2.50 | 点球 +2.50 |
| 66 里昂 | 94.81 | 94.81 | 94.81 | 0 | — |
| 73 巴黎圣日耳曼 | 145.12 | 145.12 | 145.12 | 0 | — |
| 241 巴塞罗那 | 45.29 | 40.79 | **40.79** | −4.50 | 点球 −4.50 |
| 243 皇家马德里 | 42.20 | 42.20 | **54.70** | +12.50 | 入场补发 |
| 280 奥林匹亚科斯 | 54.44 | 49.94 | **62.44** | +8.00 | 点球 −4.50 / 入场 +12.50 |
| 449 皇家贝蒂斯 | 63.84 | 63.84 | 63.84 | 0 | — |
| 110374 佛罗伦萨 | 45.68 | 45.68 | 45.68 | 0 | — |
| 112172 RB莱比锡 | 2.79 | −1.71 | **10.79** | +8.00 | 点球 −4.50 / 入场 +12.50 |
| 131681 AC米兰(CPU) | — | — | — | 0 | CPU，无账本账户 |
| **合计** | **1290.81** | **1287.31** | **1374.81** | **+84.00** | 点球 **−3.50** + 入场 **+87.50** |

点球批逐场归因（±金额来源）：+2.50 = 2 阿斯顿维拉（#22 主）/ 11 曼联（#10 主）/ 21 拜仁（#16 客）/ 45 尤文（#18 客）；−4.50 = 241 巴萨（#18 主，收回 7.00 + 补 2.50）/ 280 奥林匹亚科斯（#10 客，点球胜方）/ 112172 RB莱比锡（#22 客，点球胜方）。入场批 = 7 家各 +12.50（1 / 2 / 14 / 21 / 243 / 280 / 112172）。另有池下调使小组赛结算少分配 **7.50**（不再留在池里分给胜场队，未进任何余额）。

**留待（待令）**：① S9 结算仍按 config 发基础入场额（顶级 20 / 次级 7.5），本批只补差额 ⇒ 次级球队结算合计 = 20（= 顶级水平）；S10 若 L1 版权池取代入场奖金需另行处理 ② S10 起若要把池降到 120 必须与逐场单价（胜 4.0 / 平 1.5）**同批**下调，只动池不生效 ③ 冠军杯淘汰赛（`champions_ko`）与超级杯未动 ④ 池 192.5 为 S9 专用值（= 本赛季 `paid`）⑤ 涉及 CPU 的 6 场里 #6「AC米兰(CPU) 2-1 阿森纳」是 CPU 方胜 ⇒ 对 `paid` 计 0（口径正确，非缺陷）。

## v6.51.12 · 点球决胜按平局（发奖口径）——代码修正 + S9 冠军杯小组赛 4 场生产订正（2026-10-17）

**状态**：**已上线 2026-10-18**（Version `245d6ffa-f415-4aad-9e55-a7527516824f`，push `bba0af8..878ad1b`，与 v6.51.13 同批；生产订正已于 2026-10-17 执行）。发版后小组赛/联赛的「平比分 + 点球」按平局发奖；淘汰赛口径不变。判级 **patch**（无新端点、无迁移、无前端改动）。闸门：`npm run typecheck` 三份 0 error、`npx vitest run` **138 文件 / 2252 例全绿**（净 +2）、`npm run build` ✓。

**缘起（用户 m02671，原文）**：「点球决胜按平局重新发」。

**交付**
- **规则**：**平比分 + 点球分胜负**的场次，在**小组赛/联赛**口径下按平局发奖（双方各 2.5）；点球胜者只作用于**淘汰赛**口径（晋级与晋级奖金）。战绩侧早已如此（`src/worker/home.ts` formPtsOf「点球决胜按平局计——用户裁决 2026-09-16」、`src/worker/season-settle.ts` leagueStandings、`src/worker/naming-ops.ts` betCountSql），**只有发奖侧漏了 stage 闸**。
- **代码**：① `src/worker/prizes.ts` `outcome()` —— 点球与 `winnerTeamId` 两条兜底一并限定在 `stage_kind ∉ {group, round_robin}`；② `src/worker/season-settle.ts` `aggregateRecords()` —— 同一 stage 闸（小组赛剩余池 `paid` 口径）+ **一侧未映射时照样计已映射一侧**（原来整场跳过 ⇒ `paid` 算少、剩余池补发会突破池上限）；③ `tests/season-settle.test.ts` +2 例。
- **生产订正批** `scripts/prod-20261017-s9-pk-draw-fix/`（生成器带自检 + 预检/收回/补发/复查/回滚 SQL + README）：收回 3 笔 7.00（`manual_adjust` + `ref_type='pk_rollback_prize'`，不删原流水）+ 按平局补发 7 笔 2.50（对手侧 canonical 键、点球胜方侧 `match_*_fix` 键防重放双发；CPU 一侧不补）⇒ **净 −3.50M**：280 / 241 / 112172 各 −4.50（112172 余额 −1.71，欠账）、11 / 45 / 2 / 21 各 +2.50。

**验收数字**
- 范围：全库「平比分 + 点球」恰好 **4 场**，全在 S9 冠军杯小组赛（#10 / #16 / #18 / #22；联赛 0 场）。
- 执行：生产 **20/20** 条语句生效（changes 6 + 14）、**重放全 0**（幂等）、守恒 0、`pk_rollback_n=3 / canonical_prize_n=7 / draw_2_5_n=7`；预检 4 场全 `champions_cup/group`、`pk_*_n=0`。
- 口径收口：小组赛 `match_*` / `match_*_fix` 流水 = **35 笔 / 213.50M**（28 胜 × 7.00 + 7 平 × 2.50），被收回的 3 笔 7.00 由订正流水抵消 ⇒ **实发 192.50**；结算 `paid` = 192.50 ⇒ `remaining = 7.50`（0.30/胜）⇒ **小组赛总支出恰好 = 池上限 200**（旧口径 `paid`=168 ⇒ 会补 32 而突破到 228）。
- **更正（如实登记）**：m02661 答复的「本赛季小组赛已发放 168」是错报（`memo LIKE '冠军杯%'` 漏 4 笔：弃权场 #2 的 id 254 + 3 笔误写「联赛胜场奖金（比赛 #N，CPU 期补发）」的 #18 id 256 / #22 id 264 / #27 id 257）；真实即时值 **196.00**，订正后 192.50。池下调算术同步更正（`memory/plan-s9-s10-economy-revolution-rollout.md` 附录 D + `memory/design-s9-income-system.md` §3 L0/§4.5）：**只动池最多省 7.5/赛季**（初稿写 32 是错的），要 −80 必须**池 120 + 逐场单价同批下调**（胜 4.0 / 平 1.5，缺一无效；只动单价则池兜底回去、只动池则实付已超池）。
- 本地提交：`4a1f144`（fix(settle)）+ `6ac2459`（chore(scripts)）+ docs(v6.51.12)；**未 push**。

**留待（待令）**：① ~~发布（bump `package.json` → 6.51.12 + push）~~ ⇒ **已上线 2026-10-18**（Version `245d6ffa-f415-4aad-9e55-a7527516824f`，push `bba0af8..878ad1b`；`package.json` 直接 6.51.11 → 6.51.13，与 v6.51.13 同批）；② ~~冠军杯池与逐场单价是否下调（T0-7）~~ ⇒ **池已拍板并执行（192.5，2026-10-17，见上节「生产批」）**；逐场单价下调仍留 S10（与池 120 同批）；③ ~~S9 杯赛结算会给 7.50~~ ⇒ **池降到 192.5 后 `remaining = 0`，不再分配**（见上节）。

## v6.51.11 · 成长录入三修：游戏截断名兜底（认人第六层）+「不保存，继续」只丢当前队侧 + 截图上传改 JPEG（2026-10-17）

**状态**：**已上线 2026-10-17**（Version `0d4c2583-e896-4f2d-bfc2-ecf3df634a08`，push `40ae714..bba0af8`（6 枚，含 v6.51.10 上线回写 `33a6b4b`）⇒ CF Workers Builds 自动部署 @07:23:50Z；零迁移无需 apply；回读三件资产与本地 dist 逐字节一致 + `/` 200 + health 200 + 匿名 OCR 401）。判级 patch（零迁移、零提示词改动、模型不变）。

**缘起（用户）**：① m17643「认人失败 1 行：T. Alexander-Arn...——请在表内手填，是不是长名字会被截断？如果是的话，探查生产库内球员名，防止截断」；② m17741「我知道了，是游戏画面截断了，要探索这种情况下的兜底方案」（三选一 → 「前缀层自动认回」）；③ 同轮追加「点击「不保存，继续」应当只丢弃当页的未保存项目」；④ m17852「评估ocr后处理速度，试图优化」。

**诊断**：FC26 赛后表 Name 列约 16 字符后截断（截图 `T. Alexander-Arn…`），模型照抄截断文本（探针：尾部三个 ASCII `.`，不是 U+2026；不猜全名），库内名字完整 ⇒ 旧五层认人全落空。生产 rostered 570 人中 `LENGTH(name) > 16` = 8 名，其 16 字符前缀各自唯一。速度侧：后处理纯计算 ≈0.4 ms、模型调用 7.5-8.5 s 且对上传体积不敏感 ⇒ 只优化浏览器侧。

**交付**：① 认人第六层 `'truncated-prefix'`（`src/core/growth-ocr.ts` + `web/src/lib/api.ts` union 同步）；② 换队侧闸门只看当前队侧（`sideDirty`）+ `discardDrafts` 只重建当前队侧（`web/src/pages/admin/GrowthEntryPage.tsx`，文案同步）；③ 上传改 JPEG 0.92 / 0.8 兜底 / 退回原图（`web/src/lib/ocr-image.ts`）。

**验收**：typecheck 0 error；`npx vitest run` 138 文件 / 2250 例全绿（净 +4）；build ✓ 入口 `index-C_AZu9Zs.js` sha256 `7b290dda…`、页面 chunk `GrowthEntryPage-CvZ1TBqL.js` sha256 `532ed558…`、CSS 未变；测试计划 `docs/test-plans/v6.51.11-truncated-name-discard-scope-and-jpeg.md`。

**用户侧验收（待执行）**：重传利-曼图（`T. Alexander-Arn...` 应直接预填）+ 体感上传等待。

**不做/未覆盖**：真机体感、端到端墙钟、JPEG 下 `selected` 稀疏、键长 <4 短名。

**待核**：`src/worker/routes/admin/events.ts:182` 的 `maxTokens: 1200`。

**本地提交**：`45e1084` + `0f815a0` + `3186897` + `a1ea125` + `bba0af8`（docs，本枚）；push `40ae714..bba0af8`（6 枚）已执行。

## v6.51.10 · 成长录入：`growth_events(match_ref, player_id)` 索引（迁移 0076）+ 列表行悬停预取（2026-10-16）

**状态**：**已上线 2026-10-17**（迁移 `0076` 已先 apply 生产：`npm run db:migrate:remote` ⇒ `Executed 2 commands in 3.55ms`、0076 ✅，只读核验索引在册且 2 列；push `cbacac6..40ae714`（5 枚，含 v6.51.9 上线回写 `c85c23c`）⇒ CF Workers Builds 自动部署 Version `81e9fcce-6f7e-4ab2-a9eb-fce8043fff1c`（Created 2026-10-17T00:37:55Z、100% 流量）；回读 `/` 200、`/api/health` 200（d1/tour_db/kv 全 ok）、入口 `assets/index-D3qBMZhr.js` + 页面 chunk `assets/GrowthEntryPage-BFSZ17wJ.js` + CSS 入口 `assets/index-BGPWLRxy.css` 三件与本地逐字节一致、匿名 OCR 401「未登录」、线上页面 chunk 含预取代码）；判级 **patch**（纯读路径优化）；**零提示词改动、模型不变、SQL 逐字未改**（索引只改查询计划，前端只多一条预取，响应逐字段等价）。

**缘起（用户）**：v6.51.9 收尾后两问——「悬停预取没有做吗」「迁移 CREATE INDEX idx_growth_events_match_ref ON growth_events (match_ref) 没有做吗」；D/E 两项在 v6.51.9 时按裁决「**ABC 全做**」排除，据两问补做本版。

**诊断**：`growth_events` 上原只有 `UNIQUE(player_id, match_ref, event_type)` 的隐式索引，前缀是 `player_id` ⇒ 成长录入页两处按场次过滤的查询（列表的 recorded 计数、面板的「已录事件」）单查 `match_ref` 用不上、只能整表扫（列表一次要跑 N 场次）；保存前查已录同理。

**交付**：① **D 新索引**（迁移 `0076_growth_events_match_ref_index.sql`）：`CREATE INDEX IF NOT EXISTS idx_growth_events_match_ref ON growth_events (match_ref, player_id)` —— 第二列专为面板那条 `WHERE match_ref = ? ORDER BY player_id, id` 而加：`EXPLAIN QUERY PLAN` 实测（node:sqlite 造 3 场 × 40 人）只建 `(match_ref)` 时排序仍要 `USE TEMP B-TREE FOR ORDER BY`，带上 `player_id` 后三处查询（`src/worker/routes/admin/growth.ts:368` / `:402` / `:694`）全部走覆盖索引且无临时 B 树（非唯一索引末键 rowid ⇒ 等值段内天然按 `(player_id, id)` 有序）；`player_id` 前缀查询（`src/worker/player-matches.ts:62`）仍吃 UNIQUE 隐式索引（TC-IDX-05 反向钉住）。迁移登记进 `tests/d1.ts` 的 `MIGRATION_FILES`。② **E 悬停预取**：`web/src/pages/admin/GrowthEntryPage.tsx` 列表行 `<tr onMouseEnter/onFocus={() => prefetchPanel(m.matchId)}>` 先把该场面板数据拉进与面板**同一个 query key** 的缓存、新鲜期 `PANEL_PREFETCH_STALE_MS = 30_000`（与 `web/src/main.tsx` 全局 staleTime 同口径）；已展开那场不重复拉；预取失败清掉缓存条目（`getQueryState` 为 `error` → `removeQueries`），点开照旧正常取数、不闪「面板加载失败」。

**验收**：`npm run typecheck`（三份 tsconfig）0 error；`npx vitest run` **138 文件 / 2246 例全绿**（v6.51.9 基线 137/2239，净 +7 = TC-IDX-01..05 + TC-ENTRY-E14/E15）；`npm run build` ✓ 入口 `assets/index-D3qBMZhr.js`（663,314 B / gzip 210.88 kB，sha256 `8cc937acf8514c417f86ec149c2d95ad241393e0bca4bf2c55a240a202a892fe`，含版本串 6.51.10）+ 页面 chunk `assets/GrowthEntryPage-BFSZ17wJ.js`（35,969 B，sha256 `bf82e034945f742aabdf17e7147737dc25690b333da503a1ec0c6c8e838c92f0`）；CSS 入口 `index-BGPWLRxy.css` 未变。测试计划 `docs/test-plans/v6.51.10-growth-match-ref-index-and-prefetch.md`。

**未验证**：① 真机体感（预取命中时点开面板近乎瞬时）；② ~~生产 `EXPLAIN QUERY PLAN`~~ **已核（2026-10-17 上线时顺带收口）**：列表计数 ⇒ `SEARCH ge USING COVERING INDEX idx_growth_events_match_ref (match_ref=?)`、面板行 ⇒ `SEARCH growth_events USING INDEX idx_growth_events_match_ref (match_ref=?)` 且无 TEMP B-TREE；③ 生产 `rows_read` 净变化未实测。

**留待补（有意不做）**：面板内其它请求（OCR、保存后失效）不加预取；触摸端（窄屏卡片视图）无 hover 语义，维持原样；不做滚动可见性/空闲预取。

**待核**：`src/worker/routes/admin/events.ts:182` 的 `maxTokens: 1200`（文本模型 `LLM_MODEL` 上限未知）。

**本地提交**：`41512cd`（feat(worker) 索引迁移 + EXPLAIN 用例）+ `4db82b9`（feat(web) 悬停预取 + 页面用例）+ `9434774`（chore 版本号 6.51.9→6.51.10）+ `40ae714`（docs(v6.51.10)）；push `cbacac6..40ae714` 已执行（含 v6.51.9 上线回写 `c85c23c`）。

## v6.51.9 · 成长录入页提速：比赛列表与录入面板取数并发化 + 停赛复算去重（2026-10-16）

**状态**：**已上线 2026-10-16**（push `a10a22f..cbacac6`（5 枚，含 v6.51.8 上线回写）⇒ CF Workers Builds 自动部署 Version `6c87d629-ce3a-46dd-9f73-2152e5edfcec` @2026-10-16T23:51:51Z、100% 流量；回读 `/api/health` 200（d1/tour_db/kv 全 ok）、线上入口 `assets/index-DsDpFJV5.js`（sha256 `31bba750…`）+ 页面 chunk `assets/GrowthEntryPage-Bxtugy8H.js`（sha256 `7cdfca62…`）+ CSS 入口 `assets/index-BGPWLRxy.css`（sha256 `dd4f5b5c…`）三件与本地逐字节一致、匿名 OCR 401「未登录」；零迁移 ⇒ 无需 apply）；判级 **patch**（性能与读量治理）；**零迁移、零前端改动、零提示词改动、模型不变、SQL 逐字未改**（只改取数顺序与并发度，响应逐字段等价）⇒ 上线只需 push（CF Workers Builds 自动部署）。

**缘起（用户）**：先叫停其它线——「先停，再做一个：改善成长录入页面比赛列表和录入面板的加载速度，先出方案」；诊断给出 A/B/C/D/E 五项后裁决「完成后做成长录入优化，**ABC 全做**」（D 新索引 `growth_events(match_ref)`、E 列表悬停预取不做）。

**诊断（生产只读）**：列表端点主查询 `duration 8.34ms` 但 `rows_read 77,708` ⇒ 慢的不是 SQL，而是**串行往返次数**：列表约 22 趟（主查询 + 每场逐队 `SELECT id FROM clubs WHERE name = ?` + 赛事名）、面板约 17 趟（八段串行：场次行 → 两队归属 → 赛事名 → 停赛复算 → 已录事件 → 主花名册 → 客花名册 → 累计基数）。

**交付**：① **列表端点（A）**——`Promise.all([主查询, SELECT id, name FROM clubs])` + 队名归属改内存查表（`clubIdMapOf` / `entrySideOf`，口径与 `resolveEntrySide` 一致；后者保留给 OCR / 批量等单场调用方），赛事名仍单独一趟 ⇒ **3 条 / 2 波**且与场次/队数无关；② **面板端点（B）**——八段串行并成**三波**（① 场次行 ∥ clubs 全表 ∥ 已录事件 ∥ 停赛复算 ② 赛事名 ∥ 两侧花名册一次 `DB.batch` ③ 累计基数），CPU 侧花名册绑 `-1` 走索引空集、语句位置恒定 ⇒ 本库 6 条 + 赛事库 8 条；③ **停赛复算去重（C）**——`src/worker/tour-suspension.ts` 的 `loadTeamDiscipline(tourDb, tournamentId, teamId, entryIds)` 不再自查「本队有哪些 entry」，「比赛序 ∥ 红黄牌」并发；`suspendedPlayersAtMatch` 的「配置 ∥ 两侧 entry」与两侧队伍数据并发 ⇒ **9 条 → 7 条**（收窄 entry 集合不改判定，见 TC-SUS-15）。

**验收**：`npm run typecheck`（三份 tsconfig）0 error；`npx vitest run` **137 文件 / 2239 例全绿**（v6.51.8 基线 137/2235，净 +4 = TC-LIST-06 / TC-PANEL-05 / TC-SUS-14 / TC-SUS-15——用 `Proxy` 包 `prepare` 记 SQL 文本来钉「取数趟数」，须过滤兼容模式会话那趟 `TOUR_DB user` 查询）；`npm run build` ✓ 入口 `assets/index-DsDpFJV5.js`（663,313 B / gzip 210.88 kB，sha256 `31bba7504e685ee1df66e79980df02f1f0caad5712ace18a18a8d6605b880638`，含版本串 6.51.9）+ 页面 chunk `assets/GrowthEntryPage-Bxtugy8H.js`（35,556 B，sha256 `7cdfca6270198d659304ff9d076cfcf7ed7c78ddd9a752b4ff67e55e44cb5d5a`）；CSS 入口未变。测试计划 `docs/test-plans/v6.51.9-growth-entry-query-batching.md`。

**未验证**：① 真机体感（本版只按往返次数量化，未做真机计时）；② 生产 `rows_read` 净变化（clubs 全表每请求多读 20 行、少读 N 次单行查询，预期净降，未实测）；③ 并发度收益依赖真实网络 RTT，本地测试库无法量化。

**本地提交**：`fix(worker)` 取数并发化 + `test(worker)` 趟数守卫 + `chore` 版本号 6.51.8→6.51.9 + `docs(v6.51.9)`；**未 push**（待发布令）。

## v6.51.8 · 截图识别「队名对不上」也能选边定侧 + 模型照抄英文名时自动分侧（2026-10-16）

**状态**：**已上线 2026-10-16**（push `3a141fb..a10a22f` ⇒ CF Workers Builds 自动部署 Version `69b30fe3-2b93-4f1a-8401-34c6b848ed6b` @16:59:09Z；上线回读：`/` 200 且入口仍 `assets/index-Ddpx2Jdr.js` 与本地逐字节一致、`/api/health` 200、匿名 OCR 401）；判级 **patch**；**零迁移、零提示词改动、模型不变**（只补一个响应 code、前端一个 catch 分支，加上同日并入的英文名兜底分侧——Worker 侧镜像 + 纯函数，无新端点/页面）；无需 apply 迁移 ⇒ 上线只需 push（CF Workers Builds 自动部署）。

**缘起（用户）**：① 报障「第 3 张识别失败：截图队名「OLYMPIACOS FC」对不上这场比赛（奥林匹亚科斯 vs 皇家马德里），确认传对图了吗」（第 4 张同队名）；② 随即指出「返回让用户选边的功能没有真正成立」「这个功能没有体现啊」——他要的是把这类失败也接进选边通道。

**根因**：v6.51.3 的选边入口只挂在「两侧一样像」的歧义分支（`code='ocr_team_ambiguous'`），**「对不上」分支抛的 HttpError 没带 code** ⇒ 前端 `runOcr` 的 catch 只认那一个 code，对不上就只能落红字。同时该文案用 `shownTeam = ocr.teamRaw ?? ocr.team` 且无「（识别为「…」）」括注 ⇒ 说明模型这次直接给了英文原名（提示词只要求「没有通行中文译名时才照抄原文」，OLYMPIACOS 命中这个口子）——队名认不出跟这张图的评分能不能用是两回事。

**交付**：① `src/worker/routes/admin/growth.ts` unmatched 分支回 `code = 'ocr_team_unmatched'` + 文案改「…对不上这场比赛（A vs B）——确实是这张图的队名，就点按钮选边；传错图请点取消」；② `web/src/pages/admin/GrowthEntryPage.tsx` catch 同时认两个 code（歧义 / 对不上）走同一条待选行；③ 测试 TC-EP-13 断言 code + 文案、页面 TC-ENTRY-E13（英文名场景选主队续跑、同一张图重发、报告条不落红字）；④ **英文名兜底分侧**（用户追加「并入，然后发布」）：新增 `src/core/fc26-team-names.ts`（`web/assets/ref/team.json` 的 Worker 侧镜像，696 条，生成器 `scripts/gen-fc26-team-names.mjs`）+ `fc26TeamIdOfName` 两趟匹配（严格核心名 → 宽松包含，唯一命中才算）；端点里中文命中优先、中文落空或歧义时才用 `teamRaw ?? team` 查队号与本场两侧 `clubId` 对齐；两侧俱乐部查询合并成一次（选边与花名册共用缓存）。

**验收**：typecheck 三份 0 error；vitest **137 文件 / 2235 例全绿**（基线 2230，净 +5 = 镜像 2 + TC-TEAM-06 + TC-EP-18 + TC-ENTRY-E13）；build 入口 `assets/index-Ddpx2Jdr.js`（663,313 B，sha256 `1ce0a01262de243c118a72183c43cc910e1c84f620fbe4fa0abbcf4c83e0737e`）+ `assets/GrowthEntryPage-DqIvzlA6.js`（35,556 B，sha256 `63b8fc82b6ba4ec2df5ab9ebc427d795522e0677954f8fe28d540c9205367371`）；CSS 未变（兜底分侧全在 Worker 侧，前端资产逐字节不变）。

**用户侧验收（待执行）**：重传那两张图（奥林匹亚科斯 / 皇家马德里）——正常情况下应**直接预填**（英文名 `OLYMPIACOS FC` 已可由镜像查回队号 280 自动判侧），只有镜像认不出时才出现提示行 + 三颗按钮。

**留待补**：原「留待补」的确定性英文名兜底**已在本版落地**；仍不做/覆盖不到的三处：① 姓名拼写容错层（用户裁决「暂时不做」）；② 游戏内显示假名的 4 支（Milano FC / Lombardia FC / Bergamo Calcio / Latium，镜像存的是改回后的真名 ⇒ 截图给假名查不到，落回按钮）；③ CPU 俱乐部的英文名（`AC Milan` 在镜像里对应老 id 47 与新 id 131681 两条同名 ⇒ 多命中不猜；CPU 侧花名册本就为空）。

**待核**：`src/worker/routes/admin/events.ts:182` 的 `maxTokens: 1200`。

**本地提交**：`fix(worker)` + `fix(web)` 合一枚（选边 code 与前端 catch）+ `chore` 版本号 6.51.7→6.51.8 + `docs(v6.51.8)` + `554ae34` `feat(worker)`（英文名兜底分侧：镜像 + 生成器 + 纯函数 + 端点桥接 + 三处测试）+ `docs(v6.51.8)` 追加（本条目回写）；均**未 push**。

## v6.51.7 · 零封联动收窄到「这张图里识别到的门将」（2026-10-16）

**状态**：**已上线（2026-10-16）**；判级 **patch**；**零迁移、零服务端改动、零提示词改动**（只改录入面板的草稿合并逻辑）；push `c451c06..3a141fb`（4 枚，含 v6.51.6 上线回写 `e5cd7e6`）⇒ CF Workers Builds 自动部署 Version `b6933b16-00ac-4fb3-aa59-e5ca21932f6c`（@2026-10-16T15:17:31Z）；回读：线上入口 `assets/index-DpFqkcsf.js`（sha256 `de50706addbec6bd4237585498508a6cbe46db727a3ca41931ee5a64f926a6d9`）与页面 chunk `assets/GrowthEntryPage-DTGACkY6.js`（sha256 `cdc3dbd5947dcf187de22db60ada542f6b7f56429cff224504f69189b4eb5335`）与本地逐字节一致、`/api/health` 200（d1/tour_db/kv 全 ok）、匿名 OCR 401。

**缘起（用户裁决）**：先问「零封联动自动勾 2 名门将是什么机制」，随后判定口径不对——「不对吧，不应该联动的，上传的截图已经足够证明哪个门将上场了」；并要求把「已经被联动的」清理掉。

**根因**：`web/src/lib/growth-ocr.ts` 的 `mergeOcrEntries` 原口径把整队 `position === 'GK'` 行全勾（不看是否出现在识别条目里）⇒ 双门将俱乐部会勾到替补门将（0.5 XP / 人，保存即锁）。而依据本就在手：服务端 `src/core/growth-ocr.ts:314`「N/A/没识别到评分 = 没上场，不预填」⇒ 识别条目里的门将就是上场门将（门将页还额外按 `ocr.gk` 点名）。

**交付**：① `web/src/lib/growth-ocr.ts`——联动改为先建 `shownGk` 集合（`entries` 里出现 + `position === 'GK'` + 未停赛），只勾这些行；「失球 0 才算零封」的判定权仍在已确认比分（`sideConcededOf`）；锁定/已勾行不动；文件头口径说明与 `mergeOcrEntries` docstring 同步（v6.51.7 收窄注释）。② `web/src/lib/growth-ocr.test.ts`——TC-FE-03 重写为 6 行夹具 + 5 条识别条目（`gkAuto === 1`；失球 2 时 `gkAuto === 0`、`cleanSheetSide === false`）；TC-FE-07（`allowCounters = false`）回归不变。③ 新建测试计划 `docs/test-plans/v6.51.7-clean-sheet-scope.md`。

**生产核查（只读，回答「已经被联动的清理掉」）**：全库 `clean_sheet` 36 条**全为 `source = 'auto'`**（CB 7 / CDM 15 / CM 2 / GK 1 / LB 6 / RB 5）、**`manual` 0 条** ⇒ 联动从未落库、**无需清理**；全库唯一门将零封 = `growth_events` id 702（A. Areola，诺丁汉森林，`match_ref = '173'`，0.5 XP）来自确认钩子（该场 2:0、他在赛事侧有一条助攻），与联动无关；用户手录的 match 33 批次（13:03–13:05Z）无 clean_sheet（该场 2:1）。用户看到的自动勾只在浏览器草稿里。

**验收**：`npm run typecheck`（三份 tsconfig）0 error；`npx vitest run` **136 文件 / 2230 例全绿**；`npm run build` ✓ 入口 `assets/index-DpFqkcsf.js`（663,313 B，sha256 `de50706addbec6bd4237585498508a6cbe46db727a3ca41931ee5a64f926a6d9`，含 6.51.7）+ 页面 chunk `assets/GrowthEntryPage-DTGACkY6.js`（35,523 B，sha256 `cdc3dbd5947dcf187de22db60ada542f6b7f56429cff224504f69189b4eb5335`）；CSS 入口 `index-BGPWLRxy.css` 未变。

**本地提交**：`a8479da` fix(web) + `ab2423d` chore 版本号 6.51.6→6.51.7 + `3a141fb` docs；**2026-10-16 已 push**（`c451c06..3a141fb`，含上一轮 v6.51.6 上线回写 `e5cd7e6`）；本条上线回写为 docs-only 提交（按惯例不 push）。

**留待补**：① 用户侧真机确认（重传那张图，报告应只勾上场的门将）；② 「条目里出现但实际是替补」无法数据侧区分（截图/首发名单是唯一权威，未覆盖）；③ 双门将同场登场（换人）时两条都会勾——本版按「图里出现即勾」不做区分（罕见，未覆盖）。

## v6.51.6 · 赛事侧成长数据自动补账：没解析到的场次由 cron 重放钩子补齐（2026-10-16）

**状态**：**已上线 2026-10-16**（判级 **patch**：同一链的自愈补丁，无新端点、无页面、**零迁移**；push `a637bd1..c451c06`（4 枚，含 v6.51.5 上线回写 `269dbdf`）触发 CF Workers Builds 自动部署 Version `64c65af4-8e0b-42fb-8ad1-7d9f2d1398d3` @2026-10-16T14:12:38Z；回读 `/api/health` 200（d1/tour_db/kv 全 ok）、线上入口 `assets/index-DvQRIwgv.js`（sha256 `91f85c525c92224d69f68fd3d0df61512138a0439882dfdd95a06851f7530d9a`）与本地逐字节一致；**生产 56 场欠账由既有 cron 三跳清零**（14:15 / 14:20 / 14:25Z：56 → 36 → 16 → 0），auto 事件 +268）｜PRD 无需同步（确认口径与用户可见行为未变）；TECH_DESIGN 只同步 `cron_tick` 一行（`:978`）。

**缘起（用户）**：① 报障「发现生产库有一些应当从赛事侧自动生成的成长数据没有生成」；② 授权动手「坐上来自己动吧」→ 改为「一次性补漏吧，不做大工程了」→ 最终裁决「**算了，还是自动重试吧**」（有效口径 = cron 自动重试，不做一次性脚本）。

**诊断（只读生产 2026-10-16）**：`result_confirmations` 116 行中 `needs_review=1` **56 行，且全是 2026-09-20（49）+ 09-21（7）**，note 清一色「N 项没解析到（队·球员全名）」（例：match 33「5 项没解析到（佛罗伦萨·Álex Baena、佛罗伦萨·Paulo Dybala、切尔西·Mason Greenwood、切尔西·Alejandro Garnacho、切尔西·Pedro Neto）」）；`growth_events` 463 行 = auto 378（appearance 186 / assist 78 / clean_sheet 15 / goal 99）+ manual 85（全部 `match_ref='33'`，用户当天手录）。赛事库 **116 场 finished、未确认 0 场** ⇒ 自动确认健康，缺口在钩子：按确认日统计 auto 事件 09-20 确认 62 场 → **0 条**、09-21 7 场 → 21 条、09-24 起每天 3–52 条（正常）⇒ 根因窗口就是「`fc_id` 关联正在落值」的那两天，09-20/21 两批 69 场里**仅 6 场有 auto 事件**，事件级缺口 **170 个进球 + 140 次助攻**（同批俱乐部侧 auto 仅 goal 7 / assist 5 / clean_sheet 9）。**可补性验证**：56 场 flagged 涉及 162 名球员（152 非 CPU + 10 CPU），**非 CPU 的 152 名全部能按 `fc_id` 认到、0 缺失**，`players.fc_id` 覆盖 18301/18301 = 100%，20 个队名两侧完全一致（无「俱乐部没解析到」残留）⇒ 一次重放即可补齐。

**根因**：`confirmResult`（`src/worker/results.ts`）的钩子只在**确认那一刻**跑一次，认不到球员只标 `needs_review`、**不重试**；当时两库 `fc_id` 尚未落值、姓名回落又扛不住赛事侧全名（`Paulo Dybala` / `Mason Greenwood` / `Pedro Neto` / `Alejandro Garnacho` / `Álex Baena`）vs 平台侧官方缩写名（`P. Dybala` / `M. Greenwood` / `Pedro Neto` / `A. Garnacho` / `Álex Baena`）⇒ 欠账一直挂着，除非人工进管理端点一次重放。

**交付**：① `src/worker/results.ts` 新增 `retryUnresolvedResults(env, cap = 20): XpRetrySummary { scanned, healed, failed }`（`UNRESOLVED_RETRY_MAX = 3`）——扫 `needs_review = 1 AND review_note LIKE '%没解析到%'` 且 `NOT LIKE '%通知发送失败%'` / `'%自动重试已放弃%'`（`ORDER BY match_id LIMIT cap`，cap=20/跳 ⇒ 56 场约 3 跳）；逐场 `replayHooksForMatch(env, match_id)`（内部 `runHooks(..., { notify: false })`，不重发通知）；通了清标记；没通则把重放重写后的 note 截到 300 字符内追加「（自动重试 N 次）」，第 3 次起写「自动重试已放弃：第 N 次仍没解析到，修完数据后可从管理端重放」，此后被 LIKE 过滤不再占额度；单场异常 `console.warn('[xp-retry] 重放 #N 失败：…')` 不中断本跳。② `src/worker/index.ts`：`runSettleTick` 在 `autoConfirmResults` 后调用（注释写明语义），返回体加 `xpRetry`；`tickChanged` 增第 4 参 `xpRetry: XpRetrySummary` 与 `xpRetry.healed > 0` 条件——补账写 `players.growth_xp` 而 `growthXp` 在公开球员载荷（`src/worker/routes/players.ts:1211`）⇒ 真补到账才 purge 公开缓存。③ `TECH_DESIGN.md:978` 的 `cron_tick` 行补 `retryUnresolvedResults`。

**幂等（重放安全前提，逐条核实）**：XP = `growth_events` 的 `UNIQUE(player_id, match_ref, event_type)` + `growth_xp` 增量 `NOT EXISTS` 闸（`src/worker/growth.ts:140-157`）；奖金 = `ledgerMovement` 默认幂等闸 `(club_id, kind, ref_type, ref_id)`（`src/worker/ledger.ts:29`）；比赛日收入 = `match_attendance` 有行即整段早退（`src/worker/home.ts:330`）；通知钩子重放直接跳过。

**验收（本地）**：`npm run typecheck`（tsc --noEmit && tsconfig.worker.json && tsconfig.tests.json）三份 0 error；`npx vitest run` **136 文件 / 2230 例全绿**（v6.51.5 基线 136 / 2228，净 +2 例 = TC-XP-01 补账成功且不双记 / TC-XP-02 三次后放弃 + 通知类标记不碰）；`npm run build` ✓ 入口 `assets/index-DvQRIwgv.js`（663,313 B / gzip 210.89 kB，sha256 `91f85c525c92224d69f68fd3d0df61512138a0439882dfdd95a06851f7530d9a`，含版本串 6.51.6）+ CSS 入口 `index-BGPWLRxy.css` 未变。

**本地提交**：`b474060` fix(worker)（`src/worker/results.ts`、`src/worker/index.ts`、`tests/results.test.ts`）+ `0654690` chore 版本号 6.51.5 → 6.51.6 + docs 枚，**未 push**。

**回读（上线后核对，2026-10-16，三跳轨迹）**：① `needs_review = 1`：**56 → 36（14:15Z）→ 16（14:20Z）→ 0（14:25Z）**，且全库 `review_note` 无一条留下「自动重试 N 次」或「已放弃」⇒ 56 场全部在额度内自愈、没走到放弃分支；② auto 事件 **+268 条**：`goal` 99 → 230（+131）、`assist` 78 → 194（+116）、`clean_sheet` 15 → 36（+21），`growth_events` 总数 463 → 731；比诊断时的朴素估算（赛事侧 170 球 / 140 助）少，差额是**属于 CPU 俱乐部的进球者/助攻者没有平台球员可入账、被 `resolve()` 静默跳过**（既有设计，非漏账）；③ 抽 `match_ref='33'`（`XP` 列名是 `xp`）：用户手录 85 条 + 自动 6 条（3 goal + 3 assist、各 0.5 XP）并存，无重复入账。

**留待补**：① 只自动重试「没解析到」类；「通知发送失败」仍要人工（重放不补通知，清了标记反而掩盖）；② 到 3 次上限后若要再补，仍需管理端 `POST /api/admin/results/:id/replay-hooks` 手点一次；③ 诊断脚本（对账用）在 `%TEMP%`/临时文件，未入库。

## v6.51.5 · 截图识别输入侧稳定化：上传前 2× 放大（不换模型、不改提示词）（2026-10-16）

**状态**：**已上线 2026-10-16**（判级 **patch**：同一条链的可读性修补，无新能力；**零迁移、零服务端改动、零提示词改动**，push `dff7fd9..a637bd1`（4 枚，含 v6.51.4 上线回写 `67ad2fb`）即触发 CF Workers Builds 自动部署 Version `13a090d1-c5e9-4b96-80d6-4b8f88ad74ff` @2026-10-16T12:50:14Z；回读 `/api/health` 200（d1/tour_db/kv 全 ok）、线上入口 `assets/index-CISzZnED.js` 与页面 chunk `assets/GrowthEntryPage-oKNtpqgZ.js`、CSS `index-BGPWLRxy.css` 三件 sha256 与本地**逐字节一致**、匿名 OCR 端点 401；用户侧真机验收待执行）｜PRD 与 TECH_DESIGN 无需同步（端点形状、提示词、模型、`max_tokens` 全未变；变的只是送进去的像素）。

**缘起（用户）**：① 4 张真图跑完后报「有识别错误的情况，也有识别正确但对不上人的情况」；② 追问「模型出这种识别错误的概率大吗」；③ 明确约束「**不要换模型**」，并要求用 brainstorming 探索稳定化思路。

**根因与 spike 结论**：视觉模型按像素切块读图——1920×1080 原图里表格姓名占的像素太少，两处误读是**系统性**的：flashx（关思考）连跑 2 轮 × 4 张 = 8 次调用，**逐次输出一字不差**（`M. Carnesecchi` → `Carnesechi`、`A. Garnacho` → `Garmacho`）⇒ 「跑两遍取一致」这类重试没有收益。输入侧对照实验（ImageMagick 生成变体，原图未动）：原图 3580 tok / 6–9 s / 两处误读 → **全图 2× 放大 6925 tok / 8.7–9.7 s / 4/4 全对**；浏览器 canvas 同款双线性插值放大两张问题图同样读对；**裁切方案否决**（队名区在裁切外，3/4 图 team 变「未知」、teamRaw null）；`glm-4.6v`（106B）当日 8 次调用全 429，不可用。

**交付**：① 新增 `web/src/lib/ocr-image.ts`——`ocrUpscaleTarget(w, h)`（2× 等比放大、最长边封顶 4096、已超长边不缩小、非法尺寸原样）+ `decodedBase64Bytes` + `fileToOcrBase64(file)`（`createImageBitmap` → canvas `imageSmoothingQuality: 'high'` 放大 → PNG；解码后超 4.5MB 回退 JPEG 0.92；再超 / 无 `createImageBitmap` / 解码失败一律退回原图 base64，**不阻断上传**）；② `web/src/pages/admin/GrowthEntryPage.tsx` 删本地 `fileToBase64` 改调该助手（歧义选边的重试复用同一份 base64，逻辑未变）；③ 顺手订正 `runOcr` 上方过期注释（原写「glm-4v-flash 免费档限流」，模型已换）。

**验收**：闸门 `npm run typecheck` 三份 0 error；`npx vitest run` **136 文件 / 2228 例全绿**（v6.51.4 基线 135 / 2219，净 +1 文件 +9 例 = TC-IMG-01..08 八例 + TC-ENTRY-E12 一例）；`npm run build` ✓ 入口 `assets/index-CISzZnED.js`（663,313 B / gzip 210.88 kB，sha256 `081b5c3cd2eb61d423f3486e955c866699894baa1dde48941100d8e3302c5424`，含版本串 6.51.5）+ `assets/GrowthEntryPage-oKNtpqgZ.js`（35,422 B，sha256 `ca0d144a352d72e30a391cb4ef36fa39c18391093d17e993947cf6d53ac5d8d6`）；CSS 入口未变（本版零样式改动）。成本：单图输入 token 3.6k → 6.9k（仍在 [0,32K) 档）⇒ ≈0.002 元/图、一场四图 ≈0.8 分钱；延迟无实质差异。

**本地提交**：`b26bbf3` fix(web)（`web/src/lib/ocr-image.ts`、`web/src/lib/ocr-image.test.ts`、`web/src/pages/admin/GrowthEntryPage.tsx`、`web/src/pages/admin/GrowthEntryPage.test.tsx`）+ `427d5f0` chore 版本号 6.51.4 → 6.51.5 + docs 枚，**未 push**。

**留待补**：① 真实浏览器 canvas 放大的验收（管理端 4 张图复跑，预期认人失败清零）——单测里 canvas 是桩，像素质量只有真机能验；② 若今后出现新的固定误读，可先试 3× 放大再考虑提示词侧的「逐字照抄」规则（本版有意不动提示词）；③ 拼写容错层（编辑距离 / 近似建议）仍不做——放大已消掉已知两处，且上次用户已裁「暂时不做」。

## v6.51.4 · 截图识别三修：认人容忍「姓+首字母」形态 + 视觉模型换 glm-4.6v-flashx 且默认关思考 + 「不保存，继续」真丢草稿（2026-10-16）

**状态**：**已上线 2026-10-16**（判级 **patch**：同一链上的缺陷修补；**零迁移**（不改表）⇒ 上线只需 push，push `e04c478..dff7fd9`（5 枚）即触发 CF Workers Builds 自动部署 Version `85f2f272-22a3-40ae-a2d3-fdb99465fda6` @2026-10-16T12:08:19Z；回读 `/api/health` 200（d1/tour_db/kv 全 ok）、线上入口 `assets/index-Cy37Jlw2.js` 与 `assets/GrowthEntryPage-BVTD6iRd.js` sha256 与本地逐字节一致、匿名 OCR 端点 401）｜**生产 secret 早于代码切换**（Source = Secret Change 自动部署：`LLM_VISION_MODEL=glm-4.6v-flashx` → Version `54459c29-c53d-4fcb-b33f-bf5fd922c94b` @2026-10-16T11:48:57Z；`LLM_VISION_MAX_TOKENS=8192` → Version `112ca117-31ae-4c5c-ac35-d3469f8673e3` @11:49:40Z）｜PRD 与 TECH_DESIGN 无需同步（识别口径与端点形状未变；新增的 `thinking` 字段与 `LLM_VISION_THINKING` 是出站参数）。

**缘起（用户）**：① 4 张真图的质量反馈（12 行认人失败 / 4 行模型读错）→ 用户裁决「**1修**」（只做匹配器形态容忍，「2 暂时不做」拼写容错层）；② 同一条消息里追加「**顺便把模型改成 GLM-4.6V-FlashX，现在有额度了**」，随后更正「flashx，不是 flash 那个免费模型」，并要求「**应该先试图获取 model 元数据列表**」；③ 新报 bug「**点击不保存，继续后没有丢弃未保存改动**」；④ 追问「max-tokens 是 128k，低于 32k 的输入会便宜一半，所以请告诉我如何把当前输入压低一些到 32k 以下」与「这段改完后账单大概多少钱」（用户侧账单估算）。

**根因**：① `matchRosterPlayer`（`src/core/growth-ocr.ts`）四层阶梯全是整名相等比较 ⇒ 库里写全名或只写姓（`Marc Cucurella` / `Álex Baena` / `Pedro Neto` / `Aleix García` / `Andrey Santos` / `Carvajal` / `Ibañez`）对不上截图的首字母缩写（`M. Cucurella` / `Á. Baena` / `P. Neto` / `A. García` / `A. Santos` / `D. Carvajal` / `R. Ibáñez`），7 行被报「认人失败」（另 4 行是模型真读错，属提示词/模型能力问题，本次不做拼写容错）；② 视觉模型是免费档 `glm-4v-flash`（当日持续 429 code 1305 不可用），换 `glm-4.6v-flashx` 后默认开思考：思考 token 计费且单图 13–16s；③ 「不保存，继续」只跑 pending 动作，收起/切比赛/切视图靠面板重挂丢草稿，**换队侧不重挂** ⇒ 草稿留在内存（横幅当时还承诺「换队侧的草稿会保留」）。

**交付**：① 认人第五层 `surname-initial`（`isSameSurnameShape`：姓必须一致；一侧无 given 或 given 逐字相同算兼容；一侧 given 单字则要求首字母相同；多命中不猜）+ `OcrEntry.matched` 第 5 值 + 前端类型镜像 `web/src/lib/api.ts`；② 视觉调用默认关思考（`llmVisionThinkingEnabled` + 请求体对 `bigmodel.cn` 端点带 `thinking: { type: 'disabled' }`，`LLM_VISION_THINKING=on` 保留思考，非智谱端点不带）+ `src/worker/env.ts` 增变量；③ `discardRef`/`discardDrafts` 让「不保存，继续」真正丢草稿（换队侧也丢）+ 横幅文案订正。

**验收**：真实模型四张真图（`E:\成长录入图`，生产提示词 1798 字符）—— flashx **开思考** 13.2–16.1s / out 1604–1958 / reasoning 2097–2762 字符；**关思考 6.6–9.5s / out 652–765 / reasoning 0**，名单与开思考逐条一致，生产提取器可解析；免费档 `glm-4.6v-flash` 复测仍全 429 ⇒ 不采用；`glm-4v-flash` 接受 `thinking` 字段（回滚安全）；模型清单 `GET /api/paas/v4/models` 只有 11 个文本模型、无视觉 id（故按官方文档名取 flashx）。闸门：typecheck 三份 0 error、`npx vitest run` **135 文件 / 2219 例全绿**（v6.51.3 基线 2213，净 +6）、`npm run build` ✓ 入口 `assets/index-Cy37Jlw2.js`（663,313 B，sha256 `1008a0c1fa029ee7878f2cdffd7c207687735200dfbba0d43a4d559b80eff0f5`）；`assets/GrowthEntryPage-BVTD6iRd.js` sha256 `7b7f2eaaf401342d9ddd30108f4c752379c1053e61ebac31be1a2b6ef8976d66`。

**账单口径（官方 pricing.md 2026-10-16）**：GLM-4.6V-FlashX 输入 [0,32K) 0.15 / 输出 1.5、[32K,128K) 0.3 / 3、缓存命中 0.03 元每百万 tokens（缓存存储限时免费）；实测单图 `prompt_tokens` 3,572–3,649 ⇒ 已在最便宜档，**无需为 32K 阈值做任何裁剪**；关思考单图 ≈ **0.0015 元**（3.58k in + 0.66k out），开思考 ≈ 0.0031 元，一场 4 张图 ≈ 0.6 分钱。

**留待补**：① 拼写容错层（Damerau 距离 ≤1 + 位置同族 LCB/RCB→CB + 全队唯一候选）仍不做——用户点名「2 暂时不做」；② `glm-4.6v-flashx` 仍有的小误读（`M. Carnesechi` 缺 s、`A. Garmacho`）留给提示词/模型侧，不写进匹配器（避免把错名救成对名）；③ `src/worker/routes/admin/events.ts:182` 的 `maxTokens: 1200` 待核（文本模型 `LLM_MODEL` 上限未知）。

**本地提交**：`bd0cc94` fix(worker)（认人形态层 + 默认关思考）+ `b37d726` fix(web)（不保存真丢草稿 + 类型镜像）+ `4d56148` chore 版本号 + 本枚 docs；**未 push**（零迁移，push 即部署）。

## v6.51.3 · 截图识别的队名对侧：模型改输出中文队名 + 译名/前后缀漂移容忍 + 同城同前缀歧义保护 + 歧义一键选边（提示带截图英文原文）（2026-10-16）

**状态**：**已上线 2026-10-16**（判级 **patch**：缺陷修补：中英队名对不上让识别必 400；**零迁移**（不改表）⇒ 无需 apply，push `0a07264..e04c478` 即触发 CF Workers Builds 自动部署 Version `43364b87-66f8-49a2-aff4-1921140df1aa`；回读 `/api/health` 200、线上入口 `assets/index-BWgmRcm6.js` sha256 与本地逐字节一致、匿名 OCR 端点 401）｜零生产写；前端只动成长录入页识别报告区（歧义那张一行提示 + 三颗按钮）｜PRD 与 TECH_DESIGN 无需同步（识别口径微调；识别端点只新增可选入参 `side`，缺省行为不变）。

**缘起（用户）**：4 张生产截图全报「截图队名「FIORENTINA」/「CHELSEA」对不上这场比赛（切尔西 vs 佛罗伦萨），确认传对图了吗」——「卡在中英对应了」。

**根因**：`src/worker/routes/admin/growth.ts:499-505` 的队名对侧只做同语言 `foldName` 等值/双向包含；库里 `clubs.name` 全中文（生产 20 队，无中文字符行数 0），截图是 FC26 英文真名。

**交付**：① `OCR_PROMPT` —— `team` 改要中文队名（示例值 `"team": "切尔西"` + 一条映射示例 CHELSEA → 切尔西 / FIORENTINA → 佛罗伦萨 / FC BAYERN MÜNCHEN → 拜仁慕尼黑 / RB LEIPZIG → RB莱比锡 / REAL BETIS → 皇家贝蒂斯；无通行译名才照抄）；② `src/core/growth-ocr.ts` 新增 `teamNameKey`（剥 `rb/fc/ac/…/cpu` 前后缀取核心名）、`teamNameMatchStrength`（强度分层 3 逐字 / 2 核心名相等 / 1 互相包含 ≥2 字）、`isSameTeamName`、`matchOcrTeamSide`（强度高者胜出；两侧同强度回 `'ambiguous'`）；③ 端点：新增可选入参 `side`（`'home'|'away'`，带了就跳过队名匹配、按指定侧走；非法值 400「side 只能是 home 或 away」）；对不上仍是原 400 文案（加截图原文 / 中文括注）；歧义另给 400 **`code=ocr_team_ambiguous`**「截图队名「FC BAYERN MÜNCHEN」（识别为「慕尼黑」）这场两侧都像（A vs B），分不清主客——请点按钮选边，或换一张队名更完整的截图」；④ **歧义保护（用户提出：愿国际米兰 / 现拜仁慕尼黑 vs 慕尼黑1860）** —— 「慕尼黑」「皇家」这类片段两侧同强度不猜、不默认主队；写全则强度高者胜（「国际米兰」3 胜「AC米兰」1；只写「米兰」按核心名相等 2 判给 AC米兰）；⑤ **歧义一键选边（用户 m15308 / m15342 / m15362）** —— `OCR_PROMPT` 增 `teamRaw`（照抄截图英文原名，仅供核对、不参与匹配）；前端报告区把歧义那张渲染成一行提示（显示模型读到的英文原文）+「主队 X」/「客队 Y」/「取消（这张图不预填）」三颗按钮：选边用同一张图带 `side` 续跑（不重选文件、其余图结果保留），取消应对确实传错图（该张不预填、不再打服务端、手填不动）。

**验收（真实模型实测 + 闸门）**：探针 `%TEMP%/probe-ocr.mjs`（生产提示词 + `E:\成长录入图` 4 张图 + `glm-4v-flash` + `max_tokens 1024`）：**4/4 HTTP 200、中文队名精确命中**（佛罗伦萨 ×2 / 切尔西 ×2）、球员名保持英文缩写、`finish_reason=stop`、rows 12、12.1–16.3 s、usage in=3572 out 561–681；**候选名二选一变体 0/4 已否决**（条件式指令在这档小模型不可靠）。**歧义保护落地后复测（同口径重跑）**：4/4 仍全中，15.8 / 14.1 / 15.3 / 15.2 s（平均 **15.1 s**）、出参 654 / 651 / 681 / 645 tokens（占 1024 上限 **63–67 %**，12 行场景留约 1/3 余量）、`finish_reason` 全 `stop`；抽查门将页全文 JSON：页签 `goalkeeping` 正确、9 首发 + 3 SUB（`rating: null`）、门将自检 `1 + 2 = 3` 成立、`selected: null`、数字均为 JSON number。**终稿提示词（含 `teamRaw`，1798 字符）再测**：4/4 仍 200，`team` 中文不变、`teamRaw` = `FIORENTINA` ×2 / `CHELSEA` ×2、球员名仍英文、out 571–666、11.8–20.1 s。`npm run typecheck` 0 error；`npx vitest run` **135 文件 / 2213 例全绿**（基线 135/2199，净 +14 = TC-TEAM-01/02/03/04/05 + TC-OCR-05 + TC-EP-11/12/13/14/15/16 + TC-ENTRY-E8/E9）；`npm run build` ✓ 入口 `web/dist/assets/index-BWgmRcm6.js`（663.31 kB / gzip 210.88 kB，sha256 `705e5f3ce3217561d78bdb20d5102f0769425609ebcbb13d49121cf4fbd9cd4e`，含版本串 `6.51.3`；本版**前端确有改动** ⇒ 入口随「歧义一键选边」重建）。测试计划 `docs/test-plans/v6.51.3-ocr-team-name-chinese.md`。

**抖动登记**：首轮全量 1 例与本次改动无关的失败（`web/src/pages/PlayersLibrary.test.tsx:540` 的 `inert` 断言，jsdom 时序），单文件复跑 39/39 绿、第二轮全量全绿 ⇒ 既有偶发。

**待核（未并本版）**：`src/worker/routes/admin/events.ts:182` 的 `maxTokens: 1200`（文本模型 `LLM_MODEL` 上限未知）。

**本地提交**：`fbef7d6` fix(worker) + `e381f50` chore 版本号 + `deb4ec7` docs + `5d2c968` fix(worker)（歧义保护）+ `30085ad` feat(worker)（歧义一键选边：`teamRaw` + `side` + 三按钮，含前端与测试）+ docs 一键选边回写枚（本提交，2026-10-16）。

**留待补**：英文名兜底映射表（`web/assets/ref/team.json` 696 项 ↔ `clubs.id`）—— 有意不做（多一份真名漂移源）；若日后模型偶发不听话（返回英文名仍 400），再评估落表。歧义片段（只写「慕尼黑」这类）原设想「400 body 带 `candidates` + 前端二选一」**已落地为 `code=ocr_team_ambiguous` + 三按钮（含取消）**（本版 ⑤）。另：用户侧验收（4 张图各跑一次识别）待上线后执行。

## v6.51.2 · 视觉识别 max_tokens 订正：缺省 1024 + `LLM_VISION_MAX_TOKENS` 可配 + 截断明确报错（2026-10-16）

**状态**：**已上线 2026-10-16**（判级 **patch**：缺陷修补、零新增能力、零契约变化；**零迁移 ⇒ 无需 apply**，push `ee46840..0a07264` 后 CF Workers Builds 自动部署 Version `3f2a8e22-6799-4172-9357-0e9d733e422b`；回读 `/api/health` 200、线上入口 sha256 与本地逐字节一致、OCR 端点匿名 401）。`PRD.md` / `TECH_DESIGN.md` 无需同步（无规则与契约变化）。

**缘起（用户 m14677）**：「成长录入截图识别报LLM 返回 400：`{"error":{"code":"1210","message":"max_tokens参数非法：限制数值范围[1,1024]"}}`，图片来自 `E:\成长录入图`」—— 该路径自 v6.43.0 上线起必错。

**根因**：`src/lib/llm.ts:110` 的 `llmVisionJson(..., maxTokens = 4096)` 缺省 4096 vs 生产视觉模型 `glm-4v-flash` 上限 1024 ⇒ 参数校验阶段 400（0.4s、不进推理）；spike `scratch/v643-spike/spike.mjs:174` 原有按模型分档，移植生产代码时丢失。诊断阶段实机探针（智谱直调、真图）：4096 → 400 原文一致；1024 → 200 / 24s / `out=648` / `finish_reason=stop`。

**交付**：① `src/lib/llm.ts`：`VISION_MAX_TOKENS_DEFAULT = 1024` + `llmVisionMaxTokens(env)`（`LLM_VISION_MAX_TOKENS` 可配，缺省 / 非法一律 1024）+ `llmVisionJson` 签名 `maxTokens?: number`；② `src/worker/env.ts` 声明新变量；③ `finish_reason === 'length'` 明确报错并要求重试（JSON 仍可解析也不放行）。调用点 `growth.ts:491` 不改。

**验收数字**：`npm run typecheck` 三份 **0 error**；`npx vitest run` **135 文件 / 2199 例**全绿（+3 = TC-EP-08/09/10，`tests/growth-ocr-endpoint.test.ts` 7 → 10 例）；`npm run build` 成功（本地入口 `assets/index-D_Vc8k4n.js`，sha256 `9ceb33bfba2e54d5fedefb48e0ff7c43d10dc52fc598e566d19fdf58f78d0fc1`，含版本串 `6.51.2`）。测试计划 `docs/test-plans/v6.51.2-ocr-vision-maxtokens.md`。

**待核（未并本版）**：`src/worker/routes/admin/events.ts:182` `maxTokens: 1200`（文本模型 `LLM_MODEL` 上限未知，确认生产文本模型后另批处理）。

**本地提交与上线**：`48ca064`（fix(worker)）/ `fab51a0`（chore 版本号 6.51.1 → 6.51.2）/ `0a07264`（docs）；push `ee46840..0a07264` 已执行（含上轮 `8776c06` v6.51.1 上线回写）。**备选模型 `glm-4.6v-flash` 实测不采纳**（429 `code 1305` 限流 + 1024 输出被推理吃满，用户裁决只用 `glm-4v-flash`）。

## v6.51.1 · 品牌池表格显示微调：来源/状态列不再折行 + 新增「总部」只读展示列 + 收窄行业/热度列宽（2026-10-16）

**状态**：**已上线 2026-10-16**（Version `7fc239a6-ff2f-4283-b6c6-955a12b26e0d`，push `0f5a216..ee46840`；**零迁移 ⇒ 无 apply**、零生产写；线上入口 `assets/index-SfH_zacy.js` 与惰性块 `assets/BrandsPage-BuCzDGdC.js` 的 sha256 与本地构建**逐字一致**、CSS 含 `.brand-meta-cell`、入口含版本串 `6.51.1`；回读 `/api/health` 200 / `/api/clubs` 200 / 匿名 `/api/admin/brands` 401）。判级 **patch**（无新增能力，纯展示微调）。本地闸门：`npm run typecheck` 三份 0 error、`npx vitest run` **135 文件 / 2196 例**全绿、`npm run build` 成功；浏览器实测（本地 dev 8791，1280×720）表头 9 列与 28 行渲染正常。测试计划 `docs/test-plans/v6.51.1-brand-table-display.md`。

**缘起（用户 m02096 / m02183）**：①「来源 状态两列对应文字折行了，减小字号」；②「行业和热度减小列宽，加入『总部』一列，在行业之前（仅展示列）」。

**交付**：`web/src/pages/admin/BrandsPage.tsx` —— 来源 / 状态两列挂 `.brand-meta-cell`；桌面表格在「行业」之前插入只读「总部」列（取 `row.hq`，空值「—」，**不挂输入控件**），列序 = 品牌 / 总部 / 行业 / 热度 / 档位 / 来源 / 状态 / 生效冠名 / 操作（9 列，展开行 `colSpan` 8 → 9）；窄屏卡片流元信息行同步补「总部」；行业输入 96 → 72、热度 72 → 56（档位 84 不动）。`web/src/styles.css` 新增 `.brand-meta-cell { font-size: 12px; white-space: nowrap; }`（规则落样式表、行内不带尺寸 ⇒ 不触 `tests/mobile-baseline.test.ts` 的固定宽禁令）。`tests/mobile-baseline.test.ts` 的 `FIXED_WIDTH_ALLOWLIST` 两条同步登记（`96` → `72`、`72` → `56`，各恰好命中 1 次、清单外零命中）。`web/src/pages/admin/BrandsPage.test.tsx` 新增 **TC-BR-04**（九列列序 + 总部格纯文本无控件 + 两列类名 + CSS 规则静态锁），该文件 4 例。

**验收数字**：typecheck 三份 0 error；`npx vitest run` **135 文件 / 2196 例**全绿（+1 例 = TC-BR-04；`BrandsPage.test.tsx` 3 → 4 例）；`npm run build` 成功。浏览器实测（dev 8791，1280×720）：表头 `[品牌, 总部, 行业, 热度, 档位, 来源, 状态, 生效冠名, '']`、28 行；首行总部「巴塞尔」72px 宽 / 12px / nowrap / 无控件、行业 input 72px、热度 input 56px、来源「种子」与状态「在池」单行 12px。

**上线记录（2026-10-16 已执行）**：本地 commit `06509c7`（fix(web)）/ `1ccbdb7`（chore 版本号）/ `ee46840`（docs）→ push `0f5a216..ee46840`（走 `ssh://git@ssh.github.com:443`，22 端口被挡）→ CF Workers Builds 自动部署 Version `7fc239a6-ff2f-4283-b6c6-955a12b26e0d` @2026-10-16T05:28:39.815Z（100%）→ 资产核对：入口包与 `BrandsPage-*` 惰性块 sha256 与本地 `web/dist/` 逐字一致、线上入口含版本串 `6.51.1`、CSS 含 `.brand-meta-cell`、`/api/health` 200。本版不含后端 / 迁移 / 规则改动（`PRD.md`、`TECH_DESIGN.md` 无需同步）。

## v6.51.0 · 强制拍卖解禁与可指定挂牌价（前六降参考值 + 预检端点）+ 品牌池三批（全虚构化 28 家 / 冠名落点名 / 企业档案 / 招商性格与对赌抽签引擎）（2026-10-15）

**状态**：**已上线 2026-10-16**（Version `5d4385eb-6e88-45fa-bb2c-1ee065eea221`，push `0157d87..0f5a216`；迁移 `0071` → `0072` → `0073` → `0074` → `0075` 已按序 apply 生产（五条全 ✅、`migrations list --remote` 无待应用），回读通过：`brand_pool` 28 行 / `origin='中资'` 6 / `style='对赌'` 7 / 档案 9 列 28 行齐备 / 13 个真实品牌名残留 0；`naming_contracts` 新列 `venue_name`、`bet_terms` 均在（存量 0 行）；线上资产与本地构建逐字一致（主包 `index-SaRKu1mz.js` + 新惰性块 `ShopPage-yP3didCV.js` / `BrandsPage-DAGlYRL2.js` 均含新文案、HTTP 200））。本地闸门全绿：`npm run typecheck` 三份 0 error、`npx vitest run` **135 文件 / 2195 例**全绿、`npm run build` 成功；`scripts/e2e/smoke.mjs` ㉓ 已改新口径，并在本地 dev（8791）实测 **27 / 28 通过**——本版 ㉓ 通过，唯一失败 ㉒ 是 **v6.48.0 存量缺陷**（断言要 `action='club_country_set'` 行、端点 `src/worker/routes/admin/growth-tier.ts:113` 只筛 `growth_tier%`，两者同出提交 `1593362`），本版未擅自改端点过滤。**㉒ 已于 2026-10-16 修正（用户裁决「只改断言、不扩端点过滤」）**：改为按行 id 增量断「效果」—— 改国家后变更清单新增行数须 === 重算回报的 `up + down` 且每行 `action='growth_tier_set'` / `targetType='player'` / `after.auto === true`（批次汇总行 `growth_tier_recompute` 只由管理端批量重算入口写，这条路径上不产生）；修正后本地 dev 8791 `npm run test:e2e` = **28 / 28**（产品代码零改动）。**上线顺序硬约束 = 迁移 `0071` → `0072` → `0073` → `0074` → `0075` 一次按序 apply 生产 → push → 部署 → 回读**（顺序不可打乱：`0073` 的全虚构化改名必须早于 `0074` / `0075` 的档案与性格配种）。交付记录 `memory/plan-v6.51.0-forced-auction-and-brand-pool.md`（强拍批）+ 品牌池三批 `memory/design-brand-pool-structure.md` / `memory/plan-v6.51.0-brand-venue-naming.md`（批 1 落点名）/ `memory/plan-brand-fictionalize-pool.md`（批 2 改名）/ `memory/plan-brand-profile-and-style.md`（批 3 档案与性格）；测试计划 `docs/test-plans/v6.51.0-forced-auction-and-brand-pool.md` + `docs/test-plans/v6.51.0-brand-pool-fictionalize-profile-style.md`。

**缘起（用户 m13213）**：「把管理端强制拍卖改为无限制，本队非门将CA前六仅作为一个校验参考值，不强制；品牌池写一些新东西，并统一品牌名为中文」。**追加（用户 m13596）**：「强制拍卖可指定挂牌价，并入此版」。裁决：① 强拍人选**完全解禁**（管理组自担判断，参考值只提示）；② 预检与建单**同源同文案**（预检说会被拒的，建单必被拒）；③ 品牌池统一中文名并加 9 家（热度布局避开头部三家与既有两个新兴档，档位 / 名额 / 热度规则口径一律不动）；④ 挂牌价**可指定**（缺省 1m 保持原口径；下游随价——起拍价即挂牌价、下架费 = 10% × 挂牌价、税 = 整单 50% × 成交价）。**品牌池三批（同版并入，设计 `memory/design-brand-pool-structure.md`）追加裁决**：⑤ 全池**虚构化 + 欧洲化**（避免真实品牌名与商标风险；池 16 → 28 = 22 家欧洲属地 + 6 家中资，中资全在口碑档并带「中资」标签）；⑥ 品牌带**企业档案**（英文名 / 全称 / 品牌色 / 口号 / 总部 / 简介 / 性质），管理端可编辑、教练端可看；⑦ 冠名带**落点名**（`品牌·球场原名`），合同落库即快照、站内信署名；⑧ 招商**性格**（稳健 / 进取 / 对赌，迁移里的 `style` 列）决定递什么套餐，对赌合同签约时按品牌**偏好标签**（`prefer`）加权抽签生成两条窗级指标条款（取代逐品牌硬编码），并带四层硬护栏（阈值上下限触界即剔除重抽、单窗支出 ∈ [0.70,1.20]×底价、合同期奖金 ≤ 2.0×底价、无主场判不达）。

**交付（服务层）**：`src/worker/ops-schedule.ts` 抽出 `opBlockReason(db, opKey)`（未登记 / 全 none 回 `null`，否则回 `{status, message, errCode}`），`assertOpOpen` 改为「取原因再抛」——行为零变化，但让预检能给人话原因。`src/worker/bypass.ts` 新导出 `ForcedAuctionReference` / `ForcedAuctionBlocker` / `ForcedAuctionInspection` / `inspectForcedAuction(env, playerIdInput)`：删三门将 / 缺 CA / 非前六硬闸；保留五闸（无归属 404、无窗 409 `no_window`、时刻表 `transfer_forced_auction` 段、CPU 队 400、状态非 `normal` 与已在市场流程里 400）；参考值 `reference = {playerId, playerName, clubId, clubName, position, ca, isGk, caRank, topSixLine, inTopSix, nonGkWithCa}`（`caRank` = 队内非门将 `ca` 严格更高者 + 1；`topSixLine` = 队内非门将 CA 降序第 6 名，不足 6 人则 `null`；门将 / 缺 CA ⇒ `caRank` / `inTopSix` 为 `null`）。`createForcedAuction` 改为「inspect → `blockers[0]` 抛同文案 → 建挂牌」，响应新增 `reference`；竞价格式 / 整单 50% 税 / 取消链全不变。

**交付（可指定挂牌价，m13596）**：`src/worker/bypass.ts` 新导出 `parseForcedAuctionPrice(input)`——`undefined` / `null` / `''` 回 `FORCED_AUCTION_PRICE`（1m，`src/core/bypass-rules.ts:20` 改注释为「默认挂牌价」）；否则 `Number()` 校验「有限且 > 0」（不满足 ⇒ 400 `挂牌价须为正数（单位 m）`，与普通挂牌同文案）+ `round2` 两位小数。`createForcedAuction(env, actor, playerIdInput, askPriceInput?)` 把该值同时用于 `listings.ask_price` 落库、审计 `after.askPrice`、响应 `askPrice`。下游自动随价：起拍价 = 挂牌价（`validateBidAmount`），下架费 = `delistFee` = 10% × 挂牌价（默认 1m ⇒ 仍 0.1m），成交税 = 整单 50% × 成交价。

**交付（端点与前端）**：`src/worker/routes/admin/market.ts` 增 `GET /api/admin/forced-auctions/preview?playerId=`（`requireAdmin` 无权限串，只读回 `{reference, blockers}`，**不写库**）；`POST /api/admin/forced-auctions` 接收可选 `askPrice` 并透传。`web/src/lib/api.ts` 增 DTO 三型 + `ForcedAuctionResult.reference`；`web/src/pages/admin/MarketPage.tsx` 增 `referenceLine()`（「非门将 CA 队内第 N 位（前六线 CA X），落在前六 / 不在前六（同样可挂）」；门将 / 缺 CA 专门文案；末尾缀「⚠ 现在挂出会被拒：<原因>」或「可挂出」），球员 ID 一填即显（React Query key `['admin','forced-auction-preview', playerId]`）；增「挂牌价（m）」输入（默认 1、`step 0.5`、非正数禁用挂出），提示文案「按给定挂牌价强拍（默认 1m，起拍价即挂牌价，之后每次加价 ≥ 1m；窗尾无人出价按下架费 10% 挂牌价收）+ 人选不限 + 参考不强制」，成功 toast 带球员名、参考值与本单挂牌价。

**交付（迁移 `0071_brand_pool_expand.sql` 与行业系数）**：`CVS Health` → **西维斯健康**（`brand_pool` + `naming_contracts` 两处幂等 UPDATE；生产 `naming_contracts` 实测 0 行 ⇒ 影响面为零，`market_offers` 走 `brand_id` 不受影响）；新增 9 家（`source='builtin'` / `status='adopted'` / `INSERT OR IGNORE`）：青云乳业 0.82 饮食、长风汽车 0.88 汽车、白马体育 0.86 运动、极星运动 0.95 运动（新兴）、天工重工 0.74 制造、鲸涛饮品 0.91 饮食（新兴）、磐石银行 0.79 金融、迅达通讯 0.84 科技、星野文旅 0.68 文旅。`src/core/config.ts` 的 `naming_industry_factors` 默认表补 汽车 1.05 / 金融 1.15 / 制造 1.1 / 文旅 0.9（未登记行业回 1.0；**config 键数不变** ⇒ CONFIG_KEYS 长度与插件同值口径不动）。池规模 7 → 16 的连带影响已全量核对：档位自动校准按热度重算（头部不变）、招商轮报价量改 16 家口径（既有断言全部同步）。

**交付（批 1 · 冠名落点名，迁移 `0072_brand_venue_naming.sql`）**：`naming_contracts` 新增 `venue_name TEXT NOT NULL DEFAULT ''`（落库即快照 ⇒ 品牌改名 / 球场更名不影响已生效合同的展示名）。`src/worker/naming-ops.ts` 新导出 `composeVenueName(brand, stadiumName)`（`品牌·球场原名`，球场名为空回 `''`）与 `venueNameOf(snapshot, brand, stadiumName)`（快照优先、空则现拼 ⇒ 老合同也能显示）。写入点三处全部补值：`src/worker/market-ops.ts` 的 `acceptOffer`（新签，offer 查询补 `LEFT JOIN stadiums`）、`activateQueuedStatements`（接班转正）、`renewNaming`（续约 `UPDATE`）。读侧：`GET /api/me/club` 增 `home.namingVenueName`、`namingContractDto.venueName`、`offerDto.venueName`、`src/worker/weather-ops.ts` 的 `stadium.venueName`（无冠名 `''`；`stadium.name` 语义不变 ⇒ `src/worker/routes/fixtures.ts` 等消费点零改动）。站内信 `naming_offer_activated` 改「「{落点名}」正式启用（{套餐}套餐，{费率}M/窗 × N 窗）。」+ 署名行「—— {品牌}（{总部}）」，无落点名回落原句。前端：`web/src/pages/club/VenueTab.tsx` 球场标题用落点名、`web/src/pages/shop/venueCards.tsx` 报价卡「签下将命名为 …」+ 合同卡标题用落点名。验收用例在 `tests/naming-brand-profile.test.ts`（签约落库 / `/api/me/club` 读侧 / 老合同现拼 / 解约后 `null`）。

**交付（批 2 · 品牌池全虚构化与欧洲化，迁移 `0073_brand_fictionalize.sql`）**：池 **16 → 28 家** = 22 家欧洲属地造词名 + 6 家中资（长风汽车 / 白马体育 / 青云乳业 / 精卫重工 / 星海通讯 / 霜降茶业，全在口碑档、`origin='中资'`）。12 家真实品牌名改虚构名（亚马逊 → 奥维恩、麒麟生物 → 凯利昂生物、阿迪达斯 → 维洛、可口可乐 → 斯科尔汽水、海底捞 → 洛森餐饮、极星运动 → 诺迪运动、鲸涛饮品 → 维奥莱饮品、迅达通讯 → 埃斯洛通讯、磐石银行 → 罗讷银行、天工重工 → 莱茵斯重工、`CVS Health` / 西维斯健康 → 埃尔巴草本、星野文旅 → 奥拉维文旅；`brand_pool` 与 `naming_contracts.brand` 两处幂等 `UPDATE`）；新增 12 家（维斯兰科技 0.93 科技 / 瓦隆酿造 0.90 饮食 / 塞拉越野 0.89 运动 / 诺德保险 0.87 金融 / 泰拉蒙汽车 0.86 汽车 / 瑟兰制药 0.84 医疗 / 洛朗烘焙坊 0.83 饮食 / 精卫重工 0.81 制造 / 霜降茶业 0.78 饮食 / 比特兰科技 0.76 科技 / 梅尔泽证券 0.74 金融 / 阿尔维文旅 0.70 文旅；`INSERT OR IGNORE`）。热度 / 行业 / 档位布局一律不动（头部仍 奥维恩 / 凯利昂生物 / 维洛）。回滚 = 反向 `UPDATE` + `DELETE` 新增 12 家。**如实登记**：22 家欧式名全为造词、按构造不指向真实公司，但未经商标库核验（核查渠道未打通），建议上线后抽查 3–5 个。

**交付（批 3 · 企业档案与招商性格，迁移 `0074_brand_profiles.sql` / `0075_brand_style.sql`）**：`brand_pool` 增 7 档案列（`name_en` / `full_name` / `color` / `slogan` / `hq` / `intro` / `origin`，全 `TEXT NOT NULL DEFAULT ''`）+ 28 家配种（22 家欧洲属地；6 家中资 `origin='中资'` 且属地为中国城市）；再增 `style`（稳健 / 进取 / 对赌）与 `prefer`（1–3 个偏好标签）两列 + 28 家配种，其中 **7 家 `style='对赌'`**（维斯兰科技 / 洛森餐饮 / 塞拉越野 / 泰拉蒙汽车 / 洛朗烘焙坊 / 霜降茶业 / 比特兰科技）；`naming_contracts` 增 `bet_terms`（条款快照 JSON，空 = 老合同走旧绝对线）。管理端 `src/worker/routes/admin/brands.ts`：`GET` 增 9 列（含 `style` / `prefer`）、`POST` 可选带档案字段、`PATCH` 增校验（长度上限 `name_en` 40 / `full_name` 30 / `slogan` 20 / `hq` 20 / `intro` 80；`color` 空或 `^#[0-9A-Fa-f]{6}$`；`origin` ∈ {`''`,`中资`}；`style` ∈ 三枚举或空；`prefer` 去重且 ≤3 个、标签 ∈ {冠军相, 高上座, 死忠规模, 大场馆}；空串清空；「至少给一个字段」含档案键；审计 before/after 全字段）。教练端：`namingContractDto` / `offerDto` 平铺 `brandProfile`，报价卡与现约卡显示口号 / 「总部 · 行业」/「中资」标签 / 简介折叠；`src/worker/notify.ts` 站内信附署名行。管理端 `web/src/pages/admin/BrandsPage.tsx` 行内编辑与新增表单加 9 项（取色器 + 文本兜底、简介 textarea、性质与性格下拉、4 个偏好标签勾选，列表行显示色块 + 英文名 + 「中资」标签），样式在 `web/src/styles.css`（`.brand-profile-grid` / `.brand-color-chip`）。

**交付（批 3 · 招商轮风格化与对赌抽签引擎）**：`src/worker/market-ops.ts` 新导出 `packageNoForBrand(tier, style)`（稳健→1 / 进取→2 / 对赌→3，空或脏值回 `packageNoForTier`）⇒ 招商轮（`buildRoundStatements`）与事件上门（`spawnVisitOffer`）都按性格递套餐；新增 `preferHitCount` / `loadClubSignals(env, season)`（死忠规模 = `stadiums.fans` 前 25%、大场馆 = `capacity` 前 25%、高上座 = 上赛季 `match_attendance` 平均上座率前 25%、冠军相 = 上赛季 `league_premier` 冠军；样本 < 4 队退化取最高 1 队）⇒ 招商轮排序键改 `(prefer 命中数 desc, 底价 desc)`（品牌偏好的队伍优先收到报价）。`src/worker/naming-ops.ts` 的 `SatisfyConfig` 增 `preferBonus` 0.02 / `preferBonusCap` 0.04（`market_satisfy_config` 键，`finiteOr` 兜底），`evolveSatisfactionForClub(..., preferHits = 0)` 在 `satisfactionDelta` 之后并入 `min(命中数 × 0.02, 0.04)`（`src/worker/home.ts` 供料）。**对赌条款引擎**：`buildBetTerms(db, clubId, brand, season, windowSeq)` 紧邻 `buildPackages`，签约 / 接班转正 / 续约三处与 `pkgJson` 同点生成快照 —— ① 6 条窗级指标（`attend` / `sellout` / `fans` / `points` / `goals` / `cleansheet`）按适用性（`n ≥ 3` 等）进池；② 用品牌 `prefer` 标签乘性加权轮盘抽第一条、排除同相关族（A={attend,sellout}、B={points,goals}、C={fans}、D={cleansheet}）抽第二条；③ 队伍强度三分位（近 3 窗场均积分，退化死忠 / 中位）定 p（强 0.34 / 中 0.42 / 弱 0.50）；④ 计数型取 `(1−p)` 分位、比率型 `T = B + z_p × σ`（σ 样本 < 2 窗时 `attend` 0.06 / `fans` 0.02）反解阈值；⑤ 近 3 窗回测纠偏（hitRate ∉ [0.30,0.55] ⇒ p 反向 ±0.06、最多两档、钳 [0.28,0.58]）；⑥ 写 `bet_terms` v2 快照 `{v, seed, p, strength, backtest, dropped, items[{m, threshold, baseline, nBase, pTarget, guard}]}`。随机源沿用 `src/worker/venue-ops.ts` 的 `seededUnit`（FNV-1a + splitmix32），seed = `(season, windowSeq, clubId, 品牌哈希)` ⇒ **同签名逐字恒定（关窗批重跑一致、测试可复现）**，多样性靠换季换窗。**四层硬护栏**：G1 `betGuardBounds`（唯一实现点：`attend` 下限 `max(B+0.01, 0.30)` / 上限 `min(0.90, B+0.05, B×1.15)`、`B ≥ 0.85` 不进池；`fans` [0.010, `min(0.060, B+0.02)`]、σ 封顶 0.02、`B < 0.005` 或 `B > 0.05` 不进池；`points` [`max(1, round(n×0.4))`, `floor(n×2.2)`]；`goals` [`max(1, round(n×0.3))`, `floor(n×2.4)`]；`cleansheet` [1, `ceil(n÷3)`]；`sellout` [1, `max(1, ceil(n×0.7))`]、`n < 3` 或池内满座率 > 0.5 不进池）+ G1b **触界即剔除重抽**（绝不钳低）+ G1c 兜底链（池 ≥2 抽 2 条 = 1.20×底价上限 / =1 抽 1 条 = 0.95× / =0 取触界最轻一条钳到上限记 `guard='ceil'` / 无基线且无主场走池默认基线记 `guard='pool_default'` / 结算无条款或无主场 ⇒ 零奖金不倒扣记 `no_data`）；G2 单窗支出 ∈ [0.70, 1.20]×底价（每项奖金 = 底价 × 0.25、费率 0.70、不达线不倒扣）；G3 合同期累计奖金 ≤ 2.0×底价、支出 ≤ 4.80×底价；G4 无主场窗的 `attend` 判不达（不沿用旧「无主场缺省 1」）；G5 快照与结算审计留 `dropped` / `guard` / `no_data`。**结算双路**：`windowNamingStatements` 在 `bet_terms` 非空时逐条评估、每条各发一笔 `naming_bonus`（memo「{品牌} 对赌奖金（{指标} 达线：实 X / 线 Y）」），空 / v1 旧格式 / 坏 JSON 走旧 `bet_attend` / `bet_fans`（老合同零改动、不抛错）。纯函数已导出便于单测：`betGuardBounds` / `deriveOne` / `deriveBetPool` / `chooseBetItems` / `betWeights` / `normalQuantile` / `parseBetTerms` / `parsePreferTags`。

**验收数字**：typecheck 三份 0 error；`npx vitest run` **135 文件 / 2195 例**全绿（强拍 9 例 + 品牌池三批新增 `tests/naming-bet-terms.test.ts` 22 例 / `tests/naming-brand-profile.test.ts` 11 例 / `tests/naming-bet-scale.test.ts` 8 例 / `web/src/pages/admin/BrandsPage.test.tsx` 3 例（品牌池档案区默认收起），另改名与口径同步 6 个既有文件）；`npm run build` 成功；`node --check scripts/e2e/smoke.mjs` 通过。**独立复审（code-review-skill）后的三处实现修正**：① 阈值反解的样本场次 `n` 改由 `expectedWindowScale(samples)` 给出 —— **近 3 窗同尺度场次均值取整**（`home` = 主场场次、`all` = 已确认全部场次；无历史 `{0,0}`）；原实现读 `season_windows.tournament_id` 取赛程，该列在 `0014` 迁移后**已休眠**（全仓唯一写点 `src/worker/window-machine.ts:170` 的建窗），生产 `n` 会恒 0 ⇒ 四个计数型指标永久出池。② **反解尺度 = 结算尺度**（`attend` / `sellout` 用主场尺度，`points` / `goals` / `cleansheet` 用全窗尺度 —— 结算只读 `result_confirmations`，无主客区分）：`scaleN(m, scale)` 按指标取尺度，`deriveBetPool` / `chooseBetItems` 接受 `number | BetScale`；否则线被顶到 0.916–0.974、破经济式与 G2/G3 支出界。③ **G3 加固**：每项奖金 = `min(0.25, 1 / windows_total) × 底价`（4 窗仍是 0.25；`windows_total` 调大也不破 G2 ≤ 1.20× / G3 ≤ 2.0× 底价），结算不再读 `bonus_amount`（配置 `naming_params.bet.bonusRate = 0.7` 保留为旧展示口径：`0.7 × 对赌费 ≈ 0.49 × 底价`，恰好对应「两项全达 0.5 × 底价」，故配置不改）。**本批实测发现（如实登记）**：① `guard='ceil'`（可行池 = 0）在当前参数下生产不可达 —— `fans` 恒可入池（池默认基线 0.03、σ 兜底 0.02、`z ∈ [−0.202, 0.583]` ⇒ 线 ∈ [0.026, 0.042] ⊂ G1 的 [0.01, 0.05]），该分支仅由合成状态用例锁定；② `z ≤ 0`（p ≥ 0.5，弱队）时 `attend` 线 = B < G1 下限 `B+0.01` ⇒ 必然触界剔除（**护栏优先级高于「弱队更易达线」的取向**，若常态化触发应调上限数值而非退护栏）；③ 仓内无死忠历史表 ⇒ `fans` 恒走池默认基线（数据可得性硬限制，非取舍）；④ 计数型反解取「最大的 T 使 P(X ≥ T) ≥ p」（即 (1−p) 分位），与设计文字「取最小整数 T」字面不符、按经济意图（单条达线概率 ≈ p）落地并在代码注释说明；⑤ 展示字段与实际发放不逐分相等：`bonus_amount`（旧展示口径）≈ 0.49 × 底价 vs 实发上限 0.5 × 底价。修正细节与落点索引见 `memory/design-brand-pool-structure.md` §4.9。

**留待（待令）**：迁移 `0071` → `0075` 一次按序 apply 生产 → push → 部署 → 回读（`GET /api/admin/brands` **28 家全虚构名** + 档案 / 性格 / 偏好齐全 + 「中资」6 家、30 家口径的行业系数正常、`GET /api/admin/forced-auctions/preview?playerId=<真实球员>` 200 + 参考值、生产 `brand_pool` grep 无旧真实品牌名残留）；起 dev 服务器做一次人工验收（冠名市场报价卡 / 球场落点名 / 管理端品牌池编辑 / 对赌合同签约抽签）；对赌引擎上线后观察 `dropped` 占比与 `guard='ceil'` 出现频率（首季仅 1 窗数据 ⇒ 大量走池默认基线属预期），必要时按设计 §4.8 G1 调上限数值（**不得退护栏、不得回退旧绝对线**）。本批不含 config 改动（`sea_enabled` 等仍维持现态；`market_satisfy_config` 只在缺键时由 `finiteOr` 补默认）。

## v6.50.0 · 海捞两阶段（暗标段密封标 + 明标段原样）：窗口批次制 + 统一开标 + 管理端开标口（2026-10-15）

**状态**：**已上线 2026-10-15**（Version `c1f7e6a6-0f69-4d79-b9dc-9b04b3cf66af`，push `0157d87`；迁移 `0070` 已 apply 生产、回读通过）。代码/测试/文档已完成，本地闸门全绿：`npm run typecheck` 三份 0 error、`npx vitest run` **131 文件 / 2147 例**全绿、`npm run build` 成功。判级 **minor**：新增两张表 + 三处触发器/索引 + 一个新服务文件 + 一条到期适配器 + 关窗钩子 + 通知 4 模板 + 两枚 config 键 + 七个端点（教练 3 / 管理 4），`sea_enabled` 默认 `false` 且时刻表该行默认 `none` ⇒ **上线即与上线前行为逐字一致**（双保险安全默认）。**上线顺序硬约束 = 迁移 `0070` 先 apply 生产 → push → 部署 → 回读**（新代码读 `sea_batches`/`sea_sealed_bids`，并给 `transfers` 加 `sealed_bid_id`）；**上线后仍保持关闭**，确认无误再单独一步开 `sea_enabled=true`（回滚位保持）。迁移号从 `0070` 起（`0068`/`0069` 被并行会话 growth-tier 与时刻表占用）。

**缘起（用户 m11201）**：「头脑风暴探索转会各类型定时关闭，以及海捞分为暗标阶段和明标阶段，利用 architect-designer」。经组织方式探索后由用户裁决 **窗口批次制**：每个转会窗固定两段——开窗时自由身池**整体进暗标批次**、统一截止开标（金额与出标方保密、价高者得）；之后进**明标段 = 现有海捞流程原样**（公开、窗口内随时提交、先到先得、审核 → 工资谈判 → 过户；不做公开竞价、不复用挂牌链）。设计定稿 12 条口径与 10 条落地偏差见 `memory/design-sea-two-phase.md`；增量计划 `memory/plan-v6.50.0-sea-sealed.md`。

**交付（数据层，迁移 `0070_sea_sealed.sql`）**：`sea_batches(id, season, window_seq, status sealed|settling|opened|cancelled, sealed_at, deadline_at, reminded_at, opened_at, opened_by, note, created_at)` + UNIQUE `(season, window_seq)` + `(status, deadline_at)` 索引；`sea_sealed_bids(id, batch_id, player_id, club_id, new_release_fee, hold_id, status sealed|won|lost|void|withdrawn, submitted_at, updated_at, resolved_at, void_reason)` + UNIQUE `(batch_id, player_id, club_id)`（**同球员同队限一份**）+ 两组查询索引；`fund_holds` 插入守卫触发器 `fund_holds_sea_sealed_guard`（`WHL_SEA_REJECT_CLOSED`（该批次已不在收标）/ `_AMOUNT`（冻结额必须 = 标价 × 30%，按标上的价校验）/ `_FUNDS`（可用额 + 本 ref 自己的冻结），与 0005/0037/0063 同形）；`transfers.sealed_bid_id` 列 + **部分唯一索引** `idx_transfers_sealed_bid`（`WHERE sealed_bid_id IS NOT NULL`，普通海捞/挂牌单不受影响）+ `transfers_sea_sealed_release` 终态触发器（单据 `rejected` ⇒ 冻结 `released` + 该标置 `void`；`completed` ⇒ 冻结 `settled`）。

**交付（服务层，`src/worker/sea-sealed.ts` 新建）**：`seaEnabled`（config `sea_enabled`）/ `loadSeaPhase` / `ensureSeaBatch`（**惰性建批**：时刻表 `transfer_sea_sealed` 行进段**且终点是具体时间**才建批——随窗锚拿不到统一截止，不开批次）/ `findBatch` / `loadSeaPhaseView` / `submitSealedBid`（**单批原子**：改标 = 改价 + 释放旧冻结 + 插新冻结同一批；新标 = 插标 + 插冻结同一批（`ref_id` 取 `last_insert_rowid()`），随后小批回填 `hold_id` + 审计 `sea_sealed_bid`/`sea_sealed_rebid`；触发器裸错映射成人话）/ `withdrawSealedBid`（`withdrawn` + 解冻）/ `openSeaBatch`（按球员分组取**最高价、同额取最早** → **重跑资格链** `checkSeaSignEligible`（用批次自己的 `season/window_seq` 当窗口引用，关窗开标时没有开放窗口）→ 胜出者建 `transfers(type='free_agent', status='pending_review')` + `review_task`（**复用现有审核链** → 工资谈判 → `completeTransfer` 过户）+ 其余解冻 + 通知 → 批次 `opened` + 审计 `sea_batch_open`；**幂等**靠批次 `sealed → settling` 的 claim UPDATE +「建单前查既存 `sealed_bid_id`」自愈重放）/ `openSealedBatchOnWindowClose` / `expireDueSeaBatches`（`closeAll` 或到点；`sea_enabled=false` ⇒ 整批作废 + 解冻）/ `remindDueSeaBatches`（提前 24h，批次级 `reminded_at` 抢占）/ 管理端 `openNow` / `extendSeaBatch`（**批次截止与时刻表行同改**——两把尺子变一把）/ `cancelSeaBatch` / `cancelCurrentBatch`（管理组写的说明**兼作**标作废原因发给出标方）。

**交付（引擎与触发点）**：`src/worker/expiry-ops.ts` 注册第三适配器 `sea_sealed`（`opsKey: 'transfer_sea_sealed'`：`close` = 到点开标、`remind` = 24h 提醒）；`closeWindow` 末段钩子「关窗时批次仍 sealed ⇒ 立即开标」（**best-effort，不阻塞关窗**，失败留 `sealed` 由 tick 兜底）；`src/worker/bypass.ts` 三处：`createBypassTransfer` 改 `export` + 支持 `sealedBidId`、`chargeBypassFee` 支持密封冻结（审核通过收签入费时**同批销毁冻结** ⇒ 谈判期内可用额不被双重扣减，且「销毁」语句必须排在 `extra_fee` 更新**之前**否则幂等判断失效——`statements[last]` 必须仍指 `extra_fee`）、`createFreeAgent` 加暗标段硬闸（收标期内常规海捞 409 `sea_sealed_phase`）。通知 4 模板：`sea_sealed_lead`（胜出 + 金额 + 签入费在审核通过时收）/ `sea_sealed_lost`（`outbid` ⇒ 更高标、金额与出标方不公开；否则作废 + 原因）/ `sea_batch_open`（本批 N 名被签走 / M 家出标，只发参与但未胜出的俱乐部）/ `sea_sealed_deadline`（提前 24h）；类目统一 `window`（**海捞单不是 offer 实体**，`notificationRefOf` 返回 null）。config 两键 `sea_enabled`（默认 `false`）/ `sea_sealed_hours`（默认 `72`，**仅管理端表单默认值**，实际以时刻表具体时间为准）。

**交付（教练侧）**：`GET|POST /api/transfers/sea-sealed` + `POST /api/transfers/sea-sealed/withdraw`（轻读守卫 = `requireCoach` + `getBoundClub`，**受罚俱乐部也看得见倒计时与公示**）；海捞页阶段横幅（收标中倒计时 / 已截止 / 已开标 + 说明段）+「我的出标（只有自己看得见）」（金额 / 签入费 / 状态 / 撤回）+ 开标公示（球员 → 俱乐部 + 金额）；球员档案 E 态在收标期内把「海捞签入」换成**密封标表单**（出标/改标/撤回 + 冻结提示 + 倒计时 + 保密说明），明标段维持原按钮；已出标提示行。

**交付（管理端）**：`src/worker/routes/admin/sea-sealed.ts` 四端点（`GET /sea-sealed` 明账 / `POST /sea-sealed/open` 立即开标 / `extend` 延长 / `cancel` 取消，与窗口开关同级 `requireAdmin`）+ 转会页「海捞暗标段」段：批次摘要（状态 / 截止 / summary） + **逐标明账**（球员 / 出标方 / 金额 / 冻结 / 标状态 / 冻结状态 / 时间 / 作废原因；**金额与出标方在管理端可见**）+ 三操作（立即开标两段式确认 / 延长走 `zhWallToUtcIso`/`utcIsoToZhWall` / 取消带说明）。

**验收**：`tests/sea-sealed.test.ts` 新建 **25 例**五组（阶段与惰性建批 / 密封标与冻结守恒 / 开标重跑资格链与幂等 / 关窗立即开标·到点 tick·24h 提醒·`sea_enabled=false` 整批作废 / 明标衔接·迁移守卫·审核结算链·管理端明账与延长取消）；`tests/mobile-baseline.test.ts` **+3** 静态锁（TC-SEA-01 教练侧阶段读视图不靠时刻表行自算 / TC-SEA-02 管理端三端点 + 墙钟换算 + 两段式确认 / TC-SEA-03 三处新界面零设备本地时间格式化）；注册表计数四处同改（`CONFIG_KEYS` 83→85；通知模板 33→37 + `window` 类目扩员 + `notificationRefOf` 四条「窗类目不造 ref」）；`tests/expiry-ops.test.ts` 的 `byAdapter` 补第三键。全量 **131 文件 / 2147 例**全绿、build 成功。

**评审·踩坑（八处）**：① 出标改标必须**单批原子**——触发器按「标上的价 × 30%」校验冻结额，分两批会留下「价已改、冻结没换」的中间态，新标路径失败还会留孤儿标行；② `chargeBypassFee` 里销毁密封冻结的语句必须放在 `extra_fee` 更新**之前**（理由见上）；③ 新标用 `INSERT … last_insert_rowid()` 同批取 `bidId`（与 `createBypassTransfer` 建 `review_task` 同手法）；④ 触发器裸错经 `mapSealedTriggerError` 映射（`WHL_SEA_REJECT_FUNDS` → 400「出标即冻结，冻结没过账这标就不算数」等）；⑤ 作废原因取 `checkSeaSignEligible` 的 `verdict.reason`（被挂牌时说「当前状态不能海捞」，不是内部代号）；⑥ `cancelCurrentBatch` 把管理组写的说明兼作标作废原因；⑦ `readJson` 返回 `unknown` ⇒ body 取参先 `as Record<string, unknown> | null`（范式同 `admin/ops-schedule.ts`）；⑧ 暗标通知类目选 `window` 而非 `offer`（`offer` 类目会强制取 `data.offerId`，而海捞单不是 offer 实体）。**测试踩坑**：断言「被挂牌」实际文案是「当前状态不能海捞」；无 `qq_link` 时通知只落 web 通道一条。

**文档同步**：`docs/test-plans/v6.50.0-sea-sealed.md`；`memory/design-sea-two-phase.md`、`memory/plan-v6.50.0-sea-sealed.md`。

**待办**：① 明标段起点需与暗标终点对齐（时刻表 `transfer_sea_open` 行填**同一具体时间**，管理端表单已提示）；② 上线后单独一步开 `sea_enabled=true`（同一步不做）；③ 未跑真机端到端演练、4 个新通知模板未在真实 QQ 通道投递、前端窄屏观感未目视、并发真双写未压测（见测试计划「未验证项」）。

## v6.49.0 · 运营时刻表（11 键双锚）+ 统一到期引擎（报价回合 48h / 谈判静默 72h）+ 管理端只读甘特图 + 教练侧置灰读秒（2026-10-14）

**状态**：**已上线 2026-10-15**（Version `c1f7e6a6-0f69-4d79-b9dc-9b04b3cf66af`，push `0157d87`；迁移 `0069` 已 apply 生产、回读通过）。代码/测试/文档已完成，本地闸门全绿：`npm run typecheck` 三份 0 error、`npx vitest run` **130 文件 / 2119 例**全绿、`npm run build` 成功。判级 **minor**：新增一张运营配置表 + 一条 tick 步骤 + 两个自动收口适配器 + 一个管理端页面，**默认全 `none` 时线上行为与上线前逐字一致**（零语义变化）。**上线顺序硬约束 = 迁移 `0069` 先 apply 生产 → push → 部署 → 回读**。版本号顺延 v6.49.0、迁移号从 `0069` 起（v6.48.0 与 `0068` 被并行会话 growth-tier 占用）。

**缘起（用户四条）**：① m11201「头脑风暴探索转会各类型定时关闭，以及海捞分为暗标阶段和明标阶段，利用 architect-designer」；② m11287「每一种转会操作和消费中心整体都要可以设置开始时间结束时间」（把「定时关闭」升级为**运营时刻表**）；③ m11307「要考虑到随开窗而起但在关窗前结束、开窗后才起但随关窗结束、随开窗起随关窗结束的三种需求以简化操作」；④ m11312「三种的锚点不要 offset 要具体时间」。另有 m11316/m11319/m11351：管理端附**只读甘特图**（手绘 SVG，不引图表库）。

**交付（数据层）**：迁移 `src/db/migrations/0069_ops_schedule_expiry.sql`——`ops_schedule` 表（`op_key` PK、`start_anchor`/`start_at`/`end_anchor`/`end_at`、`requires_window`、`close_inflight`、`note`、`updated_by`、`updated_at`）+ **11 行种子全 `none/none`**（10 项转会操作 + 消费中心整体；审核单不设时段）+ `offers.expiry_anchor_at/reminded_at` + `negotiation_sessions.expiry_anchor_at/reminded_at` + 两索引。

**交付（规则层）**：`src/core/ops-schedule.ts` 新建（**零 import 纯函数**，前端同源引用）——`OPS_KEYS`（11 键，`requiresWindow` 仅 `transfer_offer`/`transfer_negotiation` 为 false）、`resolveOpsRow`（五态：不限制/未开始/进行中/已结束；随窗锚解析窗口 `openedAt/closedAt`）、`opsStateLabel`、`fmtBeijingMinute`、`validateOpsInput`、`OPS_PRESETS`。

**交付（引擎层）**：`src/worker/ops-schedule.ts`（`loadOpsRows` 60s 缓存 / `loadWindowRef` / `assertOpOpen` / `opsScheduleView` / `saveOpsRow` + 审计 `ops_schedule_set`）；`src/worker/expiry-ops.ts`（`ExpiryAdapter` 注册表 + `runExpiryTick`，`EXPIRY_LIMIT=50`、提前 24h 提醒、`reminded_at` 抢占）⇒ 接入 `runSettleTick` **第 5 步**（独立 try/catch）+ `tickChanged` 判据。适配器两枚：报价回合时限（锚 `MAX(expiry_anchor_at, updated_at)`；到期 `finalizeOffer` + `offer_events(expire)` + 解冻 + 通知）与签约谈判静默超时（锚 `MAX(expiry_anchor_at, created_at, MAX(attempts.created_at))`；到期 `voidSigningCore` 七语句收口，自 `market-intervene.ts` 抽出复用）。**存量宽限**：存量 pending 行首次扫描回填 `now + N 小时`，不按历史锚实时算；`close_inflight` 默认 `0`。

**交付（闸门与端点）**：`assertOpOpen` 接 **15 处写入口**（挂牌/出价/海捞/解约/续约/强制拍卖/激活/设施三改/档期/冠名两处/消费工单/报价四处/谈判三处）；**收口类动作不接闸**（拒绝/撤回/过期——钱不能被时段卡住）。`GET /api/ops-schedule`（公开）+ `GET|PUT /api/admin/ops-schedule`。

**交付（管理端与教练侧）**：管理端新页 `/admin/schedule`（逐项时段表单 + **只读甘特图**：时间轴/区间条/窗口背景带/当前时刻线/悬停具体时间/点行跳表单）；教练侧 `web/src/lib/ops-gate.ts`（模块级单例 + `useSyncExternalStore`，60s TTL）+ `OpsGateNote.tsx`（复用 `useCountdown` 读秒）+ `datetime.ts` 新增 `zhWallToUtcIso`/`utcIsoToZhWall`/`zoneOffsetMs` + 9 个写入口置灰接线（含消费中心五卡与球场三卡）。

**验收**：typecheck 三份 0 error；vitest **130 文件 / 2119 例**全绿（新增 `tests/ops-schedule.test.ts` 16、`tests/expiry-ops.test.ts` 15、`web/src/lib/gantt.test.ts` 23、`web/src/lib/ops-gate.test.ts` 9；`datetime.test.tsx` +6；`mobile-baseline.test.ts` +3 静态锁；通知模板 30→33 四处锁同改）；`npm run build` 成功。

**评审·踩坑（六处）**：`resolveOpsRow` 的 `unrestricted` 改按锚型判（按解析时间判会把随窗锚在无窗时误判）；关窗收口条件删掉多余的 `endAt !== null`；`alignFloor` 的 `offsetMs` 符号写反（刻度画到 08:00）；`useOpsGate` 必须在组件早退之前（否则 `Rendered more hooks than during the previous render`）；提示条不得插进 `.table-wrap`（撞 `<table>` 紧邻行静态锁）；`readFileSync(new URL(...))` 在 `tsconfig.tests.json` 下类型不兼容 ⇒ 用相对路径。

**文档同步**：`docs/test-plans/v6.49.0-ops-schedule.md`；`memory/design-ops-schedule-expiry.md`、`memory/plan-v6.49.0-ops-schedule.md`、`memory/design-sea-two-phase.md`、`memory/plan-v6.50.0-sea-sealed.md`（增量 2 海捞两阶段计划，另批）。

## v6.48.0 · 成长档位自动核定：五条件规则层 + 重算引擎 + 九个触发点全挂钩 + 管理端「成长档位」页 + 队壳国家必填（2026-10-14）

**状态**：**已上线 2026-10-15**（Version `c1f7e6a6-0f69-4d79-b9dc-9b04b3cf66af`，push `0157d87`；迁移 `0068` 已 apply 生产、回读通过；**首次回填仍待管理端操作**）。代码与测试已完成，本地闸门全绿：`npm run typecheck` 三份 0 error、`npx vitest run` **129 文件 / 2105 例**全绿、`npm run build` 成功、**变异 8 处全命中**。判级 **minor**：新增两列（`clubs.country`、`players.growth_tier_locked`）、新增管理端 6 端点 + 1 管理页 + 1 公开响应字段（`player.tierBasis`），无破坏性契约变更。上线动作顺序：**迁移 0068 apply（生产）→ push → 部署 → 回读 → 首次回填**（管理端「成长档位」页一键重算 → 预览 → 确认 → 回读分布 + 抽查）。

**缘起**：用户 m08652「检查一下成长档位计算是否正确」。排查结论：生产 **18,301 名球员全员 1 档**、`growth_tier` 在 `audit_log` 里零记录，而按 §10.3 的叠加口径应有约 **1,768 人 >1 档**——平台从来没有自动计算过档位，`growth_tier` 只是管理端「档位核定」的手工输入（建队链、导入链都不写它）。用户硬约束四条（m08955/m08967/m08970）：**建档必填国家** + **rekey 换壳必须 `--new-country`** + **编辑入口兜底补录** + **机器通道留空即标「未设国家」**；口径两条（m08781/m08929 拍板）：**自动核定 + 人工覆盖**（锁定后可解除）、**回落按当前状态可升可降**（不单向）。

**交付（数据层）**：迁移 `src/db/migrations/0068_growth_tier_auto.sql`——`clubs.country INTEGER`（可空，FC NationID 空间）+ `players.growth_tier_locked INTEGER NOT NULL DEFAULT 0`；随后 6 条带 `country IS NULL` 守卫的 UPDATE 写入 **20 行生产队壳初始国家**（英格兰 14 ×8 / 德国 21 ×3 / 意大利 27 ×3 / 法国 18 ×2 / 西班牙 45 ×3 / 希腊 22 ×1），工件带期望 changes 与回滚语句。`src/core/nations.ts` 新建 = `web/assets/ref/nation.json`（218 条）的 Worker 侧镜像 + `nationName(id)`，一致性由 `tests/nations.test.ts` 逐条断言（港澳台 158/172/213 独立编号钉死）。

**交付（规则层）**：`src/core/growth-tier.ts` 新建（**唯一真源**）——`GROWTH_TIER_CONDITIONS`（c1..c5，分值 1/1/1/2/1）、`TIER_CONDITION_SQL`、`GROWTH_TIER_SQL = MIN(1 + c1 + c2 + c3 + 2·c4 + c5, 5)`、`GROWTH_TIER_SELECT`/`GROWTH_TIER_MISSING_SELECT`、TS 镜像 `evaluateGrowthTier`、`gameAttrInt`、`tierConditionDetails`。口径：c1 `TeamID = club_id`（现实效力按来源球队）、c2 `naID = clubs.country`、c3 `china_plan = 1`（只认 155）、c4 `is_future_star = 1`、c5 `age <= 18`；**缺数据不猜**（缺任一侧记假 + 标「数据缺失」）。设计期预演（生产数据）：档 1 16,533 / 2 1,612 / 3 113 / 4 27 / 5 16 ⇒ **1,768 升、0 降**。

**交付（重算引擎）**：`src/worker/growth-tier.ts` 新建——scope 四类（players/fcIds/clubs/all）；**只写差异行**、**锁定行跳过**；UPDATE 带 `(id, 旧档, 未锁定)` 守卫、审计以 `changes() > 0` 为闸；每批 100 条、绑定参数按 90 分片、明细上限 200（`truncated` 如实回报）；`recomputeGrowthTiers`（预览不写库 / 执行 + 批次汇总审计）、`hookTierRecompute`（触发点轻量挂钩）、`clubsWithoutCountry`。审计四动作：`growth_tier_set`（`after.auto` 区分人工/自动，自动带 `conditions` 快照）、`growth_tier_recompute`、`growth_tier_unlock`、`club_country_set`。

**交付（触发点九项）**：球员导入收尾（fcIds）/ 合同导入认领 / 转会过户 / 解约去归属（`statusChange > 0` 才跑；amendment 不动归属跳过）/ 改队壳国家（新端点 `POST /clubs/:id/country`）/ 改未来之星（PATCH 与 batch）/ 单人核定与批量改档（写值 + 置锁，不重算）/ 解除锁定（立即重算）。不挂钩赛季结算与窗口机器。**建档必填**：`POST /clubs` 的 `parseCountry`（400「必须选择队壳国家（FC 国家编号，如 14 = 英格兰）」）；机器通道与批量同步建队留空 → `NULL` + 「未设国家的队」提示。

**交付（端点与管理端）**：`src/worker/routes/admin/growth-tier.ts` 新建 6 端点（预览/执行、变更清单、未设国家的队、单人明细/核定、解除锁定）；旧单人核定端点从 `routes/admin/growth.ts` 移出（路径不变）。公开 `GET /players/:id/growth` 加 `player.tierBasis`。前端：`web/src/pages/admin/TierPage.tsx` 新建 + 路由 `/admin/tier` + 侧栏「成长档位」、`ClubsPage` 建档必填国家/列表改国家、`PlayersPage` 核定区改「自动核定，人工可覆盖」+ 依据明细 + 解除锁定、`Player.tsx` 新增 `TierBasisLine`、`lib/tier.ts` 条件短标签共用、`styles.css` 四类新样式。**rekey 工件**：`scripts/rekey-team/rekey-team.mjs` v2.4.0（换壳必填 `--new-country`、读旧值进报告、03 工件在父行搬迁后写国家、README 补「换壳后补一次重算」）。

**验收**：typecheck 三份 0 error；vitest 全量 **129 文件 / 2105 例**全绿（v6.47.0 基线 122/1997，净 +7 文件 +108 例：`tests/growth-tier.test.ts` 12 + `growth-tier-recompute.test.ts` 12 + `growth-tier-routes.test.ts` 22 + `nations.test.ts` 4 + 既有文件随契约更新）；`npm run build` 成功；e2e `scripts/e2e/smoke.mjs` 新增 **㉒**；**变异 8 处全命中**（去 MIN 截断 / 18 岁边界 / 锁定取反 / country NULL 记缺失 / 审计丢 conditions / 转会不挂钩 / 建档不校验国家 / 核定不置锁）。

**评审·踩坑（两处真实缺陷，测试闸门抓到）**：① `json_valid(x) AND json_extract(x, …)` 在 SELECT 投影里**会抛 `malformed JSON`**（AND 不保证短路）⇒ 改 `CASE WHEN json_valid(x) THEN … END` + `COALESCE(…, 0)`（否则 NULL 顺着求和把档位表达式污染成 NULL）；② 审计守卫复用「旧档」谓词**恒为空**（UPDATE 先执行、旧档已变）⇒ 改 `changes() > 0`。夹具教训：`players` 的表达式索引拒绝坏 JSON 写入（规则层测试改裸表）；导入只给 4 支 CPU 队写队籍；`/players/batch` 收 `items: [{id, …}]` 平铺字段。并发工作流：v6.49.0「时刻表」同改 `AdminLayout.tsx`（侧栏 12 → 14 项），闸门判读需排除对方未完成文件。

**文档同步**：TECH_DESIGN §4/§5.1/**§10.3 整节重写**；CHANGELOG 本节；测试计划 `docs/test-plans/v6.48.0-growth-tier-auto.md`；AGENTS.md 状态；设计/计划稿 `memory/design-growth-tier-auto.md`、`memory/plan-v6.48.0-growth-tier-auto.md`。

**待办（上线后）**：① 首次回填 + 回读分布（预期 1,768 升 / 0 降；抽查哈兰德 ⇒ 档 1、贝林厄姆 ⇒ 档 2）；② `config.tier_conditions` 死配置清理或标注；③ 年龄滚动（c5 目前按导入时 `age` 静态判定）。

## v6.47.0 · 经济革命 T0 发版批 0：忠诚奖金改「忠诚支出」（扣款）+ 取消穷鬼线（`wage_floor_gap` 默认 0）+ 效力支出费率排程 + 开放 2 档并下调 1 档基础维护费（2026-10-13）

**状态**：**已上线**（2026-10-13T15:53:55Z，Version `534aafdb-2192-41c7-99f6-cb725cf86996`；push `460f590..892e861`；自定义域名 `club.whleague.win` 回读通过：入口 bundle 含 `6.47.0` 与「忠诚支出」、无「忠诚奖金」残留。判级 minor：账本方向反转 + 新增 config 键 + 两处默认值调整；**代码侧零迁移、零 DDL**）。配套两批生产写批**已于同日执行并回读验收**：批 B（15:57）退回 +28.78 → 三队 wage 行 −49.23 / −37.62 / −33.37、账户 27.87 / 54.44 / 55.34、账链 0 断点；批 A（15:59）三键落库 → `config` 8 → 11 行、`audit_log` 新增 3 条 `config_set`（id 257–259）、账本与窗口零改动。执行顺序符合「先发版、后落库」硬约束。

**缘起与口径**（用户四条 + 此前已定三条）：①「**T0，但不开窗**，头脑风暴明确实施细节」——在 `memory/plan-s9-s10-economy-revolution-rollout.md` 的 T0 批次内落代码与工件，**不开窗**（不触发关窗批、不产生任何生产动账）；②「**T3a 提前到此批，并将之前因穷鬼线多扣的退回**」；③「不要忘了用 architecture-designer / game-economy-designer」（`memory/design-s9-economy-revolution.md`、`memory/design-s9-income-system.md`、`memory/design-s9-solidarity-fund.md` 三份设计稿的方法与数字被复用）；此前已定：**忠诚 = 俱乐部支出**（用户 m01147「loyalty是支出」/ m01162「这个量级不对」）、**逐球员效力时长分档**（m01234）、**费率排程 = 效力 0.5/1 收 5%、1.5/2 收 10%、2.5/3 收 20%、≥3.5 不收**（m01326）、**扣款时点仍是每赛季第二个正式窗关窗**（m01389）。

**交付（worker）**：
- **忠诚方向反转**（`src/worker/season-settle.ts`）：`loyaltyMovements` 的 `delta: agg.amount` → **`delta: -agg.amount`**（出账）；memo「忠诚奖金（S…）」→「**忠诚支出**（S…）」；审计 `action: 'loyalty_bonus'` → **`'loyalty_charge'`**（`after.amount` 仍记扣款绝对值）；fallback 排程补收官档（`[[0.5,0.05],[1.5,0.10],[2.5,0.20],[3.5,0]]`，与 config 默认同源）。**余额无下限守卫**（`ledger_accounts` 直接累加）⇒ 负号落地即「**欠款**」语义：余额不足时扣成负值、下窗自然补扣（三选一中的默认实现，另两选项需额外代码，见 §待拍板）。
- **取消穷鬼线（零发版可回滚）**：`src/core/config.ts` 新增白名单键 **`wage_floor_gap`（默认 `'0'`）**；`src/worker/window-payroll.ts` 改 `const floorGap = (await config.getNumber('wage_floor_gap')) ?? 0;` + `const floor = cap === null || floorGap <= 0 ? null : cap - floorGap;`，并去掉对 `WAGE_FLOOR_GAP` 常量的 import（`src/core/squad-rules.ts` 保留该常量作历史留档 + 注释说明旧行为 = 该键设 `'15'`）。⇒ 未来再启用下限、或调整裕度，都是**一次 `PUT /api/admin/config`**，不必发版。
- **费率排程固化**：`loyalty_tiers` 默认改 `'[[0.5,0.05],[1.5,0.10],[2.5,0.20],[3.5,0]]'`（收官 0 档由实现里的 `rate <= 0 → continue` 干净跳过，不写 0 元流水）。口径要点：扣款只发生在**每赛季第 2 个常规窗**，而窗刻度每赛季走 2 步 ⇒ **两次扣款之间效力 +1.0 赛季**、每份合同共扣 **3 期 = 终身 35% × RC**。
- **维护费与档位**：`tier_table` 第 1 档 `base_maintenance` **5.0 → 3.5**（升档后经常性维护压力减半，配合 `stadium_max_open_tier` 开放第 2 档的生产写批）。
- **文案与类型连带**（不动逻辑）：`src/worker/window-machine.ts`（关窗响应的 `loyalty` 类型注释：`total` = 扣款绝对值）、`src/worker/contract-ticks.ts`、`src/worker/routes/admin/market.ts`、`src/worker/routes/admin/seasons.ts`（顺带订正该处本已过时的「忠诚奖金 → growable」序）、`web/src/lib/api.ts`（`LEDGER_KIND_LABELS.loyalty = '忠诚支出'` + 类型注释）、`web/src/pages/Ledger.tsx`（KIND_OPTIONS 补 `loyalty`）、`web/src/pages/admin/MarketPage.tsx` /`SeasonsPage.tsx`（中期窗「另扣忠诚支出」）。另同步 `scripts/prod-20261004-influence-recalc/engine.mjs` 的 `TIER_TABLE_DEFAULTS` 镜像（与 `src/core/config.ts` 逐字对齐，`tests/influence-recalc-engine.test.ts` 断言两者相等）。
- **测试**：`tests/season-settle.test.ts` 忠诚用例改断言负号 + `loyalty_charge`（`total` 仍为绝对值）、新增「收官档免收」用例（效力 4.0 免收 + 效力 2.0 收 10% ⇒ 只 1 人 10）；三个下限用例**显式插 `wage_floor_gap='15'`**（回到旧口径验证），新增「取消穷鬼线（默认 0）」用例（Σ33.37 实扣 −33.37、`wageFloorClubs=0`、memo 无尾注）；`tests/config.test.ts`/`market-rounds.test.ts`/`naming-tiers.test.ts` 的 `CONFIG_KEYS` 长度断言 80 → **81**。

**验收**：`npm run typecheck` 三份 tsconfig 0 error；`npx vitest run` 全量 **122 文件 / 1997 例**全绿（v6.46.0 基线 122/1995，净 +2 例）；`npm run build` 成功。

**生产写批（两批，2026-10-13 已执行并回读验收；执行顺序 = push 15:53 → 批 B 15:57 → 批 A 15:59，符合「先发版后落库」硬约束）**：
- **批 B `scripts/prod-20261013-wage-floor-refund/`**（bookmark `00002120-0000000e-00005103-…`）：把 S9 第 1 窗因旧下限多扣的 **+28.78 退回**（3 队：切尔西 `+3.77` 24.10→27.87、奥林匹亚科斯 `+5.38` 49.06→54.44、贝蒂斯 `+19.63` 35.71→55.34）。做法是**订正历史行**（原地改 wage 行金额 + 改写 memo 尾注为「…；穷鬼线已取消（用户令 2026-10-13），按现行合同实扣」+ 整队后续流水 `balance_after` 顺移 24 条 + 账户对齐），`rows_written` **30**；**不新增流水行**（避免被读成 faucet），因此必须整队顺移账链。预检 7 项全部命中、验收回读：三队 wage 行 **−49.23 / −37.62 / −33.37**、账户 27.87 / 54.44 / 55.34 与最新流水 `balance_after` 相等、**全账本账链 0 断点**、其余 15 队 wage 合计 −902.46 不变（三队合计 −120.22 ⇒ 全联盟工资口 −1022.68）、三队现金合计 108.87 → **137.65**。本地已用 `node:sqlite` 复刻三队真实流水序列验证（`scratch/verify-refund-sql.mjs`：主件 30 → 重放 0 → 回滚 30 → 重放 0，账链全程一致；回滚件亦齐备未用）。
- **批 A `scripts/prod-20261013-t0-economy-patch/`**（bookmark `00002120-00000016-00005103-…`）：3 键落库（`loyalty_tiers` 排程 / `wage_floor_gap='0'` / `stadium_max_open_tier='2'`），6 语句、`changes` **6**。预检：`config` 8 行且三键均未落库、`kind='loyalty'` 流水 **0** 笔、窗口仅 S9 W1 已关、`config_set` 审计当时为空（无并发写者）；验收回读：三键值 = `[[0.5,0.05],[1.5,0.10],[2.5,0.20],[3.5,0]]` / `0` / `2`，`config` 行数 **8 → 11**，`audit_log` 新增 3 条 `config_set`（id **257–259**、`origin='machine'`、`before.value=null`），账本 393 行与窗口 1 行**零改动**、`loyalty` 流水仍 0。**取代** `scripts/prod-20261013-loyalty-tier-schedule/`（保留作历史，勿再执行）。

**文档同步**：TECH_DESIGN §7.1 kind 表（`loyalty` 行改 `−`）、§7.2 发行/回收（忠诚移出「发行」、进「回收」）、§11 结算段与关窗批、§13 config 表（新增 `wage_floor_gap` 行 + `wage_cap`/`loyalty_tiers`/`tier_table` 三行口径）、§15 假设 5/14/40；PRD 4.7 赛季结算行与假设 5；CHANGELOG 本节；测试计划 `docs/test-plans/v6.47.0-economy-t0-patch.md`；排期稿 `memory/plan-s9-s10-economy-revolution-rollout.md` §4（T3a 并入 T0 + 退回批）。

**待拍板（执行后的剩余项）**：① 欠账策略取值——**当前为「允许负余额」**（零额外代码，负值即欠款，下窗自然补扣）；若要「归零」或「单列欠款账」需再发版；② 决策日历 A 档最后一条：**冠军杯池 200 是否下调**（S9 结算前改都有效）；③ T1 中期窗的开窗时点与时长（建议 ≥5 天；开窗后立即 `POST /brands/market-round/reopen`，否则窗内无冠名报价）。

## v6.46.0 · 球员页「比赛」页签：比赛数据进档案 + 补录放开到全部已确认非弃权场次 + 评分入库放宽 0–10（2026-10-13）

**状态**：**已上线**（2026-10-13 用户「推送发布」：push `63864e2..09a9700`（11 枚，含本版四枚 `0671f15`/`6d7a3bd`/`ec419cc`/`09a9700` 与 v6.45.1 四枚）⇒ CF Workers Builds 自动部署 Version `f2c82825-63ec-4e8c-b427-1f35f589a054`（version created 00:12:24.775Z、deployment 00:12:25.728Z、100%）；零迁移、零 DDL、零生产写、零前置 secret/配置）。判级 minor：新增公开只读端点 `GET /api/players/:id/matches` + 录入台可录范围放开。上线回读：线上 `assets/index-CU9W7KKJ.js`（sha256 `e2cb1d0d…55a09`）与 `assets/index-CY2IZrGm.css`（sha256 `22c7aa10…f5b8d`）与本地 HEAD 重构建**逐字节一致**、线上入口含版本串 `6.46.0`、CSS 含 `matches-table`/`rating-badge`/`matches-subrow`、`/api/health` 200、`GET /api/players/239085/matches` 200（`{player:{id:1,name:"Erling Haaland",position:"ST"}}` + S9 次级联赛/冠军杯两行 + 合计「出场 6 / 进球 5 / 助攻 2」）、`/api/players/abc/matches` 400、`/api/players/999999999/matches` 404、匿名 `GET /api/admin/growth/match-entry/1` 与匿名 `POST /api/admin/growth/events` 均 401。

**缘起与裁决**（用户四条 + 三问拍板）：①「球员面板加数据」——先经 visual companion 定稿 UI（s3→s6 屏，用户确认「没问题UI了」）；②「出场数按成长图像识别口径来，同时新增平均评分（学习FM的样式）放在出场后面，去除motm列」；③「均分两位小数，像FM一样改成白色字+分段配色背景，而且配色方案缺乏对比度，且难以表现优劣，要参考FM；门将数据的进球助攻换成零封」；④「还有失球」+「扑救数代替点球未进」。三问拍板（AskUserQuestion）：出场 = **四源并集「有记录即出场」**；均分 = **放宽评分入库 0–10.0**（<7.0 记 0 XP，XP 档位表不动）；成长覆盖不到的赛事 = **同时放开补录范围**。**榜单页 `/stats` 与 `GET /api/stats` 挂起不在本批**（用户中途纠正范围）。左栏球员卡面板与既有四页签不动。

**交付**：
- **worker · 聚合纯函数**（`src/core/player-matches.ts` 新建，456 行）：`COMPETITION_LABEL` / `COMP_ORDER`（顶级→次级→冠军杯→超级杯→资格赛，未知排最后）/ `EVENT_TEXT` / `round2` / `dateOf` / `stageLabelOf` / `aggregatePlayerMatches(input)`。口径：`buildFacts` 先丢 `walkoverSide` 非空行、`ensure(matchId)` 无确认行返回 null（**整场丢弃，连成长记录也不认**）；出场 `appeared = f.growthTypes.size > 0 || f.sources.has('event') || f.sources.has('lineup')`（缺阵不计）；黄牌同场有 `red_2y` 归 0、红牌含 `red` + `red_2y`；乌龙不计个人进球；伤退按场上限 1；门将事件串首推「零封/失球 N」（取 `result_confirmations` 比分快照，不取稀疏的 `clean_sheet`）、末推「扑救 N」；汇总键 `season|competitionType|tournamentId`，均分按赛事与赛季双桶累加，合计行 `competitionName='合计'` 用**加权平均**；赛季倒序、流水按日期倒序（空最后）、同日期按 matchId 倒序。
- **worker · 取数**（`src/worker/player-matches.ts` 新建，221 行）：`loadPlayerMatches(env, ref)`；`ID_CHUNK = 50`（D1 绑参上限）、`LINEUP_SCAN_LIMIT = 2000`；`isStarterWithin(sub, fcId)` 要求 `slots_json` 可解析、首发恰 11 人且含该球员（**链式沿用不算**）；四源 = growth_events（`match_ref` 非空六类事件）→ club 集合（`players.club_id` + completed 转会两端）→ `tourTeamIdsByClub` → TOUR_DB `player` 补队号 → `match_event`（`player_id OR assist_player_id`，own = `player_id === fcId`）→ `tactic_submission JOIN match status IN ('live','finished')` → `injury_miss JOIN injury`；并集回查 `result_confirmations`（按 50 切片）→ 队名 + 赛事名 → 聚合。
- **worker · 共用与端点**：`src/worker/tournament-names.ts` 新建（`loadTournamentNames` / `tournamentNameOf`，从录入台抽出共用，录入台删私有同名函数）；`routes/players.ts` 新增 `GET /api/players/:id/matches`（`:id` 兼容 fc_id 与内部 id；400「球员 ID 不对」/404「球员不存在」；公开只读、不限流不缓存，与同页 `/growth`、`/transfers` 同口径）。
- **worker · 补录放开与评分放宽**（`src/worker/routes/admin/growth.ts`）：`MATCH_ENTRY_WHERE` 去掉赛事限定、只留非弃权（**能录与计 XP 解耦**）；新增 `xpEligibleOf(row)`（顶级/次级联赛全阶段 + 冠军杯小组赛）并随列表/面板下发 `xpEligible`；批量端点对非 XP 场次的零封/夺回球权/扑救整批 400（「本场不计成长 XP，X 的零封录不了，只能录出场与评分」）且这些行 `xp` 写 0（`goal`/`assist` 会顶起里程碑 XP、`duels_won`/`saves` 会污染跨场累计基数，故一律不写）；单条端点按数字锚查 `result_confirmations` 判 XP（查不到按不计 XP 保守处理），非 XP 场次非出场/评分拒收；`manualEventOf` 评分放宽到 0.0–10.0（<7.0 记 0 XP）。
- **worker · OCR**（`src/core/growth-ocr.ts`）：有评分即预填出场 + 评分（去掉 ≥7.0 门槛与「低于 7.0」警告）。
- **web · 端点类型与展示纯函数**（`web/src/lib/api.ts`、`web/src/lib/player-matches-view.ts` 新建）：`PlayerMatchesCompStat` / `PlayerMatchesSeason` / `PlayerMatchesItem` / `PlayerMatchesResponse`；`ratingTier`（六档 ≥8.5/≥8.0/≥7.5/≥7.0/≥6.0/else）、`ratingText`（汇总 2 位 / 流水 1 位 / null →「—」）、`flowTitle`、`flowEvents`（无事件回落「缺阵（伤病停赛名单）」）、`scoreText`、`narrowSubline`、`statColumns`（场上与门将两套八列）、`NARROW_STAT_COLUMNS = 4`。
- **web · 页签组件**（`web/src/pages/player/MatchesTab.tsx` 新建）：汇总表 `table.matches-table.zebra`（11 列 = 赛事/出场*/均分 + 八列；赛季分组行 `tr.matches-season`；合计行 `tr.matches-sum`）+ 均分白字六档徽章（`.rating-badge.t1..t6`，无评分 `.rating-none`「—」）+ 门将变体（进球/助攻/点球未进 → 零封/失球/扑救）+ 逐场流水（`.matches-flow > .matches-row` 两行式：标题 + 橙色事件串 + 比分 + 当场评分）+ 三条脚注；**窄屏**（页内既有 `useMediaQuery('(max-width: 760px)')`，非设计稿 640）裁到 7 列 + 每赛事一条**整行副行**（`tr.matches-subrow > td[colspan=7]`，9px 小字「点失/扑救 · 乌龙 · 伤退 · 缺阵」）+ 按赛事序号成对染色 `.matches-alt`（窄屏不用 `nth-child`——两行一组会错位）+ 密度档 `.matches-table-narrow`。
- **web · 接线与样式**：`Player.tsx` 加第 5 页签 `matches`（标签「比赛」，query `['player', id, 'matches']`、`enabled: tab === 'matches'`，照抄 transfers 样板）；`styles.css` 在 `tbody tr:hover td` 之后新增 v6.46.0 块——`.zebra` 工具类（偶数行 `#faf4e7`，刻意比 hover `#f7f0e0` 浅）、合计行 `#f3ead9` + 上边线 `#d9cbb2`、赛季行 `var(--terracotta-tint)`、六档徽章色（`#065f46`/`#166534`/`#4d7c0f`/`#a16207`/`#c2410c`/`#b91c1c`，白字对比 ≥4.9:1）、流水块与脚注；顺带修掉 v6.31.0 广告板注释里 `.tb-*` 提前闭合注释导致的 esbuild CSS 语法警告。
- **web · 录入台**（`web/src/pages/admin/GrowthEntryPage.tsx`、`web/src/lib/growth-ocr.ts`）：评分校验/占位改 0.0–10.0；`noXp = match.xpEligible === false` ⇒ 零封/夺回球权/扑救三格禁用（卡片与表格各 3 处）、头徽章与粘性汇总条改「本场不计成长 XP」、行首挂「不计 XP」徽章、XP 列按住 0、新增提示块（「零封 / 夺回球权 / 扑救是纯 XP 计数器，本场不开放」）；OCR 合并传 `allowCounters = !noXp`（非 XP 场次不预填零封/扑救，识别报告里给 skip 原因）；页说明文案订正（放开范围 + 「不计 XP」标记）。

**验收**：`npm run typecheck` 三份全清；vitest 全量 **122 文件 / 1995 例**全绿（v6.45.1 基线 119/1964，净 +3 文件 +31 例：`tests/player-matches.test.ts` 13 例、`web/src/lib/player-matches-view.test.ts` 9 例、`web/src/pages/player/MatchesTab.test.tsx` 5 例 + TC-BATCH-11/12 + TC-FE-07 + TC-ENTRY-E7，并改写 TC-LIST-01 / TC-PANEL-03 / TC-BATCH-04、07 / TC-DRAFT-01、02 / TC-EP-04、07 与 `growth.test.ts` 重复补录用例）；`npm run build` 成功（版本号 bump 后终版 `web/dist/assets/index-CU9W7KKJ.js` 639.79 kB / gzip 202.06 kB，`GrowthEntryPage-F8Tykvi2.js` 31.96 kB；CSS 已无 `Unexpected "*"` 警告）；e2e 新增 **㉑ 球员页「比赛」页签**（1280 = 11 列 + 赛季行 `S9,S8` + 合计行 + 徽章跨 ≥3 档 + 0 条副行 + 卡内不溢出；375 = 7 列 + 副行 ≥3 且 `colspan=7` + 文案含「点失/扑救」+ 卡内与文档级零横滑；**端点打桩**——本地 TOUR_DB 是旧 schema 缺 `tactic_submission`/`injury`/`injury_miss`，端点本地必 500，属环境噪声），**全量 26/26 通过**（首轮 25/26 的 ① 首页「顶栏品牌文案缺失」为刚重建 dist 后的冷启动抖动，`E2E_ONLY=①` 复跑 1/1 即过）；**变异 8 处全命中**（M1 出场去 lineup → TC-PM-01/TC-PME-01；M2 两黄变一红归零前置 `false &&` → TC-PM-02；M3 弃权丢弃前置 `false &&` → TC-PM-04/TC-PME-03；M4 档位 `>= 8.5` 改 `>` → TC-PMV-01；M5 窄屏内边距放大 → e2e ㉑「375 卡内横向溢出 47px（表格 339 / 卡片 292）」；M6 `xpEligibleOf` 恒真 → TC-LIST-01/TC-PANEL-03/TC-BATCH-11、12；M7 OCR 恢复 `< 7` 跳过 → TC-EP-04、07 + TC-DRAFT-01、02；M8 评分下界回到 7 → TC-BATCH-04、11 + `growth.test.ts`）。真机走查（`VACUUM INTO` 副本环境 + 种子数据）：阿四 9004 九场两赛季六档徽章全覆盖、弃权场（成长里有 9.9 分）整场丢弃、两黄变一红排除、门将 9001 零封/失球取比分 + 扑救取 saves；桌面 1280 表格 820 = 卡 820（无横滑），窄屏 375 修前 424 > 292（横滑 132px）→ 副行改整行后 292 = 292（零横滑）。测试计划 `docs/test-plans/v6.46.0-player-matches-tab.md`。

**踩坑（写进测试计划与代码注释）**：① CSS 注释里绝不能出现 `*/`——写「赛事/出场*/均分」把注释提前闭合，esbuild 报 `Unexpected "*"` 语法警告（本版顺手修掉这条既有噪声）；② 窄屏副行不能塞回「赛事」格（9px `nowrap` 把首列撑到 144px ⇒ 卡内横滑 56px），改独立整行 + 密度档；③ 窄屏每赛事两行使 `nth-child` 斑马纹错位 ⇒ 窄屏改 JS 挂 `.matches-alt`；④ 静态闸门 TC-SWP-01 要求 `<table>` 的上一非空行就是 `.table-wrap`，注释不能插在两者之间；⑤ e2e 取样前必须先 `goto` 同源页（否则相对 `fetch` 报 `Failed to parse URL from /api/players?limit=1`）；⑥ 本地取样球员是门将 ⇒ 表头断言要容纳场上/门将两变体；⑦ `cleanSheetSide` 只是「本侧失球 0」的描述、不受 `allowCounters` 影响（别把描述当开关断言）；⑧ `PlayerMatchesInput.teamNameById` 只装「我的队」，测试塞两队会让 `side` 判不出；⑨ `node:sqlite` 拒绝双引号字符串字面量（`no such column: "拉伤"`）⇒ 夹具改绑参；⑩ 本地走查副本必须用 `VACUUM INTO` 导出（`cp -r` 会搬走活动 WAL ⇒ workerd 反复崩，日志 `The Workers runtime crashed unexpectedly and is being restarted (crash #1)`）。

## v6.45.1 · 成长录入：列表列全部可录场次 + 赛事/轮次视图切换 + 手录值可改后重提（XP 按差额）（2026-10-12）

**状态**：**已上线**（2026-10-13 随 v6.46.0 同批发布：push `63864e2..09a9700` 含本版四枚 `0d473ad`/`5f42449`/`de71eb0`/`2e1f14d` ⇒ CF Workers Builds Version `f2c82825-63ec-4e8c-b427-1f35f589a054` @00:12:24Z；零迁移、零 DDL、零生产写；上线回读同 v6.46.0 条目）。判级 patch：无新增端点、零迁移、零 DDL；契约只在响应与类型上新增 `updated`，列表去掉截断；行为可见变化（改值与视图切换）但与 v6.45.0 同属成长录入台的收口。

**缘起与裁决**（用户两条 + 两个口径拍板）：① 「展示50场的限制去掉，显示所有的并可切换显示赛事和轮次」——线上可录场次已到 **100** 场（全 season 9），`LIMIT 50` 会把最早那批场次彻底藏起来；② 「按赛果确定的值不可在录入面板改，其余皆可改，并可提交，收起一场比赛时如果有未保存改动则警告，可选保存或丢弃」——原提示「已录值不可改（平台暂无成长事件删除通道）」把手工录错的值钉死了（`UNIQUE(player_id, match_ref, event_type)` 下重申同锚只是静默 no-op）。口径拍板（AskUserQuestion）：轮次视图 = **「赛事加轮次，不算窗口」**；**不加「只看未录」筛选**（线上 `growth_events` 目前只有赛果自动行、`source='manual'` 为 0，按 manual 筛会整片空白）；改值走**支持改值**而非只读；选项 3「取消勾选已录的出场/零封 = 删事件回收 XP」本轮**不做**（界面提示里写明「已录的出场与零封是记过标记，不能撤销」）。

**交付**：
- **worker · 列表去截断**（`src/worker/routes/admin/growth.ts`）：`GET /api/admin/growth/match-entry` 去掉 `LIMIT 50`（保留 `ORDER BY rc.confirmed_at DESC, rc.match_id DESC`），头注改口径。`MATCH_ENTRY_WHERE`/`COLUMNS` 与逐行 `recorded` 子查询不动。
- **worker · 改值三分支**（同文件）：① 新增 `EVENT_TYPE_LABELS`（appearance 出场 / rating 评分 / clean_sheet 零封 / duels_won 夺回球权 / saves 扑救 / goal 进球 / assist 助攻）供 400 文案；② 新增 `replayEventChain(db, playerId, eventType, change): Promise<{xp, extra:[{id,xp}], delta} | null>`——读该球员同类型事件按 `ORDER BY created_at, id` 重放（`base` 从 0 起、被改行用新值、每行 `xpForEvent(type, value, base)`），改值后同一球员同类型的**后续事件 XP 连带重算**（累计项 duels_won 每 12 次 1、saves 每 8 次 1 且单场 >8 额外 1 的档位会随之前累计值漂移）；③ 批量端点（`POST /api/admin/growth/match-entry/:matchId`）预读扩成 `SELECT id, player_id, event_type, value, xp, source ... WHERE match_ref = ?` 建 `Map<'playerId|eventType', ExistingEventRow>`，逐行分**三分支**——同值 no-op / `source='manual'` 且值不同则改值 / `source='auto'` 且值不同则**整批 400**（`「X 的零封由赛果确定，不能在录入台修改」`，零写入零审计）；④ 改值分支语句：`UPDATE growth_events SET value = ?, xp = ?, recorded_by = ? WHERE id = ?` + 链上后续行 `UPDATE growth_events SET xp = ? WHERE id = ?` + `delta !== 0` 时 `UPDATE players SET growth_xp = growth_xp + ?, updated_at = …`（差额**可为负**）；⑤ 语句用 `signals[{kind:'insert'|'update'|'noop', index, deltaXp}]` 记各自在 batch 里的下标（insert 信号下标 = INSERT 那条、update = 改值 UPDATE 那条、noop = −1），批后按 `results[sig.index].meta.changes === 1` 判 applied；批内同锚第二次提交算 noop（`planned` Set）；⑥ 审计 `after = {matchId, written, updated, duplicates, entries}`（每格 detail 带 `kind` 与 `previousValue`）；⑦ 响应 `{ok, written, updated, duplicates, totalXp, perPlayer:[{playerId,name,xp,written,updated,duplicates}]}`，`written > 0 || updated > 0` 才 201（同值重提仍 200 + duplicates）。
- **web · 分组纯函数**（`web/src/lib/growth-entry-group.ts`）：抽 `tournamentKeyOf`/`roundKeyOf`/`tournamentLabelOf`，**两视图共用同一轮次键** `${tournamentKey}|${round}|${stageName ?? ''}`（不含窗口——用户裁决口径）；新增 `MatchEntryRoundView{key,label,tournament,matches}` 与 `groupMatchEntriesByRound(items)`（轮次 → 比赛**单层**、按首次出现序）。
- **web · 列表视图切换**（`web/src/pages/admin/GrowthEntryPage.tsx`）：列表头改 `.list-head` + `.seg`（`role="radiogroup"`，按钮「按赛事」/「按轮次」），偏好写 `localStorage['whl.growth-entry.view']`（`readListView` 非法/取不到回落 `'tournament'`），**切换视图也过 `guard`**（切视图会重挂面板、丢草稿）；行渲染抽 `renderRows(matches)`，两个视图共用（赛事两级组头 / 轮次单层组头「第 N 轮 · 赛事名 · N 场」）；h3 由「近期可补录比赛」改「可补录比赛」，EmptyState 去「近期」；提示段改「列表按确认时间倒序列出全部可补录比赛，可切换「按赛事」或「按轮次」查看」。
- **web · 锁定口径**（同文件 `buildSideRows`）：`origin` 记每类已录事件的 `source`；`lockMark`（出场/零封）= 查看模式或已录即锁（「记过」标记）；`lockNum`（评分/夺回球权/扑救）= 查看模式或（已录 **且来源非 manual**）才锁 ⇒ **手录数值解锁可改**；`cellCls(base, recorded, locked)` 给「已录但仍可改」的格子加 `.editable`（`recorded` 看基线非空，故保存后格子仍带标记）。
- **web · 保存管线与确认条**：`submitEntries` 拆成 `runSubmitEntries`（真干）+ 外壳（`savingRef` 在飞闸，重复调用直接 `false`）、按 `BATCH_SUBMIT_MAX = 50` 分块顺序提交并合并结果（同球员多次出现则 xp/written/updated/duplicates 相加）；`applyResult` 不再给数值项上锁（只锁提交过的出场/零封）、`base` 前移照旧，结果文案区分「新录 N 项 / 改 N 项」且 XP 按差额显示（可为负）；新增 `saveAllSides()`（两侧脏行合并提交，非法行计数 → toast 后拒绝放行）与 `savedText()`（「已保存：新录 N 项、改 N 项、重复跳过 N 项，合计 ±N XP。」）；收起/切比赛/切视图的确认条三选「继续编辑 / 保存并继续 / 不保存，继续」，**「保存并继续」先 `await` 在飞的保存**（`saveAllSides` 开头 `if (inflight) await inflight;`）再按最新 `rowsRef.current` 算脏行。
- **web · 改值边界：清空 = 删事件**（同文件 `rowIssues`）：可改的是「换成另一个值」；把已录的手录值**清空**等于删事件（平台没有删除通道），提交会被 `toEntry` 跳过 ⇒ 这一行会永远算脏（基线是旧值、格子空着）却什么都写不进去。故对评分/夺回球权/扑救各加一条「已录的 X 不能清空（没有删除通道），填新值即可改」⇒ 行内红字（`issues[0]`）+ 行内保存禁用（`issues.length > 0`）+ `saveAll` 计入 skipped + 确认条「保存并继续」不提交、不放行（要清掉就点「不保存，继续」丢掉草稿）。
- **样式与文案**（`web/src/styles.css`、页面提示）：新增 `.list-head`（h3 与段控件同行，覆盖 h3 全局边距）与 `.entry-table td.recorded.editable` / 窄屏 `.entry-card-field.recorded.editable`（土黄 `inset` 描边 + 浅色斜纹）；页面提示段、面板 edit 模式改值规则行、view 模式提示。

**验收**：`npm run typecheck` 三份全清；vitest 全量 **119 文件 / 1964 例**全绿（v6.45.0 基线 118/1948，净 +1 文件 +16 例：`web/src/pages/admin/GrowthEntryPage.test.tsx` 6 例 TC-ENTRY-E1..E6 + `web/src/lib/growth-entry-group.test.ts` TC-GRP-07/08/09 + `tests/growth-match-entry.test.ts` TC-EDIT-01..07、改写 TC-LIST-03（去 50 上限）、TC-BATCH-01/10 补 `updated`）；`npm run build` 成功（`web/dist/assets/index-*.js` 650.27 kB）；e2e **25/25**（⑭ 按新契约改造：XP 实时复算 + 保存后手录格仍带 `recorded editable` + 只读侧对照 + 按锚点回滚 SQL）；**变异 8 处全命中**（M1 manual 改值豁免 → TC-EDIT-01..04；M1b auto 拒改 `throw`→`continue` → TC-EDIT-05；M2 `replayEventChain` 改值行用旧值 → TC-EDIT-03；M3 状态码退回 `written > 0` → 3 例；M4 `lockNum` 去 manual 豁免 → E1/E2/E4；M5 `BATCH_SUBMIT_MAX` 50→1000 → E4；M6 切视图按钮不过 `guard` → E3；M8 删 `if (inflight) await inflight;` → E5）。测试计划 `docs/test-plans/v6.45.1-growth-entry-list-and-panel-edit.md`。

**踩坑（写进测试计划与 e2e 注释）**：① e2e ⑭ 一度稳定挂 `locator.waitFor: Timeout 15000ms exceeded`（等 `.entry-panel` detach）——真因**不是产品 bug**：早前失败的轮次都在末尾回滚 SQL 之前就挂了，本地库留着手录 `rating` 行 ⇒ 面板一打开该格就带旧值且 class 已是 `recorded editable`，e2e 的「填值 + 等 class」条件打字当下即满足 ⇒ 保存还在飞就点「收起」⇒ 行基线未前移仍算脏 ⇒ 确认条拦住、面板不卸载。两侧都修：产品侧「保存并继续」等飞行中保存，e2e 侧改成等真实 POST 响应（`saveResponse` 由 `onSave` 兑现）；增量单测 TC-ENTRY-E5 钉住（M8 座实）。② 变异前先确认测试有牙：M6 第一次只变异「按赛事」一侧没红（用例只走正向切换）⇒ E3 扩成双向后即红。③ 回滚用按锚点 SQL（改值是 UPDATE、`created_at` 不变，按时间圈不到）。④ e2e 新增 `E2E_ONLY=<标题片段>` 场景过滤（写进脚本头注用法）——单场景迭代 30 s/轮 vs 全量 6 min。⑤ 批量改写文档一律用 Edit 逐处改：Node 脚本按「首个『）。』」取段会跨行吞掉整行（v6.45.0 回写时的事故，已回滚重打）。⑥ **code-review 复审追加一轮**（收口前审 diff，见 `AGENTS.md:57`）：审出「已录值可清空 → 永远算脏却永远存不进」的边界缺陷（已修 + TC-ENTRY-E6），另修测试里 `let settle = null` 被 TS 收窄成 `never`（`settle?.()` 报 TS2349——vitest 不做类型检查、只有 `npm run typecheck` 抓得到）⇒ 改对象持有的 `gate.resolve`；改完重跑四道门禁全过。

## v6.45.0 · 成长录入：按赛事/轮次分组 + 停赛硬拦截 + 出场改识别记账 + 训练营放开逐场（2026-10-12）

**状态**：**已上线**（2026-10-12 发布：push `2b48197..63864e2`（5 枚 = 前序 S9 订正批工具 `8f10161` + 本版四枚）⇒ CF Workers Builds 自动部署 Version `100a7bdb-48a6-4f86-9ea7-c5fa8b1637b6`（version created 07:17:34.637Z、deployment 07:17:35.957Z、100%、Source `Unknown (deployment)`）；零迁移、零 DDL、零生产写、零前置 secret/配置。上线回读全绿：线上入口 JS/CSS sha256 `61222e3c…b2ddf`/`70a47562…8442e` 与本地 HEAD 重构建逐字节一致、版本串 `6.45.0`、`/api/health` 200、匿名 OCR 与面板端点 401）。判级 minor（新增跨库只读域 + 录入闸 + 列表两级分组；契约新增 `tournamentId`/`tournamentName`/`suspended`，`MatchEntryPlayer.displayName` 移除）。已知边界：赛事库不可用时录入端点报 500（不静默放行）。

**缘起与裁决**（用户四项拍板 2026-10-12）：①「成长录入按赛事/轮次分组」——原列表一长条，分不清哪场属于哪个赛事哪一轮；②「出场交截图识别 + 人工」——FC26 的 `match_event` 里根本没有出场事件，自动通道靠「有事件」反推上场名单天然残缺（没碰球的登记者一条事件都没有），故**删掉自动出场事件**，改由录入台截图识别预填 + 人工确认；③「赛果端阻止停赛球员录入」——停赛本就该缺席，录成长等于凭空发 XP；④「训练营连自动通道一起放开，赛季固定 XP 保留」——原口径（训练营不按场次、只走赛季结算 40/15）作废，两条线并行累加。

**交付（worker）**：
- `src/worker/tour-suspension.ts`（新建）：只读赛事库（`TOUR_DB`）复算「某场某球员是否在服停赛」，逐条镜像赛事仓 `worker/lib/suspension.ts` 的规则与 SQL 顺序——`DEFAULT_SUSPENSION = {redBan:2, red2yBan:1, yellowThreshold:3, yellowResetAt:null}`、`parseSuspensionConfig(configJson)`、`SuspensionReason ∈ yellow|red|red_2y`、`MatchSuspension {reason,total,serving}`、`suspensionLabel`（「直红 · 停 2 场」/「两黄变一红 · 停 1 场」/「累积黄牌 · 停 1 场」）、`suspendedPlayersAtMatch(tourDb, matchId): Promise<Map<赛事 player.id, MatchSuspension>>`（key = 赛事 `player.id` = 本库 `players.fc_id`）。规则：直红 `redBan` 场、两黄变一红 `red2yBan` 场（同场黄牌跳过）、累积 `yellowThreshold` 张停 1 场并清零、红黄并行叠加；**先消耗后触发由语句顺序保证**（消耗块在推入块之前），`serving = total - remaining + 1` **在消耗前捕获**；`status='pending'` 与弃权方（`isWoSide`）不消耗停赛；`note='轮空'` 场不进比赛序；比赛序 `ORDER BY stage.sort_order, m.round, m.slot, m.leg, m.id`；事件收窄到 `p.team_id = ?`、entry 取自事件自身 `me.entry_id`；`yellowResetAt` 锚点按 `created_at` 拆两段重放（pass2 接力 pass1 的 ban 不重复消耗）。**跨库只读直查、不做 HTTP、不落库**（赛事仓引擎是纯派生实现，跨库也没有可读的停赛表）。
- `src/worker/routes/admin/growth.ts`（10 处）：列表 DTO 补 `tournamentId`/`tournamentName`（`MATCH_ENTRY_COLUMNS` 加 `rc.tournament_id`，赛事名第二趟 `IN` 查、查不到归「未关联赛事」）；面板端点随花名册下发 `suspended`（本库 `players.fc_id` 为空判不出 → `null` 不锁）；单条端点与批量端点逐行整行 400 点名「X 本场停赛（直红 · 停 2 场），不能录成长」（**不静默跳过**——静默跳过会让管理组以为录上了）；删除「训练营球员不按场次」的整行 400 闸。
- `src/worker/results.ts`（6 处）：删自动出场事件（`rosterCache` 去 `status`、`resolved` 循环只解人不再 push appearance、goal/assist/`pushCleanSheets` 三处 `if (!r) continue;`）、删进球/助攻/零封三处的训练营 `continue`（训练营同口径照记）、头注重写口径。

**交付（web）**：
- `web/src/lib/growth-entry-group.ts`（新建）：`roundGroupLabel(m)`（stage 空 → 「第 N 轮」，否则「第 N 轮 · stage」）、`groupMatchEntries(items)` → `{tournamentId,label,rounds:{key,label,matches}[],matchCount}[]`（赛事 → 轮次两级、按首次出现序、轮次键带赛事前缀不跨赛事混并、赛事 label 回落「赛事 #id」/「未关联赛事」）。
- `web/src/pages/admin/GrowthEntryPage.tsx`：列表改两级组头渲染（`.match-entry-group` colSpan 6 组头 + `.match-entry-group-sub` 子组头，比赛行首列改 `S{season} · {competitionType} · 窗口 {windowSeq}`）；停赛行整行置灰标红（`row-suspended` + 徽标 `suspendedText` 标红）、桌面与卡片两处 10 处 `disabled`、`saveAll` 跳过停赛行、识别合并整行跳过且不参与门将零封联动（`gkAuto` 要求 `!row.suspended`）；训练营由「整行锁定」降级为纯徽标。
- 类型/样式：`web/src/lib/api.ts`（`MatchEntrySuspended{reason,total,serving}`、`MatchEntryPlayer` 去 `displayName` + 加 `suspended`、`MatchEntryListItem` 加 `tournamentId`/`tournamentName`）、`web/src/lib/growth-ocr.ts`（`OcrMergeRow.trainee` → `suspended`，跳过原因「本场停赛」）、`web/src/styles.css`（`.row-suspended` #fbe9e7 替换 `row-trainee`；新增 `.match-entry-group td` #f3ead9/700 与 `.match-entry-group-sub td` #faf5ea/13px）、`web/src/pages/Player.tsx:862-864` 文案改「训练营球员 v6.45.0 起与正式球员同口径按场次记 XP（训练营赛季那行固定经验另算）」。

**验收**：typecheck 三份全清；vitest 全量 **118 文件 / 1948 例**全绿（v6.44.0 基线 116/1927，净 +2 文件 +21 例：`tests/tour-suspension.test.ts` 13 例 + `web/src/lib/growth-entry-group.test.ts` 6 例，另 `tests/growth-match-entry.test.ts` 新增 TC-LIST-05/TC-PANEL-04）；`npm run build` 成功（`dist/assets/index-CF75cdet.js` 650.27 kB）；e2e **25/25**（含 ⑭ 成长补录台）；**变异 7 处全命中**——M1 去掉弃权方不消耗守卫 → TC-SUS-07 红；M2 黄牌阈值 `>=` 改 `>` → TC-SUS-04/05/06/09/12 共 5 例红；M3 去掉 `status !== 'pending'` 守卫 → TC-SUS-02 红；M4 面板 `suspended` 改常量 null → TC-PANEL-04 红；M5 批量停赛闸改 `if (false && s)` → TC-BATCH-03 红；M6 分组键去掉赛事前缀 → TC-GRP-01/02 红；M7 恢复自动出场事件 → results.test.ts 3 例 + growth.test.ts 1 例红（还原后六套相关测试 81/81 绿）。测试计划 `docs/test-plans/v6.45.0-growth-entry-grouping-suspension.md`。

**评审/踩坑**：① code-review 与真源逐条比对（兄弟仓 `C:/Users/bhdjb/whlProgram/WHL-tournament-management-system/worker/lib/suspension.ts`）：SQL 顺序、收窄口径、两遍锚点重放、消耗前捕获、clamp 回退、BYE 跳过均一致，差异只在新增 `source`/`total` 字段与「按场捕获取代返回 remaining」。无阻塞项，登记不改 nit：球员同时命中多条停赛时只报最先消耗的那一条；单条端点只对纯数字 `matchRef` 判停赛（自定义锚按设计放行）；面板每次加载新增约 9 条只读查询；跨库不可用会让录入端点 500。② 变异 M1 原设计为「删 `b.from <= i`」，实测不红——该条件在本次循环次序下恒真（消耗块先于推入块、推入后必然已到期），已在源码加注「保留以与赛事仓逐字一致：先消耗后触发由语句顺序保证」，另换弃权守卫作 M1。③ 本地 dev 的赛事库副本是旧 schema（`match` 无 `note`/`leg`、`match_event` 无 `entry_id`/`created_at`、`tournament` 无 `config_json`）⇒ 停赛查询 500、e2e ⑭ 必挂；新建 `scripts/local-tour-schema.mjs`（幂等补列 + 回填事件 `entry_id`/`created_at`）解决，`.wrangler/rehearsal` 是空壳正常跳过，线上赛事库是当前 schema 不受影响。④ 工具纪律：改文件只用 Edit/Write（本轮有一次误用 `sed -i` 已自省）；变异还原一律手工 Edit——`git checkout`/`git stash` 对本会话改动不可用（对未跟踪文件无效、stash 会卷走已跟踪文件）。

## v6.44.0 · 天气同步入站：插件预报推送 → 平台落库（含上座算式抽取与 S9 订正批工件）（2026-10-12）

**状态**：**已上线（平台侧）**（部署列表回读：2026-10-12T04:40:08Z Source `Unknown (deployment)` 自动部署 Version `1daf0aaf-924f-4f6f-960a-1975d9dd11c9`（version created 04:40:07.907Z、100%）——本轮发布前 origin/main 已含 `2b48197`，v6.44.0 代码自此时生效；同轮 04:38:52.459Z Source `Secret Change` 版本 `313aa3c6-92d5-4dc3-9e81-b6905098629b` = 配 `WEATHER_SYNC_SECRET`；零迁移、零生产写。前置核对：匿名 `POST /api/internal/weather-sync` → 403 `bad_signature` ⇒ 密钥已配、fail-closed 生效；插件仓 v2.12.0 **已部署到服务器并完成全量推送**（2026-10-12：宿主 bind mount 直改 11 个源文件 → `docker restart` → 日志 `Migrated matches: added wx_coef column` + `Database schema migrated 12 -> 13`；配置 `club_sync_url=https://club.whleague.win`/`club_sync_secret`/`club_sync_season=9`；回执 `{rounds:20, matches:116, fixed:116, corrected:23, delta:26.1945, push_ok:20, push_error:0}`，平台 verdict created 103 / skipped_no_stadium 13 / unmatched 0，插件自家冲正 23 场 **+26.1945**）；订正批工件**已生成并已于 2026-10-13T01:32Z 执行完毕**：78 场订正（类型不一致 59 + 仅系数 19；精确 66 / 估计 12）净 **+0.63**，比赛日收入 162.23 → 162.86；执行 **237/237 句提交（changes 237 / rows_written 471 / 失败批 0）**，复查 18 队余额 = 基线 + 净变化、账本 `wx_fix` **78 行合计 +0.63**、守恒位 **0.00**、收敛 **81/81** 与 `authoritative.json` 逐场一致）。 **推送与部署（2026-10-13）**：`git push origin main`（`09a9700..460f590`，3 枚 = 并行会话 `1ea2cc8` + 本批执行记录回写 `771e8a3`/`460f590`）⇒ CF Workers Builds 自动部署 Version `9a6e6daf-0e0a-4572-9675-d2f5892e9c8b` @2026-10-13T02:37:22Z（纯文档与工件改动、bundle 不变）；插件仓同轮推送 `da93a2e..1b36cf8`（`origin/master` = `1b36cf8`）。

**缘起与裁决**（用户五条 + 一条自动化要求）：插件侧早有天气预报与系数，平台只在结算时现抽天气与系数 ⇒ 同一场比赛两侧天气不同，上座与比赛日收入长期对不上。①「真源=插件→平台」——只做**正向**同步（插件推、平台收），不做反向；②「粒度=天气类型 + 系数」——`wx_coef` 一并推送，平台结算直接吃插件系数（不再现抽）；③「范围=正向同步 + 回填 S9」——S9 已结算的 90 场也要收敛；④「回填时，如果缺少系数，则在天气档内重随，注意重算顺序」；⑤「已结算的错误历史账两侧都要订正」（两侧各自冲正，平台侧走订正批）；自动化要求「插件一条命令全量（含自家冲正）、平台一次授权全量一批（不逐轮）」。

**交付（平台侧，本仓）**：
- `src/core/attendance.ts`（新建）：上座与三档收入算式抽成纯函数唯一真源——`uniform(rng,lo,hi)`、`computeMatchAttendance(formula, factors, rng)`（返回 `{demand, fill, soldOut, attendance, ticket, commercial, broadcast, total}`）、`round2`；类型 `AttendanceFormula`/`AttendanceFactors`/`AttendanceBreakdown`（`AttendanceModel` 结构性满足，`home.ts` 直接传 `model`）。**rng 消费顺序 = perturbation 先、fill 后**（weather/wx 两口由 `home.ts` 自己消费）。刻意不 import worker 侧类型（core→worker 反向依赖只留注释）。
- `src/worker/home.ts`：改调用 `computeMatchAttendance`，删除本地 `uniform` 定义改为 `export { uniform }`（`weather-ops` 等既有调用方不受影响）；`club_facilities` 查询提前到算式之前（纯读取、行为中性）。**既有金样逐位不变** ⇒ 抽取是行为保持的。
- `src/core/name-fold.ts`：加 `normTeamName`（trim + 剥尾部 `/(CPU)/i`、全角括号、大小写差异）。
- `src/worker/weather-ops.ts`：追加天气同步域——`WEATHER_SYNC_PATH`、`COMPETITION_TYPE_BY_NAME`（顶级联赛/次级联赛/冠军杯 → league_premier/league_second/champions_cup）、`WEATHER_SYNC_FORECAST_BY='revenue-plugin'`、`SYNC_ITEMS_MAX=40`、`parseWeatherPush`（形状矩阵校验，code ∈ bad_body/bad_season/unknown_competition/bad_round/bad_items/bad_item；coef 只校验正数，区间真源在插件）、`applyWeatherPush`（按 (season, competition_type) 查 `season_tournaments`，0 行 → 409 `not_bound`；`MATCH_SELECT … WHERE s.tournament_id IN (…) AND m.round=?` 取该轮；按 `normTeamName(home)|normTeamName(away)` 建索引**唯一匹对**；`INSERT … ON CONFLICT(match_id) DO UPDATE SET club_id/season/tournament_id/round/weather/wx_coef/forecast_by` = **推者赢**；逐场 verdict ∈ created/replaced/unchanged/unmatched/skipped_no_stadium/bad_weather + `settled` 布尔；写语句与审计行同批 `env.DB.batch`，**零写入不写审计**）。
- `src/worker/routes/internal.ts`：追加 `POST /weather-sync`（先 `await c.req.text()` 再验签；`unconfigured` → 503 `{error:'unconfigured'}` fail-closed、`reject` → 403 `bad_signature`、坏 JSON → 400 `bad_json`；成功 `{ok:true, …}` + 汇总日志）。`src/worker/env.ts` 加 `WEATHER_SYNC_SECRET?`（**与 `TEAM_SYNC_SECRET` 分设**：两把钥匙开两个端点）。审计 `action='weather_sync'`/`origin='machine'`/`actor=null`/`targetType='tournament'`。
- 缓存策略无需改（`src/lib/cache-policy.ts:73` 已登记 `/api/internal` 写路径）。

**交付（插件侧 v2.12.0，另仓）**：schema v13 `matches.wx_coef REAL`（`_migrate` 幂等 ALTER）；`formula.roll_weather_with_coef` + `attendance(..., wx_coef=None)`（显式系数优先，否则现抽）；`forecast_round`/`set_weather` 落库系数；`_record_one` 传 `match["wx_coef"]`（NULL 回落现抽）；`services/club_sync.py`（规范串 `POST|path|ts|body`、HMAC-SHA256 hex、`ensure_ascii=False,separators=(",",":")` **同一字节串签名与发送**、aiohttp 10s、5xx/网络异常重试 3 次且每次重取 ts、4xx 不重试、未配置旁路）；指令 `/主场天气推送 [预览]`（按轮：补抽落库 `WHERE wx_coef IS NULL` → 推送 → **自家冲正**已结算且系数为空的场次，delta 入账 `note='天气订正|match:<id>'`，`apply_weather_correction` 单事务原子幂等 + 余额同步）；配置 `club_sync_url`/`club_sync_secret`；`requirements.txt` 加 aiohttp。

**交付（订正批工件，已执行）**：`scripts/prod-20261011-s9-weather-recalc/`——`01-precheck.sql`（A–I 九段只读预检）+ `capture-snapshot.mjs`/`snapshot.json`（生产快照 `--remote` @2026-10-12T02:19:36Z）+ `capture-authoritative.mjs`（推送后抓 `forecast_by='revenue-plugin'` 的权威系数）+ `gen-recalc-sql.ts`（**两档口径**：能对上 `prod-20261004-influence-recalc/plan.json` 计划行且 `factors.wx` 是区间中点时，用 `factors.demand` 反推 K0 做**精确重算** `demandNew = K0 × coefNew/mid`、按 `demandNew` 与容量比大小决定满座（残余 ≤1 席）；否则**期望中性归一** `A_new = round(A_old × coef/mid(range[w_p]))`（残余上界 ≈8% 区间半宽 + 3% 扰动）；收入一律按平台算式重算、`broadcast` 与上座无关保持原值；满座场只向下 `min` 且 `floor(capacity×0.999)` 封顶；权威系数落在区间外**硬跳过**；账本 `kind='manual_adjust'`/`ref_type='wx_fix'`/memo 前缀 `天气订正·match:<id>`（禁 `|`，`--command` 通道会解释）；`selfCheck()` 硬断言不过即 exit 1 不产出）+ `sql/02-recalc.sql`/`02a-type-only.sql`/`03-verify-balance.sql`/`03a-verify-rows.sql`/`rollback/01-undo.sql`/`manifest.json`/`report-data.json`（**已于 2026-10-12 推送后生成**：`--ts=2026-10-12T11:45:00Z`、`authoritative.json` 103 行 ⇒ `02-recalc.sql` 237 句/26 批 sha256 `64db49f5…0418a` 订正 78 场净 +0.63、`02a-type-only.sql` 177 句/20 批、`rollback/01-undo.sql` 237 句/24 批、`03*` 只读复查；分类 可订正 78 / 只改天气 3 / 跳过 9 / 无权威 0 / 异常 0；`--out=<临时目录>` 重跑逐字节一致、`exec-shards --dry` 三份全过；`report.md` 含逐场 78 行明细 + 逐队净变化 + 残余不确定度 + 产物指纹）+ README 八节（缘起/口径/工件/执行顺序/盘点/对账/通道纪律/回滚）+ `00-plugin-forensics.sql`（插件库取证，已代跑：schema 12、`league_state.season_number=2`、有天气 116 场、`stadium` 表无 `fans` 列）。

**推送前盘点（生产只读，`--remote` @2026-10-12T02:19:36Z）**：S9 已结算 90 行（全 `window_seq=1`）、比赛日收入合计 **162.23**、天气 晴29/多云37/雨19/雪5、已清零 5（全弃权场 #2/#31/#38/#165/#172）、满座 20、账实不符 0 / 缺赛果 0 / 缺球场 0 / 异常 0；**`match_weather` 全库 0 行**（平台从未有预报行 ⇒ 平台当时系数无处可查，这是估算档口径的来源；推翻了原计划的「系数比精确还原」路线）；`season_tournaments` 仅 3 行 `{9,1,league_premier}/{9,2,league_second}/{9,3,champions_cup}`；`club_facilities` 36 行 level **全 0**（商/播恒 0 ⇒ 合计 = `round2(上座/万 × 1.5)`）；config 无 `attendance_model` 覆盖（I 段 0 行 ⇒ 平台生效区间 = 代码默认 = 插件默认，两侧同分布）；可精确重算 **72** 行（78 计划行 − 5 弃权清零 − 1 行计划文件天气字段损坏）；敏感度（权威系数取 0.75–1.25 全类型上下沿）合计变化区间 **−38.79 … +43.51**。

**验收**：typecheck 三份全清；vitest 全量 **116 文件 / 1927 例**全绿（v6.43.1 基线 114/1898，净 +2 文件 +29 例：`tests/weather-sync.test.ts` 22 例 + `tests/attendance-formula.test.ts` 7 例）；`npm run build` 成功（`index-Bq3_6zyQ.js` 650.25 kB / gzip 206.28 kB）；e2e **25/25**（先 `npm run dev` 起 8791）；插件仓 `python tests/run_all.py` **279 项 0 failed**（s0–s18，s18 = 17 例）；**跨仓签名金标准向量两侧逐字同值**（secret `whl-golden-secret` / ts `1700000000` / path `/api/internal/weather-sync` / body `{"season":9,"competition":"顶级联赛","roundNo":1,"items":[{"home":"利物浦","away":"曼城(CPU)","weather":"雨","coef":0.8342}]}` → `8ecf0abca9d0244d2e8e9a3902a25dcd8fbb2aea34b4655ea152c81d1469e633`）；订正批演练（合成权威）selfCheck 通过、分类「可订正 67 · 只改天气 2 · 跳过 18 · 无权威 2 · 异常 1」、`exec-shards.mjs --dry` 折 **23 批**通过（注释行含 `<` 经 `readStatements` 跳过，不进 shell）。测试计划 `docs/test-plans/v6.44.0-weather-sync.md`。

**评审/踩坑**：① 原计划口径「系数比精确还原平台系数」被预检 B 段（`match_weather` 0 行）证伪 ⇒ 改两档（精确 + 期望中性归一），并把「重放 K/球迷史实路径」一并放弃——K 依赖结算时点球场与球迷状态，而 `stadiums.fans_window_start` 每窗覆写、窗初值不存，重放会产生伪差异；② 90 行里 14 行上座值恰为 `floor(capacity×0.992)`（0.992 = `sell_out_fill` 中点）⇒ 追出 `prod-20261004-influence-recalc` 批是「期望口径重演」（`plan.json` 存 `factors.demand` = `K0 × mid(range)`），正是精确档的数据来源；③ 工具教训：`cat >> file << 'EOF'` 传大段代码会被截断 ⇒ 大内容一律 Write/Edit；Read 工具对已压缩范围的文件报 "Wasted call" ⇒ 用 `sed -n` 经 Bash 读；`sed -n` 直接输出大文件会走 persisted-output 通道显示为乱码（文件本身是 UTF-8 + CRLF，无问题）。

## v6.43.1 · 截图识别：门将页行合并去重 + 单入口多选上传 + 提示词 V4（2026-10-11）

**状态**：已上线（2026-10-12 用户令「发布」：push `b5fda14..7a06906`（2 枚 = v6.43.1 + 前序 v6.42.0/v6.43.0 发布记录 docs）⇒ CF Workers Builds **Version `30766a68-ea3e-4719-82a3-afc8f02bbcf5`** @2026-10-12T00:02:09Z、100%、零迁移、零生产写。上线回读：`/api/health` 200；`POST /api/admin/growth/match-entry/1/ocr` 匿名 401（守卫生效）；线上入口 `assets/index-C-McQp1v.js` 与本地最新提交状态下重构建 sha256 逐字节一致（`dc71a56816dd734e…`）、线上 JS 版本串 `6.43.1`）。判级 patch（同一能力的流程收窄与识别面补全，无新增端点、契约变更仅减参数）。

**缘起与裁决**（用户两条）：①「第一张外场图片常常不能包含所有球员，部分球员数据在门将那一页上，因此应当合并去重」——Goalkeeping 页左表常带 Summary 页滚动条外的后卫与替补（例图 2 的 Alaba/Mahrez、例图 4 的 Konaté/St. Juste/Costa/Kessié），而 v6.43.0 的 `buildOcrEntries` 在门将页**只吃 `gk` 块、左表 rows 全丢弃**，这些球员进不了预填（模型明明都认出来了）；②「可不可以只保留一个上传入口，可多选图片？」——Summary/门将页两按钮并成一个多选入口。

**交付**：
- `src/core/growth-ocr.ts`：`buildOcrEntries` 重构——`pushRows()` 无条件先跑（**两个页签都吃 rows**），goalkeeping 再把 `gk` 块并进门将同人条（`push()` 既有 Object.assign 合并天然覆盖「门将页里门将本人 RR ≥7 + 扑救」合成一条的情形）；doc 注释更新。
- `src/worker/routes/admin/growth.ts`：端点去 `kind` 请求参数（页签由模型识别结果决定；非两张业务页签仍 502 且点名页签）；`OCR_PROMPT` 升 **V4**——新增段落「左表在两个业务页签下都会出现：Summary 页签下往往显示不完整个队（带滚动条）；Goalkeeping 页签下通常列出更多球员（含 Summary 页没露出的后卫与替补）。无论当前是哪个页签，rows 都要转录左表可见的全部行，一行不许丢；门将本人也在左表里，他的 RR 就是评分」+ 规则 1 措辞收窄到左表 + 规则 3 补「rows 与页签无关」，schema 与其余规则逐字未动。
- `web/src/lib/growth-ocr.ts`：`mergeOcrEntries` 逐格三态去重——锁定格进 `blocked`（不变）、空格写 + `applied`、**同值计 `deduped` 不重写**、**异值保留先填值**并出「评分识别 X 与已填 Y 冲突，保留已填值」提示（顺带关死 v6.43.0 评审后残余的「等待期手填被覆盖」口子——现在任何已填格都不再被静默覆盖）。
- `web/src/pages/admin/GrowthEntryPage.tsx`：单一多选上传入口（`multiple`），逐张**顺序**识别逐张合并（glm-4v-flash 免费档 429 限流 ⇒ 不并行）、单张失败继续下一张、按钮显「识别中 i/n…」进度、报告行逐张给「第 i 张（team · Summary/门将页）：预填 X 格、去重 Y 格…」；提示文案说明「门将页左表也并出额外球员，重复出现的球员自动去重；冲突保留先填的值」。

**验收**：typecheck 三份全清；vitest 全量 **114 文件 / 1898 例**全绿（v6.43.0 基线 114/1894，净 +4 例）；`npm run build` 成功。**提示词 A/B（第二轮）**：V4 对 V3 **零回退**——4 图 × glm-4v-flash / glm-4.1v-thinking-flash 共 8 次调用，行数据每次 12/12 行、36/36 格全对，gk 五项 5/5 全对，类型全 JSON number，耗时 10.8–20.7s/图；三个打分 flag 全部定性（`saveSuccessRate=false` = GT 多录的 43% 超出 schema 要求范围；`tabOut=undefined` = 原始回包实为 `"goalkeeping"`、打分器取值路径错；图 1 `assists=false` × 2 = 模型把队均列当本人列，`selected` 无写库消费方、落库用 rows 36/36 全对——采样噪声非回归）。A/B 数据落 `memory/spike-v6.43.0-vision.md` 第二轮。测试计划 `docs/test-plans/v6.43.1-growth-ocr-merge.md`。

**评审（code-review-skill，提交后复跑）**：无阻塞项。变异验证两处定向红（按最坏情况口径）：冲突分支改成覆盖 ⇒ 恰 TC-FE-06 红；`pushRows` 退回只认 summary ⇒ 恰 TC-DRAFT-02/05 红——还原后全绿。nit 4 条登记不改：① `runOcr` 逐张 `setSide(target)`，视图随识别进度在两侧跳动（最后停在最后一张的侧；报告行已逐张点名侧别）；② ocr 解析成功但页签缺失时 502 文案「不可解析」与真实原因略有出入（`errors[0]` 会带细节）；③ 报告 `ok` 判据 = 至少一张成功（部分失败整体仍绿，但逐行点名失败）；④ 门将页左表的门将行 RR<7 每次触发「评分低于 7.0」警告——语义正确（7.0 以下不给 XP）但门将几乎场场触发，属信息噪声。

**踩坑**：打分器两处口径假象（GT 多录 schema 外字段、tabOut 取值路径）说明 A/B 汇总不能只看 flag 数——先逐类核对原始回包再定性，否则会把「打分器 bug」当成「识别回归」或反之。

## v6.43.0 · 成长录入截图识别——上传 FC26 赛后截图自动预填（2026-10-11）

**状态**：**已上线**（2026-10-11 用户令「发布」：push `a3a9e8a..b5fda14` ⇒ CF Workers Builds **Version `b2927d42-6669-4590-9682-a05dda102488`** @2026-10-11T10:07:39Z、100%；**上线前置已做**——生产 secret 三件套 `LLM_API_BASE`（`https://open.bigmodel.cn/api/paas/v4`）/ `LLM_API_KEY`（用户自备智谱 key）/ `LLM_VISION_MODEL`（`glm-4v-flash`）于 push 前配好（三次 Secret Change @10:06:27/51/56Z；`LLM_MODEL` **刻意不配**——v6.12.0 草稿工坊保持 503 旁路不动，视觉路径判定只看 BASE+KEY+VISION 三件）；上线回读：`/api/health` 200、`POST /api/admin/growth/match-entry/1/ocr` 匿名 **401**（v6.43.0 路由在场 + 管理员守卫生效，旧版此处 404）、线上入口资产 `assets/index-6e4ddl74.js`（650,256 B）与本地重构建**逐字节一致**、线上版本串 `6.43.0`；⚠️ 首轮 hash 比对不一致是本地 dist 落后于评审修复 `4b84c99`（改了 GrowthEntryPage.tsx）——重构建后即一致，线上一直是对的）。零迁移、零生产写、零生产数据触碰。判级 minor（新增管理端能力）。

**缘起与裁决**（用户「探索如何实现更自动化的成长录入」）：每场比赛四张 FC26 赛后截图（双方 Summary + 双方门将 Goalkeeping）人工逐格录入太慢。三个拍板：① 识别通道选**智谱 BigModel**（候选四选一；spike 实测 **glm-4v-flash 免费、四图两轮 8 次全对**——48 格行数据 + 门将五项 100%，glm-4.1v-thinking-flash 47/48（图 1 Maignan 行 assists 键被省略而非填错），17-27s/图，单图 prompt ≈3302 tokens（图 ≈2600 + 提示词 ≈700）；glm-4.6v-flash 重试仍 429 code 1305 未测成；结论落 `memory/spike-v6.43.0-vision.md`，spike 脚本在 gitignore 的 `scratch/v643-spike/`）；② 「夺回球权」**不识别**——左表只有 POS|Name|RR|G|AST 四列，Possession Won 只在右栏选中球员详情里，全队拿不到 ⇒ 保持手填；③ 入口 = **管理端成长录入页增强**（上传 → 识别 → 预填 → 人工确认保存，写路径完全复用既有批量补录端点），不做教练端自助、不做截图存 R2。识别只自动化**出场 / 评分 / 零封 / 扑救**四项；进球助攻不预填（自动通道已从 match_event 记，录入页只读展示）但做**交叉校验警告**。

**交付**：① `src/lib/llm.ts` 新增 `llmVisionJson`（OpenAI 兼容 vision 消息体 `image_url` data URL、temperature 0.1、90s 超时、未配置 503、`extractJsonObject` 尾扫容错 thinking 围栏；`llmChatJson` 同步改用它）+ `LLM_VISION_MODEL` 变量（`src/worker/env.ts`，缺省回落 `LLM_MODEL`）；② `src/core/growth-ocr.ts` 全新纯函数：`parseOcrVision`（宽容收数——评分 0-10.5 之外按没上场、N/A 是 SUB 行预期值不算识别错、`asCount` 钳非负整数）、`matchRosterPlayer` 四层认人阶梯（official 逐字 → official 去变音 → display 逐字 → display 去变音，同层多命中 = 歧义不猜）、`buildOcrEntries`（summary：rating<7.0 只预填出场并警告「7.0 以下不给 XP」；goalkeeping：saves>0 才填、conceded===0 → 门将零封）、`ocrCrossChecks`（行内进球和 vs 本队比分 / GK conceded vs 对方比分**双向** / Saves+Conceded=OnTarget 内部一致性）；③ `POST /api/admin/growth/match-entry/:matchId/ocr`（requireAdmin；base64 剥前缀 + **魔数嗅探** PNG/JPEG + ≤5MB；页签与上传 kind 不符 502；队名 foldName 等值或互为包含匹配 home/away；**零 DB 写零审计**）；④ 前端 `web/src/lib/growth-ocr.ts` `mergeOcrEntries`（只写未锁定格，已录格逐格进 skipped 带原因、训练营整行跳过、duelsWon 永不写、conceded===0 时未锁门将自动勾零封）+ GrowthEntryPage 上传识别卡（Summary/Goalkeeping 两按钮、识别中 disabled、逐行报告）+ **手填联动**：零封场手填夺回球权（非负整数）自动勾该行零封（用户 m00084 裁决「有手填的即为防守球员」——取代按位置集合预勾）；⑤ 测试计划 `docs/test-plans/v6.43.0-growth-ocr.md`（TC-OCR/MATCH/DRAFT/XCHK/EP/FE 六组 + 变异 6 处清单）。

**验收**：typecheck 三份 tsconfig 0 error；新测试 **24 例**全绿（`tests/growth-ocr.test.ts` + `tests/growth-ocr-endpoint.test.ts` + `web/src/lib/growth-ocr.test.ts`）；全量 **114 文件 / 1894 例**全绿（v6.41.0 基线 111/1866）；`npm run build` 成功；e2e **25/25**；变异 **6 处全命中**（认人去归一化层 / buildOcrEntries 放开 <7 限制 / 交叉校验比较反 / 前端零封联动去 conceded 条件 / 端点删页签守卫 / decodeOcrImage 去 JPEG 魔数嗅探）；提交 `20853b0`（13 文件 +1319/−7）。

**评审（code-review-skill）**：修 1 个 🟡——`runOcr` 原以发起那一刻的 rows 闭包快照为合并基底，识别需 13-90 秒、期间管理员手填的格子会在响应到达时被整体覆盖 ⇒ `rowsRef` 同步镜像 + 所有 rows 写入统一走 `setRowsTracked`（updateRow / 识别合并 / 保存锁定 / 保存失败标记五个写点全换），合并基底取最新行（提交 `4b84c99`）。nit 登记 4 条不改：core `selected` 解析后暂无消费方；认人歧义与认不出同报「不在当前花名册」（管理员可在表内手填兜底）；atob 全量解码 5MB 只为取 8 字节魔数（几十 ms 可接受）；502 文本嵌上游回包 ≤300 字符（admin-only）。

**提示词打磨（同日追加，未 bump 版本）**：用 prompt-master 技能把 `OCR_PROMPT` 重构两轮并 A/B 实测（`scratch/v643-spike/spike.mjs` 加 `SPIKE_PROMPT=v1/v2/v3` 开关，四图 × 两模型）。V2（关键约束前置 + 全键必填 + GK 自检锚 Saves+Conceded=OnTarget + 左列口径显式化）把 thinking-flash 从 47/48 修成 48/48，但 schema 占位符用字符串描述导致模型输出数字字符串（值全对、类型漂移，端点容忍但不干净）；V3 按用户裁决「最好类型统一」——schema 换**带真实数字的示例行** + 显式规则「数字字段一律 JSON number 禁止引号」，8 次调用行数据 **48/48 格全对且类型全为 number**、gk 五项全对。两个打分器 false 均为假象：tab 大写（端点 `growth-ocr.ts:92` toLowerCase 归一）、thinking-flash #1 Kane 详情 assists 误读队均列（`selected` 无写库消费方，零影响）。教训：**prompt schema 里带真实数字的示例行比类型描述文字更能钉住输出类型**。采纳 V3 进端点，`tests/growth-ocr*.test.ts` 20 例 + typecheck 复跑全绿，详见 `memory/spike-v6.43.0-vision.md` A/B 节。

**待办/生产**：上线前需 `wrangler secret put` 配 `LLM_API_BASE` / `LLM_API_KEY` / `LLM_VISION_MODEL`（用户自备智谱 key；**未配 = 503 旁路，手填照旧，识别可绕过**，不阻塞其它功能）；glm-4v-flash 免费档遇 429 code 1305 限流时，把 `LLM_VISION_MODEL` 换 `glm-4.1v-thinking-flash` 即可（key 同一个）。

## v6.42.0 · 夺回球权 / 扑救改跨场累计入账（2026-10-11）

**状态**：**已上线**（2026-10-11 随 v6.43.0 同批 push 上线，Version `b2927d42-6669-4590-9682-a05dda102488`）。零迁移、零生产写。判级 fix 级语义订正（用户规则原文核查产物），按 minor 记版本（行为可见变化）。

**缘起与裁决**：用户给出成长规则原文并要求逐条核查引擎（§10.1）：(6) 夺回球权（仅防守球员）**每 12 次 1 点**、(7) 扑救（仅门将）**每 8 次 1 点，单场多于 8 次额外得 1**——两条都是**跨场累计**，且 (7) 的单场加成与累计档是独立规则。实现（`xpForEvent`）把两项都按单场值算 ⇒ 累计从未成立（核查表：(1)-(5) 全符，(6)(7) 是唯一实质缺口；用户两轮纠正 m00093「是累计值不是单场」/ m00097「单场满 8 另外得 1，不要混淆」）。生产只读摸底：`growth_events` 里 `duels_won` / `saves` **零行**，无历史账要重算、无回填批次。

**交付**：① `src/worker/growth.ts` `xpForEvent` 加第三参 `base = 0`：duels = `floor((base+value)/12) − floor(base/12)`、saves 同式（K=8）+ `(value>8 ? 1 : 0)`——单场跨档自动连跨两档（历史 6 次 + 本场 10 次 = 档 16 → 1 XP），加成只看本场值，其余类型不累计、base 缺省 0 兼容旧调用；② `manualEventOf`：duels 收**非负整数**（0 = 确认防守球员身份，400 文案「夺回球权要是非负整数（填 0 = 确认防守球员）」）、**撤「算出 0 XP 直接拒」的通用拦**（不足一档是合法 0 XP 行；saves 仍正整数——0 扑救没信息量）；新增 `loadCumulativeBases`（`SUM(value) WHERE event_type IN ('duels_won','saves')`）单/批端点都传基数；③ 面板 `GET /growth/match-entry/:matchId` 花名册加 `duelsTotal` / `savesTotal`（**含本场已录行**，前端基数 = 总数 − 已录值，防重复累计）；④ 前端 `web/src/lib/growth-xp.ts` 重写（`GrowthXpBases` + `growthXpForEvent(type, value, base=0)` 与后端逐字同口径）、GrowthEntryPage 基数接线 + 输入格 title「历史累计 N 次 · 每 12 次 1 XP」（saves 每 8 次）。

**验收**：三份测试文件合计 **56 例**全绿（`tests/growth-match-entry.test.ts` TC-BATCH-04/08 改写 + 新增 TC-BATCH-10 跨场累计 / `tests/growth.test.ts` xpForEvent 4 累计例 + 单端点累计 it / `web/src/lib/growth-xp.test.ts` 累计 8 例）；变异 **3 处全命中**（duels 退回单场 floor ⇒ 3 红 / saves 去加成 ⇒ 4 红 / duels 拒 0 复活 ⇒ 2 红）；typecheck 三份全清；vitest 全量绿（收口轮 111 文件；v6.43.0 收口全量 114 文件 / 1894 例覆盖本轮改动）；提交 `46010d4`（9 文件 +175/−40）。

**教训**：① 「累计」类规则不能只看单条录入的 XP 数——旧例 TC-BATCH-08「不足一档拒收」本身就是错口径的实现镜像，改规则先改断言口径；② 测试种子 `seedEvent` 不碰 `growth_xp`，跨场累计用例必须自造历史行再录本场。

## v6.41.0 · 顶栏右上角 ≡ 菜单（显示时区 + 退出登录收纳）（2026-10-11）

- **状态**：minor × **已上线**（2026-10-11：push `a386cb1..a3a9e8a` 5 枚 ⇒ CF Workers Builds **Version `c218ff1b-935a-422e-84d1-32c04ba05d97`** @2026-10-11T05:23:19.086Z，`wrangler deployments status` 100%；**无迁移**）（用户 m07093「将topbar的退出登录和时区调整放到右上角菜单中，菜单图标是≡」+ 同轮追加「计划对其他仓也实施相似改动，本仓完成后生成提示词」）。纯前端收纳重构，**零后端改动 / 零迁移 / 零生产写**（`/api/me`、`/api/auth/logout`、`localStorage['whl.tz']`、`whl:tz-change` 事件链一字不动）。
- **缘起与拍板**：v6.25.0 起「显示时区」是顶栏一枚平铺下拉、退出登录是用户区里一枚平铺表单——两件低频控件常年占着首行常驻位置。用户令把两者收进右上角 ≡ 菜单（图标就是三条横线）。
- **交付**：① `web/src/components/TopBar.tsx`——`tzOpen/tzRef` 改名 `menuOpen/menuRef`（外点 / Esc 关闭 effect 原样），用户三态条件块（收件篮 / 用户名 / 超管 / 角色徽标；**登出表单已从块内删除**）之后**平级**新增 `.user-menu-wrap`（**未登录也渲染**——时区对公开页生效是 v6.25.0 的既有约束）；按钮 `aria-label="菜单"` / `aria-haspopup="menu"` / `aria-expanded`，`title` 带当前档（`菜单（显示时区：北京时间）`）；弹层 `role="menu"` = 小标题「显示时区：…」+ 三档 `role="menuitemradio"`（当前档前缀 `✓ `，点选即 `setTzPref` + 收起）+ 分隔线 + `user && authMode === 'oidc'` 才有的原生表单登出（`role="menuitem"`）。② `web/src/styles.css`——`.tz-wrap/.tz-btn/.tz-pop` 整体改名 `.user-menu-wrap/.user-menu-btn/.user-menu`（`right: 0` 右锚不变；`min-width` 132→**148**：小标题「显示时区：北京时间」11 个全角字符在 132 下会折行），新增 `.user-menu-head` / `.user-menu-sep` / `.user-menu form { margin: 0 }`（登出原生表单不撑高弹层）。③ `scripts/e2e/smoke.mjs` ⑰ 改选择器 + 补 375 几何与最坏情况探针。④ 新增 `web/src/components/TopBar.test.tsx`（6 例）+ `tests/mobile-baseline.test.ts` 静态锁 3 例。
- **不变量（回归锁）**：菜单对所有人渲染（在三态条件之后）；登出只在「已登录 + OIDC」（兼容模式不给假入口）；登出仍是原生表单整页 POST（302 链由浏览器跟随、后端顺带吊销本地会话并清 cookie）；时区口径与事件链不动；零残留（顶栏不再有 `.tz-btn`/`.tz-pop`/`.tz-wrap`，用户区直下不再有登出表单）；弹层右锚 `right: 0`。
- **回归闸门**：`web/src/components/TopBar.test.tsx` 6 例（未登录也渲染 / OIDC 登出在菜单内且 `closest('form').action === '/api/auth/logout'` / 兼容模式无登出 / 切档写 `localStorage['whl.tz']` 并收起 + 标题串跟着变 / Esc 与外点关闭 / ≡ 是用户区最后一格且未读红点仍播报）+ `tests/mobile-baseline.test.ts` 静态锁 TC-MENU-11/12/13（aria 契约 / 索引序 `user-menu-wrap < user-menu < action="/api/auth/logout"` 与菜单切片成员 / 三态之后 + 旧类名零残留 + CSS 五条）+ e2e ⑰。
- **验收**：typecheck 三份 tsconfig **0 error**；vitest **111 文件 / 1866 例**全绿（改前基线 110/1857，净增 1 文件 + 9 例）；`npm run build` 成功（bump 前 `assets/index-BBh3OHQ_.js`，e2e 跑在它上面；bump 6.41.0 后重建 `assets/index-BOIhKxZm.js`，体积与 gzip 完全相同 650.15 kB / 206.23 kB——只差内嵌版本串）；e2e **25/25**；变异 M1–M3 实测（M1 把登出表单搬回用户区顶部 ⇒ TC-MENU-12 红 / 11·13 绿；M2 删 `aria-haspopup="menu"` ⇒ TC-MENU-11 红；M3 CSS `right: 0`→`-40px` 且 `.user-menu form` 的 `margin: 0`→`8px 0` ⇒ TC-MENU-13 红）。
- **375 实测与最坏情况口径（⑰ 内探针，本地 dev + e2e 自种会话）**：`≡ 按钮右缘 348/375；userbox 宽 131；文档宽 360；弹层右缘 348` ⇒ 无横向溢出、弹层不越视口。把退役的登出按钮按旧样式塞回用户区再量（量完摘掉）：`占 72px（userbox 131→211）、文档宽仍 360/375、用户名宽 57→57` ⇒ **旧布局在 375 下并没有溢出**（它靠吃首行空档），本次收益应表述为「收掉低频控件 + 让出 72px 首行余量」，**不是**「修掉溢出」。
- **上线回读（2026-10-11，生产 club.whleague.win）**：线上 `assets/index-BOIhKxZm.js` sha256 `1b7e2474c70112e32be6691f0d82469a6ead36d531e21443f06e864eb04e0838`（650,147 B）与 `assets/index-9zVDH5dV.css` sha256 `0ffb44f33f34e0319630fbfec10de75409406975d475ec6c34fd48086f347633`（88,133 B）**与本地 `web/dist` 逐字节一致**；包内 `6.41.0` / `user-menu-btn` / `菜单（显示时区：` / `退出登录` 各 1 处、旧 `tz-btn` 0 处，页脚渲染 `· v6.41.0`；`/api/health` 200（d1 / tour_db / kv 全 ok）、`/api/clubs?limit=1` 200、`/api/me` 200（匿名 `authMode: oidc`）；实渲染：≡ 按钮在场、弹层 `role="menu"` + 小标题 + 三档 `menuitemradio`、**匿名态无登出项**（门控生效）、点 UTC 写 `whl.tz=utc` 并收起、Esc 收起、375×780 `按钮右缘 348 / clientW 360 / scrollW 360 / 弹层右缘 348`。**注记**：本轮自动化对真实指针点击不生效（`elementFromPoint` 证实无遮挡），行为回读改用直调 React `onClick`；同一份源码在本机 e2e ⑰ 用真实点击跑通（25/25）⇒ 判为自动化环境限制而非产品问题。
- **测试计划**：`docs/test-plans/v6.41.0-topbar-user-menu.md`（含不变量、组件契约、静态守卫、变异表、执行留痕与实施期踩坑）。
- **评审登记**：不用 `<details>` / 原生 `popover`（jsdom 不实现 popover；仓内 `MultiSelect` 已有同一套浮层先例）；未登录也渲染菜单（时区是显示口径、不是账号设置）；登出仍走原生表单（302 链 + 清 cookie 响应头在 fetch 里不生效）；`min-width` 148 的理由；不做键盘方向键导航（范围控制，Esc / 外点 / 原生 Tab 够用，与 `MultiSelect` 一致）；静态锁只禁**选择器**形态、不禁注释里的旧类名提及；`<form>` 挂在 `role="menu"` 下未加 `role="none"`（无名 form 无语义、菜单项播报不受影响，仓内 `card-parts.tsx` 同款浮层同处理）。code-review-skill 过审一轮（改动面 8 文件 +249 −76，无 🔴/🟡 项）。
- **教训**：① 组件测试按 `role` 找元素——把菜单挪进登录态条件里、或把登出搬回平铺，**组件测试仍会绿**（它只测渲染结果）⇒ 形态类约束必须另加文本扫描闸门；② 变异测试的期望红要真跑：M1 只该红「在菜单内」那一条（11/13 绿是设计正确的证据，不是漏网）；③ Windows 文件是 CRLF，`node -e` 里按 `\n` 拼字面量做替换会静默失配 ⇒ 用正则定位；④ 判定 dev 是否在跑要 `curl --noproxy '*'`（本机代理会把 localhost 也代理走，8791 上看到的是假 502）。
- **待办**：无（已上线 2026-10-11；其他仓的同款改动走另出的提示词）。

## v6.40.2 · 谈判桌开桌即读 + 读路径往返压缩（结算合并 / 写路径先结算 / 批量合并 / 认证探针合一 / 索引 0067）+ 顶栏「转会中心」双文案（2026-10-09）

- **状态**：minor × **已上线**（2026-10-10；用户 m05396 两处修复 → m05512「再仔细检查想想还有没有性能优化的空间」→ m05561「甲乙丙」批准三段：甲 客户端 / 乙 服务端 / 丙 索引迁移）。迁移 `0067_settle_scan_indexes.sql` 已于 2026-10-10 apply 生产（Executed 4 commands in 2.15ms、`✅ No migrations to apply!`，三条索引 `sqlite_master` 查证在场），CF Workers Builds **Version `3ea21cee-b787-48bd-b1d1-2aca0918f19e`** @2026-10-10T04:46:26.190Z，回读三份产物与本地逐字节一致，**零生产写**（只有索引迁移，未动任何业务行）。
- **缘起与拍板**：修复① = 宽屏顶栏 `/market` 项误显短文案「转会」（v6.37.2 引入双文案时这一条写成裸文本，其余 6 项都是 `.nav-tf`/`.nav-ts` 双 span；`aria-label` 一直是「转会中心」故既有测试全绿）⇒ 用户原话「被错误地改名为转会」。修复② = 摊开谈判桌等待过久：浮层立即挂载但内容被 `loading` 门住（「正在摊开谈判桌…」），详情冷发（无 `placeholderData`）、底价设置还要等详情（`settingsPlayerId` 取自 `deskOffer.role`）⇒ 两趟串行。性能审计把病根从「数据量」扭到「往返条数」（见下）。
- **性能基线（改前生产实测，2026-10-08）**：`GET /api/market/listings?status=active` 均值 ≈**3.955s**（3.208–4.986s，3 次独立连接）、`status=all` 3.80–5.14s、`GET /api/health`（3 条 D1）≈**1.894s**、公开缓存端点 ≈0.94–2.12s、`GET /`（静态地板）≈1.1s ⇒ 算术拟合**地板 ≈1.1s + 约 220ms/每条 D1 语句**（health 3 条 ≈1.9s ✓、listings 13 条 ≈3.96s ✓）⇒ **Worker 与 D1 主库不同区，往返条数是主导项**。生产数据量：offers 8 / listings 0 / bids 0 / offer_events 13（`served_by_colo: KIX`、`sql_duration_ms 1.2385`、`rows_read 33`）。往返账：详情 **13** 条、列表 **14** 条、开桌（详情 + 底价设置）≈**26** 条 ≈ 5.7s。原始行留痕 `scratch/perf-baseline-6402.txt`。
- **交付 · 甲（客户端，开桌即读）**：① `OffersSection.tsx` 新增模块级 `seedFromList(list.data, id)`——列表行 + 顶层 `club` 拼 `OfferDetailResponse` 当占位（`buyerClub`/`sellerClub` 按 `role` 分配、`season`/`windowSeq` 0、`resolvedAt` null、`events: []`）；② `web/src/lib/queries.ts` 抽 `offerDetailQuery(id)`，`useOfferDetail(id, enabled, seed?)` 挂 `placeholderData: seed ?? undefined`（TanStack 5 placeholder 不进缓存；键 `qk.offer(id)` 与行为不变）；③ 底价设置自动并行（零代码——`role` 来自列表行）；④ 行尾按钮 `onPointerEnter`/`onFocus` → `prefetchQuery(offerDetailQuery(o.id))`（全局 staleTime 30s ⇒ 点开常吃缓存）；⑤ `OfferDesk` 加 `eventsLoading` prop，事件区空态三态（「正在读取谈判记录…」/「谈判记录没读出来，重开一次可以再试。」/「这一单还没有事件记录。」）。
- **交付 · 乙（服务端，压往返）**：① `settleOverdue` 增 opt-in `coalesceMs`（模块级在飞 Promise + 上次 summary + 30s 窗口；不传/≤0/显式 `now` 永远真跑；cron `src/worker/index.ts`、关窗 `src/worker/window-machine.ts`、写路径都不传），四个只读入口传 `30_000`（`GET /api/offers`、`GET /api/offers/:id`、`GET /api/market/listings`、`GET /api/market/listings/:id`），并给 `GET /api/market/listings` 补 `assertPublicRate(c, 'market')`（此前既无鉴权又整跑结算 ⇒ 匿名可放大）；② 写路径先真结算——`offers.ts` 五个写端点 + `POST /api/market/listings` 动作前 `settleOverdue(c.env, { origin: 'user' })`；③ 批量合并——结算三段扫描合一次 `db.batch`（expired / remnants / matchExpired 互斥或不可互生：前两段按「有无出价」互斥、第三段新建行 `match_deadline` 恒在未来；`active` 扫与 broken 自愈扫保持单独，读前段所写；`expireStaleOffers` 两扫**不合批**，第二扫带「同球员已有生效挂牌」子查询而第一扫循环会建挂牌行）、详情（主查询 + 事件）与列表（主查询 + 两计数）各合一批；配套把 `tests/d1.ts` 假 D1 从「只回 `{meta:{changes}}`」扩成每条回 `{results, meta}`（对齐真实 `D1Result[]`）；④ 认证两探针合一——`hasTeamBinding` + `boundClubId` 合成按 `Request` 记忆化的 `getTeamBinding(env, request, userId) → {bound, clubId}`（`LEFT JOIN team` 保住「绑了但 team 行缺失」⇒ `bound=true`/`clubId=null`；失败不缓存），全仓 `getBoundClub` 调用点补传 `c.req.raw`（唯一例外 `src/worker/routes/admin/clubs.ts:603`：userId 是目标用户）。
- **交付 · 丙（索引）**：`src/db/migrations/0067_settle_scan_indexes.sql` 三条 `CREATE INDEX`（`idx_offers_status_id` / `idx_listings_status_type_activation_deadline` / `idx_listings_status_type_match_deadline`），`tests/d1.ts` 的 `MIGRATION_FILES` 同步登记（`TC-MIG-03` 自动校验）。
- **不变量（回归锁）**：带 `aria-label` 的顶栏项必须双 span（桌面全称 / ≤640 短文案，CSS 显隐成对）；开桌单据头只用列表行字段、事件区未到显占位句（不得显「还没有事件记录」）；`placeholderData` 不进缓存；合并只对只读入口生效；合批不改结算语义；认证探针合一不改边界语义；迁移只加索引。
- **回归闸门**：`tests/settle-coalesce.test.ts`（新建 5 例，计数版 D1：TC-SETTLE-01 合并命中 / 02 单飞 / 03 写路径先真结算 / TC-BUDGET-01 详情冷读 ≤8（实测 8，改前 13）、列表冷读 ≤8（实测 8，改前 14）、命中 ≤4（实测 3））+ `OffersSection.test.tsx` 29 例（净增 TC-DESK-11..14）+ `tests/mobile-baseline.test.ts` 33 例（净增 TC-TOPBAR-01/01b）+ e2e 1440 档 `innerText === '转会中心'` / 375 档 `=== '转会'`。测试污染处置：乙-1 的模块级状态落地后全量 vitest 5 文件 42 例红（单跑却绿）⇒ `resetSettleCoalesce()`（照 `src/lib/guard.ts:270` `resetGuards` 先例）挂在 `tests/d1.ts` 的 `createTestD1()` 首行逐例清零，既有「推时间后再访问市场」型用例显式清零。
- **验收**：typecheck 三份 tsconfig **0 error**；vitest **110 文件 / 1857 例**全绿（改前基线 109 / 1843）；`npm run build` 成功（`index-C1zLN69G.js` 649.98 kB / `MarketDeskPage-Cc134CEE.js` 32.00 kB）；e2e **25/25**；变异 M1–M6 实测（M1 去 `coalesceMs` ⇒ 4 红；M2 去在飞共享 ⇒ 仅 02 红；M3 去 accept 写路径结算 ⇒ 03 红；M4 详情 batch 拆两条 await ⇒ 详情预算红、列表绿；M5 顶栏退回裸「转会」⇒ 静态守卫红 + 变异 build 浏览器探针 `{"wide":"转会","narrow":"转会","wideRaw":"转会"}`（1440 断言必红）；M6 抽 `placeholderData` ⇒ TC-DESK-11/12 红）；浏览器探针（自建 `scratch/probe-nav-label.mjs`）修复后 `{"wide":"转会中心","narrow":"转会","wideRaw":"转会中心转会"}`。
- **上线与回读（2026-10-10）**：迁移 `npx wrangler d1 migrations apply whl-club --remote` ⇒ 0067 **✅**（Executed 4 commands in 2.15ms），`migrations list --remote` ⇒ `✅ No migrations to apply!`；push `7e84420..a386cb1`（6 枚，含前两轮遗留 `85f56a2` / `d1ba7b0`）⇒ Version **`3ea21cee-b787-48bd-b1d1-2aca0918f19e`** @04:46:26.190Z（`deployments status` 100%）。**回读（自定义域名）**：入口 `assets/index-C1zLN69G.js` sha256 `4be30579682e63290c6a0f45482b3e305042906c9f876775a7fb37670a119b05`、`assets/index-DmzAlzoh.css` `4a63b71c289fecb5bb7b1eeed2f0dd0bcb45a801b6d2000296592064c68f3af3`、路由块 `assets/MarketDeskPage-Cc134CEE.js` `f6a5df9d8178bb76256730b89f593ab8cf74ab8755734130885c2cda16e88ce5` —— 三份与本地 `web/dist` **逐字节一致**；包内版本串 `6.40.2`；`nav-tf`/`nav-ts` 各 **7** 处；desk chunk 新文案「正在读取谈判记录」/「谈判记录没读出来」各 1；接口 `/api/health` 200、`/api/clubs?limit=1` 200、`/api/offers?box=in` / `/api/offers/1` / `/api/negotiations?mine=1` / `POST /api/offers/1/withdraw` 全 401、`GET /api/offers/1/withdraw` 404（只有 POST）。**性能对照（同法匿名 curl）**：`listings active` 改前 5 次均值 **4.106s** ⇒ 改后 26 次采样均值 **2.172s**（**1.89×**），其中命中合并 **14** 次均值 **1.298s**（最快 1.180s）、未命中 **12** 次均值 **3.190s**（仍优于改前，来自三段合批与 0067 索引）；`health` 1.494–1.665s（对照项，未动该路径）；`rumors` 3.269s / `players` 2.164s（当日网络略慢于基线日 ⇒ 改后数字偏保守）。**isolate 级合并（复核结论）**：`cf-ray` 十连发全部落在同一 colo（AMS），但命中/未命中仍在**同一 colo 内交替** ⇒ 模块级合并状态是 **isolate 级**，CF 同 colo 可并发多个 isolate（或空闲即回收），实测命中率 **14/26 ≈ 54%**；属**尽力而为**的优化（正确性不依赖它——写路径、cron、关窗永远真跑），实现已复核无缺陷（在飞共享 / 成功才记 `settleLastAt` / `finally` 清在飞）。原始行留痕 `scratch/perf-before-6402-deploy.txt`、`scratch/perf-after-6402-deploy.txt`。
- **测试计划**：`docs/test-plans/v6.40.2-desk-open-latency.md`（含改前性能基线、往返预算表、六枚变异实测、执行留痕与实施期踩坑）。
- **评审登记**：不做事件流乐观渲染（轮次归属只能由服务端算）；30s 窗口时效由「写路径必真结算」兜住；不用 env 开关 / `WeakMap(env)` 键控合并（前者要给 52 个夹具逐个加配置、后者生产 env 是否按请求重建不确定）⇒ 取「模块级状态 + 测试清零出口」；`admin/clubs.ts` 的 `getBoundClub` 保持不传 request；明确不做：私有响应进 Cache API、会话/绑定跨请求缓存、底价设置折进详情、改 cron 频次、动结算规则本身、深链预取端点。
- **教训**：① 性能问题的第一刀是**数往返**——220ms/条的算术拟合一眼看出「13 条 vs 4 条」才是病根（数据只有 8 行）；② 模块级状态会污染同进程用例（42 例红 / 单跑绿），清零出口要挂在**所有夹具都经过的地方**（`createTestD1`）而不是逐个测试文件；③ 合批前逐条确认「后扫是否读前扫所写」（`expireStaleOffers` 两扫与 `active` 扫因此不合）；④ 跨层重复探针是隐性往返大户（认证两探针合一省掉每请求一次跨库读）；⑤ `npm run dev` 的 assets 取 `./web/dist` ⇒ 改前端必须先 `npm run build`；dev 僵死表现为 502 `ECONNREFUSED`，要连 workerd 一起清；本机 dev 用生产 OIDC issuer ⇒ 匿名一律 302，浏览器探针必须种会话。
- **待办**：① 生产 `npm run db:migrate:remote` apply 0067；② 上线后同法 curl 复测 `https://club.whleague.win/api/market/listings?status=active` 做改前/改后对照；③ push 触发 CF 部署 + 上线回读（发布由用户下令）。

## v6.40.1 · 报价谈判桌角色契约订正（详情 `myRole` 键名漂移）+ 动作栏按角色收敛 + 同意按钮文案（2026-10-09）

- **状态**：patch × **已上线**（2026-10-09 发布，用户令 m05132「发布」：push `6da17ec..7e84420`（4 枚：上批 v6.40.0 同版本补充发布记录回写 + 本批 3 枚）触发 CF 自动部署，生产 Version **`dc788500-3ef3-4f16-8b82-2871de122188`** @2026-10-09T11:13:40Z；回读经自定义域名 `https://club.whleague.win` 全过——入口 `index-B3EHNjsn.js`（sha256 `928c7533…`）/ `index-DmzAlzoh.css`（`4a63b71c…`）与本地构建**逐字节一致**，路由块 `MarketDeskPage-BqxaQTLr.js`（`c85ec167…`）同 sha256 且新文案在线（同意并挂牌 / 挂意向单 / 撤回意向），旧文案清零（`只有买方能撤回` 0 次、`同意（` 0 次），CSS 规则 `.nego-actions>.btn:last-child:nth-child(odd){grid-column:1 / -1}` 在线，包内版本串 `6.40.1`，`/api/offers`·`/api/offers/:id`·`POST /api/offers/:id/withdraw` 匿名 401 而 `/api/health` 200，`d1 migrations list` ⇒ `No migrations to apply!`）。零迁移、零生产写、零新端点。
- **缘起**：用户 m04521「为什么我是卖家，但 撤回报价是亮的？？？？」（附图：手机端谈判桌浮层，当前有效价 10m（首报 10m · R0）/ 买方 皇家马德里 / 卖家 里昂 / 轮到谁 你 / 四颗按钮）→ 追问「那么为什么我作为卖家，拒绝按钮是不可点的」→ 中途插入「同意按钮文案改成：同意并挂牌/挂意向单（根据状态不同选不同文案）·报价」。
- **根因（跨层键名漂移，真 bug 非观感）**：worker 详情接口发 `myRole`（`src/worker/routes/offers.ts:202`），而列表接口每行发 `role`（同文件 :111）；前端类型 `OfferDetailResponse.offer` 继承 `OfferListItem`（`web/src/lib/api.ts:2011` 声明 `role: 'buyer' | 'seller'`）⇒ `web/src/pages/market/desk/OffersSection.tsx:448` 的 `offer?.role === 'seller'` 运行期恒 `undefined` ⇒ **所有人被当买方**。症状：卖方「拒绝」恒灰（用户问题 2）、「撤回报价」恒亮（问题 1）、意向单态卖方无法确认挂牌、卖方底价/自动同意永不显示、气泡左右镜像；买方视角恰好看起来正常 ⇒ 一直没被发现。
- **三层测试为何全绿**：组件夹具与 e2e 夹具都自己写 `role`（与前端错误读法同形 ⇒ 组件层 `seller` 为真）、worker 集成只断言 `myRole`（服务端自洽）⇒ **没有任何一层把两侧键名对照过**。构建取证：R1 前的生产 chunk 只有 `myTurn`×2、无 `role==="seller"`；R1 后的 `MarketDeskPage-*.js` 有 `role==="seller"`×5 且无 `myRole` ⇒ 漂移由「报价页签改对话式谈判桌」引入。
- **交付**：① `src/worker/routes/offers.ts:204` 键改 `role: myRole,`（与列表同名同义，前端与两套夹具零改动即变真，附注释）；② `OffersSection.tsx` 动作栏按 角色×状态 收敛（新增 `buyer`、`canWithdraw = buyer && (pending || intent)`、渲染门 `showAccept = !intent || seller`、拒绝包 `{seller && …}`、撤回包 `{buyer && …}`，新增可见理由 `counterWhy` / `acceptWhy`）；③ 同意按钮文案 `同意并挂牌（Xm）` / 意向单态 `挂意向单（Xm）`；④ `web/src/styles.css` 新增 `.nego-actions > .btn:last-child:nth-child(odd) { grid-column: 1 / -1; }`（奇数颗末颗占满整行）。
- **动作矩阵**（逐格与服务端权限对得上）：卖方待回复单 = 还价（轮到我才亮）/ 同意并挂牌 / 拒绝（任意轮次可点，**撤回报价不渲染**）；买方待回复单 = 还价 / 同意并挂牌 / 撤回报价（**拒绝不渲染**）；卖方意向单 = 还价（恒灰）/ 挂意向单 / 放弃；买方意向单 = 还价（恒灰）/ 撤回意向；了结单 = 留下的颗全灰（title 这一单已经了结）。
- **不变量（回归锁）**：详情 `role` 与列表同名同义且响应里不再出现 `myRole`（契约门 `expect('myRole' in d.offer).toBe(false)`）；前端收敛只改观感、服务端权限一字不动（`rejectOffer` 非卖方 403「只有卖方能拒绝；买方要终止请用撤回」/ `withdrawOffer` 非买方 403「只有买方能撤回报价」/ `acceptOffer` 意向单只有卖方确认挂牌 409）；气泡左右归位以「自己那一队」为基准（`mine = e.actor.id === (seller ? sellerClub.id : buyerClub.id)`）；金额整数档 `moneyIntText(12.5)` 渲染 `12.5m`（不四舍五入）。
- **回归闸门**：`tests/offers.test.ts` 契约门（M1 实测命中）+ `web/src/pages/market/desk/OffersSection.test.tsx` 25 例（动作矩阵逐字锁 6 格 / 气泡左右归位 / 买卖两视角 / 拒绝可点回归门 / 了结单两角色镜像例 / StrictMode 门）+ e2e ⑤c 两视角（卖方 3 颗 + 拒绝 `isEnabled` + 末颗 `grid-column` 计算值 `1/-1`；买方 3 颗 + 撤回报价 `isEnabled` + 还价 `isDisabled` + `.nego-b` 首条 `me`）。
- **验收**：typecheck 三份 tsconfig 0 error；vitest **109 文件 / 1846 例**全绿（v6.40.0 收口基线 108 / 1812；评审后 1846 = 评审前 1845 + 了结单买方镜像例 1）；`npm run build` 成功（`index-CxX1NWhD.js` / `MarketDeskPage-Cye7qedj.js`）；e2e **25/25**；变异 M1–M5 实测（红 1 / 4 + e2e ⑤c 红 / 2 / 4、等价 1 枚全绿）。评审后只动测试与文档（源码零改动）⇒ build 与 e2e 结论沿用上一轮。
- **测试计划**：`docs/test-plans/v6.40.1-offer-role-contract.md`（含动作矩阵、变异实测、执行留痕、评审登记；**取代** `docs/test-plans/v6.40.0-nego-chat-ui.md` 的「动作栏固定四颗」口径——那次拍板是在漂移 bug 生效期间（app 把所有人都当买方）做出的，用户看过根因后改拍「越权那颗直接隐藏」；该文件两处已加「已由 v6.40.1 取代」标注）。
- **评审**（code-review-skill 全量，2026-10-09）：**可发布、阻塞项 0**，2 medium + 6 low 全部登记在测试计划 §七。M1「settled 买方仍渲染恒灰的『撤回报价』」处置为**保留代码**——R1 的「不渲染」只针对**角色**（越权才不渲染），状态不满足走置灰，与卖方 settled 三颗全灰对称；同时订正计划表 settled 两行并补买方 settled 镜像例（原先只有卖方例，那条 `撤回报价 === null` 其实是靠角色门命中的**假绿**，状态门从未被测过）。M2「意向单态按钮文案『挂意向单』与服务端动作（确认挂牌）打架」按用户原话保留并登记一行改法。low 六条：`canAccept` 无窗口状态输入（窗未开时服务端 409 而前端可点）、e2e 详情桩只特判 id=4、注释/文档漂移三处（**已修**）、计划原写「原 12 例」实为 HEAD 22 例（**已订正为 25 = 22 + 净增 3**）、矩阵默认事件夹具不自洽（登记）、计划文件同批入库。
- **教训**：① 跨层键名漂移 + 夹具自证会让三层测试同时失效——契约门必须落在「响应里不许出现旧键」这一侧（`'myRole' in d.offer === false`），只断言新键在场挡不住改名；② 跑 e2e 前先确认 8791 只有单一 dev server——Windows 允许同端口多监听，残留实例持旧资产清单 ⇒ 模块脚本返回 `text/html` ⇒ 首轮 e2e 仅 4/25（清掉全部 `npm run dev` 链后单实例重启即 25/25）；③ `moneyIntText` 自带 `m` 且有小数就带小数（`12.5m`），e2e 正则须容小数。
- **待办**：`OfferDetailResponse.counterpart` 类型声明了但详情不返回（无人读，登记不改）；intent 态「还价」置灰只有 `title` 无可见理由（登记不改）；意向单态按钮文案「挂意向单」与服务端动作（`acceptOffer` 的确认挂牌）语义偏差——按用户原话落笔，若要改回「确认挂牌」需回改源码 + 三处断言 + 变异 M4 期望。

## v6.40.0 · 站内信徽章（30 模板 × 八类类目）+ 类目页签与「本类全部已读」+ 整行跳转（ref 精确 / 类目兜底）+ 见过即已读 + 收件篮窄屏两行卡（2026-10-09）

- **状态**：minor × **已上线**（2026-10-09 发布，用户令 m04432「发布」：push `74540bc..c894914`（4 枚：v6.39.3 上线回写 + 本版三枚）触发 CF 自动部署，生产 Version **`20753413-e7b9-4330-ab1c-8e7552a362c0`** @2026-10-09T01:27:33Z；回读经自定义域名 `https://club.whleague.win` 全过——入口 `index-BfG4c2cV.js` / `index-CvaBN-D4.css` 与本地构建 sha256 逐字节一致、包内版本串 `6.40.0`、窄屏 `.inbox-row{display:grid;grid-template-areas:"head time go" "text text text";min-height:44px}` 逐字在线、路由块 `MarketDeskPage-uPkjwtTx.js` 同 sha256 且含「不在当前列表里」、徽章文案（收到报价 / 球员成长 / 冠名报价 / 本类全部已读）在线、公开端点 200 而四个站内信端点匿名 401（路由在场）、`d1 migrations list` ⇒ `No migrations to apply!`）。零迁移、零生产写、零新端点——只扩既有端点契约。判级理由：两处用户可见新能力（整行跳转 + 徽章/页签）+ 一条既有语义变更（已读改「见过即已读」）。
- **缘起**：用户 m03242「脑暴下一个功能，给所有类型的站内信分配徽章，并实现跳转功能，以及窄屏显示优化」；四条拍板（m03254 答）——① 徽章模板一一对应、配色切成八类；② 跳转「类目落点 + 有据时精确」；③ 整行跳转 + 已读改「见过即已读」；④ 窄屏四件事（页签筛选 / 徽章与时间重排 / 未读置顶与日期分组 / 两行卡加高点击区），且页签与未读置顶桌面端同样生效。
- **交付**：① 新 `src/core/notify-meta.ts`（`NOTIFY_CATEGORIES` 八类 + `NOTIFY_META` 30 条模板中文 label + `categoryOf` / `templatesOf` / `notificationRefOf`；服务端筛选与前端徽章同源，不手抄第二份清单）；② worker 契约——通知载荷扩为 `{text, ref?}`（各生成点补实体 id）、列表 item 增 `clubId` / `ref`、`GET /api/notifications?category=` 只筛本类（`template IN (…)` 参数化）、`GET /api/notifications/unread-count?by=category`、`POST /api/notifications/read {all, category}` 只清本类；③ 前端——新 `web/src/lib/notify-links.ts`（ref 精确落点 → 类目固定落点 → `null` 不可点）、`Notifications.tsx` 重做（八类页签 / 徽章 / 未读置顶与日期分组 / 整行跳转 / 见过即已读，IntersectionObserver 预读约 120px 且不回改本页视觉）、`OffersSection` `?offer=` 与 `ShopPage` `?order=` 深链 + `.is-target` + 落点提示条；④ 窄屏 ≤640 两行卡（第 1 行徽章 + 时间、第 2 行正文满宽，行高 ≥44px）。
- **不变量（回归锁）**：模板 ↔ 徽章一一对应（`src/worker/notify.ts` 的 `case` 字面量集合双向等于 `NOTIFY_META`，恰 30 条）；配色只有八类且类目 ↔ `.badge` 修饰色绑定；ref 只存 `offer` / `player` / `shop_order` 三型（`event_*` / `naming_*` / `window_signals` 刻意不造）；跳转优先级固定且缺 `clubId` 返 `null`（绝不猜）；列表 `unread` 恒全量口径、游标语义不变（满页 + 第 31 行才给 `nextCursor`）；不带 `?by` 时返回体与旧版逐字一致。
- **回归闸门**：`src/core/notify-meta.test.ts` 12 例（含 8 类顺序/配色字面量与「8 类 × 30 模板成员表」两处字面量锁）、`web/src/lib/notify-links.test.ts` 10 例、`web/src/pages/Notifications.test.tsx` 13 例、`tests/notify.test.ts` 16 例（TC-API-01–06）、`web/src/pages/shop/ShopPage.test.tsx` 3 例、`web/src/pages/market/desk/OffersSection.test.tsx` 12 例（含 StrictMode 回归门）、`tests/mobile-baseline.test.ts` TC-NB-STR-01/02/03 静态门、`tests/core-zero-import.test.ts`（`src/core/notify-meta.ts` 入纯数据模块表）、e2e ⑳ 段（四行种子：徽章文案/配色/可点性/日期分组 + 刷新后未读点消失 + 三条跳转 URL + 375 两行网格几何）。
- **验收**：typecheck 三份 tsconfig 0 error；vitest **108 文件 / 1812 例**全绿（开工前基线 104 / 1744；1812 = 评审修复前 1811 + StrictMode 回归门 1 例）；`npm run build` 成功（bump 后重构建并确认包内版本串 `6.40.0`）；e2e **25/25**（⑫ 全路由 375 扫描含 `/notifications` 360/375 零溢出；bump 后复跑仍 25/25）；变异 M1–M5 实测（红 2 / 5 / 3 / 2、等价 1 枚全绿）。
- **探针裁决（L6 读量）**：`scripts/d1-read-audit/probe-notify-category.mjs` 只读打生产，双基准（行数最多 user 1 / 未读最多 user 2）实测——列表 13–14 读、未读数全量 14 读、`?category=` 13–14 读 / 3 返、`by=category` user2 **27 读 / 3 返 + `USE TEMP B-TREE FOR GROUP BY`**、UPDATE 计划同 `idx_notifications_user`；`template IN` 9 槽 → 1 槽读量不变（残差谓词）⇒ **不建迁移 0066**（远低于 README §5.4 的 1,000 行/次验收线；补 `(user_id, template, id)` 也服务不了 `ORDER BY id DESC` 的早停）。
- **测试计划**：`docs/test-plans/v6.40.0-notification-badges.md`（含变异实测订正、探针结论与 e2e 段号订正的执行留痕）。
- **教训**：① 组件测试的期望值不许从被测常量现算——`Notifications.test.tsx` 原写 `const tone = NOTIFY_CATEGORIES.find((c) => c.id === meta.category)!.tone`，挪类目/换色都抓不到（变异 M2 首轮组件全绿即此），改字面量 `TONE` 表 + 8 枚代表对后同一变异红 5；② 变异预期要按实测订正（M1 只红 2——TC-LINK-01 / TC-JUMP-01 吃的是现成 ref、不经 `notificationRefOf`；M4 的 TC-CAT-01 不可达——`by=category` 不走 `categoryCond`）；③ 探针标签按 SQL 形状命名，别借 surface 名（同一形状在多 surface 重复会串位）；④ 几何断言并入 e2e 比另起打桩探针更省也更真（375 两行直接量 `gridTemplateAreas`）。
- **待办**：`?listing=` 激活页精确落点（激活页列表实体是球员、无工单/挂单实体 ⇒ 走 `ref:{player}` 跳 `/players/<id>`）；TopBar 未读红点（只有点无数字，不动）；QQ/FEISHU 渠道文案与推送/邮件。

### v6.40.0 同版本补充 · 报价/签约谈判对话式改造（含 R1 拒绝摆明面）

- **状态**：minor × **已上线**（2026-10-09 发布，用户令 m06414「发布」；序 = 先 apply 生产迁移（`0066_negotiation_feedback.sql`，3 条命令 / 7.08ms，`pragma_table_info` 只读回读 `feedback` / `risk` 两列在场）→ push `c894914..6da17ec`（6 枚：上批 v6.40.0 发布记录回写 + 本批 5 枚）触发 CF 自动部署 → 生产 Version **`3171764d-4647-4dd1-85b4-445652998c44`** @2026-10-09T07:07:45Z；回读经自定义域名全过——入口 `index-BHHqTTN9.js` / `index-Bh7Tdj42.css` 与本地构建 sha256 逐字节一致、路由块 `MarketDeskPage-CBBjmo64.js` 同 sha256 且含谈判桌/档位/两段式文案、CSS 新规则（`nego-panel` / `nego-stream` / `live-pill` / `.is-vlow` / `mkt-desk-card`）在线、包内版本串 `6.40.0`、`/api/negotiations/1/preview` 匿名 401 而公开端点 200、`d1 migrations list --remote` ⇒ `No migrations to apply!`；用户 m05439「并且合并到6.40.0」⇒ 视同本版一起上线，`package.json` 保持 6.40.0 不 bump；落地提交 `36480cd` 壳 → `ad60659` 后端 → `546c810` 报价页签 → `0409fc0` 签约谈判页签）。
- **缘起**：用户 m04806「报价谈判系统UI显示改为对话式，新增拒绝报价功能。新UI需要通过visual companion定稿」；visual companion v1 屏定稿布局 B（清单不动 + 对话浮层）与拒绝语义 R1（规则不动、只把「拒绝」摆到明面）；实施级细节 v2/v3/v4 屏三轮复审；D1 甲（逐轮经纪人反馈落库）/ D2 甲（还价带附言）/ D4 乙（抽共享浮层壳）与工资预览四档边界 0.2 / 0.5 / 0.8 由用户 m05270 / m05348 拍板；设计记录 `memory/design-nego-chat-ui.md`、批准计划 `memory/plan-v6.40.0-nego-chat-ui.md`。
- **交付**：① 浮层壳唯一出处 `web/src/lib/useOverlayShell.ts`（锁滚 / Esc / Tab 循环 / 焦点归位），`ComparePickerOverlay.tsx` 与 `MarketListingOverlay.tsx` 改接；② 报价页签对话式「谈判桌」浮层（桌面居中 / ≤760px 底部抽屉）：单据头（卖方多打一枪 `offer-settings` 才显示底价与自动同意；买方不泄底价；非名单球员不留空行）+ 事件流（`open`/`counter` 左右气泡、其余 8 种 kind 系统行）+ 动作栏固定四颗（越权置灰 + `title` 说明）；**R1** 卖方待回复单任意轮次可拒 + 拒绝/撤回/放弃两段式确认（说清冻结去向）；还价带 100 字附言（服务端 `NOTE_MAX = 100` 兜底）；≤760px 清单改卡片行；③ 签约谈判页签报价记录折进卡内对话流 + 工资实时档位预览端点（`POST /api/negotiations/:sessionId/preview` → `{forecast, risk}`，零副作用、次数满 409 不替玩家强约、四档档位不随经纪人档位变）；④ 后端迁移 `0066_negotiation_feedback.sql`（`feedback TEXT` + `risk INTEGER NOT NULL DEFAULT 0`）+ `evaluateWage` 三处同源 + `attempts` DTO 扩 `at`/`feedback`；⑤ 金额双口径（报价类整数 `moneyIntText` / 工资类两位小数 `money()+m`）与秒级时间戳 `fmtDateTimeSec`。
- **不变量（回归锁）**：判定公式与涉密参数一字不动；事后满意度阈值 0.25/0.6/0.9 不动（预览四档 0.2/0.5/0.8 是另一套词，有意并存）；拒绝侧 worker 零改动（R1 只摆明面）；事件 note「有值直显、空才兜底、绝不前端重写系统句」；`GET /api/offers` / `:id` 契约未变；站内信深链 `?offer=` 自动开桌不回归。
- **回归闸门**：`web/src/pages/market/desk/OffersSection.test.tsx` 22 例（含 R1 任意轮次可拒 + 两段式 + 附言 + 窄屏卡片行 + 深链三例）、`web/src/pages/market/desk/NegotiationsSection.test.tsx` 15 例（含档位四态 + 静默失败 + 老行无反馈 + 金额口径）、`tests/negotiation-routes.test.ts` 18 例（预览零副作用 / 四档边界逐值 / 次数满不强约 / 反馈落库与响应面收敛）、`tests/mobile-baseline.test.ts` 静态锁（两处表格数下调 ⇒ `TABLE_BASELINE` 45→43）、e2e ⑤c 新增浮层与档位断言。
- **验收**：typecheck 三份 tsconfig 0 error；vitest **109 文件 / 1843 例**全绿（基线 108 / 1812，净 +31）；`npm run build` 成功；e2e **25/25**；变异 M1–M6（档位边界 0.8→0.7 / 反馈去风险后缀 / `canReject` 退回轮次限制 / 成交价 `moneyIntText`→`money` / 档位去掉本地不合规分支 / 拒绝去掉两段式）实测红 1 / 1 / 1 / 1 / 1 / 2，等价变异 1 枚登记。
- **测试计划**：`docs/test-plans/v6.40.0-nego-chat-ui.md`（含 M1–M6 实测表、执行留痕与评审登记）。
- **教训**：① `moneyIntText` 自带单位 `m`，再补一个 `m` 会渲染成 `12.5mm`（本轮实测踩到三处；写新代码先看单位在谁身上）；② 窄屏横滑的病根是 `.table-wrap{overflow-x:auto}`，数据密集页要么折卡片要么别给表格；③ 预览类端点的「次数满」分支必须显式不写库——只读动作不得替玩家推进状态机（用例直接断言会话仍 `active`、transfer 仍 `signing`）；④ 两套词（预测档位 vs 事后满意度）阈值不同位是有意的，共用词会在 4.40~4.50m 一带露出「预告满意、事后不满意」的错位缝。
- **待办**：`previewWage` 与 `offerWage` 的输入校验目前是两份复制（越界 / 单调 / 未交 RC / 次数满），下次动判定规则前抽公共守卫；`risk` 列只在写入侧使用，读路径纯现算（新老行分界改用 `last.feedback === null` 更精确）；本机本地 D1 迁移记账与 schema 脱节（预存在，非 0066 引起，未做破坏性重置）。

## v6.39.3 · 球员库球队名前接队徽缩略图（映射抽 src/worker/club-logos.ts 共用）（2026-10-08）

- **状态**：patch × **已上线**（2026-10-08 发布，用户令 m04745「发布」：push `c534523..74540bc`（2 枚：v6.39.2 上线回写 `f1b912f` + 本枚）触发 CF 自动部署（Workers Builds），生产 Version `d8093411-9eea-40fd-9611-0299f8595bf4` @2026-10-08T15:14:29Z；零迁移、零生产写、纯展示层 + worker 读路径）。
- **缘起**：用户 m04476「下一个修复：球员库界面球队名前应该用队徽缩略图」。
- **根因**：窄屏铭牌卡 `TeamLogo` 只传 `name`（不传 `logoKey`）⇒ 永远哈希色块；宽屏表格球队格是纯文本链接，无徽。
- **交付**：① 新 `src/worker/club-logos.ts`（`loadClubTourTeams` / `loadTeamLogos`，抽自 `routes/clubs.ts` 的本地副本）② `/api/players` 计算体内补 `clubLogoKey`（页内 club_id 去重查一次；自由身 null）③ `PlayerLibraryRow.clubLogoKey` + 宽屏 `a.lib-club`（徽 + 队名 inline-flex）+ 窄屏卡片传 `logoKey`。
- **真源**：比赛系统 `TOUR_DB.team.logo_key`（经 AUTH_DB `team.club_id → tour_team_id` 映射）；本平台 `clubs.logo_key` 全仓无人写。
- **回归闸门**：worker 队徽用例 / 组件三例 / TC-CREST-01 静态锁 / e2e ⑧ 三视口徽断言 / 探针打桩截图。
- **验收**：typecheck 0 error；vitest 104 文件 1759 例（净 +5）；build ✓；e2e 24/24；探针宽屏 2 真图 + 1 色块 + 1 自由身、窄屏同款、文档溢出 −15px。
- **教训**：见 CHANGELOG v6.39.3 条（TeamLogo 静默降级 / 必填字段掀夹具 / 本地 logo_key 全 NULL）。
- **上线回读**：自定义域 https://club.whleague.win 回读通过——入口资产 `index-C19jn4zM.js`/`index-Gfv8Dt1q.css` → **`index-DbqKwyYi.js`（642519 B）/`index-CxZEtVWu.css`（82694 B）**、包内版本串 `6.39.3` 恰 1 处、`.lib-club{display:inline-flex;align-items:center;gap:6px}` 逐字在线、生产 `GET /api/players?limit=3` 三行均带真 `clubLogoKey`（`team/18/1788577356249.png` 等）且与 `GET /api/clubs` 同 clubId 的 `logoKey` 逐字一致 3/3、真机（系统 Chrome 免登录公开页）`/players` 1280→20 行 / 19 个 `a.lib-club` 全为解码成功真图（`naturalWidth` 160）、375→20 张窄卡 / 19 个 `.lib-card-sub .team-logo` 真图，两视口 0 色块回落 / 0 页面报错（截图 `scratch/probe-live-players-1280.png`、`-375.png`）。


## v6.39.2 · 桌面球队页宽卡列对齐（列头与值区同款等宽轨网格 + 身份列 210 / 列距 22）+ 注册台列集 13→11 + 金额单位紧贴数字（2026-10-08）

**状态**：**已上线**（2026-10-08 发布，用户令 m04382「v6.39.2发布」：push `b12ed0e..c534523` 触发 CF 自动部署，生产 Version **`c60c18a3-246a-4b7b-a30a-d5c041005a29`** @2026-10-08T11:23:55Z，自定义域回读通过——见文末「上线回读」；零迁移、零生产写、纯前端 CSS 与组件层）。判级 **patch**——展示订正 + 缺陷修补，无新增能力、无契约变更。typecheck 三份 tsconfig 0 error；`npm run build` 成功；vitest **104 文件 / 1754 例**全绿（v6.39.1 基线 104/1748，净 +6 例）；e2e **24/24**（⑨ 桌面几何锁改写 + ⑩ 新增桌面注册名单步）。测试计划 `docs/test-plans/v6.39.2-wide-card-align.md`。

**缘起**（用户令 m03731，v6.39.1 收尾途中实时提出）：「表头和数据不对齐；名字列宽度太低，且与后面数据距离太近」——桌面 `/clubs/:id?tab=squad` 同一屏。**同版追加两条用户裁决**（本增量实施途中实时提出）：① 注册工作台桌面列 13 → 11（舍「初始CA」「成长空间」，以放下所有列在一行）；② 金额单位 m 紧贴数字（「150.00 m」→「150.00m」，理由「观感割裂」）。

**根因**（两条并存）：① 桌面列头与值区**各排各的**——`web/src/pages/club/card-parts.tsx` 的 CardGroup 宽屏分支渲染 `[...cells, ...extras].map(c => c.label).join(' ')` 的右对齐标签串（注释原文「定稿 14-B：列头退化为组头右侧的标签串，不逐列对齐」），值区是 flex 平铺（v6.39.1 起 `space-between`）⇒ 13 个值各按自身宽窄摊开，与列头结构上不可能对齐；② 身份列定宽 170px + 列距 14px（`.sqc-card.wide .sqc-id` / `.sqc-card.wide{gap}`）在 13 列值区面前偏窄偏紧。

**交付**：① `card-parts.tsx` 的 CardGroup 抽出 `legendCells` 一份列表（`[...cells, ...extras].map(c => <span className="sqc-k">{c.label}</span>)`）给宽窄两分支共用（宽屏 `.sqc-glegend`、窄屏 `.sqc-m.sqc-gcols`）——消除两分支漂移，正是本 bug 家族病因；② `web/src/styles.css`——`.sqc-glegend` 由右对齐文本串改网格；新增 `.sqc-group.wide` token 块 `--sqc-idw: 210px` / `--sqc-cgap: 22px` / `--sqc-wgap: 6px` / `--sqc-wmin: 58px` / `--sqc-assignw: 92px`；`.sqc-group.wide .sqc-ghead{gap: var(--sqc-cgap); padding: 8px 14px 8px 11px}` + `.sqc-gtitle{flex: none; width: var(--sqc-idw)}`；`.sqc-group.wide .sqc-ghead.has-assign{padding-right: calc(14px + var(--sqc-assignw) + var(--sqc-cgap))}`；`.sqc-card.wide .sqc-m` 由 flex 平铺改 `display: grid` + `repeat(auto-fit, minmax(var(--sqc-wmin, 58px), 1fr))` + `gap: 4px var(--sqc-wgap, 6px)`；`.sqc-card.wide .sqc-v.num{white-space: nowrap}`；`.sqc-card.wide.has-assign .sqc-assign{width: var(--sqc-assignw)}`；③ `web/src/pages/club/DeskTab.tsx` 的 CardGroup 增传 `assign`（此前没传 ⇒ `.has-assign` 从未落位）；④ 注册台列集——`web/src/lib/club-cards.ts` 新增 `DESKTOP_CELLS_DESK = DESKTOP_CELLS.filter((c) => c.key !== 'baseCa' && c.key !== 'growthGap')`（11 列，舍「初始CA」「成长空间」、保留「成长档位」），`card-parts.tsx` 的 RegCard 与 `DeskTab.tsx` 两处接线切到它（`SquadTab.tsx` / `SquadCard` 仍全 13 列）；⑤ 金额单位紧贴数字——前端 143 处：`moneyIntText`（`web/src/lib/club-cards.ts:122`）、`money`（`web/src/lib/players-library.ts:480`）、筛选器单位字面（`players-library.ts:404/406/407` 的 `' m'`）与各页内联拼接（球队页 / 球员页 / 财政账本 / 市场 / 消费中心 / 管理端等，含散文里的值「±10m」「固定 0.75m/半赛季」），e2e 夹具与断言同步；**worker/core 文案（`src/**`）本轮不动**——`src/worker/window-payroll.ts` 的 memo「未达顶级下限 53 m，按下限扣」是生产订正批 `scripts/prod-20261006-s9-wage-floor-fix/` 的核对串、且被 `tests/season-settle.test.ts:291-292` 断言，动它会牵动该批与约 35 条后端断言（用户看到的是界面观感，后端消息不在该屏）。

**几何账**（为什么能像素级对齐、不需要容差）：行卡 padding 14/14 且无边框；组头有 3px 色条边框 ⇒ 组头左内边距取 11（3 + 11 = 14）、右取 14 ⇒ 两侧内容盒同宽同起点；组标题占住身份列同宽（`--sqc-idw`）、组头 gap 取 `--sqc-cgap` ⇒ 列头网格左右边界 = 值区网格左右边界。轨模板两侧逐字相同（同 `minmax` / 同 `gap`）。用 **auto-fit** 而非 `grid-auto-flow: column`：13 列在 761–1100px 视口放不下时整列折行、列头同款同折（后者会把 13 列硬挤一行并截断）。`--sqc-wmin` 定 58px 是量出来的：最宽值形如「180.00m」（身价带两位小数，单位紧贴数字后 8 字符 ≈55px），58 让 auto-fit 扩张到 ≈61–63px 恰好容下并留 8–10px 余量；注册台取 11 列后 754px 值区正好落 11 轨（63px/轨）单行、不再折行（阵容页签 868px 装得下全 13 列）。

**回归闸门**（桌面几何此前零覆盖）：① `scripts/e2e/smoke.mjs` ⑨ 桌面分支——v6.39.1 的 `display: flex` 锁替换为 `display grid` + 轨数 13 + 轨宽极差 ≤1px + 列头格与值格各 13 + 逐列右缘差 ≤2px + `idW ≥ 200 && cgap ≥ 20` + 13 格顶差 ≤3px；② e2e ⑩ 新增桌面步（1280 → `/clubs/1?tab=desk`：**11/11** 列头格与值格 + 列头文案须为 11 列且不含「初始CA/成长空间」+ 值区单行 + 逐列右缘差 ≤2px + `assignW ≥ 80` + `|legendW − mW| ≤ 2px`）；③ `web/src/pages/club/card-parts.test.tsx` 列头结构（wide 与窄屏列名同序且 === `DESKTOP_CELLS` 标签 / 传 `assign` 时组头带 `has-assign`）+ RegCard 宽卡用例（wide 出 `.wide.has-assign` 且值格 === `DESKTOP_CELLS_DESK.length`、窄卡仍按视图 3 格）；④ `tests/mobile-baseline.test.ts` TC-WIDE-01/02/03 静态锁（列头与值区轨模板逐字相同 + 基类 `.sqc-m` 仍是 grid / 组头 padding 与 token 唯一定义、`--sqc-idw ≥ 200`、`--sqc-cgap ≥ 20` / 分配列定宽 + `has-assign` 的 padding-right + DeskTab 传 `assign` 而 SquadTab 不传）+ **TC-WIDE-04**（`DeskTab` 必须用 `DESKTOP_CELLS_DESK` 且不得再出现全列 `DESKTOP_CELLS`；`SquadTab` 反之——`\b` 不吃 `_DESK` 后缀）；⑤ `web/src/pages/ClubDetail.test.tsx` 列名断言随结构订正（原比对 `legend.textContent` 整串，改逐格 `.sqc-k` 文本数组比对）；⑥ `web/src/lib/club-cards.test.ts` 注册台列集用例（`DESKTOP_CELLS_DESK` 11 列 + 键序 + === 全列滤掉 baseCa/growthGap）。

**验收**：桌面探针（`scratch/probe-wide-card-desktop.mjs`，两 tab × 1280/1440）——阵容：`headPadL 11 / titleW = idW = 210 / cgap 22 / legendW = mW = 868 / display grid / 13 轨 / maxRightDelta 0 / 值区单行 / 轨宽 61px / 余量 8px / 文档零横向溢出`；注册名单：`headPadR 128（= 14 + 92 + 22）/ assignW 92 / legendW = mW = 754 / 11 轨 ⇒ 值区单行 / maxRightDelta 1 / 轨宽 63px / 最宽值「150.00m」余量 10px` + 截图留痕（`scratch/probe-wide-squad-1280.png` / `scratch/probe-wide-desk-1280.png` / 两份 `-1440.png`）。e2e 首跑因断言匹配 `auto-fit` 字面假红一次（computed `grid-template-columns` 只有解算后的轨宽）⇒ 改锁轨数 + 轨宽极差后 **24/24**；注册台改 11 列后又因 **stale bundle** 红过一轮（⑪ 场景 `ReferenceError: DESKTOP_CELLS_DESK is not defined`——那次 build 跑在补 import 之前）⇒ 重新 build 后 **24/24**。

**教训**：① 「两份独立渲染路径」是「表头与数据对不上」这类问题的通用病因——修法不是把标签串调得更像，而是两侧共用一份列表 + 同一套轨模板；② 断言 CSS 网格别匹配 `auto-fit` 字面——computed 值只有解算后的逐轨像素，要锁「等宽轨网格」就断言轨数 + 轨宽极差；③ `tests/mobile-baseline.test.ts` 的 `declarations()` 按 `(?:^|;)\s*prop\s*:` 抓声明 ⇒ token 块里声明之间夹注释会让后面的 token 抓不到（TC-WIDE-02 首跑红即此）⇒ token 每行一条、行尾不留注释；④ 改源码后必须先 `npm run build` 再跑探针/e2e（`wrangler dev` 服务 `dist/` 静态产物，无 HMR）；⑤ **构建成功 ≠ 产物正确**：`vite build` 不做类型检查，缺 import 的符号照样构建成功、运行时才 `ReferenceError`（本轮 ⑪ 场景逮到 `DESKTOP_CELLS_DESK is not defined`）⇒ 顺序应是 typecheck → build → e2e，且 build 必须晚于最后一次源码改动；⑥ 判断命令退出码别走管道（`npm run typecheck 2>&1 | tail` 的 `$?` 是 `tail` 的，本轮因此把一份有 TS2552 的输出读成了 `EXIT=0`）。

**上线回读**（2026-10-08，经自定义域 `https://club.whleague.win`）：① 部署列表 `wrangler deployments list --name whl-club` 末条 = Version `c60c18a3-246a-4b7b-a30a-d5c041005a29` @2026-10-08T11:23:55.819Z（上一条 `c5cea3f8-…` = v6.39.0/v6.39.1 同轮 10:17:13Z）；② 入口资产由 `assets/index-Bqs8uSoc.js` + `index-By7gD_8t.css` 换为 **`assets/index-C19jn4zM.js`**（642376 B）+ **`assets/index-Gfv8Dt1q.css`**（82637 B）；③ 包内版本串 **`6.39.2` 恰 1 处**；④ CSS 含四个几何 token（`--sqc-idw: 210px` / `--sqc-cgap: 22px` / `--sqc-wmin: 58px` / `--sqc-assignw: 92px`）与 `.sqc-group.wide{…}` 及其三条派生规则，且 `.sqc-card.wide .sqc-m{display:grid;grid-template-columns:repeat(auto-fit,minmax(var(--sqc-wmin, 58px),1fr));gap:4px var(--sqc-wgap, 6px);…}`、`.sqc-group.wide .sqc-ghead{gap:var(--sqc-cgap);padding:8px 14px 8px 11px}` 与设计逐字一致；⑤ v6.39.1 产物亦在线（`.sqc-v.attr-bad/weak/mid/solid/good` 五条分段色规则在包内）；⑥ **用户可见行为真机回读**：公开页 `/clubs` 用系统 Chrome 载入（无 `pageerror`），页内金额紧贴匹配 **20 处**、带空格匹配 **0 处**（如「工资总额 0.00m」）⇒ 金额单位裁决已生效。球队页签内部几何（列头逐列对齐、注册台 11 列单行）需登录态，回读手段同 e2e/探针，故以本地 e2e 24/24 + 探针实测为准。

## v6.39.1 · 桌面球队页宽卡回归修复（`.sqc-card.wide .sqc-m` 补回 `display: flex`）（2026-10-08）

**状态**：**已上线**（随 v6.39.0 同轮授权 push 部署，Version `c5cea3f8-33f5-48f4-8229-bab6c2f16b2f`，2026-10-08T10:17:13Z；零迁移、零生产写）。判级 **patch**——缺陷修补，无新增能力、无契约变更。typecheck 三份 tsconfig 0 error；vitest **104 文件 / 1748 例**全绿（v6.39.0 基线 104/1744，净 +4 例）；`npm run build` 成功；e2e **24/24**（⑨ 桌面分支新增几何锁）。测试计划 `docs/test-plans/v6.39.1-wide-card-display.md`（TC-WIDE-01 / TC-WIDE-02 / TC-CARD-05–07 + 变异口径）。

**缘起**（用户令 m03382，附图）：电脑端 `/clubs/66?tab=squad` 截图——分组标题右侧 13 列名列正常，但每行球员渲染成窄卡形态（值区 3 列窄网格逐格堆叠）。用户令原话：「电脑端显示bug，排查相似问题，修复」。

**根因**：`web/src/styles.css:6570` 基类 `.sqc-m` 是 `display: grid`（窄屏按 `--sqc-mcols × --sqc-cw` 与组头逐格对齐），桌面覆盖块 `.sqc-card.wide .sqc-m` 只写了 flex 子属性、**漏写 `display: flex`**；`--sqc-mcols`/`--sqc-cw` 只在窄屏下发（`web/src/pages/club/SquadTab.tsx:145-146`）⇒ 桌面回退成 `repeat(3, 48px)` 定宽三列、13 指标折多行。引入点 `b72d37e`（v6.37.1）把基类由 flex 改 grid 时断言「桌面 wide 由既有覆盖块兜住」——**该断言错误**（覆盖块从来没有过 `display`），回归自此带到线上（v6.37.2 / v6.38.1 / v6.39.0 均未碰 wide 块）。

**交付**：`web/src/styles.css` 的 `.sqc-card.wide .sqc-m` 补 `display: flex`（注释移到规则体上方：`cssRules()` 正则会把体内注释当声明，注释里的选择器字样还会污染文本级判据）。

**相似问题排查**：全仓 sqc 机制两个使用点（`web/src/pages/club/SquadTab.tsx` 阵容 / `web/src/pages/club/DeskTab.tsx` 注册名单）共用同一套 CSS 与 `DESKTOP_CELLS`，wide 接线均正确 ⇒ 一处 CSS 覆盖两处。登记不改的两处同类隐患：① `web/src/pages/PlayersLibrary.tsx:53` 球员库走独立机制（lib-card/表、断点 900 与主机制 760 不一致），当前不坏；② 宽窄判定用 `matchMedia` viewport 而非容器查询，宽视口 + 窄容器会误拿 wide，当前两处皆全宽不触发。

**回归闸门**（此前桌面几何零覆盖，破版一路带到线上）：① `scripts/e2e/smoke.mjs` ⑨ 桌面分支——`.sqc-m` computed `display === 'flex'` + 值格恰 13 + 13 格顶差 ≤3px，失败信息带实测 display 与 `grid-template-columns`；② `web/src/pages/club/card-parts.test.tsx` 宽窄结构三例（wide 出 `article.sqc-card.wide` 且走 `DESKTOP_CELLS` 13 格／窄卡不带 `.wide` 且 basic 3 格／组头 wide 走 `.sqc-glegend`、窄屏走 `.sqc-gcols`）；③ `tests/mobile-baseline.test.ts` TC-WIDE-01 静态锁（wide 块必含 `display:flex`、基类仍是 grid、两使用点都接 `wide=`）。

**验收**：修复前红基线——e2e 全量唯一失败即新几何断言，实测 `display=grid、grid-template-columns=48px 48px 48px`（其余 23 项全绿，证明只此一处坏）；修复后 24/24。桌面探针 1280×900 四行卡实测 `display=flex / vCount=13 / topSpread=0 / 值区宽 916px 高 21px / 行高 65px / 文档零横向溢出` + 截图留痕（`scratch/probe-wide-card.png`，探针 `scratch/probe-wide-card-desktop.mjs`）。

**教训**：① 「基类改值、以为变体块会兜住」——变体块只写子属性时被改掉的基类属性会直接穿透到桌面（同类形态先例 v6.37.2 P4 `.stat-value` 压过 `.stat-value-small`）；CSS 覆盖须逐属性核对，别只看特异性；② 桌面几何此前零覆盖 ⇒ 一条断言都没红；③ `cssRules()` 的 `/[^{}]+/` 会把规则体内注释当声明读，注释写规则体上方。

## v6.39.0 · 工资帽按级别（顶级 68 / 次级 58）+ 窗末扣款级别下限（帽 − 15 = 53/43）+ CPU 队不入账 + 消费中心窄屏过宽修复（2026-10-08）

**状态**：**已上线**（Version `c5cea3f8-33f5-48f4-8229-bab6c2f16b2f`，2026-10-08T10:17:13Z——push main 触发 CF 自动部署，自定义域 `club.whleague.win` 回读通过）。判级 minor——两处用户可见变化（工资帽按级别显示、消费中心窄屏可用），代码侧无 DB 迁移、无 API 契约变更；另有生产数据订正一批（工资下限订正）已执行并收敛；其中的 CPU 期冲正已于 2026-10-09 判定误冲并撤销。typecheck 三份 tsconfig 0 error；vitest **104 文件 / 1744 例**全绿（v6.38.1 基线 104/1738，净 +6 例）；`npm run build` 成功；e2e **24/24**（⑱ 新增 375 段）。测试计划 `docs/test-plans/v6.39.0-wage-cap-by-tier.md`（TC-CAP-01 / TC-FLOOR-01–03 / TC-CPU-01 / TC-SHOP-01–03 + 3 枚变异实测 + 1 枚等价变异登记）。生产订正批 `scripts/prod-20261006-s9-wage-floor-fix/` **已于 2026-10-08 执行并收敛**（02 changes 9 / 04 changes 19，两次重放均 changes 0；终态 club 5→23.42、280→42.95、449→29.35、241→86.40、112172→49.80；全账链 67 行 0 断点；财政净影响 +90.39；首跑事故与生成器锚修复见批 `report.md`）。**2026-10-09 订正**：04 件 CPU 期冲正系**误冲**（241 巴塞罗那 / 112172 RB莱比锡的 `whl-auth` 绑定日 `2026-10-03T16:52:38.879Z` / `2026-09-23T05:00:25.035Z` 均早于 S9 第 1 窗扣款 `2026-10-06T03:08:00.611Z` ⇒ 扣款当时已非 CPU 队；判据只认当前 `clubs.is_cpu = 1`），已用 `rollback/02-cpu-refund-optional.sql` 撤销（changes 21、重放 0）⇒ 241 账户 86.40→**24.92**、112172 49.80→**−4.63**，财政净影响回到 **−28.78**；同轮全量核查 18 支非 CPU 队 charged = Σ 现行合同（三队按下限）、CPU 两队 0 流水（见 `report.md` §8、`sql/05-verify-cpu-undo.sql`）。

**缘起与拍板**（用户令，2026-10-06–08）：①（m01914）「上次扣工资时忽略了一点：顶级联赛未达53，次级联赛未达43工资的球队，扣工资时按53/43扣除，这个数字是对应级别工资帽-15」。四问四答：〔帽值落库〕「2，改一下平台现有机制」= 存两项帽值 68/58、代码算「帽 − 15」，并把现有工资帽机制从**全局单值**改成**按级别**；〔生效范围〕worker 永久生效 + 本次补扣；〔未定级〕不扣，且「工资帽阵容限制也按级别显示」；〔补扣方式〕「直接把上次的扣款记录改改」（原地改行，不做补偿分录）。②（m02029/m02030）「cpu也不扣工资」——与奖金/主场收入/拍卖同口径，CPU 队不入账。③（m01899 + m02015）附 /shop 375 视口截图（右缘被裁）「修复消费中心过宽问题，排查类似问题」→「之前的计划呢，加上一起做」⇒ 窄屏修复与工资任务同批交付。

**交付**：
- 规则层 `src/core/squad-rules.ts`：新增 `DEFAULT_WAGE_CAP_BY_TIER = { premier: 68, second: 58 }` 与 `WAGE_FLOOR_GAP = 15`；引擎 `checkSquad` 未动（`ctx.wageCap` 仍是 `number | null`、rule id 仍是 `wage_cap`、超帽文案逐字不变）。
- 配置层 `src/core/config.ts`：`wage_cap` 由「无默认（`get` 返回 null）」改为 `JSON.stringify(DEFAULT_WAGE_CAP_BY_TIER)`（分套 json 先例同 `ca_pa_limits`）；**未加键**，`CONFIG_KEYS` 仍 80 条登记（唯一键 78），三处「80」断言与 `PUT /api/admin/config` 通道均不动。`src/worker/squad-context.ts` 改读 `getJson<Partial<Record<Tier, number>>>('wage_cap')` ⇒ `wageCapJson?.[tier] ?? DEFAULT_WAGE_CAP_BY_TIER[tier]`（`tier === null` 仍抛 500，不回退）。
- 扣款层 `src/worker/window-payroll.ts`：工资段 `floor = cap − WAGE_FLOOR_GAP`，`total < floor` 时按下限扣并在 memo 追「；未达顶级/次级下限 N m，按下限扣」；`PayrollSummary` 增 `wageFloorClubs`；CPU 队（`cpuClubIds`）在**工资与富人税两段都跳过**（余额不动、无流水）。
- 前端 `web/src/pages/club/DeskTab.tsx`：工资帽文案与进度条随 `rules.wageCap` 按级别显示（未配置态文案同步）。
- 窄屏（消费中心过宽）：`web/src/styles.css` 新增 `.shop-main`（`flex: 1 1 480px; min-width: 0`）与 `.shop-side`（`flex: 0 1 340px; min-width: 0`）——两栏原本吃 `min-width: auto`，被子设施行/工单内容顶宽致整页横向溢出；`@media (max-width: 640px)` 内 `.seg` 改单行横滑（`display:flex; max-width:100%; overflow-x:auto` + `button/a { flex: 0 0 auto }`，与 `.dossier-tabs` 既有惯例一致）；`ShopPage.tsx` 两栏改 `className="shop-main"/"shop-side"`（删内联 `flex/minWidth`）；`venueCards.tsx` 子设施行改 `flex + wrap`（项内仍 nowrap，项间可换行）。
- 闸门：`tests/mobile-baseline.test.ts` 新增 TC-SHOP-01/02（`.shop-main/.shop-side` 的 `min-width:0` 必须落 CSS 类、模板不得回内联 `minWidth`；`.seg` 有 `overflow-x:auto`；子设施行有 `flexWrap:'wrap'`）；`scripts/e2e/smoke.mjs` ⑱ 追加 375×812 段（文档零溢出 + 越界元素入失败消息、`.seg` 几何 `ovx/wrap/scrollable/buttons≥5`、子设施行 flex+wrap+右缘 ≤ 视口 + 1）。
- 生产订正批（另册，**已于 2026-10-08 执行并收敛**）：`scripts/prod-20261006-s9-wage-floor-fix/`——S9 第 1 窗（`ref_type='window'`、`ref_id=901`）3 队工资行**原地改数**（5 切尔西 −49.23→−53、449 皇家贝蒂斯 −33.37→−53、280 奥林匹亚科斯 −37.62→−43；差 3.77 / 19.63 / 5.38 合计 **28.78 m** 从余额再扣）+ `ledger_accounts.balance` 与工资行之后各 `balance_after` 顺移；生成器锚为 `nextRowId`/`nextChainBroken`（同队 id 区间内取 `MIN`；原 `nextChainIntact` 假设 `id + 1` 相邻，生产交错 id 下恒假 ⇒ 首跑只落 4/9 changes、留下半成品态，修复后重跑落 9）；可选件 `sql/04-cpu-refund-optional.sql` = CPU 241/112172 已扣工资追溯回冲（用户令「CPU财政回溯」⇒ 曾执行，changes 19；**2026-10-09 判定误冲并已撤销**，见上）。

**测试与评审**：TC-FLOOR-02 锁「恰等于下限不按下限记」（额度/memo/计数三处），TC-FLOOR-03 锁「下限真读 config 覆盖值」（帽改 60 ⇒ 下限 45 生效），TC-CPU-01 锁「不跳过时工资 −3 与富人税 −40 都会记」。**变异实测 3 枚**：M1 `WAGE_FLOOR_GAP 15→0` ⇒ 2 红（主用例 + 边界用例，后者证明边界用例同时锁住下限数值）；M2 工资段去掉 CPU 排除 ⇒ 恰 1 红；M3 删 `.shop-main` 的 `min-width: 0` ⇒ 恰 1 红；撤回全复绿。**等价变异登记 1 枚**：下限判定 `total < floor` 改 `total <= floor` 无红——等号点上两支额度相同（都等于 `floor`）、memo 尾注与计数都以 `charge > total` 判，属等价改写而非漏网缺陷。e2e 24/24；375 实测：页签 `{ovx:auto, wrap:nowrap, scrollable:true, buttons:5}`、子设施行 `{display:flex, wrap:wrap, rows:6, right:253/375}`、截图 `scratch/e2e-shop-375.png` 目测右栏与页脚不再被裁。

**已知不改（登记）**：① 消费中心 ≤640 的 `.seg` 未补 `scrollbar-width: thin` + `::-webkit-scrollbar{ height: 6px }`（`.dossier-tabs` 有同款细滚动条可供性提示）——会动已 e2e 通过的 CSS，留作可选美化；② `tier_table` 键名与联赛级别无关（是球场档位表），不要当级别表消费。

**待办**：① 已完成——生产订正批执行（快照预检 → `02` → `03` 复查 → `04` 冲正 → 两次重放 0，见批 `report.md`）；② 已完成——CPU 241（−61.48）/ 112172（−57.69）追溯回冲经用户令「CPU财政回溯」执行（04 件 changes 19，两队工资行 amount 0 并顺移下游，余额 86.40 / 49.80）；**③ 已完成（2026-10-09 订正）**——该冲正判定为误冲并撤销（`rollback/02` changes 21、重放 0；241 → 24.92、112172 → −4.63），同轮完成 18 队工资全量核查；④ 本版文档回写已随收口完成（TECH_DESIGN `wage_cap` 行与键数句 61/59→80/78、PRD 工资帽三处、CHANGELOG/ROADMAP/AGENTS），执行/发布补记于 2026-10-08 随本批回写。

## v6.38.0 · 公开端点 /api/players/meta：批量取球员元数据供跨仓名册同步（2026-10-07）

**状态**：**已上线**（2026-10-07 发布：push `b4f010e..ae73c63`（8 枚，与 v6.37.2 窄屏两行式模块同轮）触发 CF 自动部署，生产 Version **`2f7bb425-b145-4fce-8496-0ba3e6a1d31d`** @2026-10-07T05:50:57Z；线上入口资产 `index-D6fopAWj.js` 与本地 6.38.0 构建 sha256 逐字节一致（`e256a33a…`）、线上 JS 版本串 `6.38`；零迁移；回读 health + players/clubs/squads/market 全 200、`/api/players/meta?fcIds=1` 200 空数组；发布记录 docs 枚按仓规只本地 commit 不 push）。

**缘起与契约**：兄弟仓 WHL-tournament-management-system 的名册同步要按 EA `fc_id` 批量拉 FC26 球员元数据（身高 / `game_attrs` / PlayStyle）。契约由对面仓给出、**字段名不许改**：`GET /api/players/meta?fcIds=<逗号分隔 fc_id>` → 200 `{ players: [{ fcId, height, attrs, playstyles }] }`；fcIds 上限 90；超限或含非法值 400；匿名公开只读；查不到的 fcId 直接不出现、不报错。跨仓消费方是本端点唯一契约，改字段名或改金徽编号口径都会破对面。

**交付**（`src/worker/routes/players.ts`；注册位置在 `loadRoster` 之后、`/players/:id` 之前——「meta」否则会被当成球员 ID 落进详情分支，同 roster 的坑；import 补 `playstyleIdOf`）：
- `META_FC_IDS_MAX = 90`（与 `src/worker/players-import.ts:75-87` 的 `WHERE fc_id IN (…)` 分批同值，写法复用）。
- `parseMetaFcIds`：缺参 400「缺少 fcIds 参数」/ 超 90 个 400「fcIds 最多 90 个」/ 每段须十进制正整数（`/^\d+$/` + `Number.isSafeInteger` + `> 0`）否则 400「fcIds 含非法值「…」」，`1e3`、`0x10`、`1.5`、负数、空段全拒；Set 去重。**校验在 `cachedJson` 之前**（否则 400 会被缓存住）。
- `loadPlayersMeta`：一条 `SELECT players.fc_id, players.game_attrs, pp.psid, pp.kind FROM players LEFT JOIN player_playstyles pp ON pp.player_id = players.id WHERE players.fc_id IN (…) ORDER BY players.fc_id, pp.slot`；输出按请求顺序 `flatMap`、查不到跳过、重复去重。
- 字段口径：`height` = `game_attrs.height`（**players 表本就没有身高列**——身高只在 71 键 `game_attrs` JSON 里，属性页 `web/src/pages/Player.tsx:761` 与对比页 `web/src/pages/PlayerCompare.tsx:540` 同此口径）；`metaHeightOf` 只认 number 与非空数字字符串，取不到给 `null`（避开 `Number(null) = 0`）。`attrs` = `game_attrs` **原样整包**（不做字段筛选，空/非对象给 `null`）。`playstyles` = 发放明细表 `player_playstyles` 的 psid 数组经 `playstyleIdOf(psid, kind)`，**金徽换算成基础 ID + 100**（与 `web/assets/ref/playstyle.json` 同编号空间：银 1-99 / 金 101-199；表里 `psid` 存基础 ID、金徽由 `kind='gold'` 表示、槽位银 1-12 / 金 13-15）。
- 公开只读照 `/players` 与 `/players/roster`：`assertPublicRate(c, 'players')` + `cachedJson('players:meta:' + canonicalQuery(c.req.url), ttlForScope('players', c.env.PUBLIC_CACHE_TTL_MS), …)`；`/api/players` 前缀的写路径 purge 映射 `src/lib/cache-policy.ts:66` 已存在，直接复用（写路径 bump 代际键即失效）。

**验收**：typecheck 三份 0 error；vitest **103 文件 / 1731 例**全绿（基线 103/1727，+4 例在 `tests/players-library.test.ts` 新 describe「球员元数据批量 /api/players/meta（v6.38.0）」：字段逐项 + 顺序/不命中 / 空值兜底 / 参数校验（含恰好 90 个放行、第 91 个 400）/ 去重与全 miss 空数组）；本版无前端改动 ⇒ 未跑 e2e 与 build。响应实测（内存 D1 夹具）：`{"players":[{"fcId":2500801,"height":189,"attrs":{…game_attrs 原样整包…},"playstyles":[4,126]},{"fcId":2500802,"height":null,"attrs":null,"playstyles":[]}]}`（126 = 金徽基础 ID 26 + 100）。

**教训**：给 `players.game_attrs` 插坏 JSON 会被库直接拒（`Error: malformed JSON`）——迁移 `0034` 的 `json_extract` 表达式索引 `idx_players_sort_ps` 在插入时求值 ⇒ 生产库里不可能存在坏 JSON 行；测试里「解析失败」分支改用合法但非对象的 `'null'` 覆盖，代码里的 try/catch 仅作防御（同 `/players/:id` 详情的写法）。

**待办**：① 随下一次被授权 push 与代码同轮上线；② **code-review-skill 未跑（登记）**——纯新增公开只读端点、无既有路径改动；③ 对面仓若要合并 FC 源槽位（`game_attrs.PSID1-15`）需自行读 `attrs`——本端点 `playstyles` 只取发放明细表（徽章真相源）。

## v6.38.1 · 窄卡排版订正：徽章跟名同行 + 值区右侧 3/4 均分 + 值格分段色 + 效力单位改「年」（2026-10-08）

**状态**：**本地收口，未 push**（零迁移、零生产写、纯前端 + 一处 worker 文案；按仓规随下次被授权 push 与代码同轮上线）。

**缘起**（用户两条实时指令）：①（v6.37.2 两行式上线后）「既然变成现在排版，内联徽章可以显示在球员名右侧而非下边了；对于第二行数据，倾向于在右侧 3/4 区域平均分布，而非在整行平均分布」；②「属性值应用本仓已有的分段配色方案，同时效力时长单位改成年，该效力时间的『年』语义同『赛季』」。

**交付**：
- **排版（styles.css）**：组头列头 `.sqc-ghead .sqc-gcols` 与行值区 `.sqc-card:not(.wide) .sqc-m` 同款改 `flex-basis:75% + margin-left:auto`（值区不再整行均分，左侧让出与名字区相当的 1/4；无论 gcols 与组名同行还是折行都贴右，列头与值格起点实测对齐 ≤3px——残差由 `.sqc-k` 的 border-left 色条造成）；`.sqc-id` 改横向流（`flex-direction:row + wrap + center`，`.sqc-nm` `flex:none`、`.sqc-subline` `basis:100%` 强制独占下一行）——徽章跟在名字右侧、放不下才折；`.sqc-id` 补 `min-width:96px`（`.sqc-id{flex:1}` 的 basis 是 0%，观众态卡无 `.sqc-assign` 时第一行累进「序号20 + 0 + 值区75%」装得下 ⇒ 值区不折行、名字区被 grow 压成 32px 的 e2e ⑨ 实测回归；hypothetical size ≥96px 参与换行累进后值区必折到第二行）。
- **值格分段色**：`club-cards.ts` 的 `CardCell` 增可选 `shade?: (row) => number | null`（只给 0-99 能力值刻度列：`basic.ca/pa` + `growth.baseCa`；年龄/成长差值/金额/效力/文本不设——套了会把 30 的差值读成「弱」色，同 `lensChipFor` colored 的适用域边界）；`card-parts.tsx` 的 `metricValues` 对 shade 列套 `attrClass(v)` 加 `attr-*` 类（nullish 中性墨色）；`styles.css` 五档色值提 `:root --attr-*` token（`.attr-*` 与新增 `.sqc-v.attr-*` 0-2-0 覆盖组共用同一 token，改色单一出处；0-2-0 是为了压过源序更后的 `.sqc-v` 墨色）。
- **效力单位「赛季」→「年」（7 处）**：卡片 `club-cards.ts` years（`0.5年`）、横表 `club-columns.tsx`、详情表 `Player.tsx`、chip `players-library.ts`（RANGE_CHIP_GROUPS label 后缀 + lensChip 两处）、筛选器 `FilterPanel.tsx`、worker 分段 `routes/clubs.ts YEARS_BANDS`（「0.5 年内 / 1–1.5 年 / 2–2.5 年 / 3 年及以上」，key 与 min/max 阈值不动）。语义：1 年 = 1 赛季（1 常规窗 = 0.5 年），数值口径不变。
- **e2e（smoke.mjs）**：⑨ 名字区断言改量 `.sqc-id` 容器；⑨/⑲ `mBasis` 锁 `'75%'` + `margin-left` 计算值 ≥60px（computed margin 是用后像素而非 `auto` 字面）；新增徽章与名字 top 差 ≤3px 同行锁；效力夹具与断言赛季→年。

**验收**：typecheck 三份 0 error；vitest **104 文件 / 1738 例**全绿（基线 104/1736，+2 例全在分段色：`club-cards.test.ts` shade 适用域锁 + `card-parts.test.tsx` 值格渲染类锁；另有 6 处存量断言随单位同步订正——`club-columns.test` / `players-library.test` / `PlayersLibrary.test`×2 / `ClubDetail.test` / `smoke.mjs` 夹具与断言）；e2e **24/24**；探针 360×760 截图目测（`scratch/mobile-audit/probe.mjs`，资产 `index-1xWEkgdd.js`）：徽章跟名同行、值区右 3/4 起排与列头对齐、五档色可辨（82/84/85/88/92 绿系、75/78 琥珀、年龄与缺值中性墨色）；变异 M1（删 `basic.ca.shade` ⇒ card-parts 渲染抽样恰好 1 红）/ M2（`年`回`赛季` ⇒ 取值口径恰好 1 红）撤回复绿。测试计划 `docs/test-plans/v6.38.1-narrow-card-tone.md`。

**教训**：工作区有未提交改动时**禁用 `git checkout -- <file>` 做变异撤回**——M2 变异脚本失配（Python 找 `${r.serviceSeasons}年` 串时误写漏 `$`）没改成，随后顺手执行的 checkout 却把当日全部未提交改动回滚（vitest 立红 2 例暴露）；重打三处 Edit 后复绿。变异实验的撤回一律用 Edit 精确还原，不用 git 回滚。


## v6.37.2 · 窄屏两行式卡片定稿：名字区/值区/分配下拉/nav/页头数值五处真机崩坏收敛（2026-10-07）

**状态**：**已上线**（2026-10-07 发布：push `b4f010e..ae73c63`（8 枚，与 v6.38.0 公开端点模块同轮）触发 CF 自动部署，生产 Version **`2f7bb425-b145-4fce-8496-0ba3e6a1d31d`** @2026-10-07T05:50:57Z；线上资产与本地 6.38.0 构建 sha256 逐字节一致、线上 JS 版本串 `6.38`；零迁移；发布记录 docs 枚按仓规只本地 commit 不 push。**版本号叙事**：本地收口时按用户裁决「版本号6.37.x」回落 6.37.2，发布令下「bump 到 6.38.0」——两模块同轮统一以 6.38.0 上线）。

**缘起**：v6.37.1 上线后按用户指令做 360×760 真机视口自查（探针 `scratch/mobile-audit/probe.mjs`，登录装置照抄 smoke.mjs + 打桩 5 条 club 路由），实锤五处：① **P1 名字区仍碎**——v6.37.1 只算观众态账（88px 假设），教练视角还有分配下拉 `.sqc-assign` 71px 恒占行尾 + 层级 padding 共 68px（container 32 + `.card` 36 + `.sqc-card` 24+1 边框）未入账 ⇒ 教练态合同视图名字区实测 23px、成长/市场 0px（逐字竖排）；e2e ⑨ 全程观众视角打桩（meClubFixture club:null ⇒ 无分配下拉），教练态根本进不了——盲区实锤。② **P2 内联徽章「+N」是死元素**——`sqc-badge-more` 只有 title 无 onClick，手机无 hover 点了没反应（用户 mid-turn 实测补充）。③ **P3 超管 nav 溢出**——超管 8 项（首页39/我的球队64/球员库52/球队库52/转会39/消费中心64/财政账本64/管理端52）总宽 453px > 可视 336px，右缘实测 535 越界；用户本人即超管。④ **P4 ClubDetail 页头「当前窗口」值「第 9 赛季 · 窗口 1」孤字折行**——真根因 `.club-stat .stat-value`(22px, 0-2-0) 压过 `.stat-value-small`(16px, 0-1-0)，small 类从未生效。⑤ P5 转会表格 ~560px 宽横滚维持现状（用户裁决不引入滑动提示）。用户裁决：**「padding占太多，不希望引入滑动」⇒ nav/表格一律不允许横向滑动方向**；「卡片达标在哪，年龄CAPA的显示都分行了」⇒ 否决值区折 2 列形态（2+1 孤行）；「其他视图也是，数据部分一坨屎」⇒ 否决一切值区折行形态 ⇒ **定稿两行式（SofaScore 形态）**：第一行 序号+名字+徽章+副行+分配下拉回行尾，第二行值区独占整行 1fr 均分（3 值 ~90px/格、合同 4 值 ~68px/格），组头列头与行值同构网格逐列对齐。宽度背书：生产 17,470 显示名字号 14px 宽度分布（脚本 `scratch/mobile-audit/name-width.mjs` 拉 prod-names.json）——在册 570 最宽 196px（André-Franck Zambo Anguissa），≤128px 91.8%、≤168px 99.3%，两行内 100% ⇒ 目标=正常折词（`overflow-wrap:anywhere` 既有）而非一行塞下。

**交付**（四个变体视图 + 组头 + nav + 页头全部同构）：① `styles.css`——`.sqc-card:not(.wide)` `flex-wrap:wrap` + `:not(.wide) .sqc-m` `order:1; flex-basis:100%` + `grid-template-columns:repeat(var(--sqc-mcols,3), 1fr)`（去 cw 钉宽）；`.sqc-ghead` 加 `flex-wrap:wrap` + padding 对称 10/10 + `.sqc-ghead .sqc-gcols` `flex-basis:100%`（特异性 0-2-0 压过 `.sqc-m` 基类，组头列头与行值天然同轨）；`.sqc-k`/`.sqc-v` 去 width 钉宽（text-align right 保留）；≤640 块：`.container` padding 16→12、`.card` 18→12、`.sqc-card` 12→10（局部媒体块紧跟基类放 :6364 段防 :818 全局块反压）；topbar-inner padding 10/12 + gap 10、nav-links gap 4→2、nav-tab font-size 12.5px + padding 6px 7px；`.nav-ts`/`.nav-tf` 双文案显隐（桌面全称、≤640 短文案「我的/球员/球队/消费/财政/管理」，aria-label 保全称）；`.club-head-numbers .stat-value.stat-value-small` 回 16px + `white-space:nowrap`（0-3-0，作用域限 ClubDetail 页头容器）。② `card-parts.tsx`——`VIEW_GRID_COLS` = basic 3 / growth 3 / contract 4 / market 3（列数＝值数，值不折行）；`CardBadges`「+N」span→button（useState 展开/收回、`aria-expanded` + 中文 aria-label，照 CardSubline 位置展开先例；`card-parts.test.tsx` 新文件 2 例锁交互）；`sqc-badge-more` 加 `font-family:inherit` + `cursor:pointer`。③ `club-cards.ts`——`moneyIntText` 返回带 ` m` 单位（37 → `37 m`、12.5 → `12.5 m`，null 分支不变），消费点违约金 :206 / 激活价 :207。④ `TopBar.tsx`——nav 四项（我的球队/球员库/球队库/消费中心/财政账本）改双 span（`.nav-tf` 全称 / `.nav-ts` 短文案），「转会中心」直接短文案「转会」；`.nav-ts` 640 块内 `display:none`，`.nav-tf` ≤640 隐藏。⑤ e2e `scripts/e2e/smoke.mjs`——⑨ mobile 段收紧两行式口径（名字区 ≥150px / 位置摘要非空 / 值格零溢出 / 值区 rows===1 / 组头尾格 right 错位 ≤3px / nav 全页签右缘 ≤ 视口）；新增 **⑲ 教练态 375 场景**：route 五桩（clubs/1、players?、me/club=DESK_ME_CLUB（club.id=1 ⇒ own=true）、club/squad=DESK_SQUAD_19、clubs/1/standing）+ viewport 375 goto `/clubs/1?tab=desk`，断言 assignW≥42 / nmW≥150 / mBasis==='100%' / rows===1 / overflow===0 / |tailDelta|≤3 / nav maxRight≤clientW / scrollW≤clientW，截图 `scratch/e2e-clubs-desk-coach-375.png`；DESK_SQUAD_19 = `{...DESK_SQUAD, players: rosterFixture.players, rules:{tier:'premier',squadMin:20,squadMax:40,gkMin:1,traineeMax:7,limits:{ge90:7,ge87:8,growthPa87:90},wageCap:4}}`（⑪ 同款 rules + v6.37.0 全字段行形）。

**验收**：typecheck 三份 0 error；vitest **104 文件 / 1735 例**全绿（基线 103/1727，+1 文件 2 例 card-parts + Agent B 同步改写 + v6.38.0 的 4 例 meta 并入）；e2e **24/24**（23 + 新增 ⑲；⑨ 收紧断言过，2.4s/635ms）；build 成功；探针实测（360 教练视角修复后）：名字区 基本 63→**168** / 成长 0→**148** / 合同 23→**128** / 市场 0→**144**px，分配下拉折第二行（flex-basis 100%）独占、页面 scrollWidth===360 零横向溢出、nav 越界 535→0（8 项短文案全落视口 326≤336）；变异验证四点全真跑真红：M1 `.sqc-m` basis 100%→88% ⇒ ⑨ tailDelta 35px 红 + ⑲ mBasis 红；M2 `VIEW_GRID_COLS.contract` 4→2 ⇒ club-cards.test 列数锁例红；M3 `moneyIntText` 去 m ⇒ 金额断言 2 例红；M4' 撤 `.nav-tf` 640 隐藏规则 ⇒ ⑨+⑲ navFit `520 > 375` 双红。测试计划 `docs/test-plans/v6.37.2-squad-two-row-narrow.md`（14 TC + 变异留痕）。

**教训**：① `npm run dev` = `wrangler dev` 服务 **vite build 后的 hash 静态资产，无 HMR**——改源码后不 `npm run build` 就跑 e2e 测的是旧资产（本轮首测变异全绿的假象即由此来）；e2e 变异验证前必须重新 build。② 变异必须制造「比原样式更宽」的差值才有锁力——删 `.nav-ts` 显示规则会让双 span 全空、nav 反而变短测不出（M4 原设计作废改 M4'）。③ e2e 桩的行 DTO 要跟当前组件契约同步——DESK_SQUAD 桩还是 v6.23.0 旧表形（无 uid），RegCard 副行 `uid.replace` 即崩白屏（真后端 `src/worker/routes/registration.ts` GET /club/squad 一直下发 uid，生产无此 bug，纯测试桩过期）；⑲ waitFor 卡死先看 e2e-fail 截图分辨「未渲染」vs「渲染崩（白屏）」，⑪ 的未捕获错误收集会替在途场景兜崩溃栈。④ 并行会话共享文件冲突纪律：版本号先 grep 全仓枚举再统一（本轮 subagent 顺延 6.38.0 写成 6.38.1 共 11 处，7 文件 replace_all 拉回 6.37.2）。

## v6.37.1 · 窄屏球队卡修复：指标区网格化折列（2026-10-07）

**已上线**（2026-10-07 发布：push `c10069b..ee336a8`（6 枚，含 v6.37.0 发布记录回写）触发 CF 自动部署，生产 Version `ec2b0174-cff7-4a96-a840-e09aacb39b0f` @2026-10-07T01:52:49Z；线上入口资产 `index-DOQ8L5kH.js` / `index-Dsm4lZA2.css` 与本地 6.37.1 构建 sha256 逐字节一致、线上 JS 版本串 `6.37.1`；回读 health + players/clubs/squads/market 全 200；发布记录 docs 枚按仓规只本地 commit 不 push）。

**裁决**：v6.37.0 真机崩坏的修复走**布局层网格化**而非砍列——四视图各配显式列数（`VIEW_GRID_COLS`：basic/contract=2、growth/market=3），`.sqc-m`/`.sqc-gcols` 从单行 flex 改同构 grid（`repeat(var(--sqc-mcols,3), var(--sqc-cw,48px))` 右对齐），组头列头与行值天然逐格对齐；合同 4 列与基本（含分配下拉）折 2 列给名字区让回宽度（360px 宽度账：合同 2×60=120 ⇒ 名字区 ~176-192px 完整），成长/市场 3 列本就放得下。配齐三件窄屏治理：合同列宽 52→60px + `.sqc-v` nowrap + 效力值去空格（「0.5 赛季」格内碎行）；`.sqc-subline` flex-wrap（位置摘要不被压没）。**范围红线**：桌面 wide 变体行为不变（既有 `.sqc-card.wide .sqc-m{display:flex}` specificity 覆盖）；效力值只动卡片值源 `club-cards.ts`，桌面表格/球员库/球员页的赛季文本保留空格。

**交付**：`b72d37e` fix(web)（VIEW_GRID_COLS + cw 60 + grid 化 + nowrap + subline wrap，4 文件）+ `7726e4c` fix(club-cards)（years 去空格 + club-cards.test 取值口径同步 + ClubDetail.test 13 列序列同步 + 新增「窄屏网格列配置」锁）+ `872988f` test(e2e)（⑨ 合同视图窄屏四断言）+ `ccc5a9f` fix(web)（审查订正：nowrap 收窄 `.sqc-card:not(.wide)` + 可加列 `sqc-v-extra` 窄屏 ellipsis 截断——可加列长值如来源球队名 ~70px、PlayStyle 多徽章排在 nowrap 钉宽下会与邻格重叠的审查发现回归）+ docs 枚。**零迁移、零生产写、零 API 契约变更**。

**验收**：typecheck 三份 0 error；vitest **103 文件 / 1727 例**全绿（基线 1726 +1）；e2e **23/23**（⑨ 新增窄屏断言：`.sqc-nm` 宽 ≥100px（逐字竖排闸）/ `.sqc-pos` 非空 / `.sqc-v` scrollWidth 零溢出 / 值区 top 去重 ≤2 行（网格契约上界））；build 成功；变异验证 M1 删两处 `--sqc-mcols` 下发 ⇒ ⑨ 宽度断言红（名字区实测 44px）、M2 cw 回 52 ⇒ vitest `expected '52px' to be '60px'` 红，各自恰好命中目标断言。测试计划 `docs/test-plans/v6.37.1-squad-card-narrow.md`。

**教训**：① e2e 几何断言初稿写「4 值同行」与折 2 列目标自相矛盾（4 值本该两行），终验红暴露后改为「≤2 行」上界锁——崩坏形态（逐值一行）超界被抓、正确形态过；首跑全绿后新增断言必须重跑验证。② Windows 下 `npm run dev` 经 TaskStop 停止会留 wrangler/workerd 孤儿进程（npm 外壳被杀、`node cli.js dev` 存活继续抢 8791 ⇒ 请求黑洞，e2e 挂 40 分钟无进展）；重跑 e2e 前先 `netstat -ano | grep 8791` 与 `Get-Process workerd` 清场。

## v6.37.0 · 球队页两表弃表改卡：位置四组容器 + 行解剖卡（2026-10-06）

**已上线**（2026-10-06 深夜发布：push `18a19aa..c10069b` 触发 CF 自动部署，生产 Version `5026da80-5a88-4d3d-b73e-181f4e43b776` @2026-10-06T23:52:03Z（push 后约 2 秒）；线上资产 `index-CVrQgIEu.js` 与本地 6.37.0 构建 sha256 逐字节一致；发布记录 docs 枚按仓规只本地 commit 不 push）。提交链：`e834768` feat(core)（规则层金额整数化）＋ `c55d341` feat(worker)（influence 数据层）＋ `b9d19ad` feat(club)（主体 11 文件，1812+/563-）＋ `2ecc9fe` test(club)（变异补钉）＋ 本枚 docs。**零迁移、零生产写**（生产迁移现状：本仓已到 `0065`）。验收：typecheck 三份 0 error；vitest **103 文件 / 1726 例**，本版范围全绿（全量 1 红 `TC-CMP-URL-05` 属并行会话球员对比模块在途改动，非本版）；e2e **23/23**；build 成功；变异验证 5 点全命中（2 处首轮空转各补一枚钉）；code-review-skill 无阻塞（P0 0 / P1 0，2 条 🟢 a11y 备注登记不改）。

**缘起与拍板**：用户反馈「手机上不方便看表格」→ 全仓 14 处表格清点（不含管理端）→ 既有窄屏案例两条路线（A 卡片流 / B 粘列）→ 参考 SofaScore（分组即容器、行=身份+副行+右缘动作）与懂球帝（身份块+右对齐指标列、组头承担表头）两条设计语言 → 用户拍板（m00084）「阵容和报名名单在懂球帝基础上采纳 SofaScore 的分组即容器」。范围收敛为**球队页两张重灾宽表**（阵容名单 11 列、注册名单 11 列）；其余点位映射留档 `docs/mobile-table-map.md` 备后续参考。视觉定稿走 visual companion 画板逐屏裁决：① 纵向分组＝按位置四组（门将/后卫/中场/前锋，`POSITION_GROUPS` 现成档序），**纯布局**、不影响显示列（m00125 订正：位置的纵向分组不要影响显示列，只是横向分组决定容器）；② 指标列由横向视图 chips 决定、各组共用；③ 窄屏四视图 chips（基本/成长/合同/市场）+「列…」长尾自选（屏 13），桌面全 13 列合并 + 组头右对齐标签串承担表头（屏 14 方案 B）；④ 标记 emoji 移副行行首恒显（屏 15）；⑤ 身份区＝弱灰号码+姓名+副行，**无头像**（m00190「本仓暂不需要球员头像」）。金额口径拍板：违约金/出价/激活价**整数化**，工资保持 `money()` 两位小数。分配控件两端同构＝行尾「分配 ▾」下拉全称（未分配/一线队/训练营）。

**交付**：① **规则层**（`e834768`）：`src/core/bypass-rules.ts` 的 `activationFee` `round2`→`Math.round`（激活价整数）；`src/core/offer-rules.ts` 的 `validateOfferAmount` 加非整数拒绝（「报价必须为整数」）。② **数据层**（`c55d341`）：新建 `src/worker/influence.ts`（`influenceOf`/`influenceCoefs` 自 `routes/players.ts` 抽出共用，SQL 版 `influenceExpr` 留原处）；`GET /api/club/squad` 行下发 `influence`（`registration.ts` Promise.all 加第 5 路）；`web/src/lib/api.ts` `SquadPlayerRow.influence: number`。③ **主体**（`b9d19ad`）：新建纯函数层 `web/src/lib/club-cards.ts`——`groupRowsByPosition`（四组+空组丢弃+未知/null 殿后「其他」）、`inlineBadgesOf`（优先级 退役>非卖品>挂牌中>转会名单>已标价>无合同，另 保护期/未来之星/中国计划）、`activationFeeOf`（保护期 ≤20 ×2 / >20 ×1.5、非保护 ×1、无合同/无违约金→null）、`moneyIntText`、`positionSummary`、`CARD_VIEW_CELLS` 四视图（全部 getter nullish 守卫，API 漂移降级「—」不崩整页）、`DESKTOP_CELLS` 13 列、`CARD_BUILTIN_COL_KEYS` 8 内置键；新建共享组件 `web/src/pages/club/card-parts.tsx`——`CardGroup`（组容器+组头：窄屏 `.sqc-gcols` 列标签格 / 桌面 `.sqc-glegend` 标签串）、`SquadCard`/`RegCard` 行解剖卡、`CardBadges` 1+N、`CardSubline`（标记+位置摘要点展开+uid 去 fc 前缀）、`AssignmentSelect`（行尾「分配 ▾」原生 Popover 三选；无合同禁一线/训练营、title 提示）、`ViewChips`；`SquadTab.tsx`/`DeskTab.tsx` 弃表改卡——`useMediaQuery('(max-width: 760px)')` 窄屏、`cells = narrow ? CARD_VIEW_CELLS[view] : DESKTOP_CELLS`、列开关换 `CARD_EXTRA_ITEMS` 长尾池（10 项：badges/prestige/foot/futureStar/chinaPlan/ps/fcId/contractType/source/protected）+ `parseCardExtras` 滤内置键、`TransferStatusLegend` 撤（徽章带全称文字）、HeroStat/DetailLine/club-figures 摘要区与注册提交/工资帽/issues 流程不动；`club-columns.tsx` 拆 `clubCellContent`/`clubCellClass`（`renderClubCol` 薄壳仍服务球员库）、years nullish 守卫；`styles.css` 追加 `.sqc-` 专属前缀段（+391 行）并**摘除两段死粘列 CSS**（注册名单「钉分配+姓名」与阵容名单「钉标记+号码+姓名」两段 `:has()` 家族）——`table-sticky-2` 只剩市场成交表+出价历史、`coach-sticky` 只剩 VenueTab；e2e ⑨ 重写为卡片口径（桌面：无表断言/分组序/徽章行序/保护期徽章恰 1 枚/列开关挑「合同类型」；窄屏：chips 序/点「合同」后四格值断言；断言限定 label==='desktop' 防 641-760 段超时）+ `rosterFixture` 对齐现行 DTO + pageerror 记录带堆栈。④ **测试**（`2ecc9fe` 等）：`club-cards.test.ts` 15 例（含「API 漂移守卫」`{} as unknown` 遍历不抛）、`club-columns.test.ts` 22 例（+parseCardExtras）、`ClubDetail.test.tsx` 44 例改写（全局 matchMedia 桩＝桌面口径，窄屏由 e2e 兜）、`mobile-baseline.test.ts` 21 例同步（表基线 47→45、coach-sticky 2→1、table-sticky-2 三表→两表、v6.30.0 C 段用例改写为**死选择器回归锁**）。

**测试与评审**：测试计划 `docs/test-plans/v6.37.0-club-tables-to-cards.md`（qa-test-planner 设计，TC-GRP/BDG/FEE/VIEW/CARD/GATE 六域 24 例，变异节留痕已回填）。变异验证 5 点全命中：① `groupRowsByPosition` 丢 unknown 档→2 红；② `inlineBadgesOf` 无合同提链首→首轮空转（夹具无交叉行）→补钉「四态>无合同」后 1 红；③ `activationFeeOf` 非保护 ×1→×1.5→2 红；④ `parseCardExtras` 去内置键过滤→首轮空转（夹具 wage 本就被上游滤）→改 marketValue/baseCa 夹具后 1 红；⑤ 死选择器探针塞回 styles.css→死选择器回归锁 1 红。code-review-skill 审 4 提交：无阻塞；2 条 🟢 a11y 备注登记不改（见下）。工作区卫生：styles.css 与并行会话（球员对比模块）混两会改动，按 hunk 拆分 `git apply --cached` 只暂存本会话段，提交不含对方 `.cmp-picker-*`/`.player-card-compare` 内容。

**已知不改（登记）**：① 列头 `.sqc-gcols` aria-hidden 且值格无列语义，读屏用户丢列头（视觉优先定稿的代价，后续可补 aria-label）；② `ViewChips` `role=tablist` 无 tabpanel 关联；③ 窄屏真机触控目标高度未实测（下拉按钮行高 ≈36px）；④ **版本号撞车风险**：并行会话球员对比模块在途改动的测试计划同为 `docs/test-plans/v6.37.0-compare-entry-overlay.md` ⇒ **收口裁决（2026-10-06）**：按用户指令「并行会话和你做的同属一个版本号，不要多 bump」，同版收口于 v6.37.0（见下节）。

---

## v6.37.0（续）· 球员对比入口浮层选人（同版第二模块，2026-10-06）

**已上线**（与上一节同轮发布，Version `5026da80`；提交链 `3ba82c2` feat(web) + `7990a9c` fix(compare) + `200f554` test(e2e) + 发布记录 docs 枚（本地 commit 不 push）；**零迁移、零生产写**）。与上一节（球队页两表弃表改卡）同属 v6.37.0：开工时用户指令「并行会话和你做的同属一个版本号，不要多 bump」⇒ package.json 维持 6.37.0，CHANGELOG 在同节并列两模块。

**缘起与裁决**：
- 用户报两 bug：详情页「⇄ 加入对比」按钮位置异常（`.player-card-compare` 容器零 CSS）+ 一人态回球员库再选另一人时第一名没勾上（裸 `/players` 丢 `?compare=`）。方案 A（修补跳转流，~10 行）vs 方案 B（页内浮层），用户拍板 **B** 并要求深入探索细化；UI 经 visual companion 画板定稿（m00164「没问题，定稿」）。
- **数据源**：浮层搜索复用球员库搜索框的 `['players-roster']` 名册缓存 + 本地 `suggestPlayers` 过滤，零逐键请求——`/api/players?name=` 是贵形状（%词% 前导通配双列 OR 全表扫 18,301 行/次、逐键前缀全 miss 挤占 L1），逐键打会重演 2026-09-21 的 D1 免费日读打爆事故。
- **契约**：入口 B 由「点击跳 1 人态」改浮层属实质契约变更 ⇒ spec §16 修订节登记；§0 入口位置 / §8 URL 即事实源 / §9 库勾选与 `COMPARE_MAX=3` 不变；顺带把两条 bug 修复（一人态补参、入口容器 CSS）一并入账。

**交付**：
- 新建 `web/src/pages/player/ComparePickerOverlay.tsx`：壳照 `MarketListingOverlay`（createPortal / 遮罩点击关 / panel `role=dialog aria-modal` / ✕ / ≤760px 底部抽屉 + safe-area + reduced-motion），焦点陷阱 + 锁滚 + 焦点归位照 `PlayersLibrary` 抽屉（**仓库第三份副本**，暂不抽公共件）；槽位固定 3 格、自己恒占 A 色（`colorFor` 色随人走）、候选排除自己、已选行保留显 ✓ 再点移除、确认 `onConfirm([own, ...picked])` 才导航；`styles.css` 新增 `.cmp-picker-*` 全组（配方照 `.mkt-ov`，z-index 900）+ 补 `.player-card-compare`。
- `Player.tsx` 入口 Link→button（onClick stopPropagation + 开浮层）；`PlayerCompare.tsx` 一人态链接补 `?compare=<ready[0].id>`；测试计划 `docs/test-plans/v6.37.0-compare-entry-overlay.md`；spec §16。

**验收**：typecheck 三份 0 error；vitest **103 文件 / 1726 例**全绿；e2e **23/23**（⑤f 改写：1a 浮层初始态 + Esc 关 / 1b 搜索入槽确认落 2 人态 / 1c 一人态 URL 直达保留形态回归）；变异验证 M1–M5 全命中（拆确认闸 → PICK-02 红 / 上限 2→3 → PICK-05 红 / 删排除自己 → PICK-05 红 / ids 顺序翻转 → PICK-04 红 / 一人态退回裸 `/players` → TC-CMP-URL-05 红）；code-review（code-review-skill 四阶段）**P0 0 / P1 0**，🟢 5 条登记不改（空查询只显提示不出默认候选——名册 96.9% 自由身默认 8 条全是噪音；满员阈值 2 双处硬编码由 M2 钉住；toast z-index 100 低于浮层 900 沿用 `.mkt-ov` 既有口径；入口按钮 stopPropagation 是 React 合成事件外的无害保险；e2e `hasText` 子串匹配有下游 URL 断言自证）。

**教训（已入记忆）**：球员页规范 URL 效果（v4.0.0，`playerPath` 落定后 `navigate(replace)`）会重挂载整页——测试从内部 id 地址进时第一下点击落在被 React 换掉的游离节点上（onClick 不触发），**测试必须直接从 fc_id 地址进**（`Player.test.tsx` openPicker 已留注释）；HTML mockup 一键内联调试曾踩 display:flex 覆盖 `[hidden]` 与 innerHTML 重排致遮罩误判「点外」两坑，真实现用 React 条件渲染 + 「遮罩 onClick + 面板 stopPropagation」模式天然规避。

**待办**：随上一节一起待发布（push 授权后同轮上线）；焦点陷阱已是仓库第三份副本，若出现第四处再抽共享件（登记不做）。

---

## v6.36.0 · 弃权语义订正：walkover_side 记的是弃权方（判负方）+ 全库奖金订正批（2026-10-06）

**已上线**（2026-10-06 发布，用户令「发布」）。提交链：`c3ad191` fix(worker)（弃权语义订正，16 文件）＋ `b088112` chore(scripts)（生产批工件，10 文件）＋ `18a19aa` docs 收口 ＋ 本枚发布记录；**零迁移、零 API 契约变更**，但**本版含生产写**——订正批 9 批 / 57 语句 / changes 57 已执行、双复核差异 0，与既往「零生产写」版本不同，故显式登记。**执行序**：① push 前 `npx wrangler d1 migrations list whl-club --remote` 报 `✅ No migrations to apply!`（生产已到 `0065`，本版零迁移 ⇒ 无 apply 步骤）② `git push origin main`（`2cd076b..18a19aa`，5 提交）触发 CF Workers Builds 自动部署 → 生产 Version **`85fa0ed7-fe16-4f89-a15d-b54e05818a81`** @2026-10-06T05:16:44Z（Source `Unknown (deployment)`，push 后约 25 秒；上一条 `1658a9a3-…` = v6.35.0）③ 上线回读**通过**（经自定义域名 `https://club.whleague.win`——本机对 `*.workers.dev` 段仍被网络污染：DNS 解析到 `31.13.96.192` / `face:b00c` 段（Facebook 地址）、TCP 通但 TLS 握手失败 `exit 35`，故改走自定义域名）：`/api/health` 200 且 `d1`/`tour_db`/`kv` 全 ok；线上入口 `assets/index-QIgrfJD-.js` **631,182 B（与本地构建逐字节同尺寸）**、内嵌版本串 `6.36.0`、`assets/index-0jB_-PvF.css` 与本地构建同名（JS 文件名变化仅因版本串 6.35.0→6.36.0，本版无前端逻辑改动）；`/api/players?limit=1`、`/api/market/listings`、`/api/clubs`（3707 B）、`/api/squads`（43064 B）、`/api/market/deals` 全 200，`/api/admin/events/pool` 与 `/api/offers` 匿名 401；**本版两处线上实证**：(a) 上座清零 —— 公开只读面 `/api/fixtures?tournament_id=&round=` 逐场核对，5 场弃权场（#2 / #31 / #38 / #165 / #172）`attendance` 全为 `0`，同轮其余场次上座正常（9788 / 13157 / 13855 / 7374 / 7863 等），改动范围精确；(b) 补录转会单 —— `/api/market/deals` 公开成交流显示 28 条（24 `match` + 4 `rc_change`，全 S9 第 1 窗，金额与 CSV 逐行一致，如 Mokio 6 / Martinelli 17 / Miguel Gutiérrez 21 / Schlotterbeck 65 / Bouaddi 20）。弃权战报方向文案（`弃权负`/`弃权胜`）走登录态端点（`/api/clubs/:id` 匿名 401）未做线上回读，由 1699 例测试与代码评审覆盖。按仓规收口 `docs:` 枚与发布记录枚只本地 commit 不 push。

**缘起与拍板**：用户令 m02403「查询生产库中巴塞罗那和莱比锡赛果，按赛果发场次奖金，并查询杯赛小组赛奖金池是否已分配完毕」→ m02478「弃权场败方不发钱，检查全库，收回这些奖金，并修订规则」→ m02516「这些原则要在代码层面修复」。排查「巴塞罗那 241 / RB 莱比锡 112172 为何零奖金」时发现平台把 `walkover_side` 当胜方读（`src/worker/prizes.ts:94-95` 原文 `if (m.walkoverSide === 'home') return 'home'`）。权威语义（tour 仓 `migrations/0013_walkover.sql` 列注释：`''`＝普通场、`'home'`/`'away'`＝单方弃权（比分记 0:3，弃权方 0）、`'both'`＝双弃权；tour 生产 10 场 `note` 文案「主队弃权」/「客队弃权」与 `winner` 列双向核对，winner 一律是对手）⇒ **`walkover_side` 记的是弃权方（判负方）**。同款反向读法遍布 `prizes.ts` / `season-settle.ts` / `event-ops.ts` / `home.ts` / `naming-ops.ts` / `routes/clubs.ts`。三处口径用户拍板（2026-10-06，均取推荐项）：① 弃权场胜方照发胜场奖金、**弃权方一分不发**（连败方出场补贴也没有）② 范围＝**全库对齐**（含其他真胜者差额）③ 弃权场比赛日收入**一并收回**。版本号 6.35.0 → **6.36.0**（规则语义订正，非新增能力；批 README/report 已按 v6.36.0 写死）。

**交付**：① **纯函数唯一出处** `src/core/walkover.ts`——`WalkoverSide` 类型、`isWalkover(side)`（`home`/`away`/`both` 为真，`''`/`null`/脏值假）、`walkoverWinnerSide(side): 'home'|'away'|null`（胜者＝弃权方对面）、`walkoverLoser(side, ours)`（单方弃权只有弃权方判负、双弃权双方判负）；头注释记订正背景与生产批路径。② **奖金** `src/worker/prizes.ts`——`outcome()` 签名扩为 `'home'|'away'|'draw'|'none'|null`，弃权优先判（`walkoverWinnerSide` 命中即返回、`both → 'none'`）再走原比分/点球/`winnerTeamId`/draw 分支；联赛与超级杯两条败方出场补贴各加 `!isWalkover(m.walkoverSide)` 护栏（冠军杯小组/淘汰赛分支本无败方项，`'none'` 自然落空）；模块头注释加弃权裁决段。③ **比赛日收入** `src/worker/home.ts`——`AttendanceHookInput` 加 `walkoverSide?: string | null`，`matchAttendanceStatements` 在「两队缺失」早退之后加 `if (isWalkover(input.walkoverSide)) return { statements: [], detail: null };`（上座/门票/商业/转播/死忠演化整块不落，事件预置乘数与天气留到下一场主场）；`src/worker/results.ts:364-372` 调用点透传 `walkoverSide: m.walkover_side`。④ **战绩口径**——`home.ts formPtsOf`（改调 `walkoverLoser`）、`event-ops.ts lastResultOf`（`both` 双方 L）、`naming-ops.ts brandHeatDelta` / `windowWinRate`（弃权方判负、双弃权双方判负）、`season-settle.ts` 的 `aggregateRecords`（双弃权双方各记一负）/ 资格赛止步保底（`both` 两侧都进 losers）/ `leagueStandings`（弃权按 3:0 判负给对侧，`'home'`/`'away'` 两分支互换）。⑤ **展示口径** `src/worker/routes/clubs.ts:868-874` 主场战报——该表只收自家主场（`match_attendance` 只在主队侧写）⇒ 本队恒为 home：`'home'` 由「弃权胜」改「弃权负」、`'away'` 反向。⑥ **离线引擎副本** `scripts/prod-20261004-influence-recalc/engine.mjs` 的 `formPtsOf` 同步订正（改运行期公式必须同时搜 `scripts/prod-*/engine.mjs`；本仓 parity 测试 `tests/influence-recalc-engine.test.ts` 正是为此存在，本轮报 `expected 4 to be 7` 抓出）。⑦ **测试**——新建 `tests/walkover-semantics.test.ts`（5 个 describe / 16 例：纯函数 3 + 奖金 7（普通联赛回归 / 主队弃权 / 客队弃权 / 双弃权 / 超级杯 / 冠军杯小组 / 同场重放幂等）+ 收入早退 2 + 战绩 4）；订正 6 处把旧口径当「仓库既有口径」钉住的老测试——`tests/event-ops.test.ts:360-364`（用例名与三断言全反）、`tests/naming-ops.test.ts:334-339`（注释「walkover_side 记的是取胜方」+ 两期望互换）、`tests/home.test.ts:157-183`（`rows2` 首行 `'home'`→`'away'` 保持 7 分意图 + 新增 `rows3` 期望 4）、`tests/influence-recalc-engine.test.ts:285-297`（注释与期望 4→7）、`tests/club-visibility.test.ts:208`（`'弃权胜'`→`'弃权负'`）、`tests/naming-tiers.test.ts`（`TC-EVO-02` / `TC-CHAMP-01` 首行 `'home'`→`'away'` 保意图 + 新增 `both` 断言；全量跑才暴露，首轮 2 红）。⑧ **生产批** `scripts/prod-20261006-s9-walkover-fix/`——`sql/01-precheck.sql`（只读 5 段 A–E）/ `02-clawback.sql`（18 语句，收回 9 笔）/ `03-topup-missing.sql`（24 语句，补发 12 笔）/ `04-topup-delta.sql`（10 语句，差额 5 笔）/ `06-attendance-cleanup.sql`（5 语句，上座清零）/ `05-verify.sql`（只读单行多标量，含 `wo_att_n`/`wo_att_dirty_n`）/ `rollback/01-undo.sql`（52 语句）+ `rollback/05-attendance-restore.sql`（5 语句，补偿分录、保留原流水、`NOT EXISTS` 守卫）/ `gen-walkover-fix.ts`（`selfCheck()` 硬断言 + `--verify` 只读复核 + `--ts=` 复现时间戳 ⇒ 02–05 分片逐字可复现）/ `sql/manifest.json` / README + report。金额：**收回 39.74**（弃权方胜场奖金 4 笔 32.20＝贝蒂斯 8.5×3 + 拜仁 6.7；弃权场收入 5 笔 7.54）＋**补发 75.20**（巴塞罗那 8 场 CPU 跳过漏发 47.9 + 弃权场真胜者 8.5；莱比锡 2 场 11.8；贝蒂斯 #2 7.0）＋**差额 19.00**（真胜者被误按败方发过补贴，补齐 3.8×5）＝净 **+54.46**；`ledger_entries` id 245–270（26 笔）；**上座清零 5 行**（#2/#31/#38/#165/#172，门票合计 7.54；`UPDATE match_attendance SET attendance/ticket/commercial/broadcast = 0` —— 保留行与 `weather`：行是收入幂等闸（`home.ts:327` 按 `match_id` 查存在性）、主场战报以它挂载、删行会让未来重放有机会重发收入）。写分片按 `.gitignore` 不入库（生成器可复现），manifest / 01-precheck / 05-verify / rollback / README / report 入库。

**测试与验收**：测试计划 `docs/test-plans/v6.36.0-walkover-semantics.md`（qa-test-planner 设计，58 TC，留痕已回填）。本地验收：typecheck 三份 0 error、vitest **102 文件 / 1699 例**全绿（基线 101 / 1683，+1 文件 / +16 例）、build 成功且主包 `index-C4GaOVbP.js` 631.18 kB **哈希未变**（改动全在后端 worker/core，不进 vite 产物）。生产执行（`node exec-shards.mjs sql/<f> --remote --chunk=20 --retry=2`）：① 18/18 ② 24/24 ③ 10/10 ④ 1 批 5/5 ⇒ 合计 **9 批 / 57 语句 / changes 57 / rows_written 135**，失败批 0。双复核**差异 0**：`sql/05-verify.sql` → `bal_1 39.33 | bal_2 18.92 | bal_14 92.42 | bal_21 51.13 | bal_241 24.92 | bal_449 48.98 | bal_110374 29.14 | bal_112172 -15.89 | wo_rollback_n 9 | fix_n 5 | wo_prize_n 22 | wo_att_n 5 | wo_att_dirty_n 0 | conserve 0`（`wo_prize_n 22` ＝ 旧流水 10 笔 + 本批补发 12 笔；逐队余额与「期初 + 净变化」8/8 命中）；`gen-walkover-fix.ts --verify` 逐队 8/8、上座 5/5、收回 9/9、补发 12/12、差额 5/5、守恒 0（批后管理员另有「接队资金」2 笔各 +30.00（club 241 / 112172，`ledger_entries` id 271/272，晚约 20 分钟）已计入 `POST_BATCH` 期望值）。**回滚工件未执行**（仅备用；逆序建议先 `rollback/05` 后 `rollback/01`）。生成器自身修过两处缺陷（首版漏过滤 CPU 队 ⇒ 会给 10/131681 补发 21.9；对已走差额的 5 场整笔重发 ⇒ 双发），已由 `CPU_CLUBS` / `DELTA_KEYS` 双过滤 + `selfCheck()` 断言钉死；本地形状演练另修一处通道误用（`exec-shards.mjs` 只认 `--persist-to=<dir>` 等号形式，空格形式会静默打到默认 `.wrangler/state`，误跑已抵消还原）。

**登记已知不改**：弃权场死忠（fans）演化未回滚（当时与上座同批跑 `evolveFans`，精确回滚需按窗重放整条死忠链，属离线重算引擎的活）、弃权场 XP 不回收（`results.ts:559` 的布尔闸旧口径即正确）、CPU 队（10 曼城 / 131681 AC 米兰）3 场胜方共 21.90 m 按 `cpuClubIds` 闸不发、双弃权（`both`）生产未涉及（10 场弃权场全是单方；代码已定义：双方都不发钱/不发收入/战绩双方判负）、cron 持续写账（验收用守恒位 `conserve` 而非绝对笔数）。**遗留问句已答（用户第二问）**：杯赛小组赛奖金池**未分配完毕**——`season_tournaments` 三条（tournament 1 `league_premier` / 2 `league_second` / 3 `champions_cup`）`stage_settled_at` 全 NULL，且全库无任何非 `match_home`/`match_away` 的 `prize` 流水 ⇒ 入场奖金 / 资格赛止步保底 / 小组赛剩余池一分未发；结算走 `src/worker/season-settle.ts` + `POST /api/admin/seasons/...`（`stage_settled_at` 为原子幂等闸），**本轮代码修复是该结算的前置**。**生产迁移现状：本仓已到 `0065`**（本版零迁移）。

## v6.35.0 · 位置热区图 + 六维雷达刻度五档对齐 + 徽章/PlayStyle 口径统一（2026-10-06）

**已上线**（2026-10-06 发布，用户令「发布」）。提交链：`bb175db` docs（v6.34.0 发布记录回写）＋ `809ca49` feat(web)（热区图纯函数与共享组件）＋ `1b2aa32` feat(web)（球员页热区图接入 + 雷达共享件统一对比页，步骤 2-3）＋ `029043e` fix(api)（成交参照 `fee ≤ 0` 护栏）＋ `e77dbf7` feat(web)（徽章/PlayStyle 口径统一，步骤 4）＋ `3d3308c` test(e2e)（步骤 5）＋ `2cd076b` docs（收口）；**零迁移、零生产写、零 API 契约变更**（后端只动一处读路径护栏）。**执行序**：① push 前实测生产无待 apply 迁移（`migrations list --remote` 报 `✅ No migrations to apply!`，本仓已到 `0065`）⇒ 无需 apply；② `git push origin main`（`38e5a5c..2cd076b`，7 个提交）触发 CF Workers Builds 自动部署 → Version **`1658a9a3-b16f-46bb-ad65-980d1945992a`**（@2026-10-06T00:52:21Z，Source `Unknown (deployment)`，本地时间 2026-10-06 08:52；上一条 `6df4be40-…` 即 v6.34.0）；③ **上线回读未完成**——本机网络对 `*.workers.dev` 段不通（DNS 解析到 `199.96.63.163`，443/80 均超时；`curl` 报 `000`、WebFetch 10s 超时、`node fetch` failed，`curl --resolve` 强制指 CF anycast 同样 `000`），对照 `api.cloudflare.com` 有响应、`example.com` 200、`git push` github.com 成功 ⇒ 出网正常、仅该主机名或边缘段被拦，重试一次仍不通，回读待网络恢复补（本版实证只有 push 范围与部署记录）。按仓规收口 `docs:` 枚与本次发布记录枚只本地 commit 不 push（push 即触发 CF 自动部署）。

**缘起与拍板**：用户令「位置热区可视化，并且将对比页六维图与球员面板页样式统一。修复本仓徽章和 playstyle 的不统一问题。」两份设计定稿先落——`docs/superpowers/specs/2026-10-05-player-heatmap-radar-ticks-design.md`（§0 裁决链 8 条：热区图落属性页签头部、主位绿 `#2b8a3e` / 副位榈绿 `#66a80f`、三列拓扑照 sofifa、浮块形态、雷达五档环带 20% 内叠 + 55% 环线、白点虚线边、viewBox 245×200）与 `docs/superpowers/specs/2026-10-06-badge-playstyle-unification-design.md`（计数唯一出处 + `icon`/`text`/`chip` 三密度是场合差异、色板收敛 6 枚 token、PlayStyle 整徽/紧凑两形态）；三处口径均取推荐项（2026-10-06 用户拍板）。版本号 6.34.0 → **6.35.0**（spec 时点预估 6.34.0 未采用，开工时 HEAD 已发布 v6.34.0 ⇒ 顺延）。

**交付**：① **热区图**——纯函数 `web/src/lib/heatmap.ts`（`HEAT_VIEW` 245×200、`HEAT_CODES` 12 码、`HEAT_SLOTS` 三列坐标、`HEAT_GK_BAND` 梯形带、`heatPositionsOf` 清非法去重保序、`heatStateOf` 三态 + 纯门将特例、`heatToneClass`）+ 共享组件 `web/src/components/PositionHeatmap.tsx`（12 个 `rect.heat-block` 与 12 个 `text.heat-code` 恒在场，aria 摘要「主位清单 / 无位置数据」两态），落点两处：球员页属性页签头部 `.attr-head`（三列 `minmax(0,1fr) auto auto`，≤760px 堆叠）与对比页 2 人态身份卡两侧（`HeatSide`；3 人态与吸顶条不出）。② **雷达统一**——`AttrRadar` 泛化为 `variant: head|big|small|mini` + `bands: tier|neutral` + `ariaHidden`（几何 head 232×156 cx116 cy78 R48 / big 170×176 R62 / small 120×104 R40 / mini 无文字无白点），对比页 1/2/3 人态与吸顶条全改调共享件，原私有 `RadarChart` / `MiniRadar` / `dataPoints` 与 `.cmp-radar-frame`/`-quartile`/`-data`/`-key` 等旧类名整块删除（样式收进共享件段）；`web/src/lib/radar.ts` 扩 `RADAR_BAND_BOUNDS`（99/80/70/60/50）、`bandFrac`、`tierColorOf`（与 `attrClass` 同阈值同色）。③ **徽章 / PlayStyle 统一**——新建 `web/src/components/BadgeCounts.tsx`（`badgeCountItems` 是「金在前 + 零值抑制」唯一出处；`icon` `🥇×2` / `text` `2金` / `chip` 底块三密度；空数组不渲染由调用方决定「—」或「不加徽章」）+ `PlaystyleBadge` 加 `compact`（表格列形态：不挂 `ps-badge`、不拉图标、金徽走 token）；`web/src/lib/club-columns.tsx` 的 `psNames` 换 `psBadgesOf`（返回 `{psid, gold}[]`，槽号 = 下标 + 1，空槽 `0` 与 core `playstyleSlotsOf` 同口径，`psid` 走 `basePlaystyleId` 归一）；色板收敛 `--badge-gold-bg/-line/-fg`、`--badge-silver-bg/-line/-fg` 六枚 token（`.badge.gold` 渲染零变化、`.ps-gold` 描边收成浅金）；球员页四调用点（卡头 / 升级方案 / 提示句 / 完成 toast）、对比页徽章数行、球员库卡片全部改调共享件（原 `planBadgeText` 删，toast 由银在前改金在前）。④ **顺带修缺陷三处**：`positionName` 空槽护栏（原 `Number(null) === 0` 而 `position.json` 的 id 0 是 GK ⇒ 空槽被错译成门将，球员页多一枚 GK 芯片、热区图凭空给 GK 上主位绿；口径与后端 `market.ts:465-467` 的 `slotNames`、`shop-ops.ts:157-161` 的 `hotZonesOf` 一致）、`.attr-*` 补 `fill`（SVG `<text>` 不吃 `color`，v6.19.0 起的轴数值套档色实际未生效）、`/api/players/:id` 的 seaComps `signFee` 对 `fee ≤ 0` 的历史成交行抛 `RangeError: 新违约金须为正数` 打成 500（读路径无护栏，写路径两处都是 `f > 0` 才调；本地 30 名球员中 5 名命中，修后 30 个详情端点全 200）。

**测试与评审**：测试计划 `docs/test-plans/v6.35.0-heatmap-radar-badge.md`（qa-test-planner 设计，留痕已回填）。验收：typecheck 三份 0 error、vitest **101 文件 / 1683 例**全绿（基线 98 / 1622，净 +3 文件 / +61 例）、build 成功（`index-C4GaOVbP.js` 631.18 kB / gzip 199.82 kB ＋ `index-0jB_-PvF.css` 74,796 B；v6.34.0 对照 628,961 B / 73,476 B，无图表库进包）、e2e **23/23**（⑤f 改探针取样数据驱动、⑯ 补 375 属性页签空态闸门 + 有存档球员头部几何、⑫ 375 零溢出含对比页）。code-review-skill 评审（审 `38e5a5c..HEAD`）：**P0 0 / P1 1**（v6.35.0 交付记录与版本号未入库，由收口 docs 枚关闭）**/ P2 4**（`.badge-count-text-*` 空钩子补 token 色规则、e2e 探针判据改与渲染同源（含 Node 侧读 ref 表——该文件被构建期打进 JS 包，浏览器 fetch 只会拿到 SPA HTML）、`club-columns.test.ts` 补 badges/ps 单元格元素级断言 3 条已修；`docs/test-plan.md` 与 `.zcodeignore` 本地草稿 1 条登记不改）**/ P3 6**（`heatStateOf` 注释、`basePlaystyleId` 复用、`clamp99` 去重 3 条已修；单人对比页 aria-label 改「六维雷达」登记、playstyle 图标目录为空登记、compact 基础名口径登记 3 条不改），另列 10 条「已核查无问题」（head 变体与旧实现逐项等价、旧类名在非测试文件零残留、`ariaHidden` 干净、CSS 无悬空无连坐、token 影响逐条对账、纯函数十边界同阈值、徽章语义四调用点金在前、`grep freeAgentFee(` 全仓无漏网、e2e 非空转、无夹带）。

**登记已知不改**：无存档球员不出数据多边形（**有意行为变化**——被替换掉的对比页私有实现无条件画退化多边形，长尾球员会出「塌成一点」的假图；e2e ⑤f 因此改数据驱动期望）、对比页中性环带（**唯一有意视觉差异**，多人对拍场合五档底色会与球员本命色抢注意力）、表格 badges 列 `text` 密度新增金/银分色（**有意视觉变化之二**；对比页被 `.cmp-badgecnt` 盖回 muted、与改前一致）、compact 基础名 vs 整徽金段带后缀名（同球员两处名称可能不一致，勿当 bug 回改）、playstyle 图标目录为空（整徽 `<img>` 404 靠 `onError` 隐藏，老问题）、`psIds` 的 `0` 上游原样透出（前端已防御跳过，上游是否归一属将来议题）。**生产迁移现状：本仓已到 `0065`**（本版零迁移）。

## v6.34.0 · 球员对比：独立对比页 + 详情页入口 + 球员库勾选（纯能力对比，2–3 人）（2026-10-05）

**已上线**（2026-10-06 发布，用户令「发布」）。提交链：`aac8985` feat(players)（详情补 influence）＋ `96bc117` feat(compare)（纯函数 compare.ts 16 例）＋ `d5a3ad7` docs(test-plans)（65 TC）＋ `1dd6e8e` refactor(web)（AttrRadar 共享件 + qk.player/usePlayerDetail）＋ `c4e3379` feat(compare)（对比页 29 例）＋ `f1e9598` feat(compare)（入口与库勾选 +11 例）＋ `7db9ff0`/`a2376ef` test(e2e)（⑤f 场景 + ⑫ 375 纳入对比页）＋ `d90bc5c` fix（评审 P0：radar 两文件漏入库补提交）＋ `64180e1` fix（键归一测试 + enabled 收紧）＋ `a1afa8e` refactor（PlaystyleBadge 提取共享件）＋ `38e5a5c` docs（收口）；**零迁移**（唯一后端增量＝详情响应补 influence）。

**发布记录（2026-10-06）**：push 前实测生产无待 apply 迁移（`npx wrangler d1 migrations list whl-club --remote` → `✅ No migrations to apply!`）⇒ 无 apply 步骤；`git push origin main`（`907c5a1..38e5a5c`，**14 个提交**，含 v6.33.1 发布记录回写）触发 CF Workers Builds 自动部署 → Version **`6df4be40-3b97-493a-82bb-7a095886fded`**（@2026-10-05T20:50:36Z，Source `Unknown (deployment)`，本地时间 2026-10-06 04:50）。回读：线上入口 `assets/index-ChUUQqk5.js` + `assets/index-hOYUad5h.css` 与本地 6.34.0 构建逐字同名（线上另存 `index-Cy7icgqc.js` 分块即本地同一批产物）、线上 JS 版本串 `6.34.0`；`/api/health`、`/api/players?limit=1`、`/api/market/listings`、`/api/clubs`（3707B）、`/api/squads`（43064B）全 200，`/api/admin/events/pool` 与 `/api/offers` 匿名 401；`GET /api/players/1` 实测出 `influence: 12.5`（本版后端增量的线上实证）。

**缘起与拍板（brainstorming 五屏收敛 + 12 条裁决链）**：用户令「球员对比功能实现」；硬需求「对比页 URL 必须含全部参与球员 id、改 id 即改对比」（`/players/compare?ids=…` 唯一事实源）；**纯能力对比**（雷达、34 属性、体型·位置·花式·逆足·惯用脚、角色、徽章·徽章数、影响力；成长与经济不算）；**2–3 人上限 3**；门将口径＝**混比统一外场六维、纯门将（2/3 人全 GK）用 GK 六轴**；桌面骨架 **A＋E＋F**（单列纵向＋宽屏双栏＋吸顶雷达条）；胜负标记 **乙**（胜方加粗、数字用球员本命色、**等值两侧都加粗**、粗体语义＝至少不落下风）；颜色 A `#8e5426`／B `#37505e`／C `#6d4aa8`（第三人 `--plum-deep`）；入口三件全量（对比页＋详情页入口＋球员库勾选）；热区图依赖热区图轮（未落地，对比页出虚线占位）。

**交付**：后端 `src/worker/routes/players.ts` 详情 handler 的 Promise.all 追加 `influenceCoefs(c.env.DB)`（:951/:976）、响应装配 `influence: influenceOf(coefs, p.ca, p.pa, p.growable === 1, p.prestige)`（:1088，与列表 :778 同源同函数、原始 ca/pa 列）；`web/src/lib/api.ts` 的 `PlayerDetail.player` 补 `influence`／`fcId`。前端：`web/src/lib/compare.ts`（`parseCompareIds` 四类计数／`colorFor`／`rowMarks`／`groupAverages`）＋`web/src/lib/radar.ts`（`GK_RADAR`／`groupAverage`／`starText`／`axesFor`／`axisValue`）＋共享件 `web/src/components/AttrRadar.tsx`、`PlaystyleBadge.tsx`＋`web/src/lib/queries.ts` 的 `qk.player`／`usePlayerDetail`（id 统一 String 归一，详情页与对比页共享缓存）＋`web/src/pages/PlayerCompare.tsx`（约 750 行：顶栏 URL chip＋编辑名单／身份卡 ×2·3／雷达区（2 人双色叠图＋左右位置热区图占位；3 人三张并排小雷达同刻度）／吸顶雷达条 F（滚过雷达吸附、页尾消失、≤840px 压 32px）／属性表 E（≥1000px 双栏 PAC/SHO/PAS｜DRI/DEF/PHY＋GKP 右栏末）／杂项（惯用脚/身高/体重/逆足/花式/影响力）／位置·角色·徽章·徽章数四行／状态机 9 态（非法/重复/超 3/404/部分失败留可重试槽/全失败）；**URL 只读不改写**）＋入口两处（详情页球员卡「⇄ 加入对比」→ `/players/compare?ids=<fc_id>`；球员库最左勾选列＋吸底收集栏（上限 3、跨筛选保留、槽位色随人走、`/players?compare=` 预勾选、n≥2 可点「对比（n）」））。

**测试与评审**：测试计划 `docs/test-plans/v6.34.0-player-compare.md`（65 TC＝P0 35／P1 27／P2 3＋24 条变异建议；留痕回填 58 通过／e2e 3／手工待真机 2／未覆盖 2＝窄屏布局细节）。验收：typecheck 三份 0 error、vitest **98 文件 / 1622 例**全绿（v6.33.1 基线 91/1538，净 +7 文件／+84 例）、build 成功（`index-ChUUQqk5.js` 628.96 kB／gzip 198.95 kB ＋ `index-hOYUad5h.css` 73.48 kB）、e2e **23/23**（新场景 ⑤f：详情入口→1/2/3 人态、降级三条提示＋超限第 4 人零请求、URL 逐字不改写、改地址栏即改对比、库勾选收集栏；⑫ 375 零溢出扫描纳入 `/players/compare`（360/375））。code-review-skill 评审：**P0 1（`radar.ts`/`radar.test.ts` 漏入库——三处 import 它，push 后 CF 全新 clone 构建必失败；已补提交 `d90bc5c`）／P1 3（键归一无自动化覆盖→补 `queries.test.ts` 3 例并锁死；⑫ 缺对比页→已补；URL-06 断言半缺→已在 ⑤f 补）／P2 6／P3 5**；微变异实做 5 条（`rowMarks` `>=`→`>` 5 红、删去重分支 3+2 红、404 丢弃改留槽 2 红、键不归一 **0 红**＝即 P1-1、`every`→`some` 1 红）全部还原。

**登记已知不改**：库 chip 槽位色与对比页按存活序重排色的差异（两页都显示姓名，已登记测试计划风险表，勿当 bug 回改）；`groupAverage` 逐键 null 按 0 计＝既有口径（`radar.test.ts:42-45` 反向锁）；窄屏布局细节与真机视觉待手工；吸顶条几何在 1440×900 下按设计不出现（探针口径）；`web/src/pages/PlayersLibrary.test.tsx:537` 既有时序竞态偶发（非本轮引入）。**生产迁移现状：本仓已到 `0065`**（本版零迁移）。

## v6.33.1 · 特例期一线队/训练营同场参赛：名册含训练营开关 + 注册校验三态 + 全员注册工件 + 全站文案改名（2026-10-05）

**已上线**（2026-10-05 发布，用户令「先发布」；提交链 `c9c5bcf` fix(web)（顺带修广告板报价弹层透明）+ `1bff080` feat（两 config 开关 + 名册含训练营 + 注册校验三态）+ `1f480b7` fix（评审修复：缓存键并入开关值 + off 档七条枚举 + 审计 issues + DeskTab 红字同步）+ `96779c8` docs(test-plans) + `dfd6e87` feat(web)（全站文案改名）+ `0cc1275` chore(scripts)（全员注册批工件）+ `907c5a1` docs 收口；**零迁移**）。**执行序（顺序未反）**：① `git push origin main`（`4e5d9f9..907c5a1`，13 枚提交含并行会话工件与球员对比 spec）触发 CF Workers Builds，约 1 分钟出 Version **`a08d7f3c-318d-427f-bee3-d858e6983f33`**（@2026-10-05T15:49:32Z）；上线回读：线上入口 `assets/index-BcjvHca1.js` HTTP 200 / 610594 字节 / sha256 `58b0023a…` 与本地构建**逐字节一致**、线上 JS 版本串 `6.33.1`、`/api/health` 三检 ok。② 生产只读预检 9 条全过（season=9 / preparing_n=1 / clubs_n=20 / roster_now=570 / trainee_contracts_now=69 / registrations 0 行 / status 全 normal / config 六键未配）③ 开 `squads_include_trainee=true` + 四键豁免（`squad_min=19` / `squad_max=32` / `trainee_max=8` / `ca_pa_limits.premier.growthPa87=7`；直写 D1 五行，回读五键全对；`registration_check_mode` 保持默认 enforce——四键豁免已让 20 队全过体检）④ 写批 `02-registrations.sql`（21 条 5 批，changes 570）+ `03-status-trainee.sql`（changes 69）⑤ verify 6 条全中：**570 = 一线队 501 + 训练营 69**、20 队逐队拆分与工件报告零差异、status 分布 normal 501 / trainee 69、stray 0 ⑥ bump KV `cache:epoch:public` `22 → 23` → 回读 `/api/squads`：**20 队 570 人 / 69 行 `squad='trainee'` / 501 一线队**，逐队人数（26+4 / 30+0 / 26+5 / 32+5 / 28+0 / 23+2 / 19+4 / 21+2 / 30+7 / 23+3 / 27+4 / 27+4 / 24+5 / 23+6 / 22+1 / 26+4 / 20+5 / 23+8 / 26+0 / 25+0）与 D1 逐队一致。

**缘起与方案（用户令）**：用户提出「tour 平台只取一线队人员，而 club 里所有球员都没分配一线队或训练营注册，而现在由于特殊情况，一线队和训练营都能参赛，如果此时注册有训练营无法参赛的风险」。核查链：注册提交写 `players.status='trainee'`（`src/worker/routes/registration.ts:366-371`）→ 赛事侧唯一取数通道 `GET /api/squads`（`src/worker/routes/squads.ts`）过滤 `p.status IN ('normal','listed')` → 球员从快照消失 → 赛事仓（`worker/lib/clubRoster.ts`）每小时 cron 把他从 `player` 表 DELETE（被外键拦下则 kept 留痕）→ 参赛资格唯一判据 `worker/lib/lineup.ts:143 validateAssign` 失败，写不进阵容。规则依据（`4.+球员、阵容及转会.md` 4.2）：「阵容注册分为一线队注册与训练营注册，所有参赛球员必须完成注册方可出战正式比赛。训练营与一线队球员无法跨队参赛」——两条注册线都可出战，「tour 只取一线队」属平台旧口径。用户拍 **T1 手动开关**（备选：直接改 SQL + TODO 注释／跨仓由赛事仓自判／零代码本期不填训练营注册），并按「先列计划」产出 `.zcode/plans/plan-trainee-play-allowance.md`。

**交付（两开关）**：config 注册表 **78 → 80**——`squads_include_trainee`（对外契约开关，默认 `'false'`；开关开时 `/api/squads` 状态集合加 `'trainee'`、每行附 `squad: 'first_team'|'trainee'`（赛事仓解析忽略未知字段，安全），缓存键**并入开关值** `` `squads:all:${includeTrainee}` ``——评审 P1-1 实测：键为常量时旧口径载荷会被写进新代际键、整 colo 伺服旧口径直至 24h TTL）+ `registration_check_mode`（白名单三态，脏值回落 `'enforce'`，只管教练侧）——enforce 照旧 422 拦截 / warn 放行但响应带 issues（前端红字保留、可提交）/ off 全隔离（提交只做归属与重复校验）。**隔离范围 = `checkSquad` 全部七条**（squad_size / gk / trainee_size / trainee_growth / ca_pa 三档 / contract / wage_cap，评审 P1-2 订正文案）；管理端 `/api/admin/compliance` 扫描**刻意不受档位影响**（永远真实体检）；注册审计 `after` 恒带 `issues` 规则名清单（warn/off 可追溯，P2-1）；`GET /club/squad` 两返回路径都带 `checkMode`，前端 DeskTab 的 off 档特例期横幅 + warn 提示条 + 红字随 props 同步（P2-3 useEffect `[squad]`）。**全员注册批工件**：`scripts/prod-20261005-s9-all-registrations/`（生成器生产只读实测 season=9、20 队 570 行 = first_team 501 + trainee 69、CPU 两队 AC米兰 25 / 曼城 28 全一线队、与计划 §2.2c 拆分差异 0；写批 = DELETE 清底 + 多行 INSERT OR IGNORE 570 行 + 69 人 `status='trainee'`；含 README runbook「先开开关再写批」铁律 + 四键豁免 + verify + 回滚 + 后效提醒；**未执行任何生产写**）。**全站文案改名**（用户令统一全改）：球队中心 → 我的球队、球队 → 球队库（16 文件含断言与注释，泛指名词不动）。**顺带修复**：广告板报价弹层缺 `.card` 类导致浮层背景透明（`MarketAdBoardPage.tsx:230` + 回归断言）。

**测试与评审**：测试计划 `docs/test-plans/v6.33.1-trainee-play-allowance.md`（qa-test-planner，32 TC + 变异清单）；typecheck 三份全清、vitest **91 文件 / 1538 例**全绿（新增 `tests/registration-modes.test.ts` 4 例 + squads 翻转回归/脏值 + ClubDetail 档位渲染 3 例 + rerender 收敛 1 例）。code-review-skill 独立评审：**P1-1 缓存键（已修，变异验证：键写回常量 ⇒ 翻转回归红）／P1-2 off 档七条枚举（已修）／P2-1 审计 issues、P2-2 后效登记、P2-3 DeskTab 状态同步、P2-4 覆盖缺口（均已修/登记）**。**已知后效（回 enforce 前必办）**：先收名单使训练营过 trainee_size / trainee_growth，否则任何提交 422；特例期训练营球员**不记场次 XP**（成长只走赛季结算固定 XP，用户拍「先观察」）；CSV 里 164 名非平台球员（布鲁日 28 / 国米 26 / 牛津联 37 / 在解约 73）用户拍**暂不处理**。**生产迁移现状：本仓已到 `0065`**（本版零迁移）。

## v6.33.0 · 转会名单公开标价：最低报价转私密 + 广告板报价入口（2026-10-05）

**已上线**（2026-10-05 发布，用户令「发布」；提交 `480a1ee` docs(spec) + `a755cc7` feat 后端 + `fb451b8` feat 前端 + `cbdd7ba` test + `4e5d9f9` docs 收口）。**执行序（顺序未反）**：① 迁移 `0065_list_price.sql` 先 `npm run db:migrate:remote` apply 生产——`Executed 3 commands in 3.03ms`，回读台账 head = `0065_list_price.sql`、`players` 的 `list_price/min_offer_price/transfer_listed/offer_auto` 四列在场、名单行 2 行全部回填（B. Mbeumo 18 / O. Marmoush 18；收口时估计 1 行，发布时刻生产名单是 2 行——多出的一条是并行发生的真实挂牌，回填语义对两行一致）；② `git push origin main` → `b9cd7a9..4e5d9f9`；③ **bump KV `cache:epoch:public` `17 → 18`**——`/api/market/transfer-board` 与球员详情走 `cachedJson`，代际键形 `${scope}:v${epoch}:${key}`（`src/lib/guard.ts:215-218`），旧形状载荷最长可存活 24h，bump 后整体失效（两页同 scope，无需逐键清）。**上线回读**：CF Workers Builds 自动部署约 1 分钟出 Version `69041242-34b7-4500-a6da-269586c0c9d3`（部署 id `4806a79d-44f1-42be-975c-fc3bbef7a074`，@2026-10-05T07:06:53Z）；线上入口与广告板分块跟本地 6.33.0 构建 **sha256 逐字节一致**（`index-Cd07juMr.js` `66619f18ecbf4e4eb2526ef13b25351c28ecb7828855545377684ad98285845a` / `index-gjLtH_Uw.css` `9915bed03968bd0e18a341cf654f2a3cf2e1b1d4853db72dba0523885646823c` / `MarketAdBoardPage-MRvBa5OE.js` `330add8ecfb92c053730ef24ee42abffdc0bd906ea2a0c46bcb9fbbf1d6b0407`），线上 JS 版本串 `6.33.0`、广告板分块含 `adb-bid-btn` /「对方标价」/「砍价」；`/api/health`、`/api/market/transfer-board`（2 行，`listPrice:18` ×2、`transferPriced:true` ×2）、`/api/players/67`、`/api/players/142`（`listPrice:18`、无 `minOfferPrice`）、`/api/players?limit=3` 全 200，且**全端点 0 处 `minOfferPrice`**；`GET /api/players/:id/offer-settings` 与 `/api/admin/brands` 匿名 401（挂载 + 守卫生效）。**生产迁移现状：本仓已到 `0065`。**

**缘起与拍板**：用户 brainstorming「转会名单的标价/底线在公开面暴露过多」。五条拍板：① **标价公开**——进转会名单必填一个全联盟可见的公开标价（区间 `[1, round2(1.5 × 违约金)]`）；② **最低报价（底线）全系统私密**——只活在服务端判定与本队 `offer-settings` 端点，公开面零下发；③ **同意线改钉标价**（`listPrice ?? minOfferPrice` 回落），达线且对方开了自动同意才直接成交；④ **低于标价但 ≥ 底线 = 砍价区间**，必走人工谈判（不自动拒也不自动成交），**低于底线恒自动拒**；⑤ 广告板卡脚加**圆形报价按钮**——点了直接发起报价（报价值预填该球员标价），不做「标价徽标」式展示。

**交付（后端）**：迁移 `src/db/migrations/0065_list_price.sql`（`ALTER TABLE players ADD COLUMN list_price REAL` + 回填 `transfer_listed = 1 AND min_offer_price IS NOT NULL` 的行；纯增量、附加列，回滚只需忽略该列）+ `tests/d1.ts` 登记；`src/core/offer-rules.ts` `autoRespondKind(listPrice, minOfferPrice, offerAuto, amount)` 先判「低于最低报价 ⇒ 自动拒」，同意线取标价有效值否则回落底线；`src/worker/offers.ts` `setOfferSettings` 新增 `listPrice`（进名单必填 / 区间校验 / 不得低于最低报价 / 退名单与非卖品随名单对称清置，`transfer_listed` 唯一写点仍是 `:918` 单条 UPDATE）与 `placeOffer` 判定接线（`p.list_price` 入 SELECT）；`src/worker/routes/offers.ts` PUT 解析 `listPrice` + **新增 `GET /api/players/:id/offer-settings`**（本队教练，五字段 `transferListed/minOfferPrice/listPrice/offerAuto/notForSale`）；`routes/market.ts` transfer-board 换列下发 `listPrice`；`routes/players.ts` 列表与详情换列下发 `listPrice`（`minOfferPrice` 键消失）；`notify.ts` 自动拒文案去底线数额。**私密面收口**：`min_offer_price` 全仓只剩私密路径，审计 `after` 只落布尔位与公开数值且无 `before` 键。

**交付（前端）**：`web/src/pages/player/SideOps.tsx` 转会设置新增「标价（m）· 公开」输入（区间提示、进名单必填、服务端快照未到禁用保存、`filledFor` ref 防保存后回填覆盖下一手草稿），最低价改标「· 仅自己可见」；`web/src/pages/Player.tsx` C 态（别队已挂牌）改显对方标价与砍价口径；`web/src/pages/market/MarketAdBoardPage.tsx` 金额格与迷你卡换源 `listPrice`（标签「标价」），BoardCard/FeaturedCard 卡脚圆形「报」按钮 + `AdBidModal` 弹层（预填标价 → `POST /api/offers` → accepted/pending/rejected 三态反馈，忙时禁关）；`web/src/pages/market/desk/OffersSection.tsx` 对 pending 卖家单加「砍价」徽标（金额 < 对方标价）。

**测试与变异**：测试计划 `docs/test-plans/v6.33.0-list-price.md`（TC-B01–B20 + 广告板/详情/弹层/e2e 探针 + §7 评审处置）。验收：typecheck 三份全清、vitest **90 文件 / 1521 例全绿**（v6.32.0 基线 90/1501，净 +20 例）、build 成功（`index-Cd07juMr.js` 609.94 kB / gzip 193.74 kB）、e2e **22/22**（⑤e 扩报价按钮与弹层探针）。变异 **M1–M7 全命中、零空转**：同意线改回 min（3 红）/ 删进名单必填标价（恰 1 红）/ transfer-board 重发 `minOfferPrice`（恰 1 红，防泄漏哨兵）/ 通知回填底线数值（恰 1 红）/ 退名单不清 `list_price`（恰 1 红）/ 删 `AdBidModal` 渲染（4 红）/ audit 回填数值（恰 1 红）。**执行中的实现裁决**：列表 `transferPriced` 由 `min_offer_price` 改由 `list_price` 派生——原派生会把「设过私密线」的事实位漏给全联盟，且「已标价」图标语义本就该钉公开标价。

**评审（code-review-skill 独立复跑）**：**P0 0 / P1 0，无阻塞项**。核过「校验先于副作用」（标价 < 最低报价的 400 排在 `db.batch` 与批量拒之前，400 时零落库）、私密面收口、`transfer_listed` 唯一写点维持「标价非空 ⇒ 名单内」不变量、缓存代际键口径。**登记不改六条**：弹层金额下限靠服务端兜底、砍价徽标只标 pending 活单、`OffersSection` 价格无单位（既有风格）、数值输入 `1.2.3` 类草稿静默成空（服务端兜底，与 v6.4.0 起同模式）、无标价行的弹层文案观感、`AdBidModal` 不做 Escape（`PromptDialog` 是全仓唯一带 Escape 的弹层）。设计 spec `docs/superpowers/specs/2026-10-05-list-price-design.md`；计划文件 `memory/plan-v6.33.0-list-price.md`。**生产迁移现状：本仓已到 `0065`**（本版已 apply 生产）。

## v6.32.0 · 转会台页签化 + 市场域信息架构重排（2026-10-05）

**状态**：**已上线**（2026-10-05 发布，用户令「修复roadmap，随后发布」；零迁移、零生产数据写。push `3306bb3..ed9503d`（7 枚）⇒ 生产 Version **`96436df1-de82-4007-bde6-ac59961078a0`** @2026-10-05T03:39:54Z；**上线回读抓到队徽真源缺陷** ⇒ 热修 push `ed9503d..b9cd7a9` ⇒ 生产 Version **`292d0884-acc2-474f-a2e3-20859fc7376a`** @2026-10-05T03:49:42Z（两次均 Source `wrangler`，CF API `curl --resolve` 直连取证；`GET /accounts` 订正记录中的 account id 笔误）。**上线回读**：`/api/health` 200、SPA `/market/desk` 200、入口 `assets/index-C9J6_5Ha.js` sha256 与本地 6.32.0 构建**逐字节一致**（版本串 `6.32.0`、「自动挂牌」在场 /「自动成交」零命中）、`GET /api/market/transfer-board` 行带 `logoKey` 且热修后与 `/api/clubs` 同源同值（巴黎圣日耳曼 = `team/1/1788576927024.png`）、worker 代码直读含 TOUR_DB 队徽合并逻辑）。push 前硬闸：typecheck 三份全清 + vitest **90 文件 / 1501 例**全绿 + build（`index-C9J6_5Ha.js` 608.69 kB / gzip 193.37 kB；CSS `index-CDCHJSke.css` 与 6.31.0 同 hash ⇒ 零 CSS 改动）。

**缘起与拍板**：用户 brainstorming「当前我的转会台页面乱，探索整治方案」。探查结论（两路 Explore）：`/market/desk` 是 v6.23.0 三域合并、v6.24.0 改名后的**三区块同屏长滚动页**（签约谈判 475 行 + 收到报价 408 行 + 我的出价 87 行全挂载），`?tab=` 只做滚动定位不是真页签；流水线说明条 + 待办速览条两块附加物；「报价被接受 ≠ 成交/意向单」文案 4 处重复、`money()` 三份实现、死类名 `.row-open`、滚动对齐机制（rAF 轮询 + wheel/touch/keydown 三重监听）约 35 行非业务代码。三问拍板：① **更大信息架构重排**（页签化 + 跨页归属去重，不只做页签）；② **页签自带计数**（删独立待办速览条）；③ **流水线说明条精简一行**。同轮用户追加令：广告板「出价达线自动成交」文案改「自动挂牌」+ 广告板球员卡左上角用 R2 队徽图。

**IA 裁决矩阵（跨页归属）**：全站成交公示 = 情报页 `/market/intel`（不动，公开公示语义）；我队转会队史 = 球队中心 `/clubs/:id?tab=transfers` 转入/转出表（不动，确立为唯一历史台账——列齐全：时间/类型/球员/对手/费用/赛季）；**转会台「已落定的谈判」表删除**（工作台只放进行中；其独有列「签约工资」随球员合同页签可查，「成约方式」放弃展示）；出价历史（per-listing，市场浮层 + 球员页 SideOps）与议价事件时间线（per-offer，OfferDesk）= **上下文视图保留**（跟上下文走，不算重复——台账唯一、上下文视图按需呈现）；我的出价台账（跨挂牌 + 资金冻结态）留 bids 页签；我发出的报价留报价页签（页签名「收到报价」改「报价」——box=out 是我送出的，旧名不副实）。

**交付（转会台页签化）**：`MarketDeskPage.tsx` 重写编排层——`.seg.dossier-tabs`（`role=radiogroup`，复用球队中心 ≤760 横滑规则，零新 CSS）+ **条件挂载**（一次只挂一个区块，未激活页签不发其区块查询）+ **页签自带计数**（谈判 = active 会话数 / 报价 = in+out 两侧 `pendingMine` 之和 / 出价 = active 出价数；与区块同 query 键，TanStack 缓存复用，首屏请求数不比改造前多）；删待办速览条与滚动对齐机制；`?tab=` 语义全保留（`nego|offers|bids` + `mine` alias 不改写 URL + 非法值回落 nego 也不改写——照 `ClubDetail.tsx:92-102` 口径），SideOps `?tab=offers&box=in` 深链与 `/offers`、`/negotiations` 换址不受影响。流水线说明条精简一行徽标链，「报价被接受 ≠ 成交/意向单」机制讲解收进报价区块 hint（**唯一讲解点**，静态守卫禁止页面级再出现）。区块内清理：`NegotiationsSection` 删「已落定的谈判」表 + `SOURCE_LABEL/SOURCE_BADGE` 常量 + 判空改按 `active.length === 0`（只剩 settled 会话的教练也看到引导）+ 谈判规则展示常量具名（`MAX_NEGO_ROUNDS=3` / `TRAINEE_WAGE=0.75` / `TRAINEE_RELEASE_FEE=5`）；`OffersSection` money 收口 + 删死类名 `.row-open` + 标题改「报价」；`useMyNegotiations` 收编 `lib/queries.ts`（`qk.myNegotiations`，消费方仅页面计数 + 谈判区块）。

**交付（广告板顺带）**：`MarketAdBoardPage.tsx` 说明行「出价达线自动成交」→「出价达线自动挂牌」（与 v6.29.0 意向单语义对齐：同意≠成交、先挂牌）；`GET /api/market/transfer-board`（`src/worker/routes/market.ts`）在 `cachedJson` 计算体内按本页名单 `club_id` 去 **TOUR_DB `team.logo_key`** 点查合并下发 `logoKey`（`TransferBoardRow` 类型同步；对 tour 库只读、每缓存填充一次小查询，照 `/api/clubs` 同口径——**首发版误读本平台 `clubs.logo_key` 休眠列被上线回读抓出、热修订正**，见踩坑）；`BoardCard`（22px）/`FeaturedCard`（40px）左上角 `TeamLogo` 接 `logoKey` → R2 实图（`/api/media/*`），无徽回队名哈希色块；缓存 TTL 内旧载荷缺字段同样回退（优雅降级）。teaser 迷你卡不加徽（无徽位设计，用户指令指向广告板页球员卡）。

**测试与变异**：测试计划 `docs/test-plans/v6.32.0-market-desk-tabs.md`（qa-test-planner：TC-TAB 11 / TC-CLEAN 5 / TC-DATA 2 / TC-E2E 5 / TC-MB 2 + 变异 M1–M8）。新增 `MarketDeskPage.test.tsx` 9 例（默认页签 / 条件挂载 / 计数含「两侧之和」不变量——夹具 out `pendingMine=2` 才可分辨，e2e 夹具 out=0 分不出 / mine alias / 非法 tab / 门禁 / 请求形状不扩大）。变异 **M1–M8 全命中**：M1 删条件挂载 4 红、M2 删 mine alias 2 红（web + 静态 ternary 锁）、M3 计数漏 out 2 红、M4 goTab 去早退恰 1 红、M5 去计数 3 红、M6 计数混入 settled 1 红、M7 前端不传 logoKey 1 红、M8 后端不下发 logo_key **首轮空转**（前端测试全程 mock api.ts，后端映射不可观测）⇒ 按「将来最可能的重构方式」在 `tests/ad-board.test.ts` 行字段用例补 `logoKey` 双侧断言后命中。**M4 教训**：`location.search` 断言对「同址重复 setParams」天然免疫——用 `useLocation().key` 集合（大小 = 导航次数 + 1）才能击穿。静态闸门：`mobile-baseline` 表格基线 NegotiationsSection 2 → 1（全树 48 → 47）、结构守卫改页签口径（新增 dossier-tabs 在场 / 待办速览退役 / 机制句唯一讲解点 / 历史表删除四条反向守卫）；e2e ⑤c 整体重写（页签计数 2/1/1、条件挂载、深链改挂载判据——页签化后无滚动几何）、死辅助 `secTop` 删除。

**验收**：typecheck 三份全清、vitest **90 文件 / 1501 例**全绿（开工基线 89/1491，净 +1 文件 / +10 例 = 新页面测试 9 + 广告板队徽 1）、build 成功（`index-CnFbuqoy.js` 608.69 kB / gzip 193.37 kB）、e2e **22/22**（评审修复后重建复跑；⑫ `/market/desk` 360/375 零溢出）。

**code-review（code-review-skill）**：P0 0 / **P1 1 已修**（删历史表后 settled-only 教练见空区块——判空 `sessions.length === 0` 改 `active.length === 0` + 文案改「现在没有进行中的谈判」）/ nit 2 已修（smoke 死函数 `secTop`、`BoardPlayer` 接口补 `logoKey` 声明）。**登记已知不改**：① 页面计数与区块同键在 `staleTime=0` 下 refetchOnMount 会重发一次（v6.23.0 以来既有语义，非缓存复制，测试锁的是「请求形状不扩大」）；② 广告板缓存 TTL（1h）内旧载荷无 `logoKey` → 前端回哈希色块，TTL 后自愈；③ MarketDeskPage 注释以「成约」措辞指代机制句（避开静态守卫字面量的有意为之，守卫注释已写明）；④ teaser 迷你卡不加队徽。

**踩坑**：① 静态守卫用 `not.toContain` 锁「文案/区块已删」时，**实现文件自己的头注释会踩雷**（MarketDeskPage 注释含「待办速览」、NegotiationsSection 注释含「已落定的谈判」各自踩一次）——守卫与本轮注释措辞已互相避开，后续加同类守卫先 grep 注释；② M8 空转证明「前端 mock 测试罩不住后端字段映射」，下发字段必须在后端端点测试里断言形状；③ `git checkout -- <file>` 还原变异会连带抹掉该文件全部未提交改动（本轮 market.ts 被抹后按记录重落三处）——**变异还原用 Edit 逆向，不用 git checkout**；④ **队徽真源教训（上线回读抓获）**：本平台 `clubs.logo_key` 是无人写的休眠列（生产全 NULL），全站展示口径实际来自 TOUR_DB `team.logo_key`（`routes/clubs.ts:95-105` 注释明写）——接「队徽 / R2 键」类字段前先对照 `/api/clubs` 现网值与代码里的真源声明，别照抄表结构；⑤ 本轮 wrangler 对 api.cloudflare.com 间歇性 `ENOTFOUND`（Node 侧 DNS，`nslookup` 正常）⇒ CF REST 用 `curl --resolve api.cloudflare.com:443:<nslookup IP>` 直连即过；记录中的 account id `…a01ccec` 系笔误（真值 `…a01cec`，以 `GET /accounts` 为准）。



## v6.31.0 · 转会广告板：转会名单球员一览 + 着重度预留（2026-10-05）

**状态**：**已上线**（2026-10-05 发布，用户令「发布」；**迁移 `0064_ad_board.sql`**——发布顺序硬约束执行到位：先 `npm run db:migrate:remote` apply **@2026-10-05T02:08Z**（5 commands / 107.87ms；回读四件套全过 = `players.transfer_listed_at` 列在场（`pragma_table_info` 计数 1）/ `player_promotions` 表在场且 **0 行**（写路径本版不实现）/ `idx_players_transfer_listed` 在场且 SQL 与迁移逐字一致（`CREATE INDEX idx_players_transfer_listed ON players(id) WHERE transfer_listed = 1`）与 `idx_player_promotions_active` 在场 / `d1_migrations` 台账 head = `0064_ad_board.sql`（前两行 0063/0062）；生产转会名单存量 1 人且 `transfer_listed_at` 全 NULL（历史不回填的既定口径））再 push `dc36971..3306bb3`（10 枚 = 本版 spec 1 + A/B/C/D 四枚 + 增补四枚 + 既存 v6.30.0 回写 1）触发 CF 自动部署 ⇒ 生产 Version **`366b2439-51e3-4e46-9d6b-7e51082ded1c`** @2026-10-05T02:09:07.039901Z；上线回读：`/api/health` 三检 ok（d1/tour_db/kv）、入口 `assets/index-CNaikSfR.js`（sha256 `87ece5e5cce8908235762ad1f0929e5c148e80ee7b20ed3f5c5d233b5c94e089`，608517 B）/ CSS `assets/index-CDCHJSke.css`（sha256 `037c245f4092c11c89f5f33a5bc929e943259f4369ab6b5b70a2317c1d78db66`，63810 B）/ 懒加载 `assets/MarketAdBoardPage-DqAVvjIt.js`（sha256 `2124274231a280dad044b5fc18173b6db638c94dbc4951a67bfb9614c61e5c2e`）与本地 `web/dist` **逐字节一致**、worker 代码直读（CF API `workers/scripts/whl-club/content/v2`，1586323 B）含 **`market-transfer-board:${limit}`（旧键形 `${limit}:${bucket}` **0 处**，P1-2 机制修复确已上线）**、`shuffleWithSeed` ×3 / `transferBoardBucket` ×3 / `TRANSFER_BOARD_ROTATE_MS` ×2、公开端点 `GET /api/market/transfer-board` 200（`total=1`、18 字段、样本 `Bryan Mbeumo` id 67 emphasis 0 `minOfferPrice` 18）/ SPA `/market/board`·`/market`·`/players`·`/clubs` 全 200、需登录端点一律 401（`/api/admin/overview`·`/api/admin/clubs`·`/api/admin/config`·`/api/admin/shop/orders`·`/api/admin/m0`·`/api/admin/market/pause-bids`）、**生产真实浏览器探针（Playwright + 系统 Chrome，临时脚本不入库）10/10**：板页说明文案逐字一致 / 1 张普通卡（`Bryan Mbeumo` · 最低报价 18.00 m）/ 「换一批」按规则隐藏（普通档 < 2）/ `/market` teaser 在场 + 文案逐字「各队公开挂出的转会名单。」+ 入口 `查看全部 1 人 →` → `/market/board` + 1 张迷你卡 / 375 宽零横向溢出（scrollWidth 360 / client 375）/ 零未捕获前端错误）。**生产数据现实（如实登记）**：转会名单只有 1 人 ⇒ 广告板只 1 张卡、「换一批」不渲染、置顶带整条不渲染；`player_promotions` 0 行 ⇒ 着重度恒为普通档，三档五杠杆要等「列入转会名单时的有偿选项」付费写路径落地才有真实数据。 本版**零跨仓**、无 tour 侧改动。验收数字：`npm run typecheck` 三份全清、`npx vitest run` **89 文件 / 1482 例**全绿（v6.30.0 基线 87/1452，净 +2 文件 / +30 例）、`npm run build` 成功 3.86s（唯一警告仍是既有入口 chunk > 500 kB）、`npm run test:e2e` **22/22**（新增 ⑤e 场景；⑫ 375×812 零溢出扫描 **29 条路由**含 `/market/board`）。实现分工：子代理 A 后端（迁移 + 打戳 + 端点 + `tests/ad-board.test.ts` + `tests/offers.test.ts` 扩）、子代理 B 前端（类型 + 查询 + `fmtAgo` + 页面 + teaser + 导航 + 路由 + `.adb-*` CSS + 前端测试）、子代理 C 测试计划（qa-test-planner 出 40 TC + M1–M24），主代理负责 e2e 与 mobile-baseline 门禁、三处覆盖缺口补齐、变异验证、全量验收、code-review、docs 收口与提交。

**缘起与拍板**：用户 brainstorming「增加一个页面用于展示各队列入转会名单的球员（类似广告板），预留不同着重度的展示接口」。四问答复：① 展示范围 = **只收转会名单**（`players.transfer_listed = 1`）——各队「欢迎来谈」的名单，与既有「在售市场」（listings 挂牌竞价）互补；② 着重度 = 为「**列入转会名单时的有偿选项**」预留的接口（付费购买流程本版不实现，只留数据模型与渲染）；③ 页面位置 = 转会中心新增项但**插入位置不在最末**，且在 `/market` 的转会区**之上**加一张小卡片，兼作广告板入口；④ 价格口径 = 名单内球员的**最低报价公开**（新端点下发数值）。追加要求「展示方式预留上也可以增加例如加粗等的醒目方式」⇒ 着重度落成**三档五杠杆**（可扩展的视觉杠杆表，不是单一手段）。视觉定稿走 brainstorming 视觉伴侣（四屏样张，用户四选）：结构 = **顶部置顶带 + 卡栅格**；置顶区 = **纵向堆叠**（几条通栏就几行，3 个 ≈ 290px 最省高度）；小卡片 = **三张迷你卡**（形态 2）；命名由「转会板」改为「**广告板**」，teaser 说明只留「各队公开挂出的转会名单。」。

**交付（A/B/C/D 四块）**：

**A 块（数据模型，迁移 `0064_ad_board.sql`）**：`ALTER TABLE players ADD COLUMN transfer_listed_at TEXT`（进名单首戳；重复保存保留原戳；退出名单置 NULL；**历史存量不回填**，NULL 当「最旧」排）＋ 表 `player_promotions`（`id INTEGER PRIMARY KEY AUTOINCREMENT / player_id / club_id / tier / cost REAL NOT NULL DEFAULT 0 / ref_type / ref_id / starts_at / ends_at / created_at`；语义「有效 = `ends_at > now`、读取取最高档同档最晚、tier 只存 1/2」；`cost`/`ref_type`/`ref_id` 为付费流程预留，**本版只有读路径**）＋ 部分索引 `idx_players_transfer_listed ON players(id) WHERE transfer_listed = 1` ＋ `idx_player_promotions_active (player_id, ends_at)`；头注释含列语义与回滚（`DROP TABLE player_promotions; DROP INDEX idx_players_transfer_listed;`）；`tests/d1.ts` 的 `MIGRATION_FILES`（**显式数组**）追加 `'0064_ad_board.sql'`。**打戳**：`src/worker/offers.ts` 的 `setOfferSettings` 单条 UPDATE 加 `transfer_listed_at = CASE WHEN ? = 1 THEN COALESCE(transfer_listed_at, strftime('%Y-%m-%dT%H:%M:%fZ','now')) ELSE NULL END`，第 5 个绑定值与 `transfer_listed` 同值（**复用入参、不新增形参**，bind 由 6 项变 7 项），守卫 / 审计 / `wasNotForSale` 逐字未动。

**B 块（端点 `GET /api/market/transfer-board`，`src/worker/routes/market.ts`）**：公开端点，`assertPublicRate(c,'market')` + `cachedJson`（**缓存键含 limit**，TTL 走 `ttlForScope('market', …)` = 1h；写路径 `/api/players` 前缀自动 purge 全部公开 scope ⇒ 改报价设置后立即新鲜，TTL 只是自愈上限）。SQL 单查：`LEFT JOIN clubs`（队名）+ `LEFT JOIN contracts ct ON ct.player_id = p.id AND ct.is_active = 1`（违约金只看**现行**合同）+ 子查询 `ROW_NUMBER() OVER (PARTITION BY player_id ORDER BY tier DESC, ends_at DESC, id DESC)` 且 `WHERE ends_at > now`（取**现行最高档**推广，同档取最晚到期，过期不算）+ `COUNT(*) OVER () AS total_count`（total 与 limit 解耦）+ `WHERE p.transfer_listed = 1` + `ORDER BY 着重度 DESC → transfer_listed_at IS NULL → transfer_listed_at DESC → id DESC`；`tier` 越界按 0（不是钳到 2）。limit 解析：非整数 / ≤0 / 空串 / 缺省一律回落 200，上限 200（**全部走绑定参数**，不拼串）。行 19 字段：`id/fcId/uid/name/positions/age/ca/pa/marker/prestige/badgesSilver/badgesGold/clubId/clubName/minOfferPrice/releaseFee/listedAt/emphasis/emphasisUntil`（`positions` 由 `p.position` + `json_extract(game_attrs,'$.PosID1..4')` 经 `POSITION_BY_ID` 去重去空，**NULL 槽位不当 GK**；`minOfferPrice` **数值公开**、`transferPriced` 布尔；`releaseFee` 无现行合同为 null）。

**C 块（前端与视觉）**：新公开懒加载路由 `/market/board`（`web/src/App.tsx`，无登录闸）→ `web/src/pages/market/MarketAdBoardPage.tsx`：h1「转会市场 · 广告板」+ `<MarketNav />` + 说明行 + 单面板 `.card.adb-panel`（加载「正在翻广告板…」/ 空态「现在没有球队挂出转会名单。」+「球员被列入转会名单后就会出现在这里。」**且不渲染图例与置顶带** / 非空：置顶带 `.adb-band`（`.adb-band-lab`「置顶」+ `.adb-band-note`「N 个 · 付费位，按到期时间排」，**两段 DOM**；无置顶整条连标题一起消失）→ `.adb-feature` 内 `.adb-fcard.emph-2` 通栏（TeamLogo 40）→ `.adb-grid`（emphasis 0/1 卡）→ 截断提示 → `<TransferStatusLegend />`）。`web/src/pages/market/shared.tsx` 的 `MarketNav` 五项 → **六项**：「广告板」`to="/market/board"` 插在「在售市场」之后（在售市场 / **广告板** / 海捞 / 激活 / 我的转会台 / 市场情报）。`web/src/pages/market/MarketBoardPage.tsx` 在 `<MarketNav />` 与转会区 `section.card` 之间挂 `AdBoardTeaser`（`useTransferBoard(3)`；h3「广告板」+ `.badge.gray`「N 人在名单」+「查看全部 N 人 →」+ 说明 + 三张 `.adb-mini` 迷你卡；**players 空即整块不渲染**，不留空卡）。`web/src/lib/datetime.ts` 新增 `fmtAgo`（今天 / 昨天 / N 天前；缺失或不可解析回「—」；未来时刻当「今天」；**按显示时区的日历日算差**，复用内部 `parts` 缓存，页面不得自算相对时间）并挂进 `TimeFmt.ago`；`web/src/lib/queries.ts` 加 `qk.transferBoard(limit)` + `useTransferBoard(limit = 200)`（`staleTime 60s`、`retry: false`）；`web/src/styles.css` 新增 ⑨ 区块 `.adb-*`（**三档五杠杆**：`.emph-1` 金左轨 + 名字 800 + `.badge.orange`「推荐」；`.emph-2` 金边 + 淡金渐变底 + 名字 17px/800 + `.badge.gold`「置顶」；≤820/≤640 折叠 + `prefers-reduced-motion`；**不引新色**，淡金底取既有 `.badge.gold` 的 `#f5e8cf`）。

**D 块（测试与门禁）**：`tests/ad-board.test.ts`（9 例：名单口径与不外泄 / 排序三键 `[6,7,2,8,1,5,3]` / 着重度现行最高档与同档最晚与过期与越界 / limit 五态与上限 205 / 行字段 19 键 / 缓存生效且键含 limit / 写路径后立即清缓存）、`tests/offers.test.ts` 打戳 3 例（首戳 / 保戳含反例 / 清戳含反例）、`web/src/pages/market/MarketAdBoardPage.test.tsx`（14 例）、`web/src/lib/datetime.test.tsx` fmtAgo 4 例、`tests/mobile-baseline.test.ts`（`TSX_BASELINE` 52 → **77** 重设——旧值停在 v6.24.0、`>=` 语义下早已失效；MarketNav 六项；TC-SWP-05 改按 `@media` 块花括号配平取正文，不再 `lastIndexOf` 尾切）、`scripts/e2e/smoke.mjs`（⑤c 导航断言六项 + ⑫ 路由清单加 `/market/board` + **新增 ⑤e 场景**：板页置顶带两段标题 / 截断 / 图例 / 栅格不含置顶人 / teaser 三张迷你卡与 `compareDocumentPosition` 位置断言 / 空数据双态）。

**测试与变异**：测试计划 `docs/test-plans/v6.31.0-ad-board.md`（166 行：§0 落地口径与偏差 18 行、§2 **40 TC**（A 端点 14 / B 打戳 4 / C 页 10 / D teaser 6 / E 导航与既有闸 6）、§3 **M1–M24**、§4 回归与验收命令 + 发布闸、§5 风险 18 行）。变异实跑（临时脚本，不入库）**21 条：20 条变红且红的都是对应断言**——M1 保戳 1 failed/31、M2 清戳 1/31、M3 打戳开关 3/31、M4 绑定串位 3/40、M5 排序首键 4/9、M6 过期推广 5/9、M7 同档取最早 5/9、M8 越界钳 2/9、M9 名单过滤 5/9、M10 limit 上限 1/9、M12 total 解耦 4/9、M13 失效合同 1/9、M14 NULL 槽位当 GK 1/9、M16 缓存键 1/9、M17 写路径 purge 1/9、M18 置顶带守卫 1/14、M19 teaser 空数据 1/14、M24 推荐角标降级 1/14、M20 导航顺序 1/21、M22 fmtAgo 阈值 3/13；**M11 证明为等价变异**（删 `raw.trim() !== ''`：`Number('')` 已是 0，被 `parsed > 0` 拒掉；17 类输入实测零差异）⇒ 与 M15（`p.transfer_listed_at IS NULL` 在 SQLite 里 NULL 默认最小、DESC 下本就在最后）同列为等价；**M21/M23**（`.adb-fcard` 加 `min-width` / 删 ≤640 `:nth-child(3)` 隐藏）只能靠 e2e 375 视口验，本轮由 ⑫ 全路由零溢出扫描兜底。

**code-review 结论**：**P0 0 / P1 0**。正面核查：全部用户输入走绑定参数（limit 先解析成整数再进缓存键，不拼串）；公开面只多出**用户拍板**的 `minOfferPrice` 数值与两个布尔位，`transfer_listed_at` 只以 `listedAt` 形式出现；缓存键含 limit、写路径 purge 有独立用例锁住；页与 teaser 的**错误 / 空 / 加载三态都不崩**（`data?.players ?? []`，端点 500 时 `/market` 仍正常渲染——本机实测过这一路）；相对时间单点化在 `datetime.ts`（守 `tests/datetime-display.test.ts` 的不变量）；图标走 `aria-label`/`title` + 表下图例，迷你卡整张是链接（键盘可达）；迁移纯增量、回滚写进头注释、`MIGRATION_FILES` 同步。**登记不改（写进本文档留痕）**：① emphasis 措辞「钳 0..2」二义，实现取「**越界按 0**」；② teaser 的「N 人在名单」取 `total`（与「查看全部 N 人」同源）；③ 置顶带标题是两段 DOM（e2e 禁单串匹配，按 `.adb-band-note` 断言）；④ `POSITION_BY_ID` 实际在 `src/core/fc26.ts`（计划写 `shop.ts`），槽位读 `json_extract(game_attrs,'$.PosID1..4')`；⑤ `.adb-*` 有一处字面量 `#f5e8cf` 复刻 `.badge.gold` 底色（CSS 无该 token，属「不加新色」的取舍）；⑥ ≤640 只显示 2 张迷你卡靠 CSS `:nth-child(3)` 隐藏，jsdom 验不了（弱闸，靠 e2e 375）；⑦ `player_promotions` 生产为空（本版无写路径）⇒ 着重度渲染只有夹具与单测覆盖，付费流程上线前线上恒为 0 档；⑧ `min_offer_price` 历史 NULL 需容错（端点已容）；⑨ 板页一次最多 200 行、无筛选/分页（超限只提示「共 N 人…展示前 M 人」，按 spec 有意）；⑩ `?limit=2.5` 按非法回落默认（小数口径未定，登记）。

**踩坑**：① **本机本地 D1 的迁移台账欠账**——`.wrangler/state` 的 `d1_migrations` 只记到 `0058`（且 0024/0025/0026 三条名字缺 `.sql` 后缀），`npm run db:migrate:local` 会尝试从 0001 重放并报 `table players already exists`（v6.4.0 bullet 已记过同源现象）；本轮用 `npx wrangler d1 execute whl-club --local --file=src/db/migrations/00XX.sql` 逐文件补 `0059–0064` 并手工补记台账行，才让 e2e 有有效 schema——**本地库欠账与生产无关，生产迁移以 `db:migrate:remote` 为准**。② 这条欠账是被 e2e 逮出来的：新 teaser 在 `/market` 会真打 `/api/market/transfer-board`，而 ⑪「无未捕获前端错误」场景抓到 `500 GET …/transfer-board?limit=3` ⇒ **给既有页面加真实请求时，e2e 的未捕获错误场景就是第一道门禁**（先补本地迁移再跑 e2e）。③ `TSX_BASELINE` 停在 52（实测 77）说明这类「只增不减的下界」长期不维护就形同虚设，本轮重设并在注释写明理由。④ `mobile-baseline` 的 TC-SWP-05 原先用 `lastIndexOf('(max-width: 640px)')` 切尾取块，文件末尾一旦新增 ≤640 块就把 coach-sticky 误判成「不在 640 域内」——改成按花括号配平取每个 `@media` 块正文后，既不受新增块位置影响，也不放过「规则漏到全局（桌面也粘）」的真回归。⑤ 变异脚本要按「锚点唯一」硬校验：`offers.ts` 里 `input.transferListed ? 1 : 0` 出现两次，锚点必须带下一行 `input.playerId,` 才唯一（否则会改错位置、得出假绿）。

**增补（同日收口）· 普通档轮换 + 手动「换一批」**：用户追问「列入转会名单但没有有偿提升优先级的，每次展示顺序随机？」⇒ 答复「**1，也支持用户手动按键变换顺序**」。① 服务端 **5 分钟时间桶轮换**：新纯函数模块 `src/core/ad-board.ts`（`TRANSFER_BOARD_ROTATE_MS = 5 * 60_000` / `transferBoardBucket(nowMs) = Math.floor(nowMs / ROTATE_MS)` / `shuffleWithSeed(rows, seed)` = mulberry32 驱动的 Fisher–Yates、返回新数组不改入参）；**种子化的理由**（写进文件头注释）：同一份缓存值会被多个 isolate / colo 读到，它们必须算出同一排列，否则同一时刻不同 isolate 顺序不一致（用户刷新一下顺序就变）。② **洗牌放在 `cachedJson` 之后、缓存键只有 limit**（`` `market-transfer-board:${limit}` ``）—— 桶号若进键，本端点重读会从 `86400÷1h = 24` 抬到 `86400÷5min = 288` 次/天/形状/colo（**12 倍**，code-review P1-2 判为读量预算违规；仓库预算模型 `src/lib/cache-policy.ts:5-7`，`roster` 即为此拉长 TTL 的先例），出缓存后按 `emphasis !== 0` / `=== 0` 分流并**只洗普通档** `[...paid, ...shuffleWithSeed(unpinned, transferBoardBucket(Date.now()))]`（缓存值不可原地改，必须新建数组）——付费档保持 SQL 序，付费位相对位置与「按到期时间排」语义不受轮换影响；SQL 尾键 `id DESC` 仍是洗牌的**输入序**（同桶内跨 isolate 输入一致）。③ 页面说明行改 flex 行 + `.adb-shuffle` 胶囊按钮「换一批」（`ShuffleIcon` 手绘线稿，仅当普通档 ≥ 2 时渲染），点击用 `Math.random()` **本地**重排普通档（最多 8 次取第一个与当前不同的排列、兜底 `reverse()`；不打端点、不动付费档），状态 `manualIds` 只存 id 序列、守卫「长度相等 ∧ id 集包含」不成立即回落服务端桶序（名单增减 / 重挂载 / 重取数都回落）。**测试**：`tests/ad-board.test.ts` 9 → **14 例**（`freezeNow` 冻结 `Date.parse('2026-10-05T00:00:00.000Z')` ⇒ 桶 **5970528**、`+ROTATE-1` 同桶、`+ROTATE` → **5970529**；普通档 SQL 序 `[2,8,1,5,3]` ⇒ 桶 5970528 洗成 `[2,1,3,5,8]`、5970529 → `[8,5,3,2,1]`、5970530 → `[8,5,1,2,3]`；付费档 `[[6,2],[7,1]]` 免疫）、`web/src/pages/market/MarketAdBoardPage.test.tsx` 14 → **18 例**（按钮缺失 / 点击必换序 / 集合不变 / 付费仍首 / **名单变短回落** / **名单变长回落**）、e2e ⑤e 扩夹具（第 4 行普通档姆巴佩 + route 按 `?limit=` 切片 + 栅格 2→3 + 「展示前 4 人」+ 换序断言）。**验收**：typecheck 三份清、vitest **89 文件 / 1491 例**全绿（本增量 +9 = 后端 5 + 前端 4）、build 成功 9.95s、e2e **22/22**；变异 **M25–M35 共 11 条全红**（不洗牌 5 红 / 连付费档一起洗 7 红 / **桶号进缓存键 1 红（P1-2 回归哨兵）** / 不种子化 6 红 / 桶长改 `60_000` 6 红 / `reshuffle` 空转 1 红 / 按钮守卫放宽 1 红 / SQL 尾键改 `ASC` 5 红 / 点击只回落 2 红 / 守卫去长度项 1 红 / 种子写死常量 5 红）；**M34 首轮是等价变异**（只测「名单变短」时 id 集检查已覆盖该分支）⇒ 补「名单变长」用例 TC-ADB-69 后判红，教训写进测试计划 §7.3 末。测试计划 §7 已按实跑改写（TC-ADB-56–69 + M25–M35 表 + §7.5 执行结果回填 + **§7.6 code-review 处置**：P0 0 / P1 2 / P2 5，P1-2 改机制（洗牌出缓存 + 键退回 `:${limit}`）并重跑 M25–M35；P2-1「轮换只换顺序不换成员」、P2-2 `reshuffle` 闭包语义、P2-5 未跟踪杂物登记不改；P1-1/P2-3/P2-4 已修）；spec 增补 **§3.3 排序与轮换口径**（§0 裁决第 10 条）。版本仍为 **6.31.0**（同一未发布版本内的增补）。



## v6.30.0 · 球队中心页签化 + 三类施工开窗闸 + 两表列集重定（2026-10-04）

**状态**：**已上线**（2026-10-04 发布，用户令「发布」；**零迁移**——本版不碰 `src/db/migrations/`。发布顺序硬约束执行到位：先 apply 并行流 `0063` **@2026-10-04T14:55:43Z**（16 commands / 18.07ms；回读 head = `0063_offers_intent.sql`、`offers.season`/`window_seq` 放开可空、`fund_holds_offer_guard` 触发器与 5 个索引在场、`offers`/`offer_events` 两表 0 行不变）再 push `03b0513..dc36971`（13 枚 = 本版四枚 + 并行流 v6.29.0 六枚 + 既存 v6.28.0 三枚 docs）触发 CF 自动部署 ⇒ 生产 Version **`b4face69-61fd-4bce-bf5b-b1880552014a`** @2026-10-04T14:57:00.774Z；上线回读：`/api/health` 三检 ok、入口 `assets/index-KVVKruya.js`（sha256 `ebf398e17240fbad938e817dc21d520e3edafce42b0a5afa8a383550245b90fa`）/ CSS `index-DSXwwKYB.css`（sha256 `cd5cfbcfd1ed1132e8df9cee0919dbc82510378a9ca5a1c55b6d277420a3e467`）/ 懒加载 `ShopPage-bcm43L85.js`（sha256 `9bc07ad385a9711d3c2a9439998e3ff672959729db6cec3bb2a674cbe72fe181`，含施工关窗文案「转会窗口没开，开窗后才能施工」）与本地 `web/dist` **逐字节一致**、线上版本串 `6.30.0`、线上 CSS 含 `.transfer-status`、worker 代码直读（CF API `workers/scripts/whl-club/content/v2`）含 `no_window` ×14 / `transferPriced` / `transfer_listed` / `not_for_sale` / `min_offer_price` / `markerOf`、SPA `/admin`·`/clubs/1`·`/shop`·`/admin/clubs/cpu-convert` 全 200、需登录端点一律 `401 {"error":"未登录"}`、公开 `GET /api/players` 列表行已带 `transferListed`/`notForSale`/`transferPriced`（Haaland 三 false 实测））。同工作区并行流 v6.29.0「关窗期报价与意向单 + 消费提交开窗闸」随同一次 push 上线，两版共用 `409 no_window` 口径但分枚提交互不夹带（消费工单闸归 v6.29.0，施工三闸归本版；其发布记录由该会话回写）。验收：typecheck 三份全清、vitest **87 文件 / 1452 例**全绿（v6.29.0 基线 85/1419，本版净 +2 文件 / +33 例）、build 成功 3.99s、e2e **21/21**（含 ⑨ 球队页三视口逐页签、⑮ 粘性几何、⑫ 375 宽零溢出 28 路由）。判级 **minor**（新增用户可见能力 + 三类施工收紧，零迁移零跨仓）。测试计划 `docs/test-plans/v6.30.0-club-center-rework.md`；计划文件 `.zcode/plans/plan-sess_e80273fa-61e7-4369-9503-8cd281e5166e.md`。

**缘起与拍板**：用户 brainstorming「探索球队中心页面信息整理，现在平铺页面太长」+ 中途追加「顺便修复：球场扩建和升级设施需要开窗才能做」。**四问答复**：① 改动范围 = 自家球队中心优先；② 组织方式 = 页签式（Tab + `?tab=` 深链）；③ 内容取舍 = **可以更激进地删减**（除合并重复项外允许砍/降级低价值区块，但清单要逐条列出让用户确认）；④ 设备 = 桌面与 375 都要好用。**施工闸**（用户答「1，但冠名和档期是关窗才能做」）：按「三项都要求开窗」落地；后半句与代码相反（`src/worker/venue-ops.ts:225-238` 档期、`src/worker/market-ops.ts:466-472` 新签冠名、`src/worker/naming-ops.ts:187/245` 续退约**都是开窗才能做**，本仓既有口径是「操作在开窗、结算在关窗」）⇒ 本版不改冠名/档期行为，仅登记该口径。**列集三轮问答**：阵容名单固定列 = 标记/号码/UID/姓名/年龄/位置/CA/PA/违约金/工资/转会状态；注册名单 = 去掉转会状态、**加分配且必须在最左**；「其他可选」= 真做可选列开关；**转会状态用图标**（四选一后用户选定「手绘 SVG 线稿」，并追加「价签改为欧元图标」）；总身价一格**保留**（用户否决改青训人数）。

**交付（A 段：球队中心页签化）**：`web/src/pages/ClubDetail.tsx` 544 → 156 行 = 页头（`.club-detail-head`）+ 页签壳（`.seg.dossier-tabs` `role=radiogroup aria-label="球队页签"`）；`OWN_TABS=['desk','squad','transfers','results','venue']` / `GUEST_TABS=['squad','transfers','results']`；`const tab = (visibleTabs as string[]).includes(tabRaw ?? '') ? tabRaw : visibleTabs[0]`（非法值/无权页签**回落且不改写 URL**）；`goTab` 同值早退 + `new URLSearchParams(prev)` 保其它参数（`?cols=`/`?regcols=` 不被冲掉）；自家状态行 `.club-head-numbers`（资金余额/一线队人数/当前窗口，吃已挂的 `useMyClubOverview()`）。新建 `web/src/pages/club/{parts,SquadTab,TransfersTab,ResultsTab,VenueTab,DeskTab}.tsx`（共享小件 `money`/`num1`/`seasons`/`BandChart`/`Histogram`/`ShareBar`/`HeroStat`/`DetailLine`/`TransferTable`/`FormRow`），**删除 `web/src/pages/club/CoachPanel.tsx`（813 行）**——注册名单/续约解约/随机事件/主场档案/战报逐字搬入 DeskTab/VenueTab（`refreshSquad` 与四条 invalidate 键逐字不变）。**按需加载**：常驻只 detail/standing/me-club，`qk.squad`/`useClubRoster`/`useHomeMatches`/`qk.clubEvents` 全部住进各页签组件（自家首屏 4–5 个请求 vs 改造前恒定 7 个）。删减清单：① 消费中心入口大卡 → 主场页签一行 `去消费中心经营设施 →`；② `.card.club-head` 三格卡 → 并进页头状态行；③ 位置分布档内细位明细 → `.club-position-line` 一行文字（删 `.club-position-list`/`.club-position-detail`）；④ 作废（总身价保留）；⑦ 近期事件表默认折叠 `<details>`；⑧ 保留年龄直方图/CA 堆叠/效力年限图/联赛排名/近期战绩/禁令 banner/页头徽章/名单 >100「查看更多」。375 页签条横滑复用既有 `.dossier-tabs` ≤760 规则（全局选择器，无需新 CSS）。

**交付（B 段：三类施工开窗闸）**：`src/worker/stadium-ops.ts:8` import `getOpenWindow`；`expandStadium:117-119` / `upgradeStadiumTier:189` / `upgradeFacilityLevel:255` 三闸位置 = 全部参数与状态校验之后、`payAndRefund` 之前（注释写明「参数/状态非法仍先报 400」），错误码 `no_window`、文案「转会窗口没开，现在不能扩建球场 / 升级球场档位 / 升级设施」；`GET /api/club/stadium/build-info`（`src/worker/routes/clubs.ts:1057-1066`）加 `const win = await getOpenWindow(c.env.DB)` → `open: win !== null`（路由层不再重复判定）；前端 `web/src/pages/shop/venueCards.tsx`：`CLOSED_BUILD_HINT`、`windowOpen = info.open`、卡内 hint + 扩建/升档/五类子设施按钮 `disabled` 与 `title`（关窗提示优先于「未开放/容量不足」）。

**交付（C 段：两表列集重定 + 转会状态图标）**：`web/src/lib/club-columns.tsx`（新）= `SQUAD_FIXED_COLS`（11）/ `REG_FIXED_COLS`（分配最左 + 11）/ `CLUB_OPTIONAL_COLS`（`COL_DEFS` 去 `wage`/`releaseFee` = 16 项）/ `CLUB_COL_ITEMS`/`clubColDef`/`SQUAD_COLS_KEY='cols'`/`REG_COLS_KEY='regcols'`/`parseClubColsParam`（池外键与 `attr:` 一律忽略、全滤光回落 null）/ `clubVisibleCols(raw, sortKey?)`（排序键自动显列）/ `toggleClubCol`/`transferStatusOf`（非卖品 > `status==='listed'` > 转会名单 > 已标价）/ `renderClubCol`（自球员库逐字搬入 + 空值守卫）；`web/src/components/StatusIcons.tsx`（新）= `GavelIcon`/`ListIcon`/`EuroIcon`/`LockIcon`（viewBox 24、16×16、`aria-hidden`、`fill:none stroke:currentColor strokeWidth:2`，风格照顶栏钟表·信封）+ `TRANSFER_STATUS_ICON/LABEL/LEGEND/GLOSSARY` + `TransferStatusCell`（只出图标，全称走 `title`/`aria-label`）+ `TransferStatusLegend`（表下一行图例，窄屏无 hover 的兜底）；`web/src/pages/PlayersLibrary.tsx` 改为 import + re-export 共享渲染器（**列集与行为零变化**）。后端：`src/worker/routes/players.ts:673/782-784` 列表行补 `transferListed`/`notForSale`/`transferPriced`（**`min_offer_price` 数值绝不下发**）；`src/worker/routes/registration.ts` 的 `GET /api/club/squad` 补可选列字段（`uid`/`baseCa`/`marker`（`markerOf(base_ca ?? ca, pa, growable, ca)`，与详情页逐字同口径）/`prestige`/`foot`/`growthTier`/`agentTier`/`badgesSilver|Gold`/`source`/`serviceSeasons`/`protected`/`psIds`（15 槽保槽）；**不加转会三字段**——注册名单没有转会状态列）。窄屏粘性列：阵容表 `table-sticky-2:has(tbody td.marker-cell)` ≤760 钉「标记+号码+姓名」（`--stky-c1/--stky-c2: 3.7em`，第 4 列 `left: calc(c1+c2)`），注册表 `table.coach-sticky:has(tbody td:nth-child(1) .seg)` ≤640 钉「分配+姓名」（`--coach-sticky-c1: 10.5em`，第 2 列改 `static`），主场战报表不受影响。

**测试与变异**：测试计划 `docs/test-plans/v6.30.0-club-center-rework.md`（A 13 / B 8 / C 12 共 33 TC + 回归套件 + 风险表）；**变异 M1–M18 十八条全命中**（M1–M3 删三闸 → 关窗负控三条；M4 `open` 恒 true；M5 前端去 `!windowOpen`；M6 页签访问守卫去掉；M7 默认页签写死 squad（4 条红）；M8 `?tab=` 非法不回落；M9 工作台常挂（按需加载两条红）；M10 固定列漏进可选池；M11 `?cols=` 坏值不回落；M12 状态优先级错；M13 图标映射错；M14 单元格混文字；M15 分配列不在最左；M16 丢 `transferPriced`；M17 图例行丢失；M18 排序不自动显列）。新增/改写用例：`web/src/pages/ClubDetail.test.tsx` 40 例（页签壳/五页签/按需加载/列开关/图标与图例）、`web/src/lib/club-columns.test.ts` 19 例、`web/src/components/StatusIcons.test.tsx` 10 例、`tests/stadium-ops.test.ts` 新增「开窗闸（v6.30.0）」5 例（三条关窗负控 + 参数非法仍 400 + 开窗正控）、`web/src/pages/shop/venueCards.test.tsx` 3 例、`tests/players-library.test.ts` +3 例、`tests/mobile-baseline.test.ts` 新增「两张表粘性列位平移」静态例。

**code-review 结论**：P0 0 / P1 0；**登记已知不改**：① `.seg[role=radiogroup]` 的子项是裸 `button`（无 `role=radio`/`aria-checked`）——全站既有形态（`web/src/pages/Player.tsx:486-492` 卷宗页签、`web/src/pages/market/desk/MarketDeskPage.tsx:130-145` 待办速览同形），本版沿用；② 施工三闸是 check-then-act（与 `src/worker/bypass.ts`/`src/worker/venue-ops.ts` 既有窗闸同形），窗口在毫秒级间隙关闭会让单个动作漏过，接受；③ `GET /api/players` 是公开端点，三个转会布尔位随列表行公开（**数值 `min_offer_price` 不下发**，且市场页本就公开挂牌信息），属有意取舍；④ 375 粘性几何**无 e2e 像素级覆盖**（⑮ 只断 computed `position`，且本地非教练会话会 warn 降级）⇒ 已用 Playwright 探针实测（`page.setContent` 内联 styles.css、375×812）：注册表第 1 列实宽 147px = 10.5em 恰好等于 `.seg-mini` 三钮 123px + td 内边距 24px、姓名列 `left: 147px` 严丝合缝，阵容表 51.8+51.8 = 103.6px 对齐，同 class 的主场战报表仍 63px/4.5em 未被 `:has()` 波及。

**踩坑**：① `web/src/pages/club/CoachPanel.tsx` 删除后，5 处陈旧注释（`web/src/styles.css:3529`/`:3853`、`scripts/e2e/smoke.mjs:1609`/`:1881`、`tests/datetime-display.test.ts:4`）同步改指 DeskTab/VenueTab；② 静态闸 `tests/mobile-baseline.test.ts` 的 `TABLES_BY_FILE_MIN`/`TC-SWP-05`/`TC-STK` 都按文件名与 class 计数，拆文件必须同步平移（`ClubDetail` 2 / `CoachPanel` 3 → `parts` 1 / `SquadTab` 1 / `DeskTab` 2 / `VenueTab` 1，合计不变）；③ e2e ⑨ 原按 `.club-block h3` 三组名断言，页签化后同一时刻只有一组在场 ⇒ 改成「逐页签点开再断言」，⑮/⑱ 也要先点对应页签；④ `:has()` 认表是两张表粘性列平移的关键（同一 class 在别处复用），覆盖规则必须限定到能唯一识别该表的 DOM 特征（`.marker-cell` / 首列 `.seg`）。

## v6.29.0 · 关窗期报价与意向单 + 消费提交开窗闸（2026-10-04）

**状态**：**本地收口待发布**（2026-10-04 收口；迁移 `0063` 生产未 apply——发布顺序硬约束 = 先 `npm run db:migrate:remote` 再 push，push 即 CF 自动部署）。同工作区并行流「球队中心页签化 + 三类施工开窗闸」经用户裁决另立 **v6.30.0**，两版共用 `409 no_window` 口径但分枚提交、互不夹带：本版只落消费工单闸，施工三闸（`src/worker/stadium-ops.ts:117/189/255`）与球队中心页签化归 v6.30.0。验收：typecheck 三份全清、vitest **85 文件 / 1419 例**全绿（含并行流用例；本版净增：offer-intents 15 / offers 改写 2 / window-machine +1 / shop-orders +5 / OffersSection 6）；判级 **minor**（新增用户可见能力 + 本仓迁移 `0063`、零跨仓）。测试计划 `docs/test-plans/v6.29.0-offer-intent-shop-gate.md`；计划文件 `memory/plan-v6.29.0-consumption-gate-offer-intent.md`。

**缘起与拍板**：用户令「消费项目也是开窗才能做，同时未开窗时开放报价，如果成交挂为意向单，开窗时提醒双方。」**范围裁决**（AskUserQuestion 三问）：① 消费与转会两块都改；② 意向单开窗后**只提醒、卖方手动确认**——不自动推进、不直接过户，卖方开窗后手动再点一次同意才生成挂牌，买方随时可撤、卖方开窗后可放弃；③ 消费闸含设施升级一并闸（五类商品 + 设施升级；档期 / 冠名照旧；已提交待审工单照常审）。

**设计要点（主会话两处自加口子，用户未否决）**：a) **一球员一意向单**——`enterIntent` 带 `NOT EXISTS` 原子闸 + 挂牌端点同码拦下（否则同一球员可能挂出两张意向单，开窗后双确认会互相踩）；b) **卖方确认前也能放弃**（否则窗口未开时卖方被单方面锁死，只能等买方撤回）。

**交付（后端）**：`src/worker/offers.ts`——`placeOffer`（`:117`）/ `counterOffer`（`:252`）删窗闸、`acceptOffer`（`:563`）按窗态分流（开窗 → `fulfillAcceptedOffer`；关窗 → `enterIntent`（`:524`）落 `status='intent'`）、`expireStaleOffers`（`:628-691`）删「窗关即过期」条件；`src/worker/routes/offers.ts`（accept 复用同一入口：关窗态 intent 的卖方确认、买方撤回）、`src/worker/routes/market.ts:240`（挂牌前的意向单闸 → 409 `intent_exists`）、`src/worker/notify.ts`（4 个模板）、`src/worker/window-machine.ts:206-224`（开窗批提交成功后双方排队提醒，各自 try/catch 吞异常）、`src/worker/routes/shop.ts:97`（消费开窗闸）。迁移 `src/db/migrations/0063_offers_intent.sql`。错误码：`intent_exists` / `intent_seller_only` / `no_window`（统一体 `{ error, code }`，`src/worker/index.ts:93-101` 序列化）。

**交付（前端）**：`web/src/pages/market/desk/OffersSection.tsx`（徽标「意向单·等开窗」、谈判桌动作按角色分派）、`OffersSection.test.tsx`（6 例 jsdom + mock `lib/api`）、`MarketDeskPage.tsx`（`OFFER_STATUS_FILTERS` 加 `intent` + `intentsMine`）、`web/src/pages/player/SideOps.tsx:696`（报价按钮关窗不再置灰）、`web/src/pages/shop/ShopPage.tsx`、`web/src/lib/api.ts`（`OfferStatus` 加 `'intent'` + `intentsMine`）。

**测试与变异**：`tests/offer-intents.test.ts`（新，15 例 = 关窗期同意落意向单 3 / 一球员一意向单 3 / 卖方确认 3 / 两种了结与自动收口 5 / 清单 1）、`tests/shop-orders.test.ts:626-677`（TC-D01–D05：关窗 409 不扣费不落单不写台账 / 无窗口行同 409 / 开窗 201 / 存量 pending 仍可审拒 / GET 与管理端代录不受限）、`tests/window-machine.test.ts:139`（开窗提醒）、`tests/offers.test.ts` 改写两例（窗关不再过期 pending；球员状态变化 / 已有挂牌过期）、`OffersSection.test.tsx`。变异 V1–V10 逐条座实（`placeOffer` 恢复窗闸 / 关窗分支写死 season / `enterIntent` 删通知 / 删 `NOT EXISTS` 唯一闸 / 删卖方角色 409 / 关窗分支改回落挂牌 / `openWindow` 删提醒 / `expireStaleOffers` 只留 pending / 消费闸 `if (false)` / 前端徽标与动作还原），红的都是对应断言。

**登记已知不改**：① 前端不吃本地窗态预置灰（靠后端 409 + toast；窗态可能中途翻转，服务端为准）；② `SideOps` 入口徽标仍只数 `pendingMine`（意向单入口统一在转会桌「我收到的」页签）；③ 消费闸在路由层而施工闸在 ops 层（口径一致、落点由各自模块结构决定）；④ `MIGRATION_FILES` 校验改为版本无关，不再锁死具体末位迁移。

**踩坑**：① `tests/weather-forecast.test.ts` 的 TC-MIG-03 原本锁「末位 = 0062」，加 0063 必红 ⇒ 改写成读 `src/db/migrations` 目录按名排序取最新一枚、与 `tests/d1.ts` 源码里最后登记的迁移名比对（删掉登记即变红，已验证咬得住）；② 关窗期达线自动同意若沿用开窗分支会写出 `season`/`window_seq` 为 NULL 的挂牌 ⇒ 关窗分支必须先于 auto_accept 判定（变异 ⑥ 座实）；③ 与并行流同工作区并发编辑 ⇒ 收口只写本版文档节，`package.json` 版本号先后由用户裁决（本版 6.29.0、并行流 6.30.0）。

## v6.28.0 · 影响力体系：级别系数 + 死忠每场演化（2026-10-04）

**状态**：**已上线**（2026-10-04 发布记录，用户令「1发布2执行 3皇马奖励分是0」；发布顺序硬约束执行到位：**先 `npm run db:migrate:remote` apply 迁移 `0062` @11:21:42Z 再 push**——回读列 `REAL NOT NULL DEFAULT 0` + 16 行 `fans_window_start = fans`）。**发布**：push `2736413..03b0513`（6 提交，含 v6.27.0 发布记录枚 `d1b7fcc`）⇒ 本仓 Version **`7ecb15a1-a8f6-4b16-974c-f810bed52370`** @2026-10-04T11:22:42.102Z（deployment `22d383f5-07d1-4632-973e-57067c911612`；CF API `workers/scripts/whl-club/deployments` 取证）。**上线回读**：`/api/health` 三检 ok；入口 `assets/index-C_-lc4t5.js`（含版本串 `6.28.0`）、CSS `index-d1JcVntj.css`（含 `.admin-nav-group-title`）、懒加载块 `AdminLayout-DlR4_BEm.js` / `OverviewPage-DC5o3RDb.js` 的 sha256 与本地 `web/dist` **逐字节一致**；线上 worker 代码（CF API `/accounts/{acc}/workers/scripts/whl-club/content/v2`，`/content` 报 `method_not_allowed`）含 `influence_tier_coefs` ×3 / `fans_window_start` ×5 / `fans_grow_rate_per_match` ×3；`/admin`、`/admin/shop` 200；`/api/admin/overview|clubs|config` 未认证 401「未登录」。验收：typecheck 三份全清、vitest **82 文件 / 1369 例**全绿（v6.27.0 基线 78/1331，净 +4 文件 / +38 例）、build 成功 3.62s（唯一警告既有 chunk > 500 kB）、e2e **21/21**（⑫ 375 宽零溢出扫描 28 条路由，含 `/admin/clubs/cpu-convert` 360/375）；变异 **M1–M17 十九条全命中**（M9 含 a/c/d 三变体；红在对应断言）。判级 **minor**（新增用户可见能力；本仓有迁移 `0062`、无跨仓改动）。**C 段生产数据批已执行**（见交付 C 段）。**实现分工**：后端 A+B / 前端 D+E / 数据批 C / 测试计划四个 subagent 并行（文件面不相交），主会话集成验收 + 评审 + 修复（用户指令「可分工给子代理」）。计划文件 `memory/plan-v6.28.0-influence-system.md`。

**缘起与拍板**：用户令「`plan-v6.28.0-influence-system.md` 开工」。目标 = 影响力从「加法常量」变成**会随级别与比赛滚动**的体系：总影响力 = **(队壳 + 阵容) × 级别系数 + 奖励分**，死忠每场即时演化。**主会话两处裁决（偏离计划，已写进子代理 brief）**：① **有意偏离计划的「零迁移」**——新增 `src/db/migrations/0062_stadiums_fans_window_start.sql`（`stadiums` 加列 `fans_window_start REAL NOT NULL DEFAULT 0` + `UPDATE stadiums SET fans_window_start = fans`，头注释含列语义与回滚）。理由：每场演化即时改写 `stadiums.fans` 后，关窗批**无法再反推窗初值**，而冠名对赌的 `fansGrowth`（`src/worker/naming-ops.ts:328-343` 的 `bet_fans` 判定）需要「本窗死忠增长率」；计划假设的 `window_fans_log` 表在本仓不存在（全仓 39 张表无此表）。生产零冠名合同 ⇒ 该耦合休眠，但不可留隐患。② **`fan_mood` 按窗一次**（窗级事件信号），位置在关窗批「演化之后」，不随每场演化重复（防放大）。其余拍板：级别系数一律走 `deriveClubTier`/`deriveClubLeagues` 报名派生（**不读** `clubs.league_tier` 休眠列），未定级/未报名 → 1.0；`teamInfluence` 第三参必填；每场演化与上座/收入同批原子；`summary.fansClubs` 仍只数变化 ≥ 0.5 的队（既有测试依赖）。

**生产勘查（只读，CF REST + `curl --resolve`）**：`clubs` 20 行 = 16 支人类队 + 4 支 CPU 队（`league_tier` 全 NULL）；`stadiums` 16 行（CPU 队无球场行）、`shell_influence`/`bonus_points` 全 0、`fans` 除 4 队（11:1764 / 21:1782 / 45:1836 / 73:1872，来自导入工件 `scripts/revenue-import/stadium-import-prod.sql` 原文）外均 1800；定级赛事（`season_tournaments` season 9）：tournament 1 = `league_premier` 12 队、tournament 2 = `league_second` 8 队 ⇒ **与用户图值的级别 1 / 级别 2 逐队一致**，运行时 `deriveClubTier` 自动给出 1.2 / 1.0；`season_windows` 仅 1 行（season 9 / window 1 / **closed**）、`match_attendance` **78 行**（S9 W1，16 队每队 4–6 主场）、`ledger_entries` 210 行 / `ledger_accounts` 16 行 / `club_facilities` 80 行；`naming_contracts`、`event_occurrences`、`venue_bookings` **全为空表** ⇒ 重演范围可控（78 场、无冠名/事件/档期交错）。

**交付（A 段 公式）**：`src/core/config.ts` 新键 `influence_tier_coefs`（默认 `JSON.stringify({premier:1.2,second:1.0})`，注册表 75 → 78 项，不入 `CONFIG_SECRET_KEYS`）；`src/worker/home.ts:141-149` `teamInfluence(stadium, playerSum, tierCoef) = (shell_influence + playerSum) * tierCoef + bonus_points`（第三参必填）、`:150-153` `influenceTierCoef(coefs, tier)`（`tier=null`/缺键/非有限数 → 1，**显式 0 保留 0**）、`:156` `INFLUENCE_TIER_COEF_DEFAULTS`、`:159-166` `loadInfluenceTierCoefs(db)` 逐档兜底（`config.getJson` 坏 JSON 回出厂值，永不抛）；上座钩子 `influenceCoefs` 一次取 + `tierCache()` 请求内复用、主客队各一次 `deriveClubTier`，`homeInfluence` **同时喂** demand 的 `opp` 与死忠目标（同源）；关窗批走 `deriveClubLeagues(env, season, clubIds, tourMap)` 批量派生。消费点同步：`src/worker/routes/clubs.ts:706/727`（`/me/club` 主场档案，`influence` 加 `tierCoef`）、`src/worker/routes/admin/clubs.ts:295`（管理端球场卡）、`:408`（cpu-convert 预览）、`:510`（seed-ops 写 fans）——全部同一套系数（**seed-ops 不拿表单 `leagueTier` 当系数**，CPU 队未报名 → 1.0，预览与写入必然一致）。

**交付（B 段 死忠每场演化 + 关窗兜底）**：`src/worker/home.ts` 钩子④（`matchAttendanceStatements`）里每场演化一次：`perMatchGrow`/`perMatchDrop` 走新 config 键 `fans_grow_rate_per_match`/`fans_drop_rate_per_match`（默认 `'0.2'` = 窗系数 0.5 × 0.4），`evolveFans(...)` 加第 8 参 `opts:{growRate?,dropRate?}={}`（**内核公式一字不动**）；`fans` UPDATE 与上座 INSERT / 收入 ledger **同一 `statements` 数组**（同批原子），幂等闸仍是 `match_attendance` 主键（重放同场 statements 为空）；每场 fansBuff 只在有 active 冠名时多查（`naming_contracts` → `brand_pool.tier` → `loadTierProfiles` 的 `fansBuff`），**不消费 fan_mood**。关窗批（`windowHomeStatements`）：`played > 0 ? s.fans : evolveFans(...)`（**有主场场次的队不再演化**，现值即窗末值）+ `fan_mood` 在演化之后一次 + **每队无条件** `UPDATE stadiums SET fans = ?, fans_window_start = ?, updated_at = ...`（档位表缺档的队只推进快照）；对赌 `fansStart = s.fans_window_start > 0 ? s.fans_window_start : s.fans`。迁移 `0062_stadiums_fans_window_start.sql`（列语义：本窗开始时的 fans；默认 0 = 无窗初快照，关窗批按「现值当窗初」；回滚 `ALTER TABLE stadiums DROP COLUMN fans_window_start;`）；`tests/d1.ts` 的 `MIGRATION_FILES` 是**显式清单**（非字典序扫描）⇒ 已登记 `0062`。

**交付（C 段 生产数据批，已执行）**：`scripts/prod-20261004-influence-recalc/`——`README.md`（口径 / 前置顺序 / 四步命令与 flags / 回滚 / 授权状态 / 图值 / 已知近似）、`engine.mjs`（纯函数重演引擎，逐因子镜像运行期口径，含 `replayMatch` / `replayBalanceChain` / `advanceFans` / `windowCloseFans`）、`values.json`（20 队图值；14 / 112172 奖励分空按 0；**皇马 `243` 由用户补值为 0**，`bonus_source: "given"`）、`recalc.mjs`（子命令 `snapshot`/`plan`/`apply`/`verify`；apply 默认只打印，`--yes` 才先备份到 `backup/<ts>/` 再逐文件 `npx wrangler d1 execute whl-club --remote`，`applied.marker` 防重需 `--force`）+ 产物 `snapshot.json`/`plan.json`/`report.md`/`sql/`（01 stadiums、02 上座+收入 78 条、03 流水金额 78 条、04 余额链 105 条、05 账户 16 条、99-rollback 320 条）+ `applied.marker`（`backup/` 为本地工件，同目录 `.gitignore` 排除）；交叉验证闸 `tests/influence-recalc-engine.test.ts`（19 例：常量镜像 / 纯函数矩阵 / 钩子④落库值对拍 5 场景 / **链式推进**（逐场喂 `nextFans`，与运行期两场实算逐值一致 + 定值初值反证）/ 账本链重放（幂等 + 不取整锁 `0.1+0.2 !== 0.3`））。**执行记录（2026-10-04）**：`snapshot` 11:24:08Z（只读）→ `plan` 11:24:12Z（**19/19 断言 PASS**，图值待补 0 条）→ `apply --yes` **11:26:03.237Z**（先全量备份 `backup/2026-10-04T11-25-23-869Z/` + 落 marker，**293 条语句 / 5 文件**全部 `success: true`）→ `verify` **9/9 PASS**（账户余额=末条 `balance_after`、210 行全链累加一致、非比赛收入 132 行金额不变、行数/主键集合不变、上座 ≤ 容量、三表与 plan 逐项一致）。口径 `--initials=default`（初值一律 1800）：fans 28800 → **52024.14349594394**、上座 699921 → **972885**、比赛日收入 104.96 → **145.96**、账本总额 919.16 → **960.16**（+41.00）；14 场需求 ≥ 容量走 `sell_out_fill`（无超容量越界）；仅 2 场略低于旧值（旧值当时抽到 fill ≈ 0.999、重演取区间中点 0.992，预期内）；生产 210 条流水**无任何 maintenance 行**、96 场 RC 中 18 场是 CPU 主场（无球场行 ⇒ 钩子跳过、无收入行）不在重演范围。**独立通道回读**（CF REST `POST /accounts/{acc}/d1/database/{db}/query`，与 wrangler 不同路径）：stadiums 16 行 / fans 合计 **52024.143496** / `fans_window_start` 同值 / 壳合计 779.27 / 奖励分合计 516；`match_attendance` 78 行 / 上座 **972885** / 收入 **145.96**；`ledger_entries` 210 行、`ledger_accounts` 余额合计 **960.16** = 流水金额合计；**逐队核对** 16 队的壳/奖励分与图值逐字相等、`fans` 与 `plan.json` 的 `finalFans` 逐位相等、4 支 CPU 队无 stadium 行。回滚：`sql/99-rollback.sql`（320 条逐行还原，含新列 `fans_window_start`）或 `backup/`。**执行后 purge 公开读缓存**：本批经 `wrangler d1 execute` 直写 D1、绕过 worker 写路径 ⇒ `purgePublicCaches`（`src/lib/guard.ts:139`）不会自动跑，而公开缓存的新鲜度靠写路径 purge、TTL 只是自愈上限（`fixtures` 1h / `clubs` 24h，`src/lib/cache-policy.ts:15-25`；`/api/fixtures` 会下发 `attendance`）⇒ 把 KV 代际键 `cache:epoch:public` 由 **6 → 7**（CF REST `PUT …/storage/kv/namespaces/{SESSION_KV}/values/cache:epoch:public`，与任一管理端写操作同效，只导致重读）。**purge 后线上端到端对拍**（公开读路径，浏览器 UA；CF 对 `python-urllib` 类 UA 返 403）：`GET /api/fixtures?tournament_id={1,2,3}&round=1..7` 共取到 **78 场**有上座场次（= `match_attendance` 全量），逐场与 `plan.json` 的 `matchPlans[].after.attendance` 对拍 **一致 78 / 不一致 0 / 不在 plan 内 0** ⇒ 新数据确已由线上 worker 经公开缓存路径原样下发。

**交付（D 段 管理端导航 / E 段 总览）**：`web/src/pages/admin/AdminLayout.tsx:19-50` `NAV_GROUPS` 四域（总览不套组标题 / 赛事运营〔赛季、事件〕/ 球队与名册〔俱乐部、球员、成长录入、导入〕/ 转会与经营〔转会、品牌池、消费工单、财政〕/ 系统〔系统〕）+ `NAV_ITEMS = NAV_GROUPS.flatMap(...)` 派生平铺表、`:224-239` Fragment 渲染组标题、`:42` `/admin/shop` label 改「消费工单」（**12 项 `to=` 全不变**）；`web/src/styles.css:2706-2718` 新增 `.admin-nav-group-title`（沿用深可可底纸色低透明度 + 顶部细分隔线，不引新色）；`web/src/pages/admin/AdminShopPage.tsx:86` 标题改「消费工单」。E 段：`src/worker/routes/admin/overview.ts:27-29/44-64` 两条 COUNT 并入同一 module 级 cache——待审消费工单 `shop_orders.status='pending'`（与 `AdminShopPage.tsx:36` 默认筛选、`src/worker/routes/admin/shop.ts:33` 同口径）、待选事件 `status='pending' AND event_type='choice'`（单一真源 `src/worker/event-ops.ts:1612/1144`，即发型残留 pending 不计，负控用例已加）；`web/src/lib/api.ts:528/530` 两字段；`web/src/pages/admin/OverviewPage.tsx:26-27` 两卡（**实为 6 → 8 张**，计划写的「5 → 7」是旧数，v6.27.0 已加 CPU 队卡）。

**评审修复（唯一 P1，已修）**：两处影响力构成文案仍是旧加法「球员 X + 队壳 Y + 奖励分 Z」，与 A 段新公式在系数 ≠ 1 时对不上（如壳 40 + 球员 0 + 奖励 5 → 显示 45 而实际 premier 53）⇒ `src/worker/routes/clubs.ts:706/727` 与 `src/worker/routes/admin/clubs.ts:295` 的 `influence` 补 `tierCoef`（多行对象化）、`web/src/lib/api.ts:111/120` 类型同步、新建 `web/src/lib/influence.ts`（`influenceCoefText(coef)`：非有限数 → `'1'`，否则 `String(Number(coef.toFixed(2)))` 去浮点尾巴）+ `web/src/lib/influence.test.ts`（4 例含静态契约扫描）、`web/src/pages/club/CoachPanel.tsx:158-163` 与 `web/src/pages/admin/ClubsPage.tsx:300` 文案改「（球员 A + 队壳 B）× 级别系数 C + 奖励分 D」。

**测试与变异**：测试计划 `docs/test-plans/v6.28.0-influence-system.md`（qa-test-planner：A 块 TC-IN-01..10、B 块 TC-FA-01..11、C 块 TC-DB-01..10、D 块 TC-NAV-01..06、E 块 TC-OV-01..05 共 **42 TC**；变异清单 M1–M15 + 回归套件 + 发布闸 + 风险表）。主会话按清单扩到 **M1–M17** 逐条变异（临时脚本逐条「备份 → 锚点替换弄坏 → 定向 vitest → 还原」，锚点用 region 切段限定在目标端点/函数内防误伤同形代码）：M1 去级别系数 7 红、M2 未定级回 1.2 4 红、M3 关窗删「有主场跳过」闸 2 红、M4 每场演化不落账 6 红、M5 去幂等闸 1 红、M6 `fans_window_start` 不推进 2 红、M7 对赌不读窗初快照 1 红、M8 seed-ops 拿表单级别当系数 1 红（**首轮未逮住** ⇒ 补断言：premier 用例加 `fans == diehardTarget(...)` 与预览一致，补齐真实覆盖缺口）、M9a/M9c/M9d fan_mood 丢/顺序错/放大 各 1 红（首轮未逮住是我跑错定向文件，真正覆盖在 `tests/event-ops.test.ts:1208+`）、M10 侧栏漏项 / M11 侧栏改路由 各 1 红、M12 待审工单计数放宽 / M15 待选事件去掉 `event_type='choice'` 各 1 红、M13 链式重演初值取错 2 红、M14 收入重记不重放 `balance_after` 1 红、M16 主场档案不下发 `tierCoef` 1 红、M17 前端构成文案回退旧加法 1 红——**十九条全命中且红的都是对应断言**。

**code-review 结论**（code-review-skill 加载 + 逐点核对）：P0 0 / **P1 1 已修**（构成文案）/ P2-P3 登记。🎉 正面核查：`config.getJson` 坏 JSON 回出厂值 ⇒ `loadInfluenceTierCoefs` 永不抛；全仓**无 `SELECT * FROM stadiums`**（读点全是显式列）⇒ 新列 `fans_window_start` 不外泄到任何 API 响应；`SystemPage.tsx:30-34` 参数页直接渲染注册表行 ⇒ 三个新 config 键自动可编辑（超管），无需前端改动。**登记已知不改**：① 每场演化「读 `stadiums.fans` → 写」同队两场并发会 last-write-wins——核实全仓无并行路径（`src/worker/results.ts:401-419` `autoConfirmResults` 是 `for … await` 串行、cron 走 `src/worker/index.ts:186`、人工确认走 `src/worker/routes/admin/seasons.ts:182` 单场），生产人工逐场点头，风险可忽略；② `overview` 60s isolate 缓存使管理端写操作后计数最多 60s 陈旧（`resetOverviewCache` 只供测试），与冻结/建队既有口径一致；③ `clubs.league_tier` 休眠列 ⇒ seed-ops 的级别 UPDATE 是回落通道 + 管理端可见字段；④ seed-ops 故意不设 is_cpu 守卫；⑤ 关窗批对 fans 未变化的队也写 UPDATE（推进窗初快照的必然副产物）。

**踩坑**：① 每场演化一旦落库，关窗批就**再也拿不到窗初值**——这就是必须加 `fans_window_start` 的原因，也是本版唯一迁移；② `verifyTeamSyncSignature` 之外的第二类坑：新 config 键的**默认值必须与运行期同源**（`0.2` = 窗系数 × 0.4，硬编码 0.2 会让改窗系数的配置不生效）——子代理已按「per-match 键独立」实现，变异 M1/M2 用同源锁（改 premier=2 → 上座与 fans 同时变）守住；③ 变异首轮 M8/M9 未逮住暴露两类问题：**测试覆盖缺口**（seed-ops 的 premier 用例只断言 `league_tier` 落库、不断言 fans；既有 fans 断言用例用 `leagueTier: 'second'`，系数 1.0 = 派生 null 的 1.0 天然免疫）与**跑错定向文件**——都已闭合。

## v6.27.0 · CPU 队接管向导：管理端五步把 CPU 队转人类队（2026-10-04）

**状态**：**已上线**（2026-10-04 发布记录，用户令「都发布」；**发布顺序硬约束执行到位：tour 仓先 apply 迁移再部署 worker**——`npx wrangler d1 migrations apply whl --remote` 应用 `0025_audit_actor_nullable.sql` **@2026-10-04T04:42:14Z**（7 commands；回读：`d1_migrations` 已记该行、`audit_log` **783 行不变**、`actor_user_id` `notnull=0`、`idx_audit_log_target`/`idx_audit_log_action` 两索引重建在），随后 push `65602ff..ecfbecd`（2 提交）触发 CF 自动部署 ⇒ tour 生产 Version **`b909e20b-ff8b-4e78-8423-c5165f63e60e`** @2026-10-04T04:43:42.739Z；本仓零迁移随其后，push `ea0e113..2736413`（4 提交，含 v6.26.1 发布记录枚 `2a3cfd8`）⇒ 本仓生产 Version **`41f3aa1a-4f35-420a-931b-0e417f5fc955`** @2026-10-04T04:45:41.680Z（两仓 Version 均经 CF API `workers/scripts/{whl-club,tour}/deployments` 回读，tour 侧 `wrangler deployments status` 结果一致）。**上线回读全过**：本仓 `/api/health` = `{"ok":true,"checks":{"d1":"ok","tour_db":"ok","kv":"ok"}}`；四端点未认证一律 401「未登录」（`/api/admin/clubs/:id/cpu-convert|rename-tour|rename-local|seed-ops`，**真实路径是 `/clubs/:id/xxx` 形态，不是 `/clubs/cpu-convert?id=`**）；SPA `/admin/clubs/cpu-convert` 200；线上入口 `index-BPW6B9hZ.js` 版本串 `6.27.0`、其引用的 `CpuConvertPage-OohiuJ3X.js`（11888 B）200；tour `POST /api/internal/team-rename` 无签名 403 `bad_signature`（验签生效、`TEAM_SYNC_SECRET` 已配）。**迁移 0025 与 worker 部署的先后已在生产验证**：端点上线前无签名请求是 404，上线后立刻变 403，审计写入通道（`actor_user_id` 可空）先于代码就位。验收：typecheck 三份全清、vitest **78 文件 / 1331 例**全绿（v6.26.1 基线 75/1298，净 +3 文件 / +33 例）、build 成功 3.56s、e2e **21/21**（⑫ 375 宽零溢出扫描 28 条路由含 `/admin/clubs/cpu-convert`，360/375）；变异 M1–M10 十处全命中（红在对应断言）。判级 **minor**（新增用户可见能力，向后兼容；本仓零迁移）。**实现分工**：tour 仓端点 / 本仓后端 / 本仓前端三个 subagent 并行（文件面不相交），主会话集成验收 + 评审 + 修复（用户指令「可分工给子代理」）。计划文件 `memory/plan-v6.27.0-cpu-convert-guide.md`（含关键实现）。

**缘起与拍板**：用户令「`plan-v6.27.0-cpu-convert-guide.md` 开工」。目标 = 管理端五步向导把 CPU 队转人类队（生产 4 支：曼城 `10` / 巴塞罗那 `241` / RB莱比锡 `112172` / AC米兰 `131681`），管理员零 SQL、零跨仓。① 图值预填（用户给的表图）：巴塞罗那 = 级别 1 / 壳 38.65 / 奖励 30.00；AC米兰 = 级别 1 / 壳 52.95 / 奖励 10.00；曼城 = 级别 2 / 壳 65.75 / 奖励 15.00；RB莱比锡 = 级别 2 / 壳 25.57 / 奖励**空** ⇒ 主会话裁决按 **0** 预填（表单可改，本文留痕，不阻塞）。② 级别字符串口径 = `'premier' | 'second'`（`src/core/squad-rules.ts:17/36/76`：级别 1 → `premier`、级别 2 → `second`）。③ 新签名金标准死值两仓共用（`node:crypto` 独立算出）：secret `increment-37-golden-secret` / ts `1767225600` / raw `{"id":700,"name":"Arsenal"}` / 签名串 `POST|/api/internal/team-rename|1767225600|{"id":700,"name":"Arsenal"}` / hex `d6dadafa1c903870a8b19747c094e6ace3a52beb402e7ded8530e10458305cba`。④ seed-ops 幂等语义逐语句定：球场 `ON CONFLICT DO NOTHING`、`club_facilities` `INSERT OR IGNORE`、`ledger_accounts` `ON CONFLICT DO NOTHING`（重放零影响含 `updated_at` 不动）、`clubs.league_tier` 定值 UPDATE（clubs 无 `updated_at` 列）。⑤ 路由形态 `/admin/clubs/cpu-convert?id=<clubId>`，无 `id` 时页面显示 CPU 队选择器（数据来自 `GET /api/admin/clubs` 新增 `isCpu` 字段）。

**交付（A 块 tour 仓，版本 v5.1.0 → v5.2.0）**：`worker/routes/internal.ts:86-162` `POST /team-rename`（验签用 raw 文本、在 JSON 解析前；审计并入同 batch；撞名 catch 重查占用者，查不到就 throw 交全局 onError——防把真故障谎报 409）；`worker/lib/clubSync.ts:17-18` `TEAM_RENAME_PATH`、:90-104 `verifyTeamSyncSignature` 加第 5 形参 `path`（默认 `TEAM_UPSERT_PATH`，旧调用零行为变化；**路径参与签名**：换路径签的名必被拒）；`worker/lib/audit.ts:5-21` `auditStmt(db, actorUserId: number | null, action, targetId, detail, targetType = "match")`；迁移 `0025_audit_actor_nullable.sql`（重建 `audit_log` 放开 `actor_user_id` NOT NULL：建新表 → 复制全量行 → DROP → RENAME → 按 `0018` 重建两索引，列定义与 `0001_init.sql:184-192` 逐字一致）；新增 `tests/internalTeamRename.test.ts`（234 行 8 用例，含金标准 + 幂等 + 错签/未配三态）。

**交付（B 块 本仓后端）**：`src/worker/tourClient.ts:15` `TEAM_RENAME_PATH`、:54 `RenamePushResult`、:59 `pushTeamRename(env, {id, name})`（同 `TOUR_API_BASE`、`hmacHex(secret, \`POST|${TEAM_RENAME_PATH}|${ts}|${raw}\`)`、`AbortSignal.timeout(10_000)`、永不抛；未配基址 / 未配密钥 / 不可达 / 非 2xx 均中文兜底，2xx 的 `renamed` 非布尔默认 true）；`src/worker/routes/admin/clubs.ts:25` `CPU_SEED_PRESETS`（10→second/65.75/15、241→premier/38.65/30、112172→second/25.57/0、131681→premier/52.95/10）、:359 `GET cpu-convert`（club/tour/infra/binding/suggest 五段；`newName` 去 `(CPU)` 后缀、剥空退回原名；diehardTarget 现算）、:415 `POST rename-tour`（非 CPU → 409 `not_cpu`；推送失败 502 `tour_sync_failed` 本仓零改动无审计可重试）、:444 `POST rename-local`（`UPDATE clubs SET name=?, is_cpu=0 WHERE id=? AND is_cpu=1`；`changes=0` → `changed:false`；撞 UNIQUE → 409 `name_taken`）、:481 `POST seed-ops`（一次 batch + 审计 `club_cpu_seed_ops`，`created` 由 `meta.changes`）、:166 SELECT 加 `is_cpu`、:218 `isCpu: r.is_cpu === 1`；`src/worker/routes/admin/overview.ts:22/:38/:42/:52` `cpuClubs` 计数与映射（60s 缓存与 `resetOverviewCache` 未动）；新增 `tests/cpu-convert.test.ts`（597 行 26 用例）。

**交付（C 块 本仓前端）**：`web/src/lib/api.ts:410` `AdminClubRow.isCpu`、:421-447 四个结果类型、:517 `AdminOverview.cpuClubs`；`web/src/lib/adminQueries.ts:85-87` `CPU_CONVERT_KEY(id)` / `fetchCpuConvert(id)`；新建 `web/src/pages/admin/CpuConvertPage.tsx`（445 行，`?id=` 用 `/^\d+$/` 校验，非法/缺失走 CPU 队选择器；五步 `StepCard`；步 3 预填 `${newName}主场`/壳/奖励/级别；步 4 `.code-card` 明码 + 复制；步 5 绑定 + `ConfirmButton` 解绑兜底 `/api/admin/bindings/unbind`；动作后 invalidate `CPU_CONVERT_KEY`，步 2 另刷 `ADMIN_CLUBS_KEY` + `['admin','overview']`）；`web/src/pages/admin/ClubsPage.tsx:266-271` CPU 行「接管向导」Link `?id=`；`web/src/pages/admin/OverviewPage.tsx:22` 「CPU 队」卡；`web/src/App.tsx:47-48/173` lazy + 路由（**侧栏不加项**）。另加两个测试文件：`web/src/pages/admin/CpuConvertPage.test.tsx`（4 例：选择器只列 isCpu / 五步卡与四项预填 / 步 1 POST URL 与体逐字 / 两入口静态契约扫描）、`web/src/lib/api.test.ts`（3 例：错误体 `{error, message}` 取中文、`HttpError` 老形状照旧、皆无回落「请求失败」）。

**主会话修复（集成与评审期发现，五处）**：① 后端错误体按任务书先例用 `{error:'code', message:'中文'}`，而 `web/src/lib/api.ts` 的 `apiSend` 原来只取 `data?.error` 当 `ApiError.message` ⇒ 前端会把错误码（如 `tour_sync_failed`/`name_taken`）当文案显示；新增私有 `errMessage(data, fallback = '请求失败')`（有 `message` 取 `message`，回落 `error`），`api`/`apiSend`/`apiUpload` 三处共用，`src/lib/http.ts` 的 `HttpError` 老形状 `{error:'中文'}` 行为不变。② `CpuRenameLocalResult.name` 改可选（后端 `changed:false` 不回 name）。③ 步骤 2 幂等分支文案去掉 name、`changed:true` 分支用 `res.name ?? target`；步骤 3 球场名 `maxLength` 40 → 60（后端 seed-ops 允许 60，既有 stadium 端点是 `slice(0, 60)`）。④ `scripts/e2e/smoke.mjs:1310` ⑫ 375 宽溢出扫描 ROUTES 补 `/admin/clubs/cpu-convert`。⑤ 评审发现 seed-ops 审计可能谎报：`after` 补 `stadiumCreated: created.stadium`（false = 球场行本就存在、壳/奖励/fans 没落库，只建不改；联赛级别那条是无条件 UPDATE 永远生效），测试同步加断言（一次调用 `stadiumCreated: true`、重放 `false`）。

**测试与变异**：测试计划 `docs/test-plans/v6.27.0-cpu-convert-guide.md`（qa-test-planner：A 块 tour 端点 6 TC、B 块 pushTeamRename 2 TC、C 块四端点 12 TC、D 块前端 7 TC；变异 M1–M8 清单 + 回归套件与风险表，含级别映射与 RB莱比锡奖励空留痕）。主会话按清单扩到 **M1–M10** 逐条变异（临时脚本逐条「备份 → 锚点替换弄坏 → 定向 vitest → 还原」，锚点用 tailReplace 限定在目标端点内防误伤同形代码）：M1 删 tour 验签 2 红（金标准 + 验签矩阵 403/503）、M2 删同名早退 1 红（幂等不写库不留审计）、M3 删 rename-tour 的 is_cpu 守卫 1 红（非 CPU 队 409 且不出站不审计）、M4 删 rename-local 的 `WHERE is_cpu=1` 1 红（重放不再零影响）、M5 球场 `DO NOTHING` → `DO UPDATE` 1 红（重放快照逐字段含 `updated_at`）、M6 fans 公式改定值 1 红、M7 预设值改错 1 红、M8 `{club.isCpu && (` → `{true && (` 1 红、M9 签名串路径换成 `TEAM_UPSERT_PATH` 1 红（跨仓金标准出站请求逐字）、M10 删撞名 catch 1 红——**十处全命中且红的都是对应断言**。

**code-review 结论**（code-review-skill 加载 + 逐点核对）：P0 0 / P1 1 已修（即上条 ⑤ seed-ops 审计谎报）/ P2-P3 登记。**登记已知不改**：① `overview` 60s isolate 缓存（`resetOverviewCache` 在 `src/` 内无调用点、只供测试）⇒ 任何管理端写操作后 CPU 队计数最多 60s 陈旧——与冻结/建队等既有口径一致，改动会引入全仓新行为、超出版本范围（端点有 `?fresh=1`，前端未用）；② `clubs.league_tier` 是**休眠列**（`src/worker/tier.ts:4/31-36/105`、`src/worker/routes/admin/reviews.ts:59` 同注）⇒ seed-ops 的级别 UPDATE 是回落通道 + 管理端可见字段，生产 `AUTH_DB` 已配时实际定级仍以报名派生为准（链路 `tier.ts:21-60`）；③ seed-ops 故意**不设 is_cpu 守卫**（步 2 已摘标，重入步 3 必须仍能跑；全幂等，且同权限本就能改级别）；④ 摘 `is_cpu` 标后该队球员改走人类队路径（`src/worker/growth.ts:277-279` CPU 成长通道、`src/worker/offers.ts:69/122/144` CPU 队海捞直签都不再命中）——有意为之；⑤ `rename-tour` 只在推送成功后写审计、`rename-local` 只在 `changed` 时写（幂等重放不写），与 seed-ops 每次都写形成对比，属有意设计（seed-ops 重放可能仍补齐缺失行）。

**踩坑**：tour 仓 `verifyTeamSyncSignature` 加 `path` 形参时**默认值必须是 `TEAM_UPSERT_PATH`**，否则旧调用（team-upsert）签名串跟着变、线上即时失联——旧调用行为逐字不变由既有 57 例 `clubTeamSync` 回归兜底；迁移 `0025` 重建表时两索引必须按 `0018` 原样重建（`idx_audit_log_target`/`idx_audit_log_action`），漏了会静默退化成全表扫。

**文档债（沿既有做法，不局部回填）**：ROADMAP 顶部「当前版本」段仍停在 v6.25.0（v6.26.0/v6.26.1 两版收口未回写该段），本版同样只加正文节 + CHANGELOG 条 + AGENTS bullet——局部回填会跳版，留待一次统一回写。

## v6.26.1 · 绿标「练满去标」+ 球员库吸底横向滚动条 + 顶栏消费中心入口（2026-10-03）

**状态**：**已上线**（2026-10-04 发布：迁移 `0061` 已先 apply 到生产——`npm run db:migrate:remote` 报 `Executed 3 commands in 63.62ms`，只读核验 `d1_migrations` 到 61、`idx_players_sort_marker` 新表达式含 `AND ca < pa`；随后用户下令「发布」，push `7381009..ea0e113`（5 个提交 = v6.26.1 四枚 + v6.26.0 发布记录 docs 枚 `fe6fe5f`）触发 CF Workers Builds 自动部署，生产 Version **`3864ac6b-fd57-404b-b4d9-845c6c17ae48`** @2026-10-04T02:27:41Z（REST API 补查——wrangler `deployments list` 本轮异常只回 10-02 旧记录）；上线回读：health / players（默认 / `sort=marker` / `marker=growth`）全 200、marker 字段形状正确（Haaland `ge90`）；**练满语义生产实测成立**——3 名练满绿标候选（Tonali 88/88、Szoboszlai 87/87、Šeško 88/88）详情 `marker` 全 null、`?marker=growth` 出的全是 `ca<pa` 未练满球员；线上入口资产 `index-D_7VR3ZG.js` + `index-CGE16grw.css` 与本地 6.26.1 构建 sha256 逐字节一致、线上版本串 `6.26.1`）。提交四枚：fix(marker) `bd59124` + feat(scrollbar) `3a1b903` + fix(topbar) `c8a717a` + docs 收口 `ea0e113`。验收：typecheck 三份全清、vitest **75 文件 / 1298 例**全绿（v6.26.0 基线 75/1297，净 +1 例）、build 成功、e2e **21/21**（⑪/⑧ 表格探针补双向同步断言）。测试计划 `docs/test-plans/v6.26.1-marker-scrollbar.md`（qa-test-planner：15 TC + 变异 M1–M4）。判级 patch（三项现有行为修正）。**实现分工**：A 块（绿标后端）与 B 块（吸底滚动条前端）文件面不相交，两个 subagent 并行实现、主会话集成验收与评审（用户指令「实现可以分工给 subagent」）。

**缘起与拍板**：用户三项修正指令——① 绿标球员练满即去掉绿标；② 电脑端球员库表格只有滚到最下方才能左右滑动；③ 消费中心在 TopBar 没有入口（v6.26.0 漏项）。① 的产品口径经 AskUserQuestion 拍板**注册合规 🟢 名额与标记同步改**（练满球员不显示绿标、也不占 🟢 注册名额；`squad-rules.ts` 注释本就要求两边一起改）；② 的方案经 visual companion 三方案**可操作演示**（现状对照 + 吸底镜像轨 / 悬浮胶囊滑块 / 表格窗口化，各带真滚动真同步的迷你窗口）拍板 **A 吸底镜像滚动条**；版本号用户裁 **v6.26.1**（两项都是现有行为修正，patch 级；迁移仍独立编号 0061 不回改历史）。计划文件 `memory/plan-v6.26.1-marker-scrollbar.md`（用户要求**含关键实现**）。

**根因（绿标）**：🟢 = 初始 CA<87（`COALESCE(base_ca, ca)`）且 PA≥87 且 `growable=1`；`growable` 只在赛季结算/建季重算（`season-settle.ts:168`：`ca<pa 且 age≤cap`），`applyLevelUp`（`growth.ts:621`）抬 CA **不钳 pa、不即时归零 growable** ⇒ 练满球员（现值 `ca >= pa`）到下次结算前一直挂绿标。「练满」= 现值 `ca >= pa`（与训练营条款 `pa-ca>0` 同口径）。

**交付（A 绿标练满去标）**：
- `src/core/squad-rules.ts` 三处同步：`markerOf` 加第 4 参 `currentCa`（growth 分支加 `currentCa !== null && currentCa < pa`，ca NULL 不落绿与 SQL NULL 语义一致）；`markerWeightSql` 两形态第三 WHEN 加 `AND ${p}ca < ${p}pa`；`checkSquad` growth filter 加练满判定（用户拍板同步名额口径），注释订正「长满的球员仍占坑」旧说法。`SquadPlayer` 已有 `ca` 字段 ⇒ 3 调用方（registration ×2、admin/reviews）零改动。
- **迁移 `0061_players_marker_index_rebuild.sql`**：`DROP INDEX IF EXISTS` + 新表达式重建 `idx_players_sort_marker`（尾列 `id` 保留、索引侧非限定名）。**表达式索引与查询侧逐字同源才 seek**——不重建则 `sort=marker` / `?marker=` 退化整表扫（≈18,301 行/次，`tests/players-sort-indexes.test.ts` 同源锁 + 4 条 EXPLAIN 锁会红）。apply 写量 ≈18.3k（占日配额 ~18.3%）；keyset 游标结构不变（权重值域仍 3/2/1/0，只是哪些行落 1 变了）。`tests/d1.ts` MIGRATION_FILES 追加、`tests/weather-forecast.test.ts` TC-MIG-03 尾断言 0060→0061。
- 调用点补参：`players.ts` 列表（`r.cur_ca`）与详情（`p.ca`）两处 `markerOf` 补第 4 参。文案：`MARKER_LABEL.growth` 与 CoachPanel 注册规则行加「且未练满」。
- **语义注（不改）**：练满但 `growable` 未重算期间仍可买 PA（校验只看 growable=1），PA 抬高后 `ca<pa` 重新成立 ⇒ 绿标回归；离队恢复初始 CA（`transfers.ts` `ca = COALESCE(base_ca, ca)`）后同理——设计使然。

**交付（B 吸底镜像滚动条）**：
- 新建 `web/src/components/StickyScrollbar.tsx`：props 接 `.table-wrap` ref；镜像轨 `position:sticky; bottom:0` + 双向 scrollLeft 同步（`syncing` 标志防回环——同值赋值不派发事件 ⇒ 即便异步回声漏过标志也自终止）+ ResizeObserver 盯表格宽度（内层宽运行时赋值，不碰 TC-SWP-02/03 内联 `width/minWidth` 字面量闸）；不用 aria-hidden（Chrome 把可滚动容器变可聚焦元素，aria-hidden-focus 违规）。
- `PlayersLibrary.tsx`：`.table-wrap` 加 ref，`!narrow`（>900px，窄屏是卡片网格无表格）时在其后作**兄弟节点**渲染（表格分支包 fragment）——**不得插在 wrap 与 table 之间**（TC-SWP-01 锁 table 紧邻上一行必须是 table-wrap；插进 wrap 内则 sticky 的滚动祖先变成那个横向滚动容器、钉不到视口底）。`.table-wrap` 的 overflow/position 一字不动（e2e ⑪ 依赖它做横滚容器；`table-sticky-2` 粘列靠它的滚动上下文）。
- `styles.css`：`.sticky-xbar`（z-index 5 低于 topbar 的 20、高 17px 容纳原生横向滚动条、`var(--card)`/`var(--border)`）。其余 50+ `.table-wrap` 页面本轮不动（组件通用，后续按需挂）。
- e2e `smoke.mjs` ⑪/⑧ 表格探针补**双向**同步断言（wrap→bar 与 bar→wrap 各自真断言、量完归零）。

**交付（C TopBar 入口）**：`TopBar.tsx` nav 区「转会中心」后加「消费中心」NavLink（主会话顺手修）。nav 渐隐是测量驱动（navEdges）+ mobile-baseline 锁的是 CSS 能力非 tab 清单 ⇒ 加 tab 零测试闸。

**测试与变异**：`tests/squad-rules.test.ts` 补 markerOf 四边界（练满 `(86,87,true,88/87)`→null、`(86,87,true,80)`→growth、`(86,87,true,null)`→null）+ SQL 文本锁加 `ca < pa` 片段 + checkSquad 练满不占名额用例；`tests/players-library.test.ts` 夹具补 id47（练满）断言 marker=null 且 `?marker=growth` 不含它。变异 M1（删 markerOf 练满条件）2 红 / M2（删 SQL `ca<pa`）6 红（文本锁 + 同源锁 + 4 EXPLAIN 连锁）——红的正是目标断言；**M4（删镜像轨 bar→wrap 同步）首轮未命中**，根因是 e2e 探针只量 wrap→bar 单向（真实覆盖缺口）⇒ 补反向探针与断言后做微变异复验，**恰好红在 ⑧「镜像滚动条反向不同步（镜像 83，表格 0）」**，还原后 21/21 复绿。

**code-review 结论**：无必修项；JS/SQL/名额三处同源一致、NULL 语义两侧对齐、迁移注释含部署写量与回滚。登记不改两条：表格不溢出时镜像轨为空轨（17px 视觉噪音；生产 18,301 人表格最小宽 1018 > 容器 854 必溢出，仅本地小夹具形状）；页面滚到底时分页器与镜像轨交叠 17px（A 方案演示同款行为，已拍板）。

**踩坑**：A 块 subagent 发现本地 `.wrangler/state` D1 处于对象/记账脱节的陈旧态（`d1_migrations` 22 行 head=0058 但 0059 触发器在场、0060 两表缺失），`npm run db:migrate:local` 报 `table players already exists`——按 v6.4.0 先例改用 `d1 execute --local --file` 逐个落地 0060/0061 后 e2e 方可跑（主会话补齐）。

## v6.26.0 · 消费中心 + 外部工单：五类商品工单审核制 + 球场消费三卡迁入（2026-10-04）

**状态**：**已上线**（2026-10-04 发布：迁移 `0060` 已先 apply 到生产——`npm run db:migrate:remote` 报 `Executed 9 commands in 3.82ms`，只读核验两表 + 三索引 + 三 config 键在场、`d1_migrations` 到 60；随后用户下令「push」，push `b75cff5..7381009`（6 个提交 = v6.26.0 五枚 + v6.25.0/v6.24.1 发布记录 docs 枚 `908dc0f`）触发 CF 自动部署，生产 Version **`9c1eb258-8524-4869-bb0e-9c7369f0a11a`** @2026-10-04T00:10:15Z（100%，经 REST API 补查——wrangler 当时内部 DNS 持续抽风、系统解析正常）；上线回读：health / players 全 200，`/api/shop/catalog`、`/api/shop/orders`、`/api/admin/shop/orders` 匿名均 401（挂载且守卫生效）；线上入口资产 `index-CV17Qivu.js` + `index-CVbmy9gz.css` 与本地 dist 同名、线上 JS 版本串 `6.26.0`）。提交五枚：feat(shop) 后端 `2d22a58` + feat(shop) 前端 `837349e` + test(shop) `76af89f` + fix(shop) 评审修复 `6d1ab57` + docs 收口 `7381009`。验收：typecheck 三份全清、vitest **75 文件 / 1297 例**全绿（v6.25.0 基线 74/1271，净 +1 文件 / +26 例，全在新建 `tests/shop-orders.test.ts`）、build 成功、e2e **21/21**（⑱ 新增；⑫ 溢出扫描路由清单补 `/shop` 与 `/admin/shop`）。测试计划 `docs/test-plans/v6.26.0-shop.md`（qa-test-planner：TC-A/B/C 矩阵 + 变异 M1–M8）。判级 minor（新增用户可见能力；无跨仓消费）。

**缘起与拍板**（brainstorming 多轮 + visual companion 五屏定稿 + 计划文件 `memory/plan-v6.26.0-shop.md`，版本改号 v6.26.0 因 v6.25.0 被显示时区偏好化占用）：教练端新增消费模块——**工单审核制**（提交即扣费 → 管理组审核 → 通过自动改数据 / 拒绝自动退款）收五类商品：买 PA（15m/点，PA ≤ fc26_pa_cap=95）、徽章（银 4m / 金 8m / 银升金 6m，3 金 12 银）、角色（新增 +5m / ++12m / 单升双 10m / 去除 5m，上限 5 个、只能在注册位置下新增）、位置热区（增 5m / 去除 5m / 替换 8m，主位不可动、GK 三禁、上限 4 个、新增须相邻、去除连带清角色）、队壳申请（5m，豪门名单进 config 只拦不收、系统收款 + 管理组线下建壳交付绑定码）；**外部工单**（管理组代录积分兑换 / 奖励等外部增益）：纯效果单不进账本（amount NULL）、创建 → 确认两步、五类全含。球场消费三卡（设施经营 / 冠名市场 / 球场档期）自 CoachPanel 整体迁入消费中心。价格全部进 `shop_prices` config JSON（12 键），「数值仅为示例可配置化」。

**相邻关系定稿（固定常量，只按图不用 FC 官方）**：位置相邻关系图 313×211 像素实测（Explore agent 连通域 + 虚线检测）——块间一律 2px 虚线带、无大空白，左右列与中列错位重叠区均相接，共 **22 条边**（比目测版多 LW-CAM / RW-CAM / LM-CM / RM-CM / LM-CDM / RM-CDM / LB-CDM / RB-CDM 八条）。常量落 `src/core/shop.ts` 的 `POSITION_ADJACENCY`（web 直引同一份，tests 逐值锁 + 自反对称锁 + 22 边计数锁），`areAdjacent` 为判定唯一入口。角色归属位置 `ROLE_POSITION_BY_ID`（49 条）与角色/PlayStyle 中文名落同一文件，tests 与 `web/assets/ref/{role,playstyle}.json` 逐条同值锁。

**交付（后端）**：
- **迁移 `0060_shop_orders.sql`**：`shop_orders`（source club/external、category 六类 CHECK、payload_json、amount 提交时锁价、status pending/approved/rejected、note / reviewed_by / reject_reason；索引 (club_id, created_at DESC) + (status, created_at DESC)）+ `player_purchases`（已购属性台账：pa / role / position 三 field，value_json 记槽位与前后值；索引 (player_id, field)）+ 三 config 键 upsert（注册表 72→75）。**徽章不进台账**——`player_playstyles` 本身就是明细，source 白名单加 'shop'/'external'（列无 CHECK，代码白名单）。
- **效果引擎 `src/worker/shop-ops.ts`**：六类商品的 payload 结构校验（提交 + 审批双重校验，审批校验失败 → 409 `shop_order_stale` 带原因让管理组明示拒绝）+ 语义校验（球员归属 / growable / PA 上限 / 徽章白名单 `PS_GRANTABLE_BASE_IDS` 与段内不重复（FC 源 + 发放明细合并判定）/ 角色归属位置 ∈ 热区 + 基础段不重复 / 位置相邻 + GK 三禁 + 槽位占用）+ 效果语句（game_attrs 一律 SQL `json_set` 字面量整数，空槽写 `json('null')` 与导入 `?? null` 同语义；徽章走明细表 INSERT/UPDATE + 台账计数 MIN 钳界）。**审批批结构**：效果 / 台账 / 审计全部挂 `PENDING_GUARD`（`(SELECT status FROM shop_orders WHERE id=?)='pending'`）→ 状态流转放批末（WHERE status='pending'）→ 末句 changes=0 即 409——守卫压 'pending' 而非 'approved'，并发抢单时后到批整段 no-op（v6.11.0 教训的结构化重放）。**扣费**：先 INSERT 工单锁价拿 id → 批内 `ledgerMovement(-amount, kind='shop_purchase', refType='shop_order', guardSql 余额守卫)` + 审计，守卫没过删单报「余额不足」；**退款**：`refType='shop_refund'` 吃默认幂等闸 + pending 守卫（防重复退、防给已生效单退款）。队壳单通过 = 纯状态流转 + 交付壳名写 note + 通知。
- **ledgerMovement 语句结构订正（本次重要副产）**：原「账户 upsert 批首 + 流水批次、两条共用守卫」在带余额守卫的扣费场景有结构缺陷——流水语句读到的是本批扣完后的余额，被自己的守卫拦掉（流水缺失）。现改为：账户 upsert 留批首（幂等闸 + guardSql 对批前状态求值），流水改以 `changes() > 0` 为闸（账户真动了账才落流水，两段同生共死），balance_after 语义不变（读同批更新后余额）。全仓 12+ 调用点语义兼容（其余守卫均为状态守卫，与顺序无关）。
- **导入保护重放（players-import.ts）**：confirmImport 每 chunk 批内 upsert 之后，按 `player_purchases` 台账重放——pa = MIN(pa + 台账SUM, fc26_pa_cap)、role / position 按槽位 json_set 回写（含清除槽 null 与 clearedRoleSlots）；「导入 + 重放」整体幂等（重跑 = 基线重置 + 再重放，tests 双跑锁定）；徽章独立明细表不受整列覆盖影响无需重放；响应带 `replayed` 计数、审计 after 带 replayedPurchases。
- **端点**：教练端 `GET /api/shop/catalog`（价目 / PA 上限 / 豪门名单）+ `GET /api/shop/squad-state`（全队表单状态：定长 4 位热区、角色槽、徽章占用——下拉只出合法项）+ `GET/POST /api/shop/orders`（requireCoach + 绑定）；管理端 `GET/POST /api/admin/shop/orders`（status/source 筛选；代录只校验不生效）+ `POST /api/admin/shop/orders/:id/approve|reject`（权限键 `club.ledger.manage`）。通知模板 `shop_order_approved`（含外部录入标记与备注）/ `shop_order_rejected`（含理由与退款标记）。

**交付（前端）**：
- **`/shop` 消费中心（B 布局，visual companion 定稿）**：余额条 + 流水线说明条；左主栏五类商品页签（`?tab=` 深链，球员 / 角色 / 位置 / 徽章下拉全部按 squad-state 服务端规则过滤，非法选项根本不下发；提交弹确认框——拍板⑨）+ 底部球场三卡（`venueCards.tsx` 自 CoachPanel 原样迁入，端点与 invalidate 不动）；右栏我的工单常驻（待审金色置顶、行内展开看参数 / 备注 / 审核信息、拒绝理由红字）。CoachPanel 删三卡与专属 helpers，club-head 加消费中心入口卡；Home 加入口卡；路由 `/shop`（RequireUser，页内沿用 desk 三分支门禁）。
- **管理端 `/admin/shop`（侧栏「消费」）**：工单队列（状态 / 来源 seg 筛选、来源徽标、教练单「通过 / 拒绝」与外部单「确认执行 / 作废」文案分流、拒绝必填理由 prompt、队壳单通过时 prompt 收交付壳名写 note）+ 外部录入折叠卡（俱乐部 id + 类别 + 动态参数表单 + 来源说明，创建后仍待审）。
- **账本「消费」列**：`FINANCE_NAMED_KINDS` + `LEDGER_KIND_LABELS` 加 `shop_purchase`（扣费为负，拒绝退款同 kind 正向流水同列相抵）。

**测试**：`tests/shop-orders.test.ts` 26 例——六类提交校验矩阵（含余额不足删单、豪门 403、队壳 pending 上限）、相邻判定（LB→CDM / LW→CAM 错位边合法、LM↛RW 非法）、扣费退款原子性、审批并发状态闸（引擎级：status 已翻后效果语句重放 no-op）、审批重校验 409（球员离队不静默转拒）、外部两步流、json_set 空槽语义、导入重放幂等（双跑结果一致）、相邻表 / 角色归属 / PlayStyle 名称与 ref.json 同值锁。**变异验证 M1–M8：7 处命中**（M2/M3 连带多红属同批结构，目标断言均各自红）；**M5（GK 锁）未命中 = 覆盖缺口**（该行被相邻判定 / 空槽守卫兜底），按最坏情况口径补 TC-A09b2「主位 GK + 槽 2 已有位置 → remove」钉死（此时 GK 锁是唯一拦截者）。联动基线更新：config 75 键（3 文件）、MIGRATION_FILES 尾 0060（weather-forecast TC-MIG-03 同步）、CoachPanel 表基线 4→3。e2e ⑱：/shop 页结构 + ?tab= 深链 + 匿名登录引导 + 管理端消费页（CoachPanel 入口断言本地种子无教练台时备注降级，同 ⑮ 口径）。

**code-review-skill 评审修 2 处**：🔴 `squad-state` 的 zones 压缩空槽导致前端按 zones[n-1] 定位槽位时打错槽（改定长 4 位、空槽 null，展示与相邻判定补 Boolean 过滤）；🟡 徽章购买 / 银升金台账计数裸 ±1 会被 0031 前不 clamp 的历史台账顶破 DDL CHECK（改 MIN(cap, x±1)，与 growth 同款）。

**记为已知不改**：拒绝通知摘要不带球员名（工单列表带，通知里是「球员 #id」占位）；`changes()` 依赖 D1 batch 同连接顺序执行语义（本地 node:sqlite 已验，生产 D1 同为单事务顺序执行）；工单无过期自动拒绝（拍板「不做」）；外部代录 club_shell 不受豪门名单限制（管理组代录本就含线下裁决留痕）。

## v6.25.0 · 显示时区偏好化：内部 UTC 达标 + 外部显示可调默认北京（2026-10-03）

**状态**：**已上线**（2026-10-03 发布：与 v6.24.1 同批 push `3842154..b75cff5`（7 枚）触发 CF 自动部署 Version `cfb72cf3-b23d-45fa-82a0-256110468917` @2026-10-03T16:36:14Z；上线回读 health/players/clubs/squads/market-listings 全 200、线上入口资产与本地 6.25.0 构建 sha256 逐字节一致、线上 JS 版本串 `6.25.0`）。提交：`191e67c` feat(web) + `4a86b78` test + `5b3b387` fix(评审修复) + docs 收口枚（spec `92a1bab` 先行）。验收：typecheck 三份全清、vitest **74 文件 / 1271 例**全绿（v6.24.0 基线 72/1259，净 +2 文件 / +12 例 = 新建 `web/src/lib/datetime.test.tsx` 9 例 + `tests/datetime-display.test.ts` 3 例）、build 成功、e2e **20/20**（⑰ 新增）。测试计划 `docs/test-plans/v6.25.0-timezone-display.md`（TC-A/B/C/D/E 五组 + 变异 V1–V6 + 最坏情况口径）。判级 minor（新增用户可见能力；纯展示层）。

**缘起与拍板**：四仓时区普查（记忆 `timezone-conventions-four-repos.md`）确认存储层四仓已一致 UTC ISO TEXT ⇒「内部统一 UTC」现状达标、零存储改动；风险全在展示/日历日/cron 三层。用户裁决「内部统一 UTC，外部显示时间可调（默认北京）」，偏好存储拍板「浏览器本地 localStorage」，UI 裁决「时区用时钟图标，收件篮也换成图标（红点保留图标右上）」。spec：`docs/superpowers/specs/2026-10-03-timezone-display-design.md`。

**交付**：
- **共享时区层 `web/src/lib/datetime.ts`**：`TzPref` 三档（`asia/shanghai` 默认 / `utc` / `system`），localStorage 键 `whl.tz`（非法存量值回落默认）；`setTzPref` 派发 `whl:tz-change` 自定义事件（本页）+ 浏览器原生 `storage` 事件（跨标签页）双同步；`useTzPref()` hook 订阅、`useTimeFmt()` 返回 `{ label, time, dateTime, date }` 为消费端唯一入口；Intl `zh-CN` + `formatToParts` 自拼短横线格式（与既有 UI 视觉一致），formatter 按 `pref|opts` 缓存，`hourCycle:'h23'`；null/undefined/空串/非法 ISO 统一回 `'—'`。
- **TopBar 图标化**：时钟图标（inline SVG 零新依赖）下拉三档 `role="menuitemradio"`、外点/Esc 关闭，**未登录也可见**（球员库/球队页是公开页）；收件篮文字换信封 SVG，`aria-label="站内信收件篮"` 保留可读性，未读红点沿用 `.inbox-unread-dot` 锚图标右上（条数播报 aria 不变）。
- **消费点收敛（22 处）**：裸切片 18 处（静态锁实测清单，比普查的 9 处多 9 处）+ 纯日期 `.slice(0,10)` 4 处 + 浏览器本地 `getHours()` 2 处（shared.tsx / MarketListingOverlay，连带删除 `deadlineText`/`deadlineAbsolute`/`eventTimeText`/`shortTime` 四个死口径 helper）+ CoachPanel 硬编码「（UTC）」标注改随档 `（{label}）`。**重渲染约定**：渲染时间的组件必须调 `useTimeFmt()`（评审重点，22 处全走 hook）。
- **静态锁 `tests/datetime-display.test.ts`**：① `Intl.DateTimeFormat`/`timeZone:` 只许出现在 datetime.ts（时区口径单点化）；② 裸切片模式 `.slice(0,16).replace(` 与 `.slice(5,16)` 全仓清零；③ 判据自检防正则失效空转。全仓扫描逐行报 文件：行号，宁枉勿纵。
- **不动**：`use-countdown` 倒计时（绝对时刻差与时区无关）、服务端判定/触发器/`deadline_at` 语义、球员库左栏等非时间显示。

**code-review-skill 评审修 4 处**：ClubsPage 绑定认证码过期时间 `dateTime(...) ?? '长期'` 死分支（dateTime 永不返回 null ⇒ 显式条件）与 `.slice(0,16)` 带字母 T 瑕疵；SeasonsPage `stageSettledAt` / PlayersPage `declaredAt` 纯日期切片收敛 `date()`（静态锁盲区 `.slice(0,10)` 人工补齐）。

**e2e ⑰**：时钟图标在场 + 下拉默认档「北京时间」`aria-checked` + 切 UTC 后 localStorage 落 `utc` 且账本首行时间串即变（whl:tz-change 重渲染链端到端验证）+ 切回默认档 + Esc 关闭；收件篮信封图标 + 红点 aria 条数播报（无未读时降级备注）。

**已知口径边界（登记不改）**：`system` 档 CI 时区不定只烟测格式不串钟面；每日 cron `0 9`（实为北京 17:00）与 tour 日历日属跨仓待办，见 spec §4 与记忆。

## v6.24.1 · 强制拍卖并入统一截止规则（2026-10-03）

**状态**：**已上线**（2026-10-03 发布：与 v6.25.0 同批 push `3842154..b75cff5`，CF 自动部署 Version `cfb72cf3-…` @2026-10-03T16:36:14Z，上线回读全过）。提交：`5393109` fix(market) + docs 收口枚。验收：typecheck 三份全清、vitest **72 文件 / 1259 例**全绿（v6.24.0 基线 72/1258，净 +1 例 = P0-2 测试反转为提前下架收费 + 新增创建落列断言）、变异 2 处（结算跳过还原 `!== 'normal'` ⇒ 提前下架测试红；去掉 bypass 落列 ⇒ 创建落列测试红）、code-review-skill 审查四项核查无阻塞（delistUnbid 幂等闸 / 激活豁免留全 / forced 截止语义 / 无遗留排除点）。判级 minor。

**缘起与拍板**：用户 2026-10-03 裁决「应该除了激活首价窗，其他都要遵循上面的规则吧，强制拍卖也是」——v6.24.0 评审 P0-2 当时为躲「forced 首笔出价前无 deadline_at、实时算是幻影倒计时」选择了「不落列不显示、不提前收口」，用户现在定的正确口径是**创建时补落列**，让 forced 与普通挂牌同轨。同轮用户附带报「dev 服务里有的截止时间不对」，查证为场景种子 2 条（id 101/106）`listed_day` 比 `listed_at` 的上海日期晚一天 ⇒ 截止回退各晚一天（四个创建路径代码口径全部一致正确，生产无此组合），已在本地库订正；101 对齐后截止落在过去、被惰性结算按新规则收口成「截止时刻无人出价」，成为提前收口的活演示。

**交付**：`bypass.ts` createForcedAuction 装 `loadMarketContext` + `bidDeadline({lastBidAt:null, listedDay})` 首算，INSERT 补 `deadline_at` 列（listed_day 改用同一 `listedAt` 时刻，原 `shanghaiDateStr(Date.now())` 与之等值但分取两次时钟）；`routes/market.ts` 列表（:160）与详情（:679）展示条件 `r.type === 'normal'` → `r.type !== 'activation'`，激活 listed 仍走 `activationDeadline` 首价窗读秒；`market-settle.ts` active 循环跳过条件 `row.type !== 'normal'` → `row.type === 'activation'`——forced listed 到期无人出价走 `delistUnbid(…, 'deadline')`：下架 + 10% 下架费（ask 1m → 0.1m）+ 球员还原；窗尾收口（:383 无 type 门控）与管理方取消（`cancelForcedAuction`）出口保留。**副作用（正面）**：0059 触发器的 `deadline_at` 过线拦截自此覆盖 forced 冻结语句。

**评审核查（code-review-skill）**：① 收费撞车——`delistUnbid` 的 fee 走 `ledgerMovement`，自带 `(kind, ref_type, ref_id, club_id)` 幂等闸（`ledger.ts:32`），且收口语句 `WHERE status='listed'` 单向，提前下架/窗尾收口/重复触发不会双扣费；② 激活豁免留全——expired（:307）与 remnants（:324）两段均带 `type='activation'` 守卫，active 循环 `continue` 只放行 activation；③ forced 截止语义——ask 固定 1m、首价 ≥1m 整数、截止按挂牌次日判定窗首算；④ 无遗留排除点——全仓 grep 无其他 `type==='normal'` 截止门控，前端无 forced 分支。测试：`tests/forced-auction.test.ts` P0-2 用例反转为「到期提前下架 + 0.1m 下架费 + 球员还原 + 备注『截止时刻无人出价』」，新增「创建即落 deadline_at 且列表回传落库列」用例。

## v6.24.0 · 转会市场改版：三入口统一竞价 + 卡片浮层改版（2026-10-03）

**状态**：**已上线**（2026-10-03 发布：用户下令「先push」，push `147b170..3842154`（12 枚）触发 CF 自动部署 Version `ba28a32d-5e4d-4032-bf7b-4e0be2dfb9e4` @2026-10-03T11:14:52Z；迁移 0059 随后按用户指令 apply 到生产（触发器 SQL 核验一致、`d1_migrations` 末条 0059；本轮顺序「先 push 后 apply」，旧触发器下预检层不受影响）；上线回读 health/listings 200、线上版本串 6.24.0、线上资产与本地重构建 sha256 逐字节一致）。提交链：`48c6588` docs(spec) + `3a5a37b` docs(test-plans) + `60ac752`/`0a6422f` 批次 A（后端规则 / 测试）+ `f5ee8c3`/`e7743df` 批次 B（前端卡片浮层 / 测试）+ `e6d8296` 批次 C（转会台+分离）+ `c01702f` fix(e2e ⑤c 判据) + `57224c3`/`947847d` fix(评审修复 后端/前端)。验收：typecheck 三份全清、vitest **72 文件 / 1258 例**全绿（v6.23.0 基线 69/1228，净 +3 文件 / +30 例）、build 成功、e2e **19/19**、code-review-skill 独立评审 **P0 2 / P1 4 全修** + P2 4 全修 / P3 3 登记、变异 **M1–M10 全红**（A 组 M1–M6 / B 组 M7–M9 / C 组 M10）+ 评审增补 2 处（P0-1 / P0-2 各自改坏→恰好目标断言红→还原复绿）。测试计划 `docs/test-plans/v6.24.0-market-revamp.md`（qa-test-planner：TC-A01–A12 / B01–B08 / C01–C04 + M1–M10 + 评审增补 TC-R01–R08）。**迁移 `0059_bid_guard_activation.sql`（触发器重建）已于发布同日 apply 到生产**（见状态行）。判级 minor（新增用户可见能力 + 竞价规则闭环变更；触发器/状态机/文案同仓闭环、通知模板名未改无跨仓消费）。

**缘起与拍板**（brainstorming 多轮收敛 + spec 九节，用户逐项裁决）：现行三入口中激活是唯一跳过竞价的路径（激活方首价=成交价），与其余两入口（主动挂牌 / 报价接受后自动挂牌）不一致；用户裁决三入口统一进竞价，并配套定稿：匹配窗串联竞价截止后（正式合同才开 24h 匹配窗、**基准=竞价最终最高价**，训练营合同直进待审）、截止时间卡片读秒（hh:mm:ss）、出价只收整数、出价框预填最低合法价、状态徽标三态统一（竞价中/等激活方出价/等待匹配，不看是否已有人出价）、卡片 rail 骨架 A（CA/PA 左栏大数字、配色与球员库 attrClass 同源五档）、点击开浮层（桌面居中弹层 / ≤760 底部抽屉）、转会台三 tab（签约谈判/收到报价/我的出价）删挂牌表单、海捞与激活分离（激活独立页）、暗黑模式文字修复、时间来源防黑（服务端时钟唯一权威 + 归零即拒）。

**交付**：
- **批次 A（后端规则）**：迁移 `0059`（DROP+重建 `fund_holds_bid_deadline_guard`，加激活首价窗过线 OR 分支——首价冻结不许在窗失效后落库，防预检与 settle void 竞态）；`validateBidAmount` 整数校验（「出价必须为整数」，报价域不整数化）；`routes/market.ts` 挂牌创建即 `bidDeadline({lastBidAt:null})` 首算落 `deadline_at`（listed 也落：19:00 挂 → 次日 21:00）、删「激活挂牌不开放竞价」拦截、激活首价分支（仅激活方/固定=ask_price/窗过线 409）落价后 `status:'bidding'` + 落 deadline_at；`market-settle.ts` `settleByContractType` 结算分流（正式合同→matched_pending+match_deadline=+24h，trainee/非激活→pending_review）+ listed 提前收口 + deadline_note 守卫放开 listed；`offers.ts` fulfillAcceptedOffer 自动挂牌同口径补 deadline_at；activations.ts 匹配基准确认=active 最高价。
- **批次 B（前端）**：新建 `web/src/lib/use-countdown.ts`（模块级单例 1Hz tick，无订阅停表；本地 Date 仅锚定读一次，此后 performance.now() 单调差值回推——校时回拨不跳变）；`MarketBoardPage` 卡片重写 rail 骨架 A（attrClass 同源 + TeamLogo + 三态徽标 + 读秒 + DetailSection 移除、点击开浮层）；新建 `MarketListingOverlay`（portal + esc/遮罩关 + 出价历史 + 匹配决定 `POST /api/transfers/match` 搬入不丢）；`MarketBidForm` useEffect 预填跟随 nextMinBid（手改不覆盖）+ 整数校验 + 文案「✓ 出价成功（N m），截止时刻已刷新。」；styles.css `:root{color-scheme:light}` + mkt- 块（显式色/nowrap/ellipsis/抽屉安全区）。
- **批次 C（转会台+分离）**：DeskTab `mine`→`bids`（?tab=mine alias 不改写 URL）、删挂牌表单 ListSection、锚 desk-mine→desk-bids；ActivateSection 搬新页 `/market/activation`（含首价表单 FirstBidSection：激活成功后收 `PendingFirstBid` 出首价，逾期作废提示）；MarketNav 五项（在售/海捞/激活/我的转会台/市场情报）；`tests/mobile-baseline.test.ts` 与 `scripts/e2e/smoke.mjs` 断言同步。

**评审（code-review-skill，独立只读轮）修 2×P0 + 4×P1 + 4×P2**：
- **P0-1 非整数激活价=激活出口死锁**：首价分支要求 `amount===ask_price` 又过整数校验，而 ask_price 可非整数（保护期 ×1.5→31.5/37.5；导入通道不要求整数）⇒ 该激活单永远落不了首价、窗到期被 void、额度白耗。修：首价路径脱离 validateBidAmount（独立校验 `amount===ask_price && >0`），整数约束只用于抬价。
- **P0-2 强制拍卖被提前下架收费**：bypass.ts 建 forced 单是唯一不写 deadline_at 的 INSERT，批次 A 的 listed 提前收口让它挂牌次日 21:00 即被判「窗口结束无人出价」下架+收 0.1m+球员还原（管理方处罚落空、与 cancelForcedAuction 出口矛盾）。修：结算侧 listed 收口仅对 `type='normal'`，展示侧倒计时条件同步排除 forced。
- **P1-1** 结算批内 players 还原/fund_holds 释放/audit 无守卫（与出价批次交错时误放冻结、状态不一致、幻影审计）→ 三处补 `EXISTS(status='delisted')` 守卫 + audit guardSql；**P1-2** 分流计数改 active 口径（listed+仅 withdrawn 出价不再卡无单据 pending_review）+ `audit('listing_settle')` 加 guardSql 治审计刷行 + 自愈查询补 active 出价过滤；**P1-3** `BidPlaceResult` 契约同步（删 review/matching/matchDeadline/settledForReview，加 deadlineAt、matchPhase:'bidding'）+ 两处死码分支改「首价已落定，转入公开竞价」；**P1-4** 文案订正（「按激活价成交」→「按竞价最高价成交」、匹配窗主体只用 sellerClub、notify.ts 模板参数文案同步——模板名不动）。
- **P2**：出价批次推进语句 `meta.changes===1` 断言；nextMinBid 改 `Math.ceil`；bidStats 改 active-only（firstBidPending 与预检/触发器/结算三处一致）；delistUnbid 备注区分「截止时刻无人出价」/「窗口结束无人出价」。

**e2e ⑤c 判据订正**：删挂牌表单后 desk-bids 变矮 ⇒ desk-offers 深链下方滚动余量不足（插桩实测 max scroll 934 < 区块绝对位 1132.78，浏览器已滚到底物理上到不了顶），v6.23.0 能过纯因挂牌表单垫高页尾；判据改与「我的出价」深链同款「够不到顶时验收滚到底 + 区块在视口内」。

**登记不改**：报价域金额不整数化（报价与出价语义不同）；存量 `deadline_at IS NULL` 行保留回落实时算路径（TC-A12 锁）；`docs/test-plans/` 与 spec 里旧口径措辞按历史留档不改；**「我的转会台」深度整治 = 下一增量**（用户 2026-10-03 指令「这批之后是我的转会台整治」，范围待下一轮下达）。

## v6.23.0 · 转会中心：市场 / 报价 / 谈判三域前端合并（2026-10-03）

**状态**：**已上线**（2026-10-03 发布，用户下令「push」：零迁移直接 push `4b8acc3..147b170` 触发 CF 自动部署，生产 Version **`0b2a6b83-cf28-46eb-8ba8-44de771b3c75`** @2026-10-03T02:29:32Z；上线回读 health/rumors/deals/listings 全 200、四路径 SPA 入口全 200、线上资产 `index-CIMWGMJC.js` 与本地 6.23.0 重构建 sha256 逐字节一致、线上版本串 `6.23.0`）。零后端改动、零迁移、零生产写。typecheck 三份全清、vitest **69 文件 / 1228 例**全绿（v6.22.0 基线 69/1225，净 +3 例 = mobile-baseline 新增「转会中心导航静态契约」describe 三例）、build 成功（`MarketDeskPage` 独立 chunk ≈26.6 kB）、e2e **19/19**（基线 16 + ⑤b 换址 / ⑤c 转会台结构 / ⑤d 匿名软提示）、测试计划 `docs/test-plans/v6.23.0-transfer-hub.md`（TC-RED/NAV/AUTH/DESK/BDG/ACT/RESP/LNK 21 例 + 变异 V1–V8 全红后还原全绿）、code-review-skill 独立评审 **P0 1 / P1 1 已修** + P2 2（一处顺手修 / 一处既有未跟踪文件确认不动）/ P3 4 登记。判级 minor（纯前端信息架构，三旧路由同仓同批换址、无跨仓消费）。

**缘起与拍板**（brainstorming，四问全按推荐）：把「转会市场 /market 页群」「转会报价 /offers」「签约谈判 /negotiations」三域合并成一片。① **深合并**：新建「我的转会台」tab 聚合我的挂牌+出价+收到/送出报价+谈判（原「我的」tab 并入其中）；② TopBar 三入口合一叫**「转会中心」**；③ 旧路由 `/offers`、`/negotiations` **重定向**（含 `?box=` 参数映射）；④ 转会流水线（挂牌/报价 → 竞价 → 管理组审核 → 签约谈判 → 成约过户）**UI 显式呈现**。业务背景（代码证实）：报价被接受 ≠ 成交——`fulfillAcceptedOffer` 自动生成一张挂牌回到市场继续竞价，竞价 settle 出转会单经管理组审核通过后才 `openNegotiationSession` 开谈，成约才落合同过户；三域实为同一条流水线的三段。

**交付**：
- **新页 `web/src/pages/market/desk/MarketDeskPage.tsx`**：`<h1>转会中心 · 我的转会台</h1>` + MarketNav → 流水线说明条（五段 badge + 机制句「报价被接受 ≠ 成交：同意后会自动生成一张挂牌，回到市场继续竞价；竞价结束经管理组审核通过后才开启签约谈判」）→ 待办速览三计数（「轮到我」= in+out 两箱 `pendingMine` 求和（后端按 box 切 role/turn 各算一侧，语义正确不翻倍）/「进行中谈判」= active 会话数 /「竞价中」= 出价 status=active 数；全部从同页区块数据派生零额外请求，点击 `?tab=` 切区）→ 谈判区 → 报价区 → 挂牌+出价区；`?tab=nego|offers|mine` 深链定位（2 秒对齐窗口持续对齐防请求回填挤偏，滚轮/触摸/按键即停）。
- **三旧页删除、组件原样搬进 `market/desk/`**：`OffersSection.tsx`（原 Offers.tsx 报价清单+页签+筛选+OfferDesk 谈判桌，box/status 改受控）、`NegotiationsSection.tsx`（原 Negotiations.tsx 主体：NumberPrompt/SessionCard/ReleaseFeeStep/OfferStep/已落定表；新增导出 `useMyNegotiations` 与 desk 计数共用同 query 键）、`ListingsBidsSection.tsx`（原 MarketMinePage 挂牌表单+我的出价）。git 识别 rename 86–88%。
- **路由**（App.tsx）：`/market/desk` 挂 RequireUser（lazy chunk）；`/offers` → `<Navigate replace to="/market/desk?tab=offers&box=in|out">`（box 归一：'out' 之外全按 in）、`/negotiations` → `?tab=nego`；两个重定向路由**不挂 RequireUser**（换址本身不拦，落点 desk 自己拦）；`/market/mine` 直接退役。
- **导航**：TopBar 三项合一「转会中心」→ `/market`；MarketNav 四项（「我的」→「我的转会台」/market/desk）；SideOps「我收到的报价」→ `/market/desk?tab=offers&box=in`；Home 入口卡文案改「转会中心」。
- **阶段徽标**：报价行 accepted「已挂牌」→「已接受·挂牌竞价中」、「轮到你」→「待你表态」；出价行 `won && listingStatus==='pending_review'` →「待审核」（其余沿用 BID_STATUS_LABEL 四态）；谈判卡 `releaseFee===null` →「第一步 · 定违约金」否则「工资谈判 · 剩 N 轮」。

**评审（code-review-skill，独立只读轮）修两处 + 顺手一处**：
- **P0 滚动对齐 effect 的闸门漏洞**：`alignUntil` 时间闸只挡 raf 循环、不挡 effect 重跑时的**单次对齐**，而 effect deps 含每次 render 新建的 `myClub` 对象字面量 + 全站 `useIsFetching()`（TopBar 未读数 `refetchInterval: 60_000` 常开）⇒ 用户往下滚看「我的出价」，≤60s 内必被 `scrollIntoView` 拽回区块顶。修：时间闸挪进 `align()` 首行（挡每一次对齐）、deps 换 `myClub?.id` 原始值、raf 循环保留自己的终止条件。
- **P1 club 拉取失败被误诊**：`/api/me/club` 403/500 时 `club===null` 落进「还没有绑定俱乐部」文案且三区全隐——「没绑队」与「没取到」是两件事（`MyClubState.failed` 注释明说，v3.4.0 在 /club 修过同类）。修：`clubFailed && isCoach` 出「俱乐部身份暂时取不到，请稍后刷新重试」。
- **顺手修（随搬家）**：旧 Negotiations 子组件（NumberPrompt/ReleaseFeeStep/OfferStep）各自 `useToast()` 却不渲染 `toastNode` ⇒ 操作成功提示永远不显示——改为区块级 `show` 逐层下发，与报价区一致。
- P2：e2e ⑤d 补匿名经 `/offers?box=out` 重定向断言（已加）；根级 `docs/test-plan.md`（v6.6.1 时代过期草稿）与 `.zcodeignore` 确认为既有未跟踪文件不动。P3 登记：待办「轮到我」chip 只切 tab 不切 box（in+out 求和与单页签的视觉歧义）、计数查询失败静默显 0、`OffersSection`/`ListingsBidsSection` 两处 setOpenId 冗余、`useOffers(box,status,true)` 硬编码 enabled（依赖 desk 门禁保证 coach）。

**测试**：e2e ⑤b 换址（box 映射与默认值、`/market/mine` 不再渲染）、⑤c 转会台结构（h1/导航收敛/说明条/三锚顺序/三计数/徽标/深链滚动到位）、⑤d 匿名软提示（直进 desk + 经 /offers 重定向两条路）；`tests/mobile-baseline.test.ts` TSX_BASELINE 50→51、三旧页条目改指 desk 文件、新增静态契约 describe（旧链接零残留 / 导航收敛 / 换址 box 映射）；smoke ⑫ 全路由清单三旧项并成 `/market/desk`。变异 V1–V8 全红（V1 box 映射 / V2 RequireUser / V3 TopBar / V4 计数去 turn 过滤 / V5 NavLink / V6 说明条 / V7 徽标文案 / V8 SideOps 链接）。

**登记不改**：出价行「谈判中」阶段无数据源（`MyBidRow` 无谈判字段）不做、TC-BDG-02 已在测试计划内订正；旧页在 CHANGELOG/ROADMAP/测试计划的历史引用保留原貌。

## v6.22.0 · 窄屏整治第三批：公开阅读页——球员页事件卡 + 参考型宽表粘列 + 顶栏渐隐提档（2026-10-02）

**状态**：**已上线**（2026-10-02 用户下令「推送」：push `928834c..543773f`（8 提交）后 **CF Workers Builds 未触发部署**——`wrangler deployments list` 在 push 后近 18 小时无新记录（最后一条 `baf840a8`@14:47:29Z 是回写枚 `928834c` 触发的），线上仍服 v6.21.0 资产 `index-DXQwlAy5.js`；构建日志面板侧不可查、根因未查明，**手工 `npx wrangler deploy` 补部署**，生产 Version **`ec101c38-2920-4203-ba70-26616efec815`** @2026-10-02T16:05:14Z。上线回读：health / `/api/players?limit=1` / `/api/market/deals` 全 200，线上入口资产 `index-CPatPH0y.js` 与本地 6.22.0 构建 **sha256 逐字节一致**（`c5f8e869…540f6b`），线上 JS 版本串 `6.22.0`）。零迁移零生产写（纯前端 + e2e + 静态闸门，后端零改动）。typecheck 三份全清、vitest **69 文件 / 1225 例**全绿（v6.21.0 基线 69/1219，净 +6 例 = v6.22.0 静态五例 + 评审期媒体块归属一例）、build 成功、e2e **16/16**（⑯ 新增）、测试计划 `docs/test-plans/v6.22.0-public-reading-mobile.md`（33 TC = P0 16 / P1 11 / P2 6，分组 TC-PLR/TC-STK/TC-TOP/TC-TST/TC-E2E/TC-REG/TC-IOS + 变异 V1–V6）、code-review-skill 独立评审 P0 0 / P1 1 / P2 3 / P3 3（修登分明，结论「可合入」）。

**缘起与裁决**：v6.20.0 批次路线第三批（spec `docs/superpowers/specs/2026-10-02-mobile-public-reading-design.md`，§1 用户操作流线九条）。① Player.tsx 转会记录（6 列）与成长事件（5 列）两表 ≤760 卡片化（`PLAYER_CARDS_QUERY='(max-width: 760px)'`，`useMediaQuery` 两端 DOM 互斥，桌面 1280 逐字节零变化——diff 74 行纯新增 0 删除），卡片照铭牌语言、字段语义逐条照抄表格版（完成时间 `slice(0,10)`/自由身/fee `X.XX m` + extraFee 后缀/`S{season} 第 {windowSeq} 窗`/管理组补录·赛果同步）。② 参考型宽表 CSS-only 粘前两列：`.table-sticky-2`（≤760，照抄 coach-sticky ≤640 模板换类名与断点，原块不动）挂三张裸表——MarketIntelPage 已达成交易（:90）/ MarketBoardPage 出价历史（:366）/ ClubDetail 阵容名单（:395）；首列三态定宽 `--stky-c1`（默认 6em，`:has()` 按结构认表逐表覆盖 8em/9em）+ overflow:hidden + ellipsis。③ `.dossier` 280px 1fr 单列断点 640→900（≤900 单列，>900 双栏零变化；旧 ≤640 块其他规则保留）。④ TopBar 页签渐隐 mask 从 ≤640 整体提档 ≤1024（挪走非复制；641–1024 中屏页签同样溢出；TopBar JS 按滚动位置贴 can-left/can-right 自门控，宽屏天然无痕，零 JS 改动仅注释订正）。⑤ toast `pointer-events:none`（点击穿透）+ `body:has(.entry-sumbar)` 在场时上抬 88px。实现动线：A Player.tsx+styles.css / B 三表挂类 / C 测试计划三个 subagent（文件集不相交），主会话 spec / e2e ⑯ / TopBar 提档 / 整合 / 评审修复。

**e2e 15→16**：⑯ 公开阅读几何——375 `/players/:id` dossier 单列 + `.dossier-tabs` 横滑规则真生效（computed `overflow-x:auto + flex-wrap:nowrap`；评审 P1-1 补：375 实测页签内容 ~245px 不溢出，`scrollWidth>clientWidth` 几何口径不成立，钉 computed 才拦得住删块/挪块）+ 转会页签事件卡互斥 + 卡 fit ±1px + 成长页签不撑破；768 单列保持 + 表格分支回归；1280 双栏 280px+1fr + 表格分支；375 intel 成交表横滚后第二列留视口 + 粘列无缝 `|th1.right−th2.left|≤1px`（评审 P2-2 补）+ computed sticky + 1280 static。静态闸门 v6.22.0 五例（事件卡契约 / table-sticky-2 三表恰一挂+粘性规则+coach 原块仍在 / TopBar ≤1024 mask 整体挪移 + 全局 .nav-links 可横滑红线 / toast pointer-events / dossier 900 块）+ 评审期「媒体块归属」例（② 页签横滑 / ③ 事件卡五类名 / ④ sticky-2 规则必须钉在各自 ≤760 块内——V4 类挪块变异对 375 几何与全局规则扫描都免疫，只有归属断言能拦；顺带把 dossier 900 例与 TC-IMP-03 的锚从 lastIndexOf/EOF 收紧到块头注释与块边界，P2-3）。

**登记（评审 P3，不改）**：转会卡费用右对齐差 / XP 文案 `+N XP` vs `+N`（卡的写法更明确）；④ 三态行底色规则对三表惰性（防御性保留）；TC-STK-02/03（出价历史/阵容粘性几何）无 e2e 覆盖（scratch 截图旁证，静态类在场兜底）；spec ⑯ 口径已统一为「第二列留视口 + 无缝」。iOS 真机抽验清单（v3.1.0 遗留锁滚销项 + safe-area/粘性/触控）见测试计划 TC-IOS，随真机轮执行。

## v6.21.0 · 窄屏整治第二批：编辑面板卡片化 + 品牌卡 + 教练台粘性列（2026-10-02）

**状态**：**已上线（2026-10-02 发布，用户下令「推送」，与 v6.20.0 同一次 push/部署）**。零迁移零生产写（纯前端 + e2e + 静态闸门，后端零改动）。push `7e14248..7049101`（17 提交 = v6.20.0 十枚 + v6.21.0 七枚）触发 CF 自动部署，生产 Version **`1d357c2c-a0fd-4d3b-9846-125c8709e958`** @2026-10-02T14:34:47Z（Workers Builds）；上线回读 health/clubs 200，线上入口资产 `index-DXQwlAy5.js` 与本地 6.21.0 构建 sha256 逐字节一致（`4dc67b09…85625`）、线上版本串 `6.21.0`。typecheck 三份全清、vitest **69 文件 / 1219 例**全绿（v6.20.0 基线 69/1213，净 +6 例 = e2e 配套静态闸门五例 + TC-SWP-05）、build 成功、e2e **15/15**（⑭⑮ 新增）、测试计划 `docs/test-plans/v6.21.0-edit-panel-mobile.md`（33 TC = P0 14 / P1 11 / P2 8，分组 TC-ENT/TC-BRD/TC-IMP/TC-CCH/TC-E2E/TC-REG + 变异 V1–V6；V3 口径实施期反转：汇总条 fixed 是正解，退回流内才是变异）、code-review-skill 独立评审 P0 0 / P1 2 / P2 5 / P3 3（除登记不改外全修）。

**缘起与裁决**：v6.20.0 批次路线第二批（spec `docs/superpowers/specs/2026-10-02-mobile-remediation-batch2.md`，含用户操作流线：管理端成长录入 → 比赛列表「录数据」行内展开 → 窄屏卡片逐行编辑 → 常驻汇总条 → 全部保存；§0 记录实施期与评审期两轮订正）。① GrowthEntryPage ≤760 表格/卡片互斥分支（`useMediaQuery`，`ENTRY_CARDS_QUERY='(max-width: 760px)'`），卡片照球员库铭牌语言（#fffdf7 底/#e6dcc8 描边/焦橙 focus），字段网格 2 列（评分 `inputMode=decimal`、扑救/夺回球权 numeric）、进球/助攻只读标「自动」、已录/训练营/校验问题状态语义逐条照抄表格版、脏行焦橙描边；≤380 单列回落。② BrandsPage 赞助表 ≤760 卡片化（brand-cards/brand-card/brand-card-grid/brand-new-form + brand-card-meta 来源/状态/生效冠名与桌面 8 列对等），**桌面表格分支含白名单 96/72/84 逐字节保留**（v6.20.0 白名单双向核对契约不破）。③ CoachPanel 财务表/花名册表 `<table>` 加 `coach-sticky`（恰 2 处），≤640 粘前两列 th+td（显式底色三态防透底、右缘描边阴影）。④ ImportsPage 核查后零改动（label.field 已 block 全宽、预览表已包裹）。实现动线：A GrowthEntry+styles / B Brands+CoachPanel / C 测试计划三个 subagent（文件集不相交），主会话 spec / e2e ⑭⑮ / 整合 / 评审修复。

**关键陷阱（评审 P1-1，已修）**：补录面板活在主比赛表 `td colSpan=6` 内，td 宽随主表 min-content（nowrap 表头 ≈500–580px）→ 375 下卡片约 1.5× 视口、卡脚保存钮出屏；⑫ 只量 `documentElement.scrollWidth` 吃掉了溢出故机械闸门绿。修法三层：≤760 块 `.table-wrap{container-type:inline-size}` + `.entry-row>td{padding:0}` + `.entry-panel{position:sticky;left:0;width:100cqw}`（cqw 无支持回退旧态）；**container-type 蕴含布局包容 → .table-wrap 成为 fixed 后代包含块 → 汇总条必须 `createPortal` 逃到 `document.body`**。另有实施期陷阱：sumbar 原 `position:sticky;bottom:0` 只贴外层 `.table-wrap`（overflow-x:auto 是滚动容器）纵轴无行程，改 `position:fixed` 视口底横条 + `.entry-panel padding-bottom` 脱流补偿；⑭ 加「汇总条贴视口底 ±2px」几何断言锁死。本地 dev（wrangler dev）直服预构建 web/dist，改源码必须先 `vite build` 再跑 e2e。

**e2e 13→15**：⑭ 成长补录卡片流（宽屏表格分支互斥 → 375 卡片流 + fit 几何断言（面板左右缘在视口 ±1px）→ 拦 POST 写入 → 查看模式全锁定 → 回滚 SQL 幂等）；⑮ coach-sticky 条件几何（≤640 computed sticky + 横滚后第 2 列留视口 + 1280 static；本地教练台真渲染走完整几何路径，无降级）+ 静态闸门 TC-SWP-05（coach-sticky className 形态计数 + styles.css ≤640 sticky 规则）与 v6.21.0 五静态例（TC-ENT-03/09、TC-REG-02、TC-BRD-02、TC-IMP-03：类名 token 正则 + 互斥 + 状态语义 + inputMode 计数 + 白名单不回归）。

**登记（评审 P3，不改）**：coach-sticky 列宽假设 4.5em（表头文案变更需同步）；toast z-index 100 短暂盖汇总条 15；⑭ 回滚只处理 perPlayer[0]（单行写入足够）。

## v6.20.0 · 窄屏整治第一批：管理壳抽屉骨架 + 全站保底横扫（2026-10-02）

**状态**：**已上线（2026-10-02 发布，用户下令「推送」，与 v6.21.0 同一次 push/部署，Version `1d357c2c`）**。零迁移零生产写（纯前端 + e2e，后端零改动）。typecheck 三份全清、vitest **69 文件 / 1213 例**全绿（v6.19.0 基线 68/1209，净 +1 文件 / +4 例 = 静态闸门 `tests/mobile-baseline.test.ts`）、build 成功、e2e **13/13**（⑫ 26/26 路由零溢出）、测试计划 `docs/test-plans/v6.20.0-mobile-skeleton-baseline.md`（31 TC = P0 12 / P1 12 / P2 7 + 变异 V1–V6；P1-2 落地后基线数字已同步 69/1213）、code-review-skill 独立评审 P0 1 / P1 3 / P2 4 / P3 6（除登记不改外全修）。

**缘起与裁决**：用户 brainstorming「系统范围内手机版窄屏页面整治」，三轮澄清拍板：① 深度 = 全站逐页移动化最重档（拆多批交付）；② 立版本 v6.20.0；③ 第一批 = 两端导航骨架 + 全站保底横扫，编辑页卡片化与 CoachPanel 粘性列留批 2/3（批次路线：v6.21 编辑面板卡片化 + CoachPanel 粘性列，v6.22 公开阅读页 + iOS 真机抽验销 v3.1.0 锁滚遗留）。设计 spec `docs/superpowers/specs/2026-10-02-mobile-remediation-design.md`：断点实况三档 **640**（公开内容重排）/ **760**（管理壳）/ **900**（球员库级）；pattern 清单（P-表格保底 / P-固定宽禁令 min(N,100%) 与浮层 min(N,86vw) / P-触控 ≥36 / P-抽屉 / P-顶栏不加汉堡 / P-桌面零变化铁律 / P-验收全路由 375 零溢出）；`UI_DESIGN.md`「单一 640px」旧口径订正为三档（`c43d973`）。**探查订正**：立项探查的「约 9 页未包裹裸表」系误报——实现期穷尽核验 48 张 `<table>` 与 48 处 `.table-wrap` 一一配对，spec §0 已更正。

**交付**（动线：中档/复杂任务 subagent、简单任务主会话并行——A 骨架 / B 横扫 / C 测试计划 / P1-2 静态闸门四个 subagent，主会话 spec / e2e / 整合 / 评审修复）：
- `e58d928` **A 管理骨架**：`AdminLayout.tsx` ≤760（`useMediaQuery`）侧栏收抽屉——类名契约 `admin-nav-toggle`（「☰ 管理导航 · 当前页名」）/ `admin-sidebar.open` / `admin-drawer-mask` / `admin-drawer-close`；照抄球员库抽屉范式（role=dialog、inert 焦点陷阱、开态焦点落关闭钮、Esc / 遮罩 / × / 路由切换四条关闭路径、关闭后焦点归位切换钮、锁滚 `overscroll-behavior:contain`；窄→宽变宽分支焦点接回 `.admin-nav-link.on` 并清 `focusInSide` 陈旧真值——评审 P2-1/P2-2）；>760 桌面分支逐节点零变化。`TopBar.tsx` ≤640 页签横滑加贴边渐隐（`navEdges` 贴 can-left/can-right）+ active 页签 `scrollIntoView({inline:'center'})` 居中（`prefers-reduced-motion` 降级 `'auto'`，评审 P3-1）；`styles.css` +115（≤760 抽屉 fixed `top:var(--topbar-h)` 宽 min(280px,85vw) + `.open` 滑出 + reduced-motion 关过渡、≤640 渐隐 mask、`.search-suggest` 浮层 min(260px,86vw) 右锚、`.ledger-book` minmax(0,1fr) 与 `.inbox-text` min-width:0 两处残余溢出修复）。
- `beac0a4` **B 全站保底横扫**：B1 前提证伪后转核实（48/48 已包）；B2 内联固定宽收口 10 处 → `min(N,100%)`（BrandsPage×6、admin MarketPage 裁定价 7rem、SystemPage 18rem、OverviewPage 9rem、CoachPanel 90px；短数字 nowrap 5 处保留）。评审 **P0-1** 修正（`86b1520`）：**表格内** 4 处回退定宽（BrandsPage 行业 96 / 热度 72 / 档位 84 数字字面量、SystemPage 18rem）——受控实验（scratch/bwidth-probe2.html）证明百分比对固有尺寸不定时 Chrome 回落 input 偏好宽 ≈177px，`min(N,100%)` 会改变 ≥761px 桌面列宽分配；窄屏保底交回 `.table-wrap` 横滚承担。表格外 6 处 min(N,100%) 保留。
- `032cf65` + `86b1520` **e2e ⑫⑬**（11→13 场景）：⑫ 全路由 375×812 零溢出扫描 **26 路由**（公开 + 登录 + admin 11 子页 + `/bind`；断言 `documentElement.scrollWidth ≤ clientWidth + 1`，失败点名路由，500 错误横幅页不豁免；详情 id 自列表 API 首行取不硬编码——评审 P2-3）；⑬ 管理抽屉全交互（开态 `.open`/锁滚/焦点落关闭钮、Tab×12 + Shift+Tab×4 焦点循环、Esc / × / 遮罩 / 路由自动关四路径 + 焦点归位 + 锁滚复原——评审 P1-3 补齐、宽屏 1280 DOM 零变化铁律：无钮无遮罩侧栏常驻）。⑫⑬ 置于 ⑪ 之后：扫描会踩本地 TOUR_DB 旧 schema 的已知 500，后置不污染 ⑪ 断言。
- `f9f6350` **C 测试计划**：31 TC（TC-DRW 抽屉 10 / TC-TOP 顶栏 5 / TC-SWP 横扫 6 / TC-E2E 闸门 3 / TC-REG 回归 7）+ 变异 V1–V6；最坏情况口径含「375 扫描任一路由溢出即整批不通过、不得白名单豁免」「桌面 DOM 变化即违反零变化铁律」。
- `59e59c1` **P1-2 静态闸门** `tests/mobile-baseline.test.ts` 4 例：TC-SWP-01 表格穷尽包裹扫描（全树 50 个 tsx 不抽样、基线下限 + 哨兵防遍历器漏目录假绿、逐页表数下限合计 48 只增不减；「紧邻上一非空行须含 table-wrap 独立记号」判据）、TC-SWP-02/03 内联固定宽禁令（只认 `style={{…}}` 字面量；白名单 5 条各带理由、**双向核对**清单外零命中 + 每条恰命中 1 次防条目腐烂）、TC-SWP-04 触控 ≥36 规则级锁（`.admin-drawer-close` min ≥36 / `.admin-nav-link` min-height ≥36 / `.admin-nav-toggle` 依赖 `.btn` 命中区双断言）、判据自检正反例。变异自证双红（摘包裹→恰 TC-SWP-01 红、清单外加 width:123→恰 02/03 红）后还原。

**评审（code-review-skill，只读）修复明细**：P0-1 / P1-1（`.admin-drawer-close` 与 `.lib-drawer-close` 命中区 31×28 <36 → inline-flex + min 36×36，同步球员库同病）/ P1-2（静态闸门落地，见上）/ P1-3（e2e 覆盖缺口补齐，见上）/ P2-1、P2-2（AdminLayout 变宽分支）/ P2-3（⑫ 补 /bind + 动态详情 id）/ P3-1（scrollIntoView reduced-motion 降级）——均已修。**登记已知不改**：P2-4 ⑫ 只量 `documentElement`，`.table-wrap` 内部横滚不可见（实测 /market 内部 434 vs wrap 288 仍绿灯）——26/26 口径是「当时本机数据/权限条件下无文档级溢出」；P3-2 641–1024 中屏页签横滑无渐隐规则（can-left/can-right 引用只在 ≤640 块）；P3-3 `.search-suggest`/`.inbox-text`/`.ledger-book` 三处媒体块外数值改动经 A/B 实测桌面等价（授权口径内）；P3-4 横扫提交说「9 处」实为 10 处，其中 3 处实测与改前恒等（无效改动无回归）；P3-6 AdminLayout 路由自动关 effect 依赖 `[pathname]` 有意省略 `drawerOpen`（注释已说明）。**iOS 真机锁滚抽验**列 P2 人工待办（v3.1.0「锁滚真机未验」遗留的销项入口，本批不走真机轮则随 v6.22.0 真机抽验一并执行，不得静默丢弃）。

## v6.19.0 · 球员库移动端卡片化 + 全仓数值五档分段配色（2026-10-02）

**状态**：**已上线**（2026-10-02 发布，用户下令「推送」：零迁移零生产写，无迁移前置，直接 push `368a1e0..7e14248`（4 枚提交）触发 CF Workers Builds 自动部署，生产 Version **`9e371144-5756-44fe-b452-38bd0096ea03`** @2026-10-02T09:59:15Z；上线回读 `/api/health` `/api/players?limit=1` `/api/clubs` `/api/squads` `/api/market/listings` 全 200，线上入口资产 `index-gyQ30RMW.js` 与本地 6.19.0 重构建 sha256 逐字节一致、线上 JS 版本串 `6.19.0`）。typecheck 三份全清、vitest **68 文件 / 1209 例**全绿、build 成功、e2e **11/11**、测试计划 `docs/test-plans/v6.19.0-players-mobile-cards.md`（19 TC = P0 9 / P1 8 / P2 2，变异 V1–V5 全命中）、code-review-skill 独立评审 **P0 0 / P1 0** / nit 三条登记（见「登记已知不改」）。判级 minor。

**缘起与裁决**：设计走 superpowers brainstorming + visual companion（第一轮 12 屏定版式，第二轮 2 屏定配色，全程留痕进 spec §7）：① ≤900px（与筛选抽屉 `DRAWER_QUERY` 同断点）整表换铭牌卡网格、桌面 DOM 零变化；② 配色二轮：用户先令「复用球员面板三档」（v13 试色屏），改令「探索 sofifa 分段配色并应用」（v14 实测屏）——sofifa.com 实测五档（页面内联脚本常量与 `awsm.min.js` 的 `color(point)` 函数同阈值互证；球员详情页对匿名请求有登录墙，全部口径在公开静态资源取得）→ 用户拍板「五档 + 黄档换琥珀金 `#b7892b`」并升级**全仓统一**（原话「整个仓的CAPA属性等都用此配色」）；③ 实现轮用户追加：桌面表格**标记列提为固定第二列（UID 后）**。

**交付**（实现分工：B1 纯函数 / B2 UI 两个 subagent 并行——文件集不相交（lib+测试 vs 页面+CSS+e2e），接口先钉死；主会话整合、评审、提交）：
- `32875e5` **配色五档化**：`players-library.ts` 导出 `attrClass` 五档（`attr-bad/attr-weak/attr-mid/attr-solid/attr-good`，`attr-low` 退役）；`styles.css` `.attr-*` 三条改五条（直接 hex，脱离 `--ok/--warn/--bad` 变量）；`Player.tsx` 删本地三档函数改 import，面板头部 CA/PA（`ca/pa` 类型非空 number，无需守卫）、六维雷达轴数值（null 守卫）套色，属性页签值/分组均值自动跟随；`PlayersLibrary.tsx` 表格 CA/PA 列套色。
- `b5c1b30` **铭牌卡网格**：lib 层新增 `money`（自页面移入）、`SORT_KEY_LABELS`（30 键全覆盖，TC-SKL-01 锁全集）、`sortLabel`（attr 键拼「属性·X」）、`LENS_WHITELIST`/`LensChip`/`lensChips`（attr 优先恰 1 条 → 排序键 ∈ 白名单占位 → 生效筛选维度按固定顺序补位；去重、上限 2、空集不渲染；`colored` 仅 attr 与 `base_ca`——0-99 域；生效判定沿用 `autoColsFor` 口径）；页面 `narrow` 四分支（busy / empty / 卡片 / 原表格原样），卡片结构照 spec §2（76px 竖轨主位药丸 + 副位 flex-wrap 两枚一行孤行自动居中 + CA 24px/PA 17px 套色 + 姓名 `overflow-wrap:anywhere` + 标记 emoji 钉右上 `title` 全称 + TeamLogo 18px 方形（circle=false）+ 状态徽章仅非 normal（沿用 `.badge.sky/gold/...`）+ 自由身灰 chip + 56px 定宽属性列表、行序身价→违约金→徽章→影响力→lens、徽章全 0 整行隐藏）；窄屏排序行 `.lib-sortrow`（select 30 键 + `filters.attr` 非空时 attr 动态项 + 升降按钮 `sort='id'` 禁翻转；重选当前键不动方向）；**窄屏豁免「排序列不可见撤回默认」effect**——卡片没有列概念，不豁免则 19 个动态列键一选中就被弹回默认顺序；`styles.css` +224 行（一律 `lib-card-`/`lib-sortrow` 前缀，视觉参数照抄 v14 样机 `.bc-*`；**显示列窄屏隐藏**用 `.lib-chip-row:has(button.multiselect[title^='显示列'])` 精确命中——`.lib-chip-row` 是「位置」与「显示列」两个 MultiSelect 共用的类名，整类 `display:none` 会连坐藏掉窄屏抽屉的位置触发器、既有 e2e 必超时）；e2e ⑧ 适配（窄视口等 `.lib-cards .lib-card` + 首卡姓名/CA/PA/小标断言 + 表格不在 + 排序行换键 URL 断言 + 宽屏反向断言三连——不改则窄视口等 `tbody` 必超时）；**桌面标记列提为固定第二列**（`FIXED_COLUMNS` 10→11 列 UID 后插「标记」、`COL_DEFS`/`autoColsFor`/`renderCol` 的 marker 退役、页面固定列 td 补 `marker-cell`、表头计数断言 12→13）；`PlayersLibrary.test.tsx` 的 api mock 补 `mediaUrl`（窄屏卡片引入 TeamLogo 后 mock 模块缺该导出 Vitest 直接抛错，9 例红）。
- 测试：新建 `web/src/lib/players-lens.test.ts` 15 例（TC-AC-01/02 + TC-LEN-01..09 + TC-SKL-01/02 + TC-MONEY-01/02）。

**测试**：变异 **V1–V5 全命中**（V1 `attrClass` 阈值退回旧三档 → 恰 TC-AC-01/02 边界例红；V2 删去重 / V3 删上限 / V4 attr 降并列 / V5 删排序标签键，各自恰红计划预期用例；B1 实测每次变异后 sha1 对回基线无残留）。typecheck 三份全清；vitest 68/1209；build 成功；e2e 11/11（⑧ 更名「宽屏表格左栏 / 窄屏抽屉 + 铭牌卡」）。

**登记已知不改（踩坑与 nit）**：
- **测试文件落位踩坑**：`tests/` 是 node+workers-types 语义——测试文件 import 用 `window` 的 web 模块（`players-library.ts` 的 `filtersFromUrl`）报 TS2304；给 `tsconfig.tests.json` 加 DOM lib 又与 workers-types 的 `CacheStorage` 冲突（`caches.default` 没了，`guard.ts`/`media.ts` 三处红）。两路都不通后落位 `web/src/lib/players-lens.test.ts`（根 tsconfig 有 DOM；此前 `tests/roster.test.ts`/`tests/player-link.test.ts` 只是侥幸没 import 到用 `window` 的模块）。
- `:has()` 选择器基线 Chrome 105+ / Safari 15.4+ / Firefox 121+（内部平台，e2e 用系统 Chrome，接受）。
- 卡片副行 `p.clubName` 为 null 时渲染空串（status 非 free 时 clubId 恒非空，实际不可达）；升降按钮复用页面既有 `set('order', …)`、排序键用 `setFilters`（同一 URL 回写链路）。

## v6.18.0 · 市场信息架构改版（在售市场 / 海捞区 / 激活球员 / 市场情报，2026-10-02）

**状态**：**已上线**（2026-10-02 发布，用户下令「推送」；**迁移 `0058` 先 apply 生产**（`Executed 2 commands in 1.16ms`，只读核验索引在场 + `EXPLAIN QUERY PLAN` 出 `SEARCH transfers USING INDEX idx_transfers_status_time (status=?)` 无 SCAN）再 push `376ad12..368a1e0`（4 枚提交 = `c71b7ee` feat + `3905649` docs 收口 + 两枚其他会话的球员库设计 spec 文档 `b0dfb8c`/`368a1e0`）触发 CF Workers Builds 自动部署，生产 Version **`42129131-2a39-4539-a6a1-816804376efb`** @2026-10-02T08:26:16Z；上线回读 `/api/health` `/api/market/rumors` `/api/market/deals` 全 200（rumors 实测出料，deals 空数组——生产 `transfers` 表 GROUP BY 确认 0 行，为空属正确行为），`/api/market/sea-lookup?q=7` 与 `/api/market/activatable` 匿名 401（教练门控生效），退役三端点 sea-signs/cpu-board/trainees 全 404；线上入口资产 `index-Ro7yPRAS.js` / `index-Ca86Gtrc.css` 与本地 6.18.0 重构建产物 sha256 逐字节一致、线上 JS 版本串 `6.18.0`）。typecheck 三份全清、vitest **67 文件 / 1194 例**全绿（v6.17.0 基线 65/1169，净 +2 文件 / +25 例）、build 成功、e2e **11/11**、测试计划 `docs/test-plans/v6.18.0-market-ia.md`（变异 V1–V15 全命中）、code-review-skill 独立评审 **P0 0 / P1 2 已修 / P2 3 / P3 若干登记或小修**。判级 minor（退役三端点均同仓 web 同批替换、无跨仓消费）。

**缘起与裁决**（用户 2026-10-02 指令四点 + brainstorming 四问拍板）：① 市场板文案改「在售市场」；② 海捞情报台去 CPU 捞人榜、成交动态改海捞区（输入 ID/名字搜索 + 是否可捞信息条）、激活训练营球员扩展为激活球员（球员库表格仅激活相关字段、CA 排序、搜索、无筛选）；③ 新增市场情报（传闻 + 已达成交易）。四问拍板：传闻=**系统自动派生、真真假假**（插件与平台均无现成参照，从零设计）；已达成交易=**全部 completed**（7 type）；激活球员=**全部可激活 + 保留仅 trainee 模式**；市场情报=**新第四 tab**。用户补令「**注意 D1 性能**」⇒ 计划单列 D1 性能章，新增迁移 0058。

**D1 性能章（本增量主轴之一）**：迁移 **`0058_transfers_status_time.sql`** = `idx_transfers_status_time ON transfers (status, completed_at DESC, id DESC)`——deals 与传闻成交池原为 transfers 全表扫 + TEMP B-TREE（0001 只有 player/from/to/review_task 四条索引），改后沿索引早停（deals ≈50 行索引条目 + 50 次 players 主键点查 ≈**150 行/次**；EXPLAIN 锁进 TC-DEAL-06，变异「绕开索引」红）。已确认无需动作：contracts.player_id UNIQUE 自带索引（JOIN 点查）、idx_players_status 走 activatable（生产在册 570+trainee 63 ≈1,200 行/次；评审报告的「18k 行」是夹具全 normal 的产物，生产不成立——两口径已写进登记）。登记接受：sea-lookup 名字搜索 LIKE %x% ≈18,301 行/次（与球员库同口径同豁免；前缀范围扫会漏「姓氏在中间」的命中如搜 messi 匹配 L. Messi，故不改语义；FTS5 长期解）。rumors/deals 公开端点挂 `cachedJson`（scope `'market'` TTL 1h，PUBLIC_SCOPES 4→5；`/api/market`、`/api/admin` 写前缀已 purge 覆盖）。

**交付**（`c71b7ee`，29 文件）：
- `src/worker/rumors.ts`（新建）：种子 `[season, windowSeq]`（`resolveRumorWindow`：开窗取开窗、两窗之间可见赛季+0，对齐 triggerEventBatch 口径）；每 slot `seededUnit([s,w,i],0)<0.5` 真/假；真料 = 事实池（在售 top50 优先 / 市场类成交 30 走 0058 索引兜底）套**按事实方向分族**的模板（在售族=卖方语气 5 条 / 成交族=回顾式 5 条——评审 P1-2 修正：混用一套会在公开页输出「甲队考察自家球员」错句；每族 5 条保证 5 个真料槽同批轮转不重复）；假料 = seededUnit 随机 id 主键点查（过滤 retired，`ORDER BY p.id` 钉确定性）× clubs 随机队，三重守卫（不指向现效力队 / 不撞真实关系含 from 方向 / 同批模板不重复），3 轮重试仍撞跳槽（条数 0-8 可变，前端有空态）；**响应无任何真/假标记**（TC-RUMOR-07 锁泄漏面）。
- `src/worker/routes/market.ts`：四新端点——`GET /market/rumors`（公开+guard，缓存键含窗口）、`GET /market/deals`（公开+guard，全部 completed 倒序 50 条、**双 LEFT JOIN clubs**（termination 行 to NULL）、金额语义按 type 注释）、`GET /market/sea-lookup?q=`（教练门控；数字→`firstPlayerByRef` 点查 / 名字→双列折叠 LIKE LIMIT 8；**批量可捞判定 4 查询**（cpuClubIds/禁签 IN/活跃挂牌 IN/审核在途 IN）与 `checkSeaSignEligible` 逐关同源，文件头互指 + 一致性用例锁）、`GET /market/activatable`（mode=all|trainee + q + limit 钳 1..100；费用两口径 + justSigned + activatedThisWindow 批量）；三退役（sea-signs/cpu-board/trainees）。
- `contract-ticks.ts` 抽出 `CURRENT_TICKS_SQL`（与 closedRegularTicks 口径互指）；`bypass.ts` checkSeaSignEligible JSDoc 补批量副本互指；`activations.ts` 补「正式合同缺违约金 409」前置（见下）；cache scope `'market'`。
- 前端 10 文件：nav 四项（在售市场/海捞/市场情报/我的）+ MarketBoardPage h1、MarketFreePage 两段（海捞区：搜索 + 可捞徽标信息条；激活球员：模式 seg + 搜索 + 表格，`justSigned`/`activatedThisWindow`/`activationFee===null` 三态置灰）、新页 `MarketIntelPage`（/market/intel 匿名可读：传闻卡「真真假假，请自行查证 · 下窗换血」+ 交易卡）、api/queries 类型与 hook 清理（退役三端点类型全删）。

**评审（code-review-skill）与测试轮修掉的三处真缺陷**：
- **P1-1 激活按钮链路断裂（既有缺陷，本增量重写该页顺手修）**：MarketFreePage 只发 `playerId`，而 `proofMediaKey` 是后端强制字段（证据制）⇒ 按钮**必然 400**——补齐「点激活 → 选 QQ 通知截图 → `apiUpload` 拿 key → 带 key 提交」流程（复用 SideOps 通道），页面说明行更新。
- **P1-2 真料模板视角错配**：在售事实的 club 是卖家=现东家，但 3 条模板是买方视角 ⇒ 公开页每窗约 3 条「甲队考察自家球员」错句——模板按事实方向分族修正（见上）。
- **测试轮发现 `release_fee` NULL/0 → activatable 整页 500**（`activationFee` 对非正数抛 RangeError 未捕获，一名这样的球员就能让名单打不开）——行级费用 null + 前端「缺违约金合同」置灰 + 提交链 409（对齐 bypass.ts 逐字文案）；回归 TC-ACT-11 + activation.test.ts 各一例。
- **评审复验揪出 rumors 守卫死代码**：假料查询 `p.club_id` 未别名成 `clubId` ⇒ 「不指向现效力队」守卫因键名不匹配**从未生效**（TypeScript 接口与运行时键名脱节，被旧池序的抽签运气掩盖；`ORDER BY p.id` 落地重排抽签后暴露）——别名修复。教训已印证仓库既有纪律：D1 查询列必须 `AS` 成接口键名。

**测试**：`tests/market-intel.test.ts` 26 例（TC-RUMOR 10 含种子确定性/真假混排/假料守卫/泄漏锁/限流先于读库 + TC-DEAL 8 含 EXPLAIN 索引锁 + TC-LOOKUP 7 含批量判定与详情单条逐球员一致 + TC-REG）+ `tests/market-activatable.test.ts` 11 例；sea-sign-intel 29→17（判定/参照段保留，名单段改写）；回归同步 activation/bypass-routes/market-routes/weather-forecast/缓存三件套。变异 V1–V15 全命中（种子去窗号/真假恒真/假料守卫删/批量判定关删/LEFT→INNER 丢行/绕开 0058 索引/丢本队排除/trainee 混 normal/缓存键去窗口等），md5 还原核对。

**登记已知不改**：假料守卫覆盖面 = 两池抽样面（在售 top50 + 近成交 30），进行中的报价/谈判与更早成交不在比对范围（注释已写明，TC-RUMOR-05 锁现行口径）；activatable 无缓存（教练低频，读量≈在册+trainee）；`?limit=` 空串钳 1 已修（P3）；FAKE_ID_RANGE=20000 与生产 id 上界的 8.5% miss 靠多轮重抽兜底（注释已提醒扩库同步）。

## 维护 · 遗留项普查（第 0–8 节）与第 5 节最小步（2026-09-23 / 09-24 / 09-25，已 push 已部署）

**起因**：2026-09-23 用三路深度搜索（文档层 / 代码层 / 记忆层）把本仓遗留项按 0–8 节登记（0 过期表述、1 等拍板、2 未验证、3 已登记不改、4 代码层清理、5 D1 读量治理后续批次、6 文档数字漂移、7 未执行的生产写、8 赛事仓挂账）。

**第 0/4/6 节已执行**（本地提交 `dc900fc` + `8078524`，**未 push 未 deploy**）：删 10 个零引用导出 + 订正 3 处过期注释；v6.1.0 的「未提交未部署」全部订正为已提交已推送已部署；数字漂移回填（迁移 30 → 33、测试 39/539 → 50/698、e2e 9 → 11、生产版本 `627508e5` → `bd467125`、迁移 `0030` → `0033`）；v3.0.0 的「未部署」残留风险订正为已于 2026-09-21 随 `b83ec876` 上线。明细见 CHANGELOG 同名条目。

**第 5 节结论（D1 读量治理后续批次）**：主体已在v3.2.0 治完（默认浏览 18,819 → 56 行、全站 21 条读面除 free-agents 与 admin/overview 外全部 ≤105 行/次），剩下的是「**写配额换读量**」的排期清单 —— 2026-09-22 搁置它的理由（当日写配额被 `0029`+`0030` 吃掉 73.2%）现已不成立（2026-09-24 实测当日写 10 行 / 读 2,969 行，免费档日配额 5,000,000 读 / 100,000 写按账号计、四库共享），故**建不建索引是产品判断而非配额判断**。用户裁决：海捞池契约（`LIMIT 300` 无分页无筛选）**另立完整增量**——球员页按球员归属加三类操作按钮（本队 = 解约/续约、外队 = 报价、自由身 = 海捞），本轮不涉及；其余按最小步开工一步。

**本轮最小步交付**（已提交、已 push（`origin/main` = `6882e10`）、已部署上线（Version `a573ade7-b32f-4c85-bbaf-56a07e612281`，2026-09-24T03:37:52Z））
- `scripts/check-sort-index-feasibility.mjs`：候选排序表达式体检器（本地 D1 逐条 `CREATE INDEX` 后 `DROP`，零配额）。15 个候选 **15/15 通过** ⇒ D1 表达式树深度上限 100 对这批形态不构成限制（`ps` 15 项链可通过），且 `json_extract` 可出现在索引表达式里。
- `src/db/migrations/0034_players_sort_indexes_batch3.sql`（**2026-09-24 已 apply 到生产**）三条索引：`idx_players_sort_uid`（`COALESCE(CAST(SUBSTR(uid, 3) AS INTEGER), 0)`）、`idx_players_sort_ps`（15 项 `(json_extract(game_attrs,'$.PSIDn') IS NOT NULL)` 相加，与 `PS_COUNT_EXPR` 同源生成）、`idx_players_sort_initial_ca`（`COALESCE(COALESCE(base_ca, ca), 0)` —— 必须完整嵌套，只建内层匹配不上 `buildSortExprs` 套的外层 `COALESCE(…, 0)`）。
- 同源测试锁：`tests/players-sort-indexes.test.ts` 的 `INDEXED_SORTS` 8 → **11 条**（改三元组支持 `&view=initial`），新增 2 条表达式同源锁；`tests/d1.ts` 的 `MIGRATION_FILES` 追加 `0034`。

**验收（实测）**：定点 `tests/players-sort-indexes.test.ts` **37 例全绿**；变异验证（initial-ca 只建内层 + `ps` 删一项）**8 例变红** ⇒ 锁不是空转；`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **50 文件 / 709 例全绿**。

**生产 apply（2026-09-24 已执行，用户授权「0034应用」）**：三条索引合计实测 **54,919 行 `rows_written`**（占当日写配额 54.9%，在自留预算 ≤6 万行/日）；收益已兑现 —— 实测 `view=initial&sort=ca` 37,635 → **54** 行/次、`sort=uid` → **24**、`sort=ps` → **22**（`EXPLAIN QUERY PLAN` 三条均为 `SCAN players USING COVERING INDEX`，读数落 `scripts/d1-read-audit/measurements-after.json`）。清单上还剩 **11 个可建索引的键**（`base_ca` / `badges` / `growth_gap` / `position` / `growable` / `foot` / `growth_tier` / `future_star` / `china_plan` / `agent_tier` / `fc_id`，每条 18,301 行写），按每天最多 3 条继续分批；这 11 个之外还欠 `view=initial` 口径的 `pa` / `growth_gap` 两个变体（本批只做了该口径下的 `ca`）；`attr:*` 34 键与姓名子串查找属架构级（物化子表 / FTS5 trigram），不在此列。顺带订正：审计报告 §5.5 的 `sort=name` 候选**早已由迁移 `0033`（2026-09-23 apply）完成**，该行此前已过期。证据与逐条豁免理由见 `scripts/d1-read-audit/README.md` §5.3 / §5.5。

**第 5 节续做 · 排序索引 batch 4/5（2026-09-24 / 09-25 已 apply 到生产）**：排期由用户裁决「先看看剩余写限额，能推几条是几条」驱动 —— 先实测当日配额余量再决定推几条，因此这一批是**配额判断**（不是产品判断）。

- 配额实测（`scratch/quota-check.mjs`，走 Cloudflare GraphQL `d1AnalyticsAdaptiveGroups`）：2026-09-24T23:49Z `whl-club` 读 221,080（4.4%）/ 写 54,997（55.0%），**账号池当日余量 ≈44,541 行 ⇒ 2 条索引（36,602）放得下、3 条（54,903）会超** ⇒ 拆成 `0035`（2 条，UTC 归零前 apply）与 `0036`（3 条，归零后 apply）。当日终值 `whl-club` 写 **91,604 行 = 91.6%**（贴顶用满）；次日 `0036` 写 **54,909 行 = 54.9%**。
- `src/db/migrations/0035_players_sort_indexes_batch4.sql`（**2026-09-24T23:54Z apply**）：`idx_players_sort_position`（12 项 `CASE position WHEN …`，即 `POSITION_SORT_CASE` 去掉 `players.` 限定符 —— SQLite 索引表达式里禁用 `.` 运算符）、`idx_players_sort_growable`。选这两条的理由：它们是 `web/src/lib/players-library.ts` 的 `FIXED_COLUMNS`（表头常驻、不可隐藏），暴露面最大，表达式也最安全。
- `src/db/migrations/0036_players_sort_indexes_batch5.sql`（**2026-09-25T00:00Z apply**）：`idx_players_sort_badges`（`(COALESCE(badges_silver,0) + COALESCE(badges_gold,0))`）、`idx_players_sort_base_ca`、`idx_players_sort_foot`。**刻意跳过 `growth_gap`**：它在默认视图下可静态索引，但 `view=initial` 口径下 pa/ca 换成另一套表达式，单独建默认视图那条只覆盖一半场景 ⇒ 与 `view=initial` 的 `pa` 变体同轮处理（理由写进迁移注释）。
- 操作技巧（可复用）：`wrangler d1 migrations apply` 会把目录里所有 pending 一次做完，为在归零前只推 0035，先把 0036 **临时 `mv` 到 `scratch/0036-pending.sql`**，`wrangler d1 migrations list whl-club --remote` 确认只剩 0035，apply 后再 mv 回。
- 同源锁：`scripts/measure-d1-reads.mjs` 补 5 条探针（`sort-position` / `sort-growable` / `sort-badges` / `sort-base-ca` / `sort-foot`，此前这 5 个键**根本没有探针**）；`tests/players-sort-indexes.test.ts` 的 `INDEXED_SORTS` 11 → **16 条**（schema 断言用例名同步改「十六条」）；`tests/d1.ts` 的 `MIGRATION_FILES` 追加两个文件。
- **收益实测**：`sort=position` 37,635 → **22**、`sort=growable` → **22**、`sort=badges` → **22**、`sort=base_ca` → **54**、`sort=foot` → **22**。**副产品**：0036 生效前实测这三条恰好各 37,635 行，把审计报告 §5.1 那句「剩余 13 个单表排序键各 37,635 行/次」的**类级推断变成直接实测**。
- **验收**：`npm run typecheck` 三份 tsconfig 全清；`npx vitest run` **50 文件 / 724 例全绿**；生产 `sqlite_master` 核对 `idx_players_sort_%` **11 → 16 条**（只读查询，`rows_written: 0`）。
- **还剩 6 个**（`growth_gap` / `growth_tier` / `future_star` / `china_plan` / `agent_tier` / `fc_id`），仍按每天最多 3 条分批；`view=initial` 口径另欠 `pa` / `growth_gap` 两个变体。**代价**：`players` 索引 16 → **21** 条，全量重导 upsert 成本随之从 201,311 涨到 **256,214** 行（口径见 `scripts/players-import/README.md`）。证据与逐条豁免理由见 `scripts/d1-read-audit/README.md` §3.3 / §5.1 / §5.3 / §5.5。⇒ **此行的「还剩 6 个 / 索引 21 条」是 batch 4/5 收口时的账面；`growth_tier` 与 `future_star` 两条已由下一节 batch 6 收掉（剩 4 个、索引 23 条）**。

**第 5 节续做 · 排序索引 batch 6（2026-09-25 已 apply 到生产）**：本批**换了选键依据** —— batch 4/5 是「配额能推几条推几条」，本批先查清「这 6 个键到底有没有人用」再选，查证结果推翻了原计划。

- **查证否掉原计划**：① `web/src/lib/players-library.ts:273` 的 `DEFAULT_COLS = ['marketValue', 'badges']` ⇒ 这 6 个键**一个都不是默认可见列**，排序要用户先手动挑列才发生；② 用户真正会做的是**筛选**，而筛选侧走**裸列**（`players.growth_tier = ?`，`src/worker/routes/players.ts:295-320`）与排序侧的 `COALESCE(col, 0)`（`:80-88` `buildSortExprs`）**不同源** ⇒ 表达式索引帮不上筛选。这就是「排序降了、筛选没降」的机制。
- **设计裁决（否掉「排序改裸列 + 普通列索引」）**：排序侧不动（仍 `COALESCE(col, 0)`），索引建 `(COALESCE(col, 0), id)`，**筛选侧改成 `COALESCE(col, 0) = ?` 与索引同源**。理由：keyset 游标拿排序表达式当键，裸列一旦为 NULL 比较恒为假会**静默漏行**（`src/worker/routes/players.ts:96` 的 years 注释写明这条规矩），而这五列在 `src/db/migrations/0001_init.sql:18-23` 是可空的（生产当前 NULL 数 0，但口径不该依赖数据现状）。两条路的写配额相同。
- `src/db/migrations/0038_players_sort_indexes_batch6.sql`（**2026-09-25 已 apply**，报 `Executed 3 commands in 62.85ms`）：`idx_players_sort_growth_tier`（`COALESCE(growth_tier, 0), id`）、`idx_players_sort_future_star`（`COALESCE(is_future_star, 0), id`）。**apply 绕开未授权的 `0037`**：`0037_offers.sql` 是另一会话在途的报价子系统迁移，用仓库配置跑 `d1 migrations apply` 会把它一起 apply ⇒ 用临时配置 `scratch/wrangler-0038.jsonc`（`migrations_dir: "migrate-0038"`，目录里只放 0038）先 `migrations list --remote` 确认只剩 0038 再 apply；apply 后账本核对最新 = `0038`、上一条 = `0036` ⇒ 0037 未被 apply。
- 同源锁：`scripts/measure-d1-reads.mjs` 补 **9 条探针**（6 个未建索引键 + `view=initial&sort=pa` + 2 条筛选形状）；`tests/players-sort-indexes.test.ts` 元组加第 4 元素 `filter`、新增 2 条「等值筛选走同一条索引」用例、`INDEXED_SORTS` 16 → **18 条**；`tests/d1.ts` 的 `MIGRATION_FILES` 追加 `0038`。
- **关键发现（SQLite 计划器，`scratch/probe-0038-plan.mjs` 七种组合实测）**：索引首列被等值约束时，SQLite **不再用它出 ORDER BY** —— 只排序 → `SCAN … USING COVERING INDEX`（有序、无临时排序）；筛选 + 同键排序（含 ASC / 无 id 尾列变体）→ `SEARCH … USING COVERING INDEX (…=?)` + **`USE TEMP B-TREE FOR ORDER BY`**。⇒ 筛选侧收益是「读量从全表扫降到命中子集」，不是提前停；用例因此只锁 `SEARCH`，不断言无临时排序。
- **收益实测**：`sort=growth_tier` 37,635 → **22**、`sort=future_star` → **22**、`sort=growth_tier&growth_tier=3` 18,302 → **1**、`sort=future_star&is_future_star=1` 18,504 → **307**（读数落 `scripts/d1-read-audit/measurements-after.json`）；未建索引的 `china_plan` / `agent_tier` / `fc_id` / `growth_gap` / `view=initial&sort=pa` 仍 37,635（把 §5.1 的类级推断再实测一次）。生产 `sqlite_master` 核对 `idx_players_sort_%` **16 → 18 条**；生产 EXPLAIN：排序 `SCAN players USING COVERING INDEX idx_players_sort_growth_tier`、筛选 `SEARCH players USING COVERING INDEX idx_players_sort_growth_tier (<expr>=?)`。
- **写入记账**：本次 apply 实写 **≈36,607 行**（apply 前当日 `whl-club` 写 55,075 → apply 后 **91,682 = 91.7%**）⇒ **当日写额度已贴顶，剩余 ~8,318 行放不下第三条索引（18,301）**，本批到此为止。
- **验收**：`npm run typecheck` 三份 tsconfig 全清（当时 16 个错误全落在另一会话在途的 `tests/offers.test.ts`，本批四个文件零错误）；`npx vitest run` **52 文件 / 762 例全绿**（基线 50/724，多出的 2 文件来自另一会话在途的 offers 测试）；`npm run build` 成功。
- **还剩 4 个**（`china_plan` / `agent_tier` / `fc_id` / `growth_gap`）+ `view=initial` 口径的 `pa` / `growth_gap` 两个变体；这四个键与 `growth_tier` 同性质（排序表达式 + 裸列筛选），可照本批配方用一条索引收两面。**代价**：`players` 索引 21 → **23** 条（upsert 重导成本口径需按同一方法重算，本批未做）。证据与逐条豁免理由见 `scripts/d1-read-audit/README.md` §5.1 / §5.5。

## 外部依赖与待输入

| 依赖 | 影响增量 | 状态 |
|---|---|---|
| 平台 D1 创建（wrangler d1 create whl-club） | 部署 | 已完成（`whl-club` / `73154873-d5ae-42b0-a630-25f5ef60053d`） |
| 平台部署域必须是 .whleague.win 子域（共享 cookie） | 部署 | 已定并上线 `club.whleague.win` |
| PlayStyle 图标资产包（`assets/icons/playstyles/{id}.webp`） | v0.2.0 球员卡 | 待供给（缺图降级 🥇🥈；`web/public/assets/` 现只有 `brand/`） |
| 工资帽数值（随赛季大名单） | v0.3.0 工资帽 | config 项，不阻塞（`wage_cap` 无默认值） |
| 球员库源数据（FC Editor 逐队导出）：`E:\BaiduNetdiskDownload\FC Editor by decoruiz Alpha v21.5_2\player_tables\`（每队一个 `{id} - {Team}.xlsx`）；口径 `fc_id` = EA id 为 upsert 键、`prestige` ← `internationalrep`(1-5)、`base_ca` = 导入时 CA、`game_attrs` = FC 源 61 列 | 后续增量补录 / 重导 | 参考路径：首灌已于 2026-09-18 执行（入库 18301）；此逐队源供后续核对与增量补录用 |
| 球员库导入通道 | 球员库首灌 | 已裁决：管理端网页通道要 OIDC 会话（离线脚本拿不到），走 `scripts/players-import/generate-sql.ts` 产分片 SQL + D1 REST `/query`；`--file` 通道遇 FK / 大事务会因 `PRAGMA defer_foreign_keys` 失效整批回滚 |
| 30 人缺字段补录工件（`scripts/players-import/overlay-missing.ts` + `missing-fields-30.csv`，源缺 `naID` / `FootID`，需人工填值） | 球员库收口 | **等令，未执行**（生产现 18301 人，2026-09-20 查证） |
| 球员库 D1 读消耗的量化与治理（v3.1.1 步骤 1 原计划：生产 `rows_read` 抽样 + 按 URL 统计重复率与命中率 + 必要时只读统计端点；再据此选「缓存/查询微调 / 静态快照 / 只改前端」） | v3.2.0 | **已完成（2026-09-22 上线，Version `7c5b5879`）**——30 形状生产实测（默认浏览一页 18,819 → **56 行**、容量 265 → 89,285 次/日、海捞名单 36,274 → **843**）＋去整表 COUNT（列表契约不再带 `total`）＋两级缓存与代际键 purge＋迁移 `0029`/`0030`；8 个全表扫排序键与姓名查找逐条豁免（报告 §5.5），FTS5 与 `attr:*` 物化子表登记为独立主题。范围 / 14 项裁决 / 分步 / 验收 / 风险见上方「v3.2.0」节 |
| 16 队队籍回填工件（`scripts/prod-20260919-roster-backfill/01-roster-backfill-16.sql`，444 人幂等 UPDATE，只写队籍不造合同） | v1.5.0 后收口 | **已执行**（2026-09-20，444 行；复查全库 assigned 551 = CPU 4 队 107 + 本批 444） |
| S9 窗基线工件（`scripts/prod-20260920-s9-window-baseline/`：直造一条已关季初常规窗 + 62 行 `result_confirmations` 与 50 行 `match_attendance` 的 `window_seq` 0→1） | 生产数据侧 | **已执行**（2026-09-20 经 `--command` 逐条跑：changes 1 / 62 / 50 与期望一致，验收 9 项全中 → `windows_s9=1, w1_closed=1, open_windows=0, rc_one=62, ma_one=50, season_status=preparing`；代价：该窗 ≈117.5m 维护费与死忠演化不会被任何关窗批收取） |
| 20 队（含 CPU）队籍对齐工件（源 `FC Editor…/player_tables/s901` 队壳文件；`scripts/prod-20260920-s9-club-align/`：570 人按队壳对齐，481 条 `UPDATE players SET club_id`（改队 158 + 认领 323），只写队籍一列） | 生产数据侧 | **已于 2026-09-21 执行**（481 语句 / rows_written 962 / touched 481；验收：已对齐 570、剩余差异 0、入籍 874 = 551+323、自由身 17427，逐队人数与预估逐队吻合）；合同批的 84 行异队冲突已归零（16 队 462 行全部可导）；**遗留 304 人（275 人不在联盟世界任何一线队名单 + 29 人所在队在平台不存在）已于 2026-09-21 由 `scripts/prod-20260921-s9-free-leftover/` 释放自由身（`club_id = NULL` + `status = 'free'`）** |
| 16 队合同导入（源 `E:\Downloads\一线队-S9.csv`；`scripts/prod-20260920-s9-contracts/`：生成器 + 462 条带守卫 `INSERT … SELECT` 10 片 + 执行器 `exec-shards.mjs` + 预检/验收/回滚/报告） | 生产数据侧 | **已于 2026-09-21 执行**（先 apply 迁移 0028；10 片 = 462 语句 / changes 462 / rows_written 1386；逐行复核 462 / 命中 462 / 差异 0；验收 11 列全中 —— 462 行全 `import`、formal 399 / trainee 63、`bad_*` 全 0；逐队 16 行与效力年分布（0 赛季 163…2.5 赛季 79）全中；`players` 未被本批改写、6 张守卫表仍 0）。刻度口径 `service_ticks = 当前刻度(1) − 2×效力年`、`protection_ticks = service_ticks + 3`（训练营 NULL）。**v3.0.0 已于 2026-09-21 上线（Version `b83ec876`，见本文件v3.0.0 节「遗留」）** ⇒ 面板侧残留风险已消除；该目录 README §11.8 首条已同口径订正 |
| S9 遗留球员释放自由身（`scripts/prod-20260921-s9-free-leftover/`：304 名「在册但不在联盟世界 20 队名单」者 → `club_id = NULL` + `status = 'free'`，304 条幂等 UPDATE 2 片 + 回滚 + 预检/验收/报告/README） | 生产数据侧 | **已于 2026-09-21 执行**（用户 2026-09-21 裁定口径「clubID改null，status改free」；304 语句 / rows_written 912；验收六列全中：`want_rows` 304 / `still_rostered` 0 / `status_not_free` 0 / `null_club` 17731 / `rostered_now` 570 / `touched` 304，逐队名单回到联盟世界人数） |
| 全部自由身补标 `status='free'`（`scripts/prod-20260921-s9-free-status/`：一条带守卫的批量 UPDATE，把其余 17427 名既存自由身补齐，只写 `status`/`updated_at`） | 生产数据侧 | **已于 2026-09-21 执行**（用户裁决「球员库里只要没在 20 队的 status 都应该是 free」；Rows written 34854 = 17427×2，`touched` 17427；验收七列全中 → 自由身 17731 全 `free`、在册 570 全 `normal`、`bad_free_with_club` 0、守卫表全 0）。现态：在册 570（全 `normal`）/ 自由身 17731（全 `free`） |
| 20 队（含 CPU）能力导入（源 `FC Editor…/player_tables/s901`；`scripts/prod-20260920-s9-abilities/`，口径 **Case B**：只改现值 `ca`/`pa` + `json_set` 合并 34 项能力项与 `RoleID1-5`/`PSID1-15`，**不动 `base_ca`/`$.CA`/`$.PA`/队籍**） | 生产数据侧 | **已于 2026-09-21 执行**（两片 = 200 + 57 条语句 / rows_written 400 + 112 = 512 写；执行前 `--verify` 报差异 257 与语句数一致、执行后 **570 / 570 / 差异 0**；验收六列 `touched 257` / `delta_gt0 254` / `null_core 0` / `gold_rows 35` / `gold_slots 36` / `ca_vs_attr 254`）。涨幅以 delta = `ca`−`base_ca` 形式存在：换版按 delta 继承、解约被剥掉、报名合规停在换版前（口径已用户裁定接受）；`gold_rows/slots` 量的是「范围内持有金徽的行/槽」= 状态数，本批**变更**为 4 行 / 5 槽（原工件把 4/5 写成 SQL 期望，已更正） |
| 队表导出工件（S10 回灌 FC Editor；`scripts/prod-20261011-s10-export-squad/gen-export.ts`：只读生产 D1 生成 20 队 × 61 列 `Squad Info` xlsx + `--verify` 逐列自检 + `--diff-prev` 与上一代存档全字段逐字符对照） | 换版回灌 / 存档 | **已交付（2026-10-11，离线，只读生产不写库）**——570 人 / 20 队，逐队行数与 s901 差 +0 全中；**导出忠实线上库**（用户 2026-10-11 裁定）：角色 / 花式按库内槽位顺序 + 平台反查表 `web/assets/ref/*.json` 出值，`One Club Player` / `Injury Prone` 这类库内无槽位的生涯特性**不回填**（98 行），数值取 `ca` / `pa` 与 `game_attrs` 现值。对照口径 570 人 × 61 列 = **34,770 单元格**：A 硬闸 0（S9 时两侧逐字一致，非 0 即停下人工确认）/ B 数值 0 / C 文本 180 / D 平台侧可编辑 6（168 人 186 处，均为平台侧真值与 s901 快照不同源，三类成因见工件 README §6）；`--squad first_team` 实测 505 人（生产 `registrations` season 9 = 505 一线队 + 65 训练营）。**落点：`E:\BaiduNetdiskDownload\FC Editor by decoruiz Alpha v21.5_2\player_tables\s10\`（新建目录，只放 20 个 xlsx，未动 s901）**；三列缺口（`birthdate` / `playerjointeamdate` / `contractvaliduntil`）按用户裁定「s901 照抄、新人留空」。用法与列映射见 `scripts/prod-20261011-s10-export-squad/README.md` |
| **平台内自助导出**（管理端一键导出当前 S 队表 xlsx，免离线脚本 + wrangler 凭据；需新建前端下载通路 + 只读导出端点） | 远期 | **未排期**——用户 2026-10-11 裁定「先制作离线，线上导出仅纳入远期计划」。前置：`web/src` 目前无 `Blob`/`createObjectURL` 下载助手，`xlsx` 已在 deps（`web/src/lib/imports.ts` 懒加载用），导出端点可照 admin 路由 `🛡=requireAdmin` 惯例挂 `src/worker/routes/admin/` 下 |
