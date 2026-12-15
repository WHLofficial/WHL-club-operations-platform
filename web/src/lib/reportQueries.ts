// 数据报告前端查询（v6.90.0）：公开列表/详情 + 私有球队复盘，统一 TanStack Query。
import { useQuery } from '@tanstack/react-query';
import { api } from './api.ts';
import type {
  AnnualReportPayload,
  ReportDetailResponse,
  ReportListResponse,
  TeamReportPayload,
  TournamentReportPayload,
} from '../../../src/contract/reports.ts';

const FIVE_MIN = 5 * 60_000;

export function useReportList() {
  return useQuery({
    queryKey: ['reports', 'list'],
    queryFn: () => api<ReportListResponse>('/api/reports'),
    staleTime: FIVE_MIN,
  });
}

export function useMineReports(enabled: boolean) {
  return useQuery({
    queryKey: ['reports', 'mine'],
    queryFn: () => api<ReportListResponse>('/api/reports/mine'),
    enabled,
    staleTime: FIVE_MIN,
  });
}

export function useTournamentReport(id: number) {
  return useQuery({
    queryKey: ['reports', 'tournament', id],
    queryFn: () => api<ReportDetailResponse<TournamentReportPayload>>(`/api/reports/tournament/${id}`),
    enabled: Number.isInteger(id) && id > 0,
    staleTime: FIVE_MIN,
    retry: false,
  });
}

export function useAnnualReport(year: number) {
  return useQuery({
    queryKey: ['reports', 'annual', year],
    queryFn: () => api<ReportDetailResponse<AnnualReportPayload>>(`/api/reports/annual/${year}`),
    enabled: Number.isInteger(year) && year > 0,
    staleTime: FIVE_MIN,
    retry: false,
  });
}

export function useTeamReport(clubId: number, tournamentId: number) {
  return useQuery({
    queryKey: ['reports', 'team', clubId, tournamentId],
    queryFn: () => api<ReportDetailResponse<TeamReportPayload>>(`/api/reports/club/${clubId}/${tournamentId}`),
    enabled: Number.isInteger(clubId) && clubId > 0 && Number.isInteger(tournamentId) && tournamentId > 0,
    staleTime: FIVE_MIN,
    retry: false,
  });
}
