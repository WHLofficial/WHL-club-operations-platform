// 站内信落点解析（v6.40.0）：模板专属落点 → ref 精确 → 类目固定落点 → null（不可点）。
// 纯函数，不读路由/不读身份——身份相关的降级（如访客看不到 venue 页签）由目标页自己兜底。
import { categoryOf, type NotifyRef } from '../../../src/core/notify-meta.ts';

/** 收件方确定为「发起方（买方）」的报价模板：单子在「我送出的」箱子里，其余默认「我收到的」。
 *  offer_intent_lost（v6.55.0）：落选方是买方、单在 box=out，显式入组——不得进 NEGO_TEMPLATES
 *  （归类后深链会被改写成谈判桌页签），也不得依赖默认 box=in。 */
const OUTBOX_OFFER_TEMPLATES = new Set(['offer_rejected', 'offer_auto_rejected', 'offer_intent_lost']);

/** 议价类模板：走谈判桌页签，不放 box / offer（议价单不在报价箱列表里）。 */
const NEGO_TEMPLATES = new Set([
  'offer_intent_created',
  'offer_intent_window_open',
  'offer_intent_confirmed',
  'offer_intent_closed',
]);

export interface NotifyLinkItem {
  template: string;
  clubId: number | null;
  ref: NotifyRef | null;
  /** v6.90.0：worker 生成的完整落点（报告类目用）；以 /reports/ 开头时优先于一切推断。 */
  href?: string | null;
}

/** 报价类的箱位（in 我收到的 / out 我送出的）。 */
export function offerBoxOf(template: string): 'in' | 'out' {
  return OUTBOX_OFFER_TEMPLATES.has(template) ? 'out' : 'in';
}

function offerListLink(template: string): string {
  const box = offerBoxOf(template);
  return `/market/desk?tab=offers&box=${box}`;
}

/**
 * 一条站内信点下去该去哪；null = 没有可靠落点（行渲染为不可点）。
 * 需要 clubId 的类目（赛果/事件/窗口/命名）在 item 没带 clubId 时返 null——宁不可点，不猜队。
 */
export function notificationLink(item: NotifyLinkItem): string | null {
  const { template, clubId, ref } = item;
  if (item.href && item.href.startsWith('/reports/')) return item.href;
  // v6.53.0 场馆经营：两条开窗/档期提醒按模板名落到独立的 /venue 页（类目仍是 window，
  // 但不能走 case 'window' 的 /clubs/:id?tab=desk，那会把 window_signals / sea_* 一起带偏）。
  // 放在 categoryOf 之前：落点只依赖模板名，不依赖 NOTIFY_META 的同步时序。
  if (template === 'venue_window_open' || template === 'venue_slot_reminder') return '/venue';

  const cat = categoryOf(template);
  if (!cat) return null; // 未知模板：前端不认，不可点（徽章也只显示原文）

  if (ref) {
    switch (ref.type) {
      case 'player':
        return `/players/${ref.id}`;
      case 'shop_order':
        return `/shop?order=${ref.id}`;
      case 'offer':
        return NEGO_TEMPLATES.has(template)
          ? '/market/desk?tab=nego'
          : `${offerListLink(template)}&offer=${ref.id}`;
      case 'report':
        return '/reports';
    }
  }

  switch (cat) {
    case 'offer':
      return NEGO_TEMPLATES.has(template) ? '/market/desk?tab=nego' : offerListLink(template);
    case 'shop':
      return '/shop';
    case 'growth':
      return '/club'; // 新信带 playerId 时上面已走 /players/:id
    case 'activation':
      return '/market/activation';
    case 'result':
      return clubId !== null ? `/clubs/${clubId}?tab=results` : null;
    case 'event':
    case 'window':
      return clubId !== null ? `/clubs/${clubId}?tab=desk` : null;
    case 'naming':
      // 冠名市场在消费中心的「球场与冠名」页签，不在俱乐部只读场馆页
      return '/shop?tab=venue';
    case 'report':
      return '/reports';
  }
}
