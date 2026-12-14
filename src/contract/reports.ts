// 跨端契约类型真源 · 数据报告中心（v6.90.0，设计 docs/superpowers/specs/2026-12-14-data-report-center-design.md）
// worker 侧响应一律 c.json<本文件类型> 锚定；web/src/lib/api.ts 只 re-export 不手抄。
// 快照 payload 存 JSON，字段演进靠 schemaVersion。

export type ReportKind = 'tournament' | 'team' | 'annual';

export interface TeamRef {
  teamId: number;
  name: string;
  clubId: number | null;
}

export interface PlayerStat {
  playerId: number;
  name: string;
  teamName: string | null;
  goals: number;
  assists: number;
  matches: number;
}

/** 列表项（不含 payload）；href 由 worker 生成，前端不拼规则。 */
export interface ReportListItem {
  kind: ReportKind;
  scopeKey: string;
  title: string;
  year: number;
  generatedAt: string;
  href: string;
}

export interface ReportListResponse {
  items: ReportListItem[];
}

/** 详情响应：payload 原样 + 生成时间（页面显示「生成于 X」）。 */
export interface ReportDetailResponse<T> {
  generatedAt: string;
  payload: T;
}

// ---- 赛事收官报告（§6.1）----

export interface TournamentPodium {
  champion?: TeamRef;
  runnerUp?: TeamRef;
  third?: TeamRef;
}

export interface StreamResult {
  stageId: number;
  name: string;
  kind: 'main' | 'secondary';
  champion?: TeamRef;
  runnerUp?: TeamRef;
}

export interface TournamentNumbers {
  goals: number;
  matches: number;
  goalsPerMatch: number;
  penalties: number;
  ownGoals: number;
  cleanSheets: number;
  yellowCards: number;
  redCards: number;
  biggestMargin: { matchId: number; label: string; margin: number } | null;
}

export interface ChampionPathStep {
  round: number;
  label: string;
  opponent: TeamRef;
  score: string;
  result: 'W' | 'D' | 'L';
}

export interface TopMatch {
  matchId: number;
  label: string;
  score: string;
  reason: string;
}

export interface TeamStat {
  team: TeamRef;
  matches: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
}

export interface DisciplineRow {
  team: TeamRef;
  yellow: number;
  red: number;
}

export interface RoundTrendPoint {
  round: number;
  goals: number;
  matches: number;
}

export interface TournamentReportPayload {
  schemaVersion: 1;
  tournament: { id: number; name: string; status: string; teamCount: number; matchCount: number };
  podium: TournamentPodium;
  streams: StreamResult[];
  numbers: TournamentNumbers;
  championPath: ChampionPathStep[];
  topScorers: PlayerStat[];
  topAssists: PlayerStat[];
  bestDefense: TeamStat[];
  topMatches: TopMatch[];
  discipline: DisciplineRow[];
  roundTrend: RoundTrendPoint[];
}

// ---- 球队赛季复盘（§6.2）----

export interface TeamRecord {
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
}

export interface TeamReportPlayer {
  playerId: number;
  name: string;
  goals: number;
  assists: number;
  yellow: number;
  red: number;
}

export interface TeamReportMatch {
  matchId: number;
  round: number;
  label: string;
  opponent: TeamRef;
  score: string;
  result: 'W' | 'D' | 'L';
  date: string | null;
}

export interface TeamInjuryRow {
  playerName: string;
  injuryName: string;
  matchesOut: number;
}

export interface TeamReportPayload {
  schemaVersion: 1;
  club: { id: number; name: string };
  tournament: { id: number; name: string };
  rank: number | null;
  record: TeamRecord;
  splits: { home: TeamRecord; away: TeamRecord };
  form: ('W' | 'D' | 'L')[];
  players: TeamReportPlayer[];
  matches: TeamReportMatch[];
  discipline: { yellow: number; red: number };
  injuries: TeamInjuryRow[];
  narrative: string;
}

// ---- 年度报告（§6.3）----

export interface AnnualTournamentRow {
  id: number;
  name: string;
  champion?: TeamRef;
  teamCount: number;
  matchCount: number;
}

export interface AnnualNumbers {
  tournaments: number;
  matches: number;
  goals: number;
  goalsPerMatch: number;
  penalties: number;
  redCards: number;
}

export interface AnnualClubOfYear {
  club: TeamRef;
  titles: number;
  wins: number;
  winRate: number;
}

export interface AnnualPlayerOfYear {
  name: string;
  goals: number;
  assists: number;
  tournamentName: string;
}

export interface AnnualReportPayload {
  schemaVersion: 1;
  year: number;
  tournaments: AnnualTournamentRow[];
  numbers: AnnualNumbers;
  topScorers: (PlayerStat & { tournamentName: string })[];
  topAssists: (PlayerStat & { tournamentName: string })[];
  clubOfYear: AnnualClubOfYear | null;
  playerOfYear: AnnualPlayerOfYear | null;
  moments: TopMatch[];
  coverage: { tournamentsWithoutDates: number };
}

// ---- 站内信弹窗预留（§8.2）----

export interface ReportPopupItem {
  id: number;
  template: string;
  text: string;
  ref: { type: string; id: number } | null;
  href: string | null;
  createdAt: string;
}

export interface ReportPopupResponse {
  item: ReportPopupItem | null;
}
