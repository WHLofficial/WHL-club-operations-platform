// 赛事收官报告页（v6.90.0，/reports/tournament/:id）。
import { Link, useParams } from 'react-router';
import EmptyState from '../../components/EmptyState.tsx';
import { ApiError } from '../../lib/api.ts';
import { useTournamentReport } from '../../lib/reportQueries.ts';
import SaveImageButton from './SaveImageButton.tsx';

export default function ReportTournament() {
  const id = Number(useParams().id);
  const q = useTournamentReport(id);
  if (q.isPending) return <div className="page-loading" role="status">加载中…</div>;
  if (q.isError) {
    const notFound = q.error instanceof ApiError && q.error.status === 404;
    return (
      <div className="report-page">
        <EmptyState>{notFound ? '报告生成中，稍后刷新' : '报告加载失败，请稍后重试'}</EmptyState>
        <Link to="/reports">返回报告中心</Link>
      </div>
    );
  }
  const { generatedAt, payload: r } = q.data;
  const champ = r.podium.champion;

  return (
    <div className="report-page">
      <header className="report-head">
        <div>
          <h1>{r.tournament.name} · 赛事收官报告</h1>
          <p className="muted">
            {champ ? `冠军：${champ.name}` : '冠军：—'} · 生成于 {generatedAt.slice(0, 10)}
          </p>
        </div>
        <SaveImageButton
          filename={`report-tournament-${r.tournament.id}.png`}
          input={{
            kind: 'tournament',
            title: `${r.tournament.name} 赛事收官`,
            subtitle: champ ? `冠军 ${champ.name}` : '',
            numbers: [
              { label: '进球', value: String(r.numbers.goals) },
              { label: '场次', value: String(r.numbers.matches) },
              { label: '场均进球', value: r.numbers.goalsPerMatch.toFixed(2) },
              { label: '零封', value: String(r.numbers.cleanSheets) },
            ],
            lines: r.topScorers.slice(0, 3).map((p) => `${p.name} ${p.goals} 球`),
            path: `/reports/tournament/${r.tournament.id}`,
          }}
        />
      </header>

      <section className="report-hero">
        <div>
          <span className="muted">冠军</span>
          <strong>{champ?.name ?? '—'}</strong>
        </div>
        <div>
          <span className="muted">亚军</span>
          <strong>{r.podium.runnerUp?.name ?? '—'}</strong>
        </div>
        <div>
          <span className="muted">季军</span>
          <strong>{r.podium.third?.name ?? '—'}</strong>
        </div>
        <div>
          <span className="muted">参赛队</span>
          <strong>{r.tournament.teamCount}</strong>
        </div>
      </section>

      <section className="report-section">
        <h2>关键数字</h2>
        <ul className="report-numbers">
          <li>进球 <b>{r.numbers.goals}</b></li>
          <li>场次 <b>{r.numbers.matches}</b></li>
          <li>场均进球 <b>{r.numbers.goalsPerMatch.toFixed(2)}</b></li>
          <li>点球破门 <b>{r.numbers.penalties}</b></li>
          <li>乌龙球 <b>{r.numbers.ownGoals}</b></li>
          <li>零封 <b>{r.numbers.cleanSheets}</b></li>
          <li>黄牌 <b>{r.numbers.yellowCards}</b></li>
          <li>红牌 <b>{r.numbers.redCards}</b></li>
        </ul>
        {r.numbers.biggestMargin && (
          <p className="muted">最大分差：{r.numbers.biggestMargin.label}（{r.numbers.biggestMargin.margin} 球）</p>
        )}
      </section>

      {r.streams.length > 0 && (
        <section className="report-section">
          <h2>次级组</h2>
          <ul>
            {r.streams.map((s) => (
              <li key={s.stageId}>
                {s.name}：冠军 {s.champion?.name ?? '—'}
                {s.runnerUp ? ` · 亚军 ${s.runnerUp.name}` : ''}
              </li>
            ))}
          </ul>
        </section>
      )}

      {r.championPath.length > 0 && (
        <section className="report-section">
          <h2>冠军之路</h2>
          <ol>
            {r.championPath.map((s) => (
              <li key={s.round}>
                {s.label} · 对手 {s.opponent.name} · {s.score} · {s.result === 'W' ? '胜' : s.result === 'D' ? '平' : '负'}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="report-section">
        <h2>射手榜</h2>
        <div className="table-wrap">
        <table className="report-table">
          <thead>
            <tr>
              <th>球员</th>
              <th>球队</th>
              <th>进球</th>
              <th>助攻</th>
            </tr>
          </thead>
          <tbody>
            {r.topScorers.map((p) => (
              <tr key={p.playerId}>
                <td>{p.name}</td>
                <td>{p.teamName ?? '—'}</td>
                <td>{p.goals}</td>
                <td>{p.assists}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </section>

      <section className="report-section">
        <h2>助攻榜</h2>
        <div className="table-wrap">
        <table className="report-table">
          <thead>
            <tr>
              <th>球员</th>
              <th>球队</th>
              <th>助攻</th>
            </tr>
          </thead>
          <tbody>
            {r.topAssists.map((p) => (
              <tr key={p.playerId}>
                <td>{p.name}</td>
                <td>{p.teamName ?? '—'}</td>
                <td>{p.assists}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </section>

      {r.bestDefense.length > 0 && (
        <section className="report-section">
          <h2>防守榜</h2>
          <ul>
            {r.bestDefense.map((t) => (
              <li key={t.team.teamId}>
                {t.team.name}：失 {t.goalsAgainst}（{t.matches} 场）
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="report-section">
        <h2>之最</h2>
        <ul>
          {r.topMatches.map((m) => (
            <li key={m.matchId}>
              {m.label}（{m.reason}）
            </li>
          ))}
        </ul>
      </section>

      <section className="report-section">
        <h2>轮次趋势</h2>
        <ul>
          {r.roundTrend.map((t) => (
            <li key={t.round}>
              第 {t.round} 轮：{t.goals} 球 / {t.matches} 场
            </li>
          ))}
        </ul>
      </section>

      <footer className="report-foot muted">
        <p>统计口径：点球大战不计入进球；乌龙球记对方并计入总进球；助攻统计带助攻的事件；轮空不计场次。</p>
        <p>归年口径：按最后一场完赛时间所在年归年（跨年赛事整体归末年）。</p>
        <Link to="/reports">返回报告中心</Link>
      </footer>
    </div>
  );
}
