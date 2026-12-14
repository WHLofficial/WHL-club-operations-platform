// 报告 builder 的输入形状（worker 侧内部，不是跨端契约；契约在 src/contract/reports.ts）。
// 全部为纯数据，builder 不读库——跨库加载见 src/worker/reports/load.ts。

export interface StageRow {
  id: number;
  kind: string;
  sortOrder: number;
  name: string | null;
  configJson: string | null;
}

export interface TeamRow {
  id: number;
  name: string;
  clubId: number | null;
}

export interface EntryRow {
  id: number;
  teamId: number;
  seed: number | null;
  groupId: number | null;
}

export interface MatchRow {
  id: number;
  stageId: number;
  round: number;
  slot: number;
  leg: number | null;
  status: string;
  homeEntryId: number | null;
  awayEntryId: number | null;
  winnerEntryId: number | null;
  scoreHome: number | null;
  scoreAway: number | null;
  penHome: number | null;
  penAway: number | null;
  walkoverSide: string | null;
  note: string | null;
  finishedAt: string | null;
  createdAt: string;
}

export interface EventRow {
  id: number;
  matchId: number;
  entryId: number;
  playerId: number | null;
  assistPlayerId: number | null;
  type: string;
  minute: number | null;
}

export interface InjuryRow {
  teamId: number;
  playerName: string;
  injuryName: string;
  matchesOut: number;
}

export interface TournamentBundle {
  tournament: { id: number; name: string; status: string; createdAt: string };
  stages: StageRow[];
  teams: Map<number, TeamRow>;
  entries: EntryRow[];
  players: Map<number, { id: number; name: string }>;
  matches: MatchRow[];
  events: EventRow[];
  injuries: InjuryRow[];
}
