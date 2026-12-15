import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { isSuperAdmin, TOUR_SITE_URL, type MeUser } from '../lib/api.ts';
import { useAuth } from '../lib/auth.tsx';
import { setTzPref, tzLabel, useTzPref, type TzPref } from '../lib/datetime.ts';
import { useUnreadCount, useDeskSummary } from '../lib/queries.ts';

const ROLE_LABEL: Record<MeUser['role'], string> = { admin: '管理组', coach: '教练', viewer: '观众' };

// v6.25.0：显示时区三档，默认北京时间（偏好持久化在 localStorage，见 lib/datetime.ts）
const TZ_OPTIONS: readonly [TzPref, string][] = [
  ['asia/shanghai', '北京时间'],
  ['utc', 'UTC'],
  ['system', '跟随浏览器'],
];

export default function TopBar() {
  const { user, authMode } = useAuth();
  const unread = useUnreadCount().data ?? 0;
  // v6.73.0 期 B：转会台待办角标（只在教练/管理组请求；失败静默隐藏）
  const isCoach = user?.role === 'coach' || user?.role === 'admin';
  const deskTodo = useDeskSummary(isCoach).data?.total ?? 0;
  const barRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const { pathname } = useLocation();
  // v6.25.0 的时区切换（未登录也可见——球员库 / 球队页是公开的，时间显示对所有访客生效）与退出登录，
  // v6.41.0 起并进右上角 ≡ 菜单：顶栏不再平铺这两件低频控件，窄屏首行也省出宽度。
  const tz = useTzPref();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!menuOpen) return;
    // 外点 / Esc 关闭（与 MultiSelect 的 Popover 同款交互）
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  // v6.20.0：窄屏顶栏第二行是横滑页签，当前页签可能停在视口外（用户看不出自己在哪）。
  // 路由变化后把 .is-active 滚进视野，只动横向：inline 用 'nearest'——最小滚动让活动页签
  // 贴边齐平即可保证可见，居中会把两侧邻项裁成半字（2026-10-29 e2e 760 复核：760 落在
  // 「全称+横滑」带内，居中滚动使左缘「球员库」/右缘「财政账本」首尾字被切）。block 用
  // 'nearest'——元素纵向已完整可见时不动纵向滚动（顶栏 sticky 常驻视口）。
  // 宽屏没有横向溢出，这次调用是无害 no-op；jsdom 没实现 scrollIntoView，先探测再调。
  useEffect(() => {
    const nav = navRef.current;
    const active = nav ? nav.querySelector<HTMLElement>('.nav-tab.is-active') : null;
    if (active && typeof active.scrollIntoView === 'function') {
      // 尊重 reduced-motion（与抽屉过渡同口径，评审 P3-1）：减弱动效时滚入改即时跳转
      const reduce =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      active.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    }
  }, [pathname]);

  // v6.20.0：窄屏页签行的两侧渐隐提示只在「那一侧确实还有没露出来的页签」时出现（样式表
  // v6.22.0 起提档到 ≤1024 块，用 .can-left / .can-right 挂 mask）。滚到头的提示得消失，
  // 否则一条永久渐隐会让首尾页签看起来是灰的。
  // 1px 容差：scrollLeft 是浮点数，整除到边界时可能留 0.5 的残量；宽屏没有横向溢出，两个类都不贴。
  const [navEdges, setNavEdges] = useState({ left: false, right: false });
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const sync = () => {
      const left = nav.scrollLeft > 1;
      const right = nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 1;
      setNavEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
    };
    sync();
    // smooth 滚入（上面那个 effect）与用户手滑都会派发 scroll，所以同一份逻辑挂两种监听
    nav.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      nav.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

  // 把顶栏实测高度写进 --topbar-h：样式表里 54px（宽屏）/ 102px（窄屏折两行）只是 16px 默认字号
  // 量出来的常量，用户把浏览器默认字号调大后顶栏更高，写死的常量会让所有吸顶元素（球员库左栏、
  // 窄屏工具条）被顶栏压住。内联样式优先级高于 :root 与媒体块，所以这里回写的就是最终值。
  useEffect(() => {
    const el = barRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const apply = () => {
      document.documentElement.style.setProperty('--topbar-h', `${Math.round(el.getBoundingClientRect().height)}px`);
    };
    apply();
    // 观察 border-box：默认的 content-box 观察不到「只改 padding」引起的视觉高度变化
    const observer = new ResizeObserver(apply);
    observer.observe(el, { box: 'border-box' });
    return () => observer.disconnect();
  }, []);

  return (
    <header className="topbar" ref={barRef}>
      <div className="topbar-inner">
        <NavLink to="/" className="brand">
          <img className="brand-logo" src="/assets/brand/whl-badge-96.webp" alt="WHL 徽章" />
          <span>WHL 经理办公室</span>
        </NavLink>
        <nav className={`nav-links${navEdges.left ? ' can-left' : ''}${navEdges.right ? ' can-right' : ''}`} ref={navRef}>
          <NavLink to="/" end className={({ isActive }) => `nav-tab${isActive ? ' is-active' : ''}`}>
            首页
          </NavLink>
          {/* v6.37.2：nav 双文案——桌面显 .nav-tf 全称，≤640 显 .nav-ts 短文案；aria-label 保留全称不损无障碍。
              超管态 8 项在 360px 下不收纳装不下（453px > 336px），又不允许引入横向滑动，只能短文案。 */}
          <NavLink to="/club" className={({ isActive }) => `nav-tab${isActive ? ' is-active' : ''}`} aria-label="我的球队">
            <span className="nav-tf">我的球队</span>
            <span className="nav-ts">我的</span>
          </NavLink>
          <NavLink to="/players" className={({ isActive }) => `nav-tab${isActive ? ' is-active' : ''}`} aria-label="球员库">
            <span className="nav-tf">球员库</span>
            <span className="nav-ts">球员</span>
          </NavLink>
          <NavLink to="/clubs" className={({ isActive }) => `nav-tab${isActive ? ' is-active' : ''}`} aria-label="球队库">
            <span className="nav-tf">球队库</span>
            <span className="nav-ts">球队</span>
          </NavLink>
          {/* 报告中心（v6.90.0）：公开可看年度/赛事收官报告，登录后多一组球队复盘 */}
          <NavLink to="/reports" className={({ isActive }) => `nav-tab${isActive ? ' is-active' : ''}`} aria-label="报告中心">
            <span className="nav-tf">报告中心</span>
            <span className="nav-ts">报告</span>
          </NavLink>
          {/* 转会中心（v6.23.0）：市场 / 报价 / 谈判三处入口并成一条，仍指向 /market，内部由 MarketNav 分流 */}
          {/* v6.40.2：v6.37.2 双文案只改了别的项、这一条写成裸「转会」，桌面（>640px）误显短文案；
              这里补回同款双 span——桌面显全称、≤640 显短文案（styles.css 的 .nav-tf/.nav-ts 显隐） */}
          <NavLink
            to="/market"
            className={({ isActive }) => `nav-tab${isActive ? ' is-active' : ''}`}
            aria-label="转会中心"
          >
            <span className="nav-tf">转会中心</span>
            <span className="nav-ts">转会</span>
            {/* v6.73.0 期 B：有待办时右上角红点（绝对定位零占宽，≤640 不破坏 8 项预算） */}
            {deskTodo > 0 && <span className="nav-dot" aria-hidden="true" />}
          </NavLink>
          {/* 消费中心（v6.26.0）：五类商品工单 + 球场消费三卡；v6.26.1 补顶栏入口（原先只有首页/我的球队卡片） */}
          <NavLink to="/shop" className={({ isActive }) => `nav-tab${isActive ? ' is-active' : ''}`} aria-label="消费中心">
            <span className="nav-tf">消费中心</span>
            <span className="nav-ts">消费</span>
          </NavLink>
          <NavLink to="/ledger" className={({ isActive }) => `nav-tab${isActive ? ' is-active' : ''}`} aria-label="财政账本">
            <span className="nav-tf">财政账本</span>
            <span className="nav-ts">财政</span>
          </NavLink>
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={({ isActive }) => `nav-tab${isActive ? ' is-active' : ''}`} aria-label="管理端">
              <span className="nav-tf">管理端</span>
              <span className="nav-ts">管理</span>
            </NavLink>
          )}
        </nav>
        <div className="userbox">
          {/* v6.73.0 期 B：宽屏（≥901px）右上角文字入口；≤900 靠红点 + 市场子导航数字 */}
          {user && isCoach && (
            <NavLink
              to="/market/desk"
              className="desk-shortcut"
              aria-label={`我的转会台，${deskTodo} 项待办`}
            >
              我的转会台
              {deskTodo > 0 && <span className="desk-shortcut-count">{deskTodo > 99 ? '99+' : deskTodo}</span>}
            </NavLink>
          )}
          {user === undefined ? null : user ? (
            <>
              {/* v6.25.0：文字链接换信封图标，未读红点锚图标右上（原 .inbox-unread-dot 语义不变） */}
              <NavLink to="/notifications" className="inbox-link" title="站内信收件篮" aria-label="站内信收件篮">
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path d="m3 7 9 6 9-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                {unread > 0 && <span className="inbox-unread-dot" aria-label={`${unread} 条未读`} />}
              </NavLink>
              <span className="userbox-name">{user.name}</span>
              {isSuperAdmin(user) && <span className="badge red">超管</span>}
              <span className={`role-badge role-${user.role}`}>{ROLE_LABEL[user.role]}</span>
            </>
          ) : authMode === 'oidc' ? (
            // OIDC 模式：本站发起 authorize 跳认证中心，需同页导航（回跳状态存 cookie，新开窗口会丢）
            <a className="btn btn-sm" href="/api/auth/login">
              登录
            </a>
          ) : (
            <a className="btn btn-sm cross-tour" href={TOUR_SITE_URL} target="_blank" rel="noreferrer">
              去赛事系统登录
            </a>
          )}
          {/* v6.41.0：右上角 ≡ 菜单——v6.25.0 的时区三档与退出登录都收在这里；未登录也渲染
              （时区对公开页生效：球员库 / 球队页的时间显示按档走），登出项只在已登录的 OIDC 态出现 */}
          <div className="user-menu-wrap" ref={menuRef}>
            <button
              type="button"
              className="user-menu-btn"
              aria-label="菜单"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              title={`菜单（显示时区：${tzLabel(tz)}）`}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            {menuOpen && (
              <div className="user-menu" role="menu" aria-label="用户菜单">
                {/* v6.69.0：PlayStyles 图鉴入口（公开页；放在时区之前，低频但比时区常用） */}
                <NavLink to="/playstyles" role="menuitem" className="user-menu-link" onClick={() => setMenuOpen(false)}>
                  PlayStyles 图鉴
                </NavLink>
                <div className="user-menu-sep" role="separator" />
                {/* 顶栏不再挂时钟图标，当前时区档只在这里能一眼看到 */}
                <p className="user-menu-head" role="presentation">
                  显示时区：{tzLabel(tz)}
                </p>
                {TZ_OPTIONS.map(([value, text]) => (
                  <button
                    key={value}
                    type="button"
                    role="menuitemradio"
                    aria-checked={tz === value}
                    onClick={() => {
                      setTzPref(value);
                      setMenuOpen(false);
                    }}
                  >
                    {tz === value ? '✓ ' : ''}
                    {text}
                  </button>
                ))}
                {/* 登出仅 OIDC 模式提供：兼容模式的会话真源在赛事系统，club 无从登出。
                    原生表单整页跳转：302 链（club→认证中心→回 club）由浏览器跟随，
                    后端顺带吊销本地会话并清 cookie */}
                {user && authMode === 'oidc' && (
                  <>
                    <div className="user-menu-sep" role="separator" />
                    <form action="/api/auth/logout" method="post">
                      <button type="submit" role="menuitem">
                        退出登录
                      </button>
                    </form>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
