// 球队赛季复盘页（v6.90.0，/reports/club/:clubId/:tournamentId，仅本队教练与 admin）。
import { Link, useParams } from 'react-router';
import EmptyState from '../../components/EmptyState.tsx';
import { ApiError } from '../../lib/api.ts';
import { useTeamReport } from '../../lib/reportQueries.ts';
import SaveImageButton from './SaveImageButton.tsx';

export default function ReportTeam() {
  const params = useParams();
  const clubId = Number(params.clubId);
  const tournamentId = Number(params.tournamentId);
  const q = useTeamReport(clubId, tournamentId);

  if (q.isPending) return <div className="page-loading" role="status">加载中…</div>;
  if (q.isError) {
    const status = q.error instanceof ApiError ? q.error.status : 0;
    const message = status === 403 ? '无权查看：仅本队教练可看' : status === 404 ? '报告生成中，稍后刷新' : '报告加载失败，请稍后重试';
    return (
      <div className="report-page">
        <EmptyState>{message}</EmptyState>
        <Link to="/reports">返回报告中心</Link>
      </div>
    );
  }

  const { generatedAt, payload: r } = q.data;
  return (
    <div className="report-page">
      <header className="report-head">
        <div>
          <h1>
            {r.club.name} · {r.tournament.name} 赛季复盘
          </h1>
          <p className="muted">生成于 {generatedAt.slice(0, 10)}</p>
        </div>
        <SaveImageButton
          filename={`report-team-${r.club.id}-${r.tournament.id}.png`}
          input={{
            kind: 'team',
            title: `${r.club.name} 赛季复盘`,
            subtitle: r.tournament.name,
            numbers: [
              { label: '名次', value: r.rank !== null ? `第 ${r.rank} 名` : '—' },
              { label: '战绩', value: `${r.record.won}胜${r.record.drawn}平${r.record.lost}负` },
              { label: '进球', value: String(r.record.gf) },
              { label: '失球', value: String(r.record.ga) },
            ],
            lines: r.players.slice(0, 3).map((p) => `${p.name} ${p.goals} 球 ${p.assists} 助`),
            path: `/reports/club/${r.club.id}/${r.tournament.id}`,
          }}
        />
      </header>

      <p className="report-narrative">{r.narrative}</p>

      <section className="report-section">
        <h2>战绩</h2>
        <ul className="report-numbers">
          <li>场次 <b>{r.record.played}</b></li>
          <li>胜 <b>{r.record.won}</b></li>
          <li>平 <b>{r.record.drawn}</b></li>
          <li>负 <b>{r.record.lost}</b></li>
          <li>进球 <b>{r.record.gf}</b></li>
          <li>失球 <b>{r.record.ga}</b></li>
          <li>净胜球 <b>{r.record.gd}</b></li>
          <li>名次 <b>{r.rank !== null ? `第 ${r.rank} 名` : '—'}</b></li>
        </ul>
        <p className="muted">
          主场 {r.splits.home.won} 胜 {r.splits.home.drawn} 平 {r.splits.home.lost} 负 · 客场 {r.splits.away.won} 胜{' '}
          {r.splits.away.drawn} 平 {r.splits.away.lost} 负 · 近 5 场 {r.form.length > 0 ? r.form.join(' ') : '—'}
        </p>
      </section>

      <section className="report-section">
        <h2>球员</h2>
        {r.players.length === 0 ? (
          <EmptyState>暂无球员数据</EmptyState>
        ) : (
          <div className="table-wrap">
          <table className="report-table">
            <thead>
              <tr>
                <th>球员</th>
                <th>进球</th>
                <th>助攻</th>
                <th>黄牌</th>
                <th>红牌</th>
              </tr>
            </thead>
            <tbody>
              {r.players.map((p) => (
                <tr key={p.playerId}>
                  <td>{p.name}</td>
                  <td>{p.goals}</td>
                  <td>{p.assists}</td>
                  <td>{p.yellow}</td>
                  <td>{p.red}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </section>

      <section className="report-section">
        <h2>赛程</h2>
        <div className="table-wrap">
        <table className="report-table">
          <thead>
            <tr>
              <th>轮次</th>
              <th>对手</th>
              <th>比分</th>
              <th>结果</th>
            </tr>
          </thead>
          <tbody>
            {r.matches.map((m) => (
              <tr key={m.matchId}>
                <td>{m.label}</td>
                <td>{m.opponent.name}</td>
                <td>{m.score}</td>
                <td>{m.result === 'W' ? '胜' : m.result === 'D' ? '平' : '负'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </section>

      {r.injuries.length > 0 && (
        <section className="report-section">
          <h2>伤停</h2>
          <ul>
            {r.injuries.map((i, idx) => (
              <li key={idx}>
                {i.playerName}：{i.injuryName}（缺阵 {i.matchesOut} 场）
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="report-foot muted">
        <Link to="/reports">返回报告中心</Link>
      </footer>
    </div>
  );
}
