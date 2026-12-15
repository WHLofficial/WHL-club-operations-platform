import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useSearchParams } from 'react-router';
import TopBar from './components/TopBar.tsx';
import RequireUser from './components/RequireUser.tsx';
import { useAuth } from './lib/auth.tsx';
import Home from './pages/Home.tsx';
import Club from './pages/Club.tsx';
import Player from './pages/Player.tsx';
import PlayerCompare from './pages/PlayerCompare.tsx';
import PlayersLibrary from './pages/PlayersLibrary.tsx';
import Clubs from './pages/Clubs.tsx';
import ClubDetail from './pages/ClubDetail.tsx';
import Bind from './pages/Bind.tsx';
import Ledger from './pages/Ledger.tsx';
import Notifications from './pages/Notifications.tsx';
import { APP_VERSION } from './lib/version.ts';
import ReportCenter from './pages/reports/ReportCenter.tsx';
import ReportTournament from './pages/reports/ReportTournament.tsx';
import ReportTeam from './pages/reports/ReportTeam.tsx';
import ReportAnnual from './pages/reports/ReportAnnual.tsx';
import NotificationPopup from './components/NotificationPopup.tsx';

// 市场五页按页拆 chunk（v2.2.0 起三页，v6.18.0 加市场情报，v6.24.0 加激活页）：在售市场/市场情报公开，海捞/激活/转会台要登录
const MarketBoardPage = lazy(() => import('./pages/market/MarketBoardPage.tsx'));
// 广告板（v6.31.0）：公开页，各队转会名单按着重度分置顶带 + 卡栅格两区展示
const MarketAdBoardPage = lazy(() => import('./pages/market/MarketAdBoardPage.tsx'));
const MarketFreePage = lazy(() => import('./pages/market/MarketFreePage.tsx'));
// 激活（v6.24.0）：从海捞页拆出，激活挂牌 + 首价落定一页走完
const MarketActivationPage = lazy(() => import('./pages/market/MarketActivationPage.tsx'));
const MarketIntelPage = lazy(() => import('./pages/market/MarketIntelPage.tsx'));
// 转会台（v6.23.0）：市场「我的」+ 转会报价 + 签约谈判三域合并成一页
const MarketDeskPage = lazy(() => import('./pages/market/desk/MarketDeskPage.tsx'));

// PlayStyles 图鉴（v6.69.0）：公开页，36 条基础项 + 银/金两档效果；入口在右上角 ≡ 菜单
const Playstyles = lazy(() => import('./pages/Playstyles.tsx'));

// 旧路由退役（v6.23.0）：/offers 与 /negotiations 换址到转会台，保留 box 参数、replace 不留历史栈；
// 登录拦截交给 desk 路由自己（RequireUser）。/market/mine 一并退役，不再保留路由。
function OffersRedirect() {
  const [params] = useSearchParams();
  const box = params.get('box') === 'out' ? 'out' : 'in';
  return <Navigate replace to={`/market/desk?tab=offers&box=${box}`} />;
}

function NegotiationsRedirect() {
  return <Navigate replace to="/market/desk?tab=nego" />;
}

// 管理端按页拆 chunk（v2.1.0）：壳 + 8 子页全部懒加载，不再全量进主包
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.tsx'));
const AdminOverviewPage = lazy(() => import('./pages/admin/OverviewPage.tsx'));
const AdminSeasonsPage = lazy(() => import('./pages/admin/SeasonsPage.tsx'));
const AdminPlayersPage = lazy(() => import('./pages/admin/PlayersPage.tsx'));
// 身价（v6.79.0）：阶梯 ±一档调 market_value，模型参考与最近成交只读
const AdminValuesPage = lazy(() => import('./pages/admin/ValuesPage.tsx'));
const AdminGrowthPage = lazy(() => import('./pages/admin/GrowthEntryPage.tsx'));
// 成长档位（v6.48.0 §10.3）：自动核定一键重算 + 未设国家的队 + 变更清单
const AdminTierPage = lazy(() => import('./pages/admin/TierPage.tsx'));
const AdminImportsPage = lazy(() => import('./pages/admin/ImportsPage.tsx'));
const AdminMarketPage = lazy(() => import('./pages/admin/MarketPage.tsx'));
// v6.68.2：审核工作台（在途五表 + 搜索 + 行内处置）
const AdminWorkbenchPage = lazy(() => import('./pages/admin/WorkbenchPage.tsx'));
// 运营时刻表（v6.49.0）：逐项时段 + 只读甘特图
const AdminSchedulePage = lazy(() => import('./pages/admin/SchedulePage.tsx'));
const AdminClubsPage = lazy(() => import('./pages/admin/ClubsPage.tsx'));
// CPU 接管向导（v6.27.0）：从俱乐部管理 CPU 行的入口进，侧栏不加项
const AdminCpuConvertPage = lazy(() => import('./pages/admin/CpuConvertPage.tsx'));
// 转 CPU 向导（v6.84.0）：反向转换，从俱乐部管理人类队行的入口进
const AdminToCpuPage = lazy(() => import('./pages/admin/ToCpuPage.tsx'));
const AdminBrandsPage = lazy(() => import('./pages/admin/BrandsPage.tsx'));
const AdminEventsPage = lazy(() => import('./pages/admin/EventsPage.tsx'));
const AdminShopPage = lazy(() => import('./pages/admin/AdminShopPage.tsx'));
const ShopPage = lazy(() => import('./pages/shop/ShopPage.tsx'));
// 场馆经营（v6.53.0 P0）：档期排布从消费中心独立成页
const VenuePlanPage = lazy(() => import('./pages/venue/VenuePlanPage.tsx'));
const AdminFinancePage = lazy(() => import('./pages/admin/FinancePage.tsx'));
const AdminSystemPage = lazy(() => import('./pages/admin/SystemPage.tsx'));

