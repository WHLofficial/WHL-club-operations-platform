// 年度报告页（v6.90.0，/reports/annual/:year）。
import { Link, useParams } from 'react-router';
import EmptyState from '../../components/EmptyState.tsx';
import { ApiError } from '../../lib/api.ts';
import { useAnnualReport } from '../../lib/reportQueries.ts';
import SaveImageButton from './SaveImageButton.tsx';

export default function ReportAnnual() {
  const year = Number(useParams().year);
  const q = useAnnualReport(year);
  if (q.isPending) return <div className="page-loading" role="status">加载中…</div>;
  if (q.isError) {
    const notFound = q.error instanceof ApiError && q.error.status === 404;
    return (
      <div className="report-page">
        <EmptyState>{notFound ? '该年度暂无已结束赛事' : '报告加载失败，请稍后重试'}</EmptyState>
        <Link to="/reports">返回报告中心</Link>
      </div>
    );
  }
  const { generatedAt, payload: r } = q.data;
  return (
    <div className="report-page">
      <header className="report-head">
        <div>
          <h1>{r.year} 年度报告</h1>
          <p className="muted">生成于 {generatedAt.slice(0, 10)}</p>
        </div>
        <SaveImageButton
          filename={`report-annual-${r.year}.png`}
          input={{
            kind: 'annual',
            title: `${r.year} 年度报告`,
            subtitle: `共 ${r.numbers.tournaments} 项赛事 · ${r.numbers.matches} 场比赛`,
            numbers: [
              { label: '进球', value: String(r.numbers.goals) },
              { label: '场次', value: String(r.numbers.matches) },
              { label: '场均进球', value: r.numbers.goalsPerMatch.toFixed(2) },
              { label: '红牌', value: String(r.numbers.redCards) },
            ],
            lines: r.topScorers.slice(0, 3).map((p) => `${p.name} ${p.goals} 球（${p.tournamentName}）`),
            path: `/reports/annual/${r.year}`,
          }}
        />
      </header>

      <section className="report-hero">
        <div>
          <span className="muted">年度俱乐部</span>
          <strong>{r.clubOfYear ? `${r.clubOfYear.club.name}（${r.clubOfYear.titles} 冠）` : '—'}</strong>
        </div>
        <div>
          <span className="muted">年度球员</span>
          <strong>{r.playerOfYear ? `${r.playerOfYear.name}（${r.playerOfYear.goals} 球）` : '—'}</strong>
        </div>
      </section>

      <section className="report-section">
        <h2>年度数字</h2>
        <ul className="report-numbers">
          <li>赛事 <b>{r.numbers.tournaments}</b></li>
          <li>场次 <b>{r.numbers.matches}</b></li>
          <li>进球 <b>{r.numbers.goals}</b></li>
          <li>场均进球 <b>{r.numbers.goalsPerMatch.toFixed(2)}</b></li>
          <li>点球破门 <b>{r.numbers.penalties}</b></li>
          <li>红牌 <b>{r.numbers.redCards}</b></li>
        </ul>
        {r.coverage.tournamentsWithoutDates > 0 && (
          <p className="muted">
            口径提示：有 {r.coverage.tournamentsWithoutDates} 项赛事缺少完赛时间，已按赛事创建时间归年。
          </p>
        )}
      </section>

      <section className="report-section">
        <h2>年度赛事</h2>
        <div className="table-wrap">
        <table className="report-table">
          <thead>
            <tr>
              <th>赛事</th>
              <th>冠军</th>
              <th>队数</th>
              <th>场次</th>
            </tr>
          </thead>
          <tbody>
            {r.tournaments.map((t) => (
              <tr key={t.id}>
                <td>
                  <Link to={`/reports/tournament/${t.id}`}>{t.name}</Link>
                </td>
                <td>{t.champion?.name ?? '—'}</td>
                <td>{t.teamCount}</td>
                <td>{t.matchCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </section>

      <section className="report-section">
        <h2>年度射手</h2>
        <div className="table-wrap">
        <table className="report-table">
          <thead>
            <tr>
              <th>球员</th>
              <th>赛事</th>
              <th>进球</th>
              <th>助攻</th>
            </tr>
          </thead>
          <tbody>
            {r.topScorers.map((p) => (
              <tr key={p.playerId}>
                <td>{p.name}</td>
                <td>{p.tournamentName}</td>
                <td>{p.goals}</td>
                <td>{p.assists}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </section>

      <section className="report-section">
        <h2>年度助攻</h2>
        <div className="table-wrap">
        <table className="report-table">
          <thead>
            <tr>
              <th>球员</th>
              <th>赛事</th>
              <th>助攻</th>
            </tr>
          </thead>
          <tbody>
            {r.topAssists.map((p) => (
              <tr key={p.playerId}>
                <td>{p.name}</td>
                <td>{p.tournamentName}</td>
                <td>{p.assists}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </section>

      {r.moments.length > 0 && (
        <section className="report-section">
          <h2>年度时刻</h2>
          <ul>
            {r.moments.map((m) => (
              <li key={m.matchId}>
                {m.label}（{m.reason}）
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="report-foot muted">
        <p>归年口径：按赛事最后一场完赛时间所在年整赛事归年（跨年赛事整体归末年）。</p>
        <Link to="/reports">返回报告中心</Link>
      </footer>
    </div>
  );
}
