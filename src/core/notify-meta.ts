// 站内信元数据（v6.40.0）：模板 → 中文徽章 + 八类类目，worker 与前端共用的唯一真源。
// 前端收件篮与 web/src/lib/notify-links.ts 都 import 本文件 ⇒ 必须零 import
// （守卫 tests/core-zero-import.test.ts 的 PURE_DATA_MODULES：一旦有依赖，env/hono 会顺进前端 bundle）。
// 模板集合与 src/worker/notify.ts 的 renderNotification case 字面量双向相等（守卫 src/core/notify-meta.test.ts）。

export type NotifyCategoryId =
  | 'result'
  | 'growth'
  | 'offer'
  | 'activation'
  | 'event'
  | 'naming'
  | 'shop'
  | 'window'
  | 'report';

export interface NotifyCategory {
  id: NotifyCategoryId;
  /** 页签与徽章上的中文名 */
  name: string;
  /** 沿用既有 .badge 修饰色（web/src/styles.css 的 .badge.<tone>）——配色不新造 */
  tone: 'green' | 'gold' | 'blue' | 'sky' | 'orange' | 'purple' | 'red' | 'gray';
}

/** 类目顺序 = 收件篮页签顺序。 */
export const NOTIFY_CATEGORIES: readonly NotifyCategory[] = [
  { id: 'result', name: '赛果', tone: 'green' },
  { id: 'growth', name: '成长', tone: 'gold' },
  { id: 'offer', name: '报价', tone: 'blue' },
  { id: 'activation', name: '激活', tone: 'sky' },
  { id: 'event', name: '事件', tone: 'orange' },
  { id: 'naming', name: '命名', tone: 'purple' },
  { id: 'shop', name: '商城', tone: 'red' },
  { id: 'report', name: '报告', tone: 'green' },
  { id: 'window', name: '窗口', tone: 'gray' },
];

/** 站内信分级（v6.90.0）：high = 走弹窗通道；normal = 收件篮（默认）；silent = 静默不提示。 */
export type NotifyPopupLevel = 'high' | 'normal' | 'silent';

export interface NotifyMeta {
  /** 徽章文案（4 字，同一模板恒同一枚） */
  label: string;
  category: NotifyCategoryId;
  /** 分层分级：缺省视为 'normal'（既有 50 个模板零改动）；本期没有 high 模板，弹窗不生效。 */
  popup?: NotifyPopupLevel;
}

/** 44 个模板一一对应一枚徽章（原始模板名走徽章 title，不丢信息）。 */
export const NOTIFY_META: Record<string, NotifyMeta> = {
  result_confirmed: { label: '赛果确认', category: 'result' },
  levelup: { label: '球员成长', category: 'growth' },
  offer_received: { label: '收到报价', category: 'offer' },
  offer_countered: { label: '对方还价', category: 'offer' },
  offer_accepted: { label: '报价接受', category: 'offer' },
  offer_rejected: { label: '报价被拒', category: 'offer' },
  offer_withdrawn: { label: '报价撤回', category: 'offer' },
  offer_expired: { label: '报价过期', category: 'offer' },
  offer_auto_accepted: { label: '自动接受', category: 'offer' },
  offer_auto_rejected: { label: '自动拒绝', category: 'offer' },
  offer_intent_created: { label: '议价意向', category: 'offer' },
  offer_intent_window_open: { label: '窗口开启', category: 'offer' },
  offer_intent_confirmed: { label: '议价确认', category: 'offer' },
  offer_intent_closed: { label: '议价关闭', category: 'offer' },
  // v6.55.0 意向单多笔并存：卖方确认了别家，本方意向单被收口批自动失效
  offer_intent_lost: { label: '落选意向', category: 'offer' },
  activation_notice: { label: '激活通知', category: 'activation' },
  activation_reported: { label: '激活上报', category: 'activation' },
  activation_matched: { label: '激活匹配', category: 'activation' },
  activation_passed: { label: '激活未过', category: 'activation' },
  activation_match_expired: { label: '匹配过期', category: 'activation' },
  event_triggered: { label: '事件触发', category: 'event' },
  event_resolved: { label: '事件解决', category: 'event' },
  event_deadline: { label: '临近截止', category: 'event' },
  naming_mood: { label: '冠名情绪', category: 'naming' },
  naming_terminated: { label: '冠名终止', category: 'naming' },
  naming_champion: { label: '冠名夺冠', category: 'naming' },
  naming_offer: { label: '冠名报价', category: 'naming' },
  naming_offer_activated: { label: '冠名生效', category: 'naming' },
  shop_order_approved: { label: '工单通过', category: 'shop' },
  // v6.58.0 候选名单跟踪：挂牌 / 签走 / 解约，归转会窗口类目
  shortlist_listed: { label: '候选挂牌', category: 'window' },
  shortlist_sold: { label: '候选签走', category: 'window' },
  shortlist_released: { label: '候选解约', category: 'window' },
  shop_order_rejected: { label: '工单驳回', category: 'shop' },
  window_signals: { label: '窗口信号', category: 'window' },
  // v6.49.0 到期引擎：报价将到期提醒 / 签约谈判超时与将超时
  offer_deadline: { label: '报价临近', category: 'offer' },
  negotiation_timeout: { label: '谈判超时', category: 'offer' },
  negotiation_deadline: { label: '谈判临近', category: 'offer' },
  // v6.50.0 海捞两阶段·暗标段（保密出标 → 统一开标）：胜出 / 未成 / 开标公告 / 临近截止
  sea_sealed_lead: { label: '暗标胜出', category: 'window' },
  sea_sealed_lost: { label: '暗标未成', category: 'window' },
  sea_batch_open: { label: '暗标开标', category: 'window' },
  sea_sealed_deadline: { label: '暗标临近', category: 'window' },
  // v6.64.4 上调/下放：练满自动开 / 预约 / 窗关强约
  promotion_opened: { label: '上调开启', category: 'window' },
  promotion_reserved: { label: '上调预约', category: 'window' },
  promotion_forced: { label: '上调强约', category: 'window' },
  // v6.53.0 场馆档期 P0：开窗通知 / 关窗前未排满提醒
  venue_window_open: { label: '场馆开窗', category: 'window' },
  venue_slot_reminder: { label: '档期提醒', category: 'window' },
  // v6.54.0 闹涨薪：要求生成 / 24h 截止提醒 / 终局回执 / 直拒档全联盟通告
  //（归 offer 类——合同谈判域。ref 刻意不造：落点 /market/desk?tab=negotiations&demand=<id>
  // 不是 NotifyRef 三型之一；深链 id 由 queueClubNotification 附加进 payload.demandId
  // （worker/notify.ts，仅当生成点 data 带正整数 demandId），前端据此拼深链，见设计 §10.1）
  demand_created: { label: '球员要求', category: 'offer' },
  demand_deadline: { label: '要求临近', category: 'offer' },
  demand_resolved: { label: '要求了结', category: 'offer' },
  demand_rejected_public: { label: '放行通告', category: 'offer' },
  // v6.90.0 数据报告中心：三模板同属 report 类目，默认 normal（不弹窗）
  report_tournament_ready: { label: '赛事报告', category: 'report' },
  report_team_ready: { label: '球队复盘', category: 'report' },
  report_annual_ready: { label: '年度报告', category: 'report' },
};

