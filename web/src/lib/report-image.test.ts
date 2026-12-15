// @vitest-environment jsdom
// UI-06 长图导出：以 spy 断言 canvas 绘制调用（不校验像素）。
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderReportImage } from './report-image.ts';

afterEach(() => vi.restoreAllMocks());

describe('report-image', () => {
  it('画布 1080×1920，文本包含标题与关键数字，并导出 PNG', async () => {
    const texts: string[] = [];
    const ctx = {
      fillStyle: '',
      font: '',
      fillRect: vi.fn(),
      fillText: vi.fn((t: string) => void texts.push(t)),
    };
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as never);
    const blob = new Blob(['png'], { type: 'image/png' });
    const toBlob = vi
      .spyOn(HTMLCanvasElement.prototype, 'toBlob')
      .mockImplementation((cb: BlobCallback) => cb(blob));

    const out = await renderReportImage({
      kind: 'tournament',
      title: 'S9 冠军杯 赛事收官',
      subtitle: '冠军 甲',
      numbers: [
        { label: '进球', value: '10' },
        { label: '场次', value: '4' },
      ],
      lines: ['甲锋 4 球'],
      path: '/reports/tournament/1',
    });

    expect(out).toBe(blob);
    expect(getContext).toHaveBeenCalledWith('2d');
    expect(toBlob).toHaveBeenCalled();
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 1080, 1920);
    expect(texts).toContain('S9 冠军杯 赛事收官');
    expect(texts).toContain('10');
    expect(texts).toContain('甲锋 4 球');
    expect(texts).toContain('/reports/tournament/1');
  });

  it('getContext 不可用时抛错', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    await expect(
      renderReportImage({ kind: 'annual', title: 't', subtitle: 's', numbers: [], lines: [], path: '/reports' }),
    ).rejects.toThrow('当前环境不支持导出长图');
  });
});
