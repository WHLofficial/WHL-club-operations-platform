-- v6.90.0 数据报告中心：自动生成的报告快照 + 首启静默回填标记。
-- 页面只读本表；生成与读取解耦（cron tick 写、路由读），同 scope_key 覆盖写。
CREATE TABLE report_snapshots (
  id            INTEGER PRIMARY KEY,
  kind          TEXT NOT NULL CHECK (kind IN ('tournament', 'team', 'annual')),
  scope_key     TEXT NOT NULL,           -- tournament:<tid> / team:<tournamentId>:<tourTeamId> / annual:<year>
  year          INTEGER NOT NULL,        -- 列表按年筛选用；赛事取最后一场完赛时间所在年（末年归集）
  tournament_id INTEGER,                 -- annual 为 NULL
  title         TEXT NOT NULL,           -- 列表页直接展示，避免解析 payload
  payload       TEXT NOT NULL,           -- JSON，含 schemaVersion
  fingerprint   TEXT NOT NULL,           -- 幂等判据（比分 + 事件内容）
  generated_at  TEXT NOT NULL,
  notified_at   TEXT,                    -- 首次通知时间；重复生成不回填
  UNIQUE (kind, scope_key)
);
CREATE INDEX idx_report_kind_year ON report_snapshots (kind, year DESC, generated_at DESC);

-- 只存 initialized 标记：首 tick 静默生成历史赛事报告，不发通知
CREATE TABLE report_meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
