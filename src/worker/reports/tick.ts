// 报告生成 tick（v6.90.0）：扫描绑定赛事 → 已归档且全部场次结束才生成 → 指纹幂等 →
// 首启静默回填（report_meta.initialized）→ 年度报告。失败按赛事隔离，下一 tick 重试。
import type { Env } from '../env.ts';
import { sha256Hex } from '../../lib/crypto.ts';
import { buildTournamentReport } from '../../core/reports/tournament.ts';
import { buildTeamReport } from '../../core/reports/team.ts';
import { buildAnnualReport, type AnnualPart } from '../../core/reports/annual.ts';
import { isBye, isFinished, tournamentYear } from '../../core/reports/shared.ts';
import type { TournamentBundle } from '../../core/reports/types.ts';
import type { TournamentReportPayload } from '../../contract/reports.ts';
import { fingerprintOf } from './fingerprint.ts';
import { loadBoundTournamentIds, loadTournamentBundle } from './load.ts';
import { queueAnnualBroadcast, queueReportNotify } from './notify.ts';

export interface ReportTickResult {
  generated: number;
  skipped: number;
  errors: number;
}

const nowIso = (): string => new Date().toISOString();

/** 完结判定：只认 archived，且不存在「未结束且非轮空」的场次（防半程假收官）。 */
function eligible(bundle: TournamentBundle): boolean {
  if (bundle.tournament.status !== 'archived') return false;
  return bundle.matches.every((m) => isFinished(m) || isBye(m));
}

interface SnapshotRow {
  kind: 'tournament' | 'team' | 'annual';
  scopeKey: string;
  year: number;
  tournamentId: number | null;
  title: string;
  payload: unknown;
  fingerprint: string;
}

