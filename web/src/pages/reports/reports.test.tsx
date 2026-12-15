// @vitest-environment jsdom
// 数据报告前端（v6.90.0）：报告中心三组/年份切换/教练视角、详情页与空态、长图调用。
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../lib/api.ts';
import type {
  AnnualReportPayload,
  ReportListItem,
  TeamReportPayload,
  TournamentReportPayload,
} from '../../../../src/contract/reports.ts';

const mocks = vi.hoisted(() => ({
  useReportList: vi.fn(),
  useMineReports: vi.fn(),
  useTournamentReport: vi.fn(),
  useAnnualReport: vi.fn(),
  useTeamReport: vi.fn(),
  useAuth: vi.fn(),
}));

vi.mock('../../lib/reportQueries.ts', () => ({
  useReportList: mocks.useReportList,
  useMineReports: mocks.useMineReports,
  useTournamentReport: mocks.useTournamentReport,
  useAnnualReport: mocks.useAnnualReport,
  useTeamReport: mocks.useTeamReport,
}));
vi.mock('../../lib/auth.tsx', () => ({ useAuth: mocks.useAuth }));

import ReportCenter from './ReportCenter.tsx';
import ReportTournament from './ReportTournament.tsx';
import ReportTeam from './ReportTeam.tsx';
import ReportAnnual from './ReportAnnual.tsx';

const item = (kind: ReportListItem['kind'], scopeKey: string, title: string, year: number, href: string): ReportListItem => ({
  kind,
  scopeKey,
  title,
  year,
  generatedAt: `${year}-06-05T12:00:00Z`,
  href,
});

const TOURNAMENT: TournamentReportPayload = {
  schemaVersion: 1,
  tournament: { id: 1, name: 'S9 冠军杯', status: 'archived', teamCount: 4, matchCount: 4 },
  podium: { champion: { teamId: 1, name: '甲', clubId: 11 }, runnerUp: { teamId: 3, name: '丙', clubId: null } },
  streams: [],
  numbers: {
    goals: 10,
    matches: 4,
    goalsPerMatch: 2.5,
    penalties: 1,
    ownGoals: 0,
    cleanSheets: 2,
    yellowCards: 1,
    redCards: 1,
    biggestMargin: { matchId: 3, label: '乙 3:1 丁', margin: 2 },
  },
  championPath: [{ round: 1, label: '第 1 轮', opponent: { teamId: 2, name: '乙', clubId: 12 }, score: '2:0', result: 'W' }],
  topScorers: [{ playerId: 11, name: '甲锋', teamName: '甲', goals: 4, assists: 0, matches: 2 }],
  topAssists: [{ playerId: 10, name: '甲助', teamName: '甲', goals: 0, assists: 2, matches: 2 }],
  bestDefense: [],
  topMatches: [{ matchId: 3, label: '乙 3:1 丁', score: '3:1', reason: '分差 2' }],
  discipline: [],
  roundTrend: [{ round: 1, goals: 3, matches: 2 }],
};

const TEAM: TeamReportPayload = {
  schemaVersion: 1,
  club: { id: 11, name: '甲俱乐部' },
  tournament: { id: 1, name: 'S9 冠军杯' },
  rank: 1,
  record: { played: 2, won: 2, drawn: 0, lost: 0, gf: 4, ga: 1, gd: 3 },
  splits: {
    home: { played: 2, won: 2, drawn: 0, lost: 0, gf: 4, ga: 1, gd: 3 },
    away: { played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0 },
  },
  form: ['W', 'W'],
  players: [{ playerId: 11, name: '甲锋', goals: 4, assists: 0, yellow: 0, red: 0 }],
  matches: [
    { matchId: 1, round: 1, label: '第 1 轮', opponent: { teamId: 2, name: '乙', clubId: 12 }, score: '2:0', result: 'W', date: '2026-06-01T10:00:00Z' },
  ],
  discipline: { yellow: 0, red: 0 },
  injuries: [],
  narrative: 'S9 冠军杯 结束，甲俱乐部 最终获得第 1 名，2 胜 0 平 0 负。',
};

const ANNUAL: AnnualReportPayload = {
  schemaVersion: 1,
  year: 2025,
  tournaments: [{ id: 1, name: 'S9 冠军杯', champion: { teamId: 1, name: '甲', clubId: 11 }, teamCount: 4, matchCount: 4 }],
  numbers: { tournaments: 1, matches: 4, goals: 10, goalsPerMatch: 2.5, penalties: 1, redCards: 1 },
  topScorers: [{ playerId: 11, name: '甲锋', teamName: '甲', goals: 4, assists: 0, matches: 2, tournamentName: 'S9 冠军杯' }],
  topAssists: [],
  clubOfYear: { club: { teamId: 1, name: '甲', clubId: 11 }, titles: 1, wins: 2, winRate: 1 },
  playerOfYear: { name: '甲锋', goals: 4, assists: 0, tournamentName: 'S9 冠军杯' },
  moments: [],
  coverage: { tournamentsWithoutDates: 2 },
};

const done = <T,>(data: T) => ({ data, isPending: false, isError: false, error: null });
const fail = (error: unknown) => ({ data: undefined, isPending: false, isError: true, error });
const loading = () => ({ data: undefined, isPending: true, isError: false, error: null });

beforeEach(() => {
  for (const fn of Object.values(mocks)) fn.mockReset();
  mocks.useAuth.mockReturnValue({ user: null });
  mocks.useReportList.mockReturnValue(loading());
  mocks.useMineReports.mockReturnValue(loading());
});
afterEach(cleanup);

