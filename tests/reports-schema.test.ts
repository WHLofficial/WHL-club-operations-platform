// 报告快照表（迁移 0098）：建表 + 唯一键 + kind 约束。
import { describe, expect, it } from 'vitest';
import { createTestDb, sqlAll, sqlGet } from './d1.ts';

function insertSnapshot(db: D1Database, kind: string, scopeKey: string, payload: string, at: string) {
  return db
    .prepare(
      `INSERT INTO report_snapshots (kind, scope_key, year, tournament_id, title, payload, fingerprint, generated_at)
       VALUES (?, ?, 2026, NULL, 't', ?, 'fp', ?)
       ON CONFLICT(kind, scope_key) DO UPDATE SET payload = excluded.payload, generated_at = excluded.generated_at`,
    )
    .bind(kind, scopeKey, payload, at)
    .run();
}

describe('迁移 0098 · report_snapshots', () => {
  it('建出 report_snapshots 与 report_meta 两张表', () => {
    const { sqlite } = createTestDb();
    const names = sqlAll<{ name: string }>(
      sqlite,
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('report_snapshots', 'report_meta') ORDER BY name",
    ).map((r) => r.name);
    expect(names).toEqual(['report_meta', 'report_snapshots']);
  });

  it('(kind, scope_key) 唯一：冲突时覆盖 payload 而不是插第二行', async () => {
    const { sqlite, db } = createTestDb();
    await insertSnapshot(db, 'tournament', 'tournament:1', '{"v":1}', '2026-01-01T00:00:00.000Z');
    await insertSnapshot(db, 'tournament', 'tournament:1', '{"v":2}', '2026-01-02T00:00:00.000Z');
    const rows = sqlAll<{ payload: string; generated_at: string }>(
      sqlite,
      'SELECT payload, generated_at FROM report_snapshots',
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]).toEqual({ payload: '{"v":2}', generated_at: '2026-01-02T00:00:00.000Z' });
  });

  it('kind 只接受 tournament / team / annual', async () => {
    const { db } = createTestDb();
    await expect(insertSnapshot(db, 'foo', 'foo:1', '{}', '2026-01-01T00:00:00.000Z')).rejects.toThrow();
    const n = await db.prepare('SELECT COUNT(*) AS n FROM report_snapshots').first<{ n: number }>();
    expect(n?.n).toBe(0);
  });

  it('report_meta 按 key 覆盖写', async () => {
    const { sqlite, db } = createTestDb();
    const upsert = (v: string) =>
      db
        .prepare("INSERT INTO report_meta (key, value) VALUES ('initialized', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
        .bind(v)
        .run();
    await upsert('0');
    await upsert('1');
    expect(sqlGet<{ value: string }>(sqlite, "SELECT value FROM report_meta WHERE key = 'initialized'")).toEqual({ value: '1' });
  });
});
