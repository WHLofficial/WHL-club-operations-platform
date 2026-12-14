// 报告站内信模板与分级元数据（NTF-01..03）。
import { describe, expect, it } from 'vitest';
import { NOTIFY_META, categoryOf, templatesOf, templatesWithPopup, notificationRefOf } from '../src/core/notify-meta.ts';
import { renderNotification } from '../src/worker/notify.ts';

describe('NTF-01 报告三模板渲染', () => {
  it('逐模板文案正确', () => {
    expect(renderNotification('report_tournament_ready', { tournament: 'S9 冠军杯' })).toBe(
      '📊 S9 冠军杯 的赛事收官报告已生成，去报告中心查看。',
    );
    expect(renderNotification('report_team_ready', { tournament: 'S9 冠军杯' })).toBe(
      '📈 S9 冠军杯 的本队赛季复盘已生成，去报告中心查看。',
    );
    expect(renderNotification('report_annual_ready', { year: 2025 })).toBe(
      '🗓️ 2025 年度报告已生成，去报告中心查看。',
    );
  });
});

describe('NTF-02/03 类目、分级与 ref', () => {
  it('三模板归 report 类目，默认 normal（不弹窗）', () => {
    expect(templatesOf('report').sort()).toEqual([
      'report_annual_ready',
      'report_team_ready',
      'report_tournament_ready',
    ]);
    for (const t of templatesOf('report')) {
      expect(categoryOf(t)).toBe('report');
      expect(NOTIFY_META[t].popup ?? 'normal').toBe('normal');
    }
    expect(templatesWithPopup('high')).toEqual([]);
    expect(templatesWithPopup('silent')).toEqual([]);
  });

  it('notificationRefOf：report 类目按 data.reportId 造 ref；缺 id 为 null', () => {
    expect(notificationRefOf('report_tournament_ready', { reportId: 7 })).toEqual({ type: 'report', id: 7 });
    expect(notificationRefOf('report_annual_ready', { reportId: 0 })).toBeNull();
    expect(notificationRefOf('report_team_ready', {})).toBeNull();
  });
});
