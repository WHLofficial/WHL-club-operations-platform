// 报告中心（v6.90.0，/reports）：年度报告 / 赛事收官 / 球队复盘三组卡片 + 年度切换。
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import EmptyState from '../../components/EmptyState.tsx';
import { useAuth } from '../../lib/auth.tsx';
import { useMineReports, useReportList } from '../../lib/reportQueries.ts';
import type { ReportListItem } from '../../../../src/contract/reports.ts';

function Card({ item }: { item: ReportListItem }) {
  return (
    <Link to={item.href} className="report-card">
      <span className="report-card-title">{item.title}</span>
      <span className="report-card-meta">
        {item.year} · 生成于 {item.generatedAt.slice(0, 10)}
      </span>
    </Link>
  );
}

function Group({ title, items }: { title: string; items: ReportListItem[] }) {
  return (
    <section className="report-group">
      <h2>{title}</h2>
      {items.length === 0 ? (
        <EmptyState>该年度暂无报告</EmptyState>
      ) : (
        <div className="report-cards">
          {items.map((item) => (
            <Card key={item.scopeKey} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function ReportCenter() {
  const { user } = useAuth();
  const publicList = useReportList();
  const mine = useMineReports(user != null);
  const [year, setYear] = useState<number | null>(null);

  const publicItems = publicList.data?.items ?? [];
  const teamItems = user != null ? (mine.data?.items ?? []) : [];
  const years = useMemo(() => {
    const set = new Set<number>([new Date().getFullYear()]);
    for (const i of [...publicItems, ...teamItems]) set.add(i.year);
    return [...set].sort((a, b) => b - a);
  }, [publicItems, teamItems]);
  const currentYear = year ?? years[0];

  const inYear = (i: ReportListItem, kind: ReportListItem['kind']) => i.kind === kind && i.year === currentYear;
  const annual = publicItems.filter((i) => inYear(i, 'annual'));
  const tournaments = publicItems.filter((i) => inYear(i, 'tournament'));
  const teams = teamItems.filter((i) => inYear(i, 'team'));

  return (
    <div className="report-page">
      <header className="report-head">
        <h1>报告中心</h1>
        <label className="report-year">
          年度
          <select value={currentYear} onChange={(e) => setYear(Number(e.target.value))}>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      </header>

      {publicList.isPending ? (
        <div className="page-loading" role="status">加载中…</div>
      ) : publicList.isError ? (
        <EmptyState>报告列表暂时加载失败，请稍后刷新</EmptyState>
      ) : (
        <>
          <Group title="年度报告" items={annual} />
          <Group title="赛事收官" items={tournaments} />
          {user != null && <Group title="球队复盘" items={teams} />}
        </>
      )}
    </div>
  );
}
