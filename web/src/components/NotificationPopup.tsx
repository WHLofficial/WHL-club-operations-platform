// 站内信弹窗壳（v6.90.0 预留）：每次会话查一次 /api/notifications/popup。
// 本期没有 popup='high' 的模板 ⇒ 端点恒返回 { item: null } ⇒ 本组件恒不渲染。
// 将来把某模板标成 high（src/core/notify-meta.ts 一处）即生效，无需改这里。
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api, apiSend } from '../lib/api.ts';
import type { ReportPopupItem, ReportPopupResponse } from '../../../src/contract/reports.ts';
import { useAuth } from '../lib/auth.tsx';

const SEEN_KEY = 'whl:popup:seen';

function seenIds(): Set<number> {
  try {
    const raw = sessionStorage.getItem(SEEN_KEY);
    const arr = raw ? (JSON.parse(raw) as unknown) : [];
    return new Set(Array.isArray(arr) ? arr.filter((v): v is number => typeof v === 'number') : []);
  } catch {
    return new Set();
  }
}

function rememberSeen(id: number): void {
  try {
    const next = [...seenIds(), id];
    sessionStorage.setItem(SEEN_KEY, JSON.stringify(next.slice(-50)));
  } catch {
    // 隐私模式禁用 sessionStorage：不记忆也能正常关闭
  }
}

export default function NotificationPopup() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [closed, setClosed] = useState<Set<number>>(new Set());

  const q = useQuery({
    queryKey: ['notifications', 'popup'],
    queryFn: () => api<ReportPopupResponse>('/api/notifications/popup'),
    enabled: user != null,
    staleTime: Infinity,
    retry: false,
  });

  const item: ReportPopupItem | null = q.data?.item ?? null;
  if (!item || closed.has(item.id) || seenIds().has(item.id)) return null;

  const markRead = () => {
    void apiSend('POST', '/api/notifications/read', { ids: [item.id] }).catch(() => {});
  };

  const onView = () => {
    markRead();
    rememberSeen(item.id);
    setClosed((prev) => new Set(prev).add(item.id));
    const target = item.href ?? '/reports';
    if (target.startsWith('/')) navigate(target);
  };

  const onClose = () => {
    markRead();
    rememberSeen(item.id);
    setClosed((prev) => new Set(prev).add(item.id));
  };

  return (
    <div className="notify-popup" role="dialog" aria-label="站内信提醒">
      <p>{item.text || '你有一条新消息'}</p>
      <div className="notify-popup-actions">
        <button type="button" className="btn" onClick={onView}>
          查看
        </button>
        <button type="button" className="btn" onClick={onClose}>
          关闭
        </button>
      </div>
    </div>
  );
}