/** 某分级下的全部模板（弹窗通道查 high；本期 base 为 [] ⇒ 端点恒返回 null）。 */
export function templatesWithPopup(level: NotifyPopupLevel): string[] {
  return Object.keys(NOTIFY_META).filter((t) => (NOTIFY_META[t].popup ?? 'normal') === level);
}

/** 未知模板 ⇒ null（前端退化：无修饰色徽章 + 原始模板名 + 不可点）。 */
export function categoryOf(template: string): NotifyCategoryId | null {
  return NOTIFY_META[template]?.category ?? null;
}

export function notifyCategory(id: string): NotifyCategory | null {
  return NOTIFY_CATEGORIES.find((c) => c.id === id) ?? null;
}

/** 某类目的全部模板（服务端 ?category= 过滤用，避免在 worker 里手抄第二份清单）。 */
export function templatesOf(id: NotifyCategoryId): string[] {
  return Object.keys(NOTIFY_META).filter((t) => NOTIFY_META[t].category === id);
}

export type NotifyRefType = 'offer' | 'player' | 'shop_order' | 'report';

export interface NotifyRef {
  type: NotifyRefType;
  id: number;
}

function refId(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : null;
}

/**
 * 从生成点 data 里抽跳转用的实体 ref（落库进 payload.ref，前端精确跳转用）。
 * 只认 UI 今天真能定位的三型：报价单 / 球员 / 商城工单——赛果、事件、命名、窗口
 * 没有可用实体页，刻意返 null（宁缺勿错：猜落点比不跳更糟）。
 */
export function notificationRefOf(template: string, data: Record<string, unknown>): NotifyRef | null {
  const meta = NOTIFY_META[template];
  if (!meta) return null;
  // 候选名单三模板落在 window 类目（没有实体页），但 data.playerId 能定位球员页
  if (template.startsWith('shortlist_')) {
    const id = refId(data.playerId);
    return id === null ? null : { type: 'player', id };
  }
  if (meta.category === 'offer') {
    const id = refId(data.offerId);
    return id === null ? null : { type: 'offer', id };
  }
  if (meta.category === 'growth' || meta.category === 'activation') {
    const id = refId(data.playerId);
    return id === null ? null : { type: 'player', id };
  }
  if (meta.category === 'shop') {
    const id = refId(data.orderId);
    return id === null ? null : { type: 'shop_order', id };
  }
  if (meta.category === 'report') {
    const id = refId(data.reportId);
    return id === null ? null : { type: 'report', id };
  }
  return null;
}