async function upsertSnapshot(
  env: Env,
  row: SnapshotRow,
  opts: { silent: boolean; notify: ((snapshotId: number) => Promise<boolean>) | null },
): Promise<'generated' | 'skipped'> {
  const old = await env.DB.prepare(
    'SELECT id, fingerprint, notified_at FROM report_snapshots WHERE kind = ? AND scope_key = ?',
  )
    .bind(row.kind, row.scopeKey)
    .first<{ id: number; fingerprint: string; notified_at: string | null }>();
  if (old && old.fingerprint === row.fingerprint) return 'skipped';

  const now = nowIso();
  const json = JSON.stringify(row.payload);
  if (old) {
    await env.DB.prepare(
      `UPDATE report_snapshots
       SET year = ?, tournament_id = ?, title = ?, payload = ?, fingerprint = ?, generated_at = ?
       WHERE id = ?`,
    )
      .bind(row.year, row.tournamentId, row.title, json, row.fingerprint, now, old.id)
      .run();
  } else {
    await env.DB.prepare(
      `INSERT INTO report_snapshots (kind, scope_key, year, tournament_id, title, payload, fingerprint, generated_at, notified_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(row.kind, row.scopeKey, row.year, row.tournamentId, row.title, json, row.fingerprint, now, opts.silent ? now : null)
      .run();
  }
  const idRow = await env.DB.prepare('SELECT id FROM report_snapshots WHERE kind = ? AND scope_key = ?')
    .bind(row.kind, row.scopeKey)
    .first<{ id: number }>();
  if (!idRow) throw new Error('报告快照写入后取不到 id');

  const needNotify = !opts.silent && old?.notified_at == null && opts.notify !== null;
  if (needNotify) {
    const ok = await opts.notify!(idRow.id);
    if (ok) {
      // 只有首次通知才回填 notified_at；重复生成/改判重算不动它
      await env.DB.prepare('UPDATE report_snapshots SET notified_at = ? WHERE id = ? AND notified_at IS NULL')
        .bind(nowIso(), idRow.id)
        .run();
    }
  }
  return 'generated';
}

interface TournamentOutcome {
  generated: number;
  skipped: number;
  errors: number;
  fingerprint: string | null;
  report: TournamentReportPayload | null;
}

async function loadClubNames(env: Env): Promise<Map<number, { id: number; name: string }>> {
  const map = new Map<number, { id: number; name: string }>();
  try {
    const r = await env.DB.prepare('SELECT id, name FROM clubs').all<{ id: number; name: string }>();
    for (const row of r.results) map.set(row.id, { id: row.id, name: row.name });
  } catch {
    // clubs 表缺失/异常不影响赛事收官报告（球队复盘用队名兜底）
  }
  return map;
}

async function processTournament(
  env: Env,
  bundle: TournamentBundle,
  clubs: Map<number, { id: number; name: string }>,
  silent: boolean,
): Promise<TournamentOutcome> {
  const out: TournamentOutcome = { generated: 0, skipped: 0, errors: 0, fingerprint: null, report: null };
  if (!eligible(bundle)) {
    out.skipped += 1;
    return out;
  }
  const tid = bundle.tournament.id;
  const fp = await fingerprintOf(bundle);
  const report = buildTournamentReport(bundle);
  const year = tournamentYear(bundle).year;
  out.fingerprint = fp;
  out.report = report;

  const teamIds = [...new Set(bundle.entries.map((e) => e.teamId))];
  const notifyClubs = [...new Set(
    teamIds
      .map((teamId) => bundle.teams.get(teamId)?.clubId ?? null)
      .filter((clubId): clubId is number => clubId !== null),
  )];

  const tourRes = await upsertSnapshot(
    env,
    {
      kind: 'tournament',
      scopeKey: `tournament:${tid}`,
      year,
      tournamentId: tid,
      title: `${bundle.tournament.name} · 赛事收官报告`,
      payload: report,
      fingerprint: fp,
    },
    {
      silent,
      notify:
        notifyClubs.length === 0
          ? null
          : async (snapshotId) => {
              let allOk = true;
              for (const clubId of notifyClubs) {
                const ok = await queueReportNotify(env, clubId, 'report_tournament_ready', {
                  tournament: bundle.tournament.name,
                  reportId: snapshotId,
                  href: `/reports/tournament/${tid}`,
                });
                if (!ok) allOk = false;
              }
              return allOk;
            },
    },
  );
  if (tourRes === 'generated') out.generated += 1;
  else out.skipped += 1;

  // 球队赛季复盘：只给「队 → club」有绑定的队生成
  for (const teamId of teamIds) {
    const team = bundle.teams.get(teamId);
    if (!team || team.clubId === null) continue;
    const clubId = team.clubId;
    try {
      const club = clubs.get(clubId) ?? { id: clubId, name: team.name };
      const payload = buildTeamReport(bundle, teamId, club);
      const teamFp = await fingerprintOf(bundle, teamId);
      const res = await upsertSnapshot(
        env,
        {
          kind: 'team',
          scopeKey: `team:${tid}:${teamId}`,
          year,
          tournamentId: tid,
          title: `${team.name} · ${bundle.tournament.name} 赛季复盘`,
          payload,
          fingerprint: teamFp,
        },
        {
          silent,
          notify: (snapshotId) =>
            queueReportNotify(env, clubId, 'report_team_ready', {
              tournament: bundle.tournament.name,
              reportId: snapshotId,
              href: `/reports/club/${clubId}/${tid}`,
            }),
        },
      );
      if (res === 'generated') out.generated += 1;
      else out.skipped += 1;
    } catch (err) {
      console.error('[reports] 生成球队复盘失败', tid, teamId, err);
      out.errors += 1;
    }
  }
  return out;
}

interface ReadyPart extends AnnualPart {
  tid: number;
  fingerprint: string;
}

async function processAnnual(env: Env, ready: ReadyPart[], silent: boolean): Promise<number> {
  const targetYear = new Date().getUTCFullYear() - 1;
  const targetParts = ready
    .filter((p) => tournamentYear(p.bundle).year === targetYear)
    .sort((a, b) => a.tid - b.tid);
  if (targetParts.length === 0) return 0;
  const fp = await sha256Hex(`${targetYear}:${targetParts.map((p) => p.fingerprint).join(',')}`);
  const payload = buildAnnualReport(
    targetYear,
    targetParts.map((p) => ({ report: p.report, bundle: p.bundle })),
  );
  const res = await upsertSnapshot(
    env,
    {
      kind: 'annual',
      scopeKey: `annual:${targetYear}`,
      year: targetYear,
      tournamentId: null,
      title: `${targetYear} 年度报告`,
      payload,
      fingerprint: fp,
    },
    {
      silent,
      notify: (snapshotId) =>
        queueAnnualBroadcast(env, {
          year: targetYear,
          reportId: snapshotId,
          href: `/reports/annual/${targetYear}`,
        }),
    },
  );
  return res === 'generated' ? 1 : 0;
}

/**
 * 报告生成主入口：由 scheduledTick 在 runSettleTick 之后调用（独立 try/catch）。
 * 首启（report_meta 无 initialized）静默生成全部历史绑定赛事；只有首启全部成功才落 initialized，
 * 首 tick 某赛事失败时下一 tick 仍按静默处理，避免把历史报告当新报告群发。
 */
export async function runReportTick(env: Env): Promise<ReportTickResult> {
  const result: ReportTickResult = { generated: 0, skipped: 0, errors: 0 };
  let silent = true;
  try {
    const meta = await env.DB.prepare("SELECT value FROM report_meta WHERE key = 'initialized'").first<{ value: string }>();
    silent = meta === null;
  } catch (err) {
    console.error('[reports] 读取 report_meta 失败', err);
    result.errors += 1;
    return result;
  }

  let ids: number[];
  try {
    ids = await loadBoundTournamentIds(env);
  } catch (err) {
    console.error('[reports] 读取绑定赛事失败', err);
    result.errors += 1;
    return result;
  }
  const clubs = await loadClubNames(env);
  const ready: ReadyPart[] = [];

  for (const tid of ids) {
    try {
      const bundle = await loadTournamentBundle(env, tid);
      if (!bundle) {
        result.skipped += 1;
        continue;
      }
      const out = await processTournament(env, bundle, clubs, silent);
      result.generated += out.generated;
      result.skipped += out.skipped;
      result.errors += out.errors;
      if (out.fingerprint !== null && out.report !== null) {
        ready.push({ tid, fingerprint: out.fingerprint, report: out.report, bundle });
      }
    } catch (err) {
      console.error('[reports] 生成赛事报告失败', tid, err);
      result.errors += 1;
    }
  }

  try {
    result.generated += await processAnnual(env, ready, silent);
  } catch (err) {
    console.error('[reports] 生成年度报告失败', err);
    result.errors += 1;
  }

  if (silent && result.errors === 0) {
    try {
      await env.DB.prepare(
        "INSERT INTO report_meta (key, value) VALUES ('initialized', '1') ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      ).run();
    } catch (err) {
      console.error('[reports] 写入 initialized 标记失败', err);
      result.errors += 1;
    }
  }
  return result;
}
