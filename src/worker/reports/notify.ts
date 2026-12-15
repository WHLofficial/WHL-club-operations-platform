// 报告站内信（v6.90.0）：教练侧走既有 queueClubNotificationEx，年度报告广播到全体站内信用户。
import type { Env } from '../env.ts';
import { queueClubNotificationEx } from '../notify.ts';
import { isOidc } from '../../lib/session.ts';
import { renderNotification } from '../notify.ts';
import { notificationRefOf } from '../../core/notify-meta.ts';

/** 给某俱乐部的教练排一条报告通知；失败只记日志，不阻塞报告生成。 */
export async function queueReportNotify(
  env: Env,
  clubId: number,
  template: string,
  data: Record<string, unknown>,
): Promise<boolean> {
  const res = await queueClubNotificationEx(env, clubId, template, data);
  if (!res.ok) {
    console.error('[reports] 通知入队失败', template, res.error);
    return false;
  }
  return true;
}

/**
 * 年度报告广播：OIDC 模式取 auth 库绑定账号，兼容模式取赛事库未锁定用户（均 LIMIT 1000）。
 * payload 带 href 供收件篮整行跳转（report 类目落点由 worker 生成，前端不拼）。
 */
export async function queueAnnualBroadcast(
  env: Env,
  data: { year: number; reportId: number; href: string },
): Promise<boolean> {
  try {
    let userIds: number[] = [];
    if (isOidc(env) && env.AUTH_DB) {
      const r = await env.AUTH_DB.prepare('SELECT DISTINCT account_id AS uid FROM team_binding LIMIT 1000').all<{ uid: number }>();
      userIds = r.results.map((x) => x.uid);
    } else {
      const r = await env.TOUR_DB.prepare('SELECT id FROM user WHERE locked = 0 LIMIT 1000').all<{ id: number }>();
      userIds = r.results.map((x) => x.id);
    }
    if (userIds.length === 0) return true;
    const text = renderNotification('report_annual_ready', data as unknown as Record<string, unknown>);
    const ref = notificationRefOf('report_annual_ready', { reportId: data.reportId });
    const payload = JSON.stringify({ text, ...(ref ? { ref } : {}), href: data.href });
    const now = new Date().toISOString();
    const stmts = userIds.map((uid) =>
      env.DB.prepare(
        `INSERT INTO notifications (club_id, user_id, channel, template, payload, status, created_at)
         VALUES (NULL, ?, 'web', 'report_annual_ready', ?, 'sent', ?)`,
      ).bind(uid, payload, now),
    );
    for (let i = 0; i < stmts.length; i += 100) {
      await env.DB.batch(stmts.slice(i, i + 100));
    }
    return true;
  } catch (err) {
    console.error('[reports] 年度广播失败', err);
    return false;
  }
}
