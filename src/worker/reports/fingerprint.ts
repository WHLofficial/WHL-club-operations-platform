// 报告幂等指纹（v6.90.0）：比赛比分/状态 + 全部事件内容。
// 事件内容也进指纹：赛事系统改判只 UPDATE match_event、不碰时间戳，只取时间会让报告停在旧数据。
import { sha256Hex } from '../../lib/crypto.ts';
import { isFinished } from '../../core/reports/shared.ts';
import type { TournamentBundle } from '../../core/reports/types.ts';

export async function fingerprintOf(bundle: TournamentBundle, teamId?: number): Promise<string> {
  const finished = bundle.matches.filter(isFinished).sort((a, b) => a.id - b.id);
  const finishedIds = new Set(finished.map((m) => m.id));
  const matchPart = finished.map((m) => [
    m.id,
    m.scoreHome,
    m.scoreAway,
    m.penHome,
    m.penAway,
    m.walkoverSide,
    m.finishedAt ?? m.createdAt,
  ]);
  const eventPart = bundle.events
    .filter((e) => finishedIds.has(e.matchId))
    .sort((a, b) => a.id - b.id)
    .map((e) => [e.id, e.matchId, e.entryId, e.playerId, e.assistPlayerId, e.type, e.minute]);
  const base = await sha256Hex(JSON.stringify({ m: matchPart, e: eventPart }));
  return teamId === undefined ? base : sha256Hex(`${base}:${teamId}`);
}