export default function App() {
  const { user } = useAuth();

  // 登录态在途（me 未回来）：不渲染任何内容防「匿名→登录态」跳变闪屏；
  // me 带 syncProbe 时整页跳探测，看到的只是一瞬「加载中」
  if (user === undefined) {
    return (
      <div className="page-loading" role="status" aria-label="加载中">
        <p>加载中…</p>
      </div>
    );
  }

  return (
    <>
      <TopBar />
      <NotificationPopup />
      {/* 只有管理端是懒加载 chunk，Suspense 实际只在进 /admin 时兜住首帧 */}
      <Suspense
        fallback={
          <div className="page-loading" role="status" aria-label="加载中">
            <p>加载中…</p>
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/club"
            element={
              <RequireUser>
                <Club />
              </RequireUser>
            }
          />
          <Route
            path="/bind"
            element={
              <RequireUser>
                <Bind />
              </RequireUser>
            }
          />
          <Route path="/players" element={<PlayersLibrary />} />
          {/* PlayStyles 图鉴（v6.69.0）：公开页，入口在 ≡ 菜单 */}
          <Route path="/playstyles" element={<Playstyles />} />
          {/* 球员对比（v6.34.0）：静态段写在 /players/:id 之前（React Router 静态段优先，调序只为可读） */}
          <Route path="/players/compare" element={<PlayerCompare />} />
          <Route path="/players/:id" element={<Player />} />
          <Route path="/clubs" element={<Clubs />} />
          <Route
            path="/clubs/:id"
            element={
              <RequireUser>
                <ClubDetail />
              </RequireUser>
            }
          />
          <Route path="/market" element={<MarketBoardPage />} />
          <Route path="/market/board" element={<MarketAdBoardPage />} />
          <Route
            path="/market/free"
            element={
              <RequireUser>
                <MarketFreePage />
              </RequireUser>
            }
          />
          {/* 激活（v6.24.0）：从海捞页拆出，须登录 */}
          <Route
            path="/market/activation"
            element={
              <RequireUser>
                <MarketActivationPage />
              </RequireUser>
            }
          />
          <Route path="/market/intel" element={<MarketIntelPage />} />
          {/* 转会台（v6.23.0）：原「我的」(/market/mine) + /offers + /negotiations 三处入口合并到这里 */}
          <Route
            path="/market/desk"
            element={
              <RequireUser>
                <MarketDeskPage />
              </RequireUser>
            }
          />
          {/* 消费中心（v6.26.0）：五类商品 + 冠名/设施两卡（球场档期 v6.53.0 已迁 /venue）；须登录（页内按教练身份收表单） */}
          <Route
            path="/shop"
            element={
              <RequireUser>
                <ShopPage />
              </RequireUser>
            }
          />
          {/* 场馆经营（v6.53.0）：档期从消费中心拆出来独立成页；须登录（页内按教练身份收整屏） */}
          <Route
            path="/venue"
            element={
              <RequireUser>
                <VenuePlanPage />
              </RequireUser>
            }
          />
          {/* 旧地址换址：不需要登录拦截，desk 路由自己会拦；replace 不留历史栈 */}
          <Route path="/offers" element={<OffersRedirect />} />
          <Route path="/negotiations" element={<NegotiationsRedirect />} />
          <Route
            path="/ledger"
            element={
              <RequireUser>
                <Ledger />
              </RequireUser>
            }
          />
          <Route
            path="/notifications"
            element={
              <RequireUser>
                <Notifications />
              </RequireUser>
            }
          />
          <Route path="/reports" element={<ReportCenter />} />
          <Route path="/reports/tournament/:id" element={<ReportTournament />} />
          <Route path="/reports/annual/:year" element={<ReportAnnual />} />
          <Route
            path="/reports/club/:clubId/:tournamentId"
            element={
              <RequireUser>
                <ReportTeam />
              </RequireUser>
            }
          />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="seasons" element={<AdminSeasonsPage />} />
            <Route path="players" element={<AdminPlayersPage />} />
            <Route path="values" element={<AdminValuesPage />} />
            <Route path="growth" element={<AdminGrowthPage />} />
            <Route path="tier" element={<AdminTierPage />} />
            <Route path="imports" element={<AdminImportsPage />} />
            <Route path="market" element={<AdminMarketPage />} />
            <Route path="workbench" element={<AdminWorkbenchPage />} />
            <Route path="schedule" element={<AdminSchedulePage />} />
            <Route path="clubs" element={<AdminClubsPage />} />
            <Route path="clubs/cpu-convert" element={<AdminCpuConvertPage />} />
            <Route path="clubs/to-cpu" element={<AdminToCpuPage />} />
            <Route path="brands" element={<AdminBrandsPage />} />
            <Route path="events" element={<AdminEventsPage />} />
            <Route path="shop" element={<AdminShopPage />} />
            <Route path="finance" element={<AdminFinancePage />} />
            <Route path="system" element={<AdminSystemPage />} />
          </Route>
        </Routes>
      </Suspense>
      <footer className="app-footer">WHL 俱乐部运营平台 · v{APP_VERSION}</footer>
    </>
  );
}
