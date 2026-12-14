// 站内信弹窗候选查询（v6.90.0）：分层分级机制 —— 只挑模板 popup='high' 的最早一条未读。
// 本期无 high 模板 ⇒ 调用方传入空数组直接返回 null；将来改 notify-meta 一处即生效。
import type { ReportPopupItem } from '../contract/reports.ts';

interface PopupRow {
  id: number;
  template: string;
  payload: string;
  created_at: string;
}

export async function findPopupCandidate(
  db: D1Database,
  userId: number,
  highTemplates: string[],
): Promise<ReportPopupItem | null> {
  if (highTemplates.length === 0) return null;
  const row = await db
    .prepare(
      `SELECT id, template, payload, created_at FROM notifications
       WHERE channel = 'web' AND user_id = ? AND read_at IS NULL AND template IN (${highTemplates.map(() => '?').join(', ')})
       ORDER BY id ASC LIMIT 1`,
    )
    .bind(userId, ...highTemplates)
    .first<PopupRow>();
  if (!row) return null;
  let text = '';
  let ref: { type: string; id: number } | null = null;
  let href: string | null = null;
  try {
    const parsed = JSON.parse(row.payload) as { text?: unknown; ref?: { type?: unknown; id?: unknown }; href?: unknown };
    if (typeof parsed.text === 'string') text = parsed.text;
    if (parsed.ref && typeof parsed.ref === 'object' && typeof parsed.ref.type === 'string' && Number.isInteger(parsed.ref.id)) {
      ref = { type: parsed.ref.type, id: parsed.ref.id as number };
    }
    if (typeof parsed.href === 'string' && parsed.href.length > 0) href = parsed.href;
  } catch {
    // 坏 payload 按空文本返回，不让弹窗端点 500
  }
  return { id: row.id, template: row.template, text, ref, href, createdAt: row.created_at };
}