function renderAt(path: string, el: React.ReactElement) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/reports" element={el} />
        <Route path="/reports/tournament/:id" element={<ReportTournament />} />
        <Route path="/reports/club/:clubId/:tournamentId" element={<ReportTeam />} />
        <Route path="/reports/annual/:year" element={<ReportAnnual />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('UI-01/02 报告中心', () => {
  it('三组卡片渲染 + 年度切换 + 空态', () => {
    const CY = new Date().getFullYear();
    const PY = CY - 1;
    mocks.useAuth.mockReturnValue({ user: { id: 2, name: '教练', role: 'coach' } });
    mocks.useReportList.mockReturnValue(
      done({
        items: [
          item('annual', `annual:${PY}`, `${PY} 年度报告`, PY, `/reports/annual/${PY}`),
          item('tournament', 'tournament:1', 'S9 冠军杯 · 赛事收官报告', CY, '/reports/tournament/1'),
        ],
      }),
    );
    mocks.useMineReports.mockReturnValue(
      done({
        items: [
          item('team', 'team:1:1', '甲 · S9 冠军杯 赛季复盘', CY, '/reports/club/11/1'),
          item('team', 'team:1:2', '乙 · S9 冠军杯 赛季复盘', PY, '/reports/club/12/1'),
        ],
      }),
    );
    renderAt('/reports', <ReportCenter />);
    expect(screen.getByText('年度报告')).toBeTruthy();
    expect(screen.getByText('赛事收官')).toBeTruthy();
    expect(screen.getByText('球队复盘')).toBeTruthy();
    // 默认当前年：年度报告为空态，赛事/球队卡片在
    expect(screen.getByText('S9 冠军杯 · 赛事收官报告')).toBeTruthy();
    expect(screen.getByText('甲 · S9 冠军杯 赛季复盘')).toBeTruthy();
    expect(screen.getByText('该年度暂无报告')).toBeTruthy();
    // 切到上一年：年度报告与乙队复盘出现，今年赛事卡片消失
    fireEvent.change(screen.getByRole('combobox'), { target: { value: String(PY) } });
    expect(screen.getByText(`${PY} 年度报告`)).toBeTruthy();
    expect(screen.getByText('乙 · S9 冠军杯 赛季复盘')).toBeTruthy();
    expect(screen.queryByText('S9 冠军杯 · 赛事收官报告')).toBeNull();
  });

  it('未登录不渲染球队复盘组；匿名不发 /mine', () => {
    mocks.useReportList.mockReturnValue(done({ items: [] }));
    renderAt('/reports', <ReportCenter />);
    expect(screen.getByText('年度报告')).toBeTruthy();
    expect(screen.queryByText('球队复盘')).toBeNull();
    expect(mocks.useMineReports).toHaveBeenCalledWith(false);
  });
});

describe('UI-03 赛事报告页', () => {
  it('渲染封面/关键数字/射手/之最/口径页脚', () => {
    mocks.useTournamentReport.mockReturnValue(done({ generatedAt: '2026-06-05T12:00:00Z', payload: TOURNAMENT }));
    renderAt('/reports/tournament/1', <ReportTournament />);
    expect(screen.getByText(/S9 冠军杯 · 赛事收官报告/)).toBeTruthy();
    expect(screen.getByText(/冠军：甲/)).toBeTruthy();
    expect(screen.getAllByText('甲锋').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/统计口径：点球大战不计入进球/)).toBeTruthy();
    expect(screen.getByRole('button', { name: '保存长图' })).toBeTruthy();
  });

  it('404 显示「报告生成中」空态', () => {
    mocks.useTournamentReport.mockReturnValue(fail(new ApiError(404, '报告尚未生成')));
    renderAt('/reports/tournament/1', <ReportTournament />);
    expect(screen.getByText('报告生成中，稍后刷新')).toBeTruthy();
  });
});

describe('UI-04 年度报告页', () => {
  it('coverage>0 显示口径提示，渲染年度赛事/年度俱乐部', () => {
    mocks.useAnnualReport.mockReturnValue(done({ generatedAt: '2026-01-01T00:00:00Z', payload: ANNUAL }));
    renderAt('/reports/annual/2025', <ReportAnnual />);
    expect(screen.getByText(/2025 年度报告/)).toBeTruthy();
    expect(screen.getByText(/甲（1 冠）/)).toBeTruthy();
    expect(screen.getByText(/有 2 项赛事缺少完赛时间/)).toBeTruthy();
  });
});

describe('UI-05 球队复盘页', () => {
  it('正常渲染 narrative / 战绩 / 球员', () => {
    mocks.useTeamReport.mockReturnValue(done({ generatedAt: '2026-06-05T12:00:00Z', payload: TEAM }));
    renderAt('/reports/club/11/1', <ReportTeam />);
    expect(screen.getByText(/甲俱乐部 · S9 冠军杯 赛季复盘/)).toBeTruthy();
    expect(screen.getByText(TEAM.narrative)).toBeTruthy();
    expect(screen.getAllByText(/第 1 名/).length).toBeGreaterThanOrEqual(1);
  });

  it('403 显示无权查看', () => {
    mocks.useTeamReport.mockReturnValue(fail(new ApiError(403, '只能查看本俱乐部的球队报告')));
    renderAt('/reports/club/12/1', <ReportTeam />);
    expect(screen.getByText(/无权查看/)).toBeTruthy();
  });
});
