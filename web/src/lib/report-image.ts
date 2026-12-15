// 报告长图（v6.90.0）：原生 canvas 画 1080×1920 竖版摘要，不引入第三方库。
import type { ReportKind } from '../../../src/contract/reports.ts';

export interface ReportImageInput {
  kind: ReportKind;
  title: string;
  subtitle: string;
  numbers: { label: string; value: string }[];
  lines: string[];
  /** 报告路径文字（页脚用，不放二维码/短链） */
  path: string;
}

const W = 1080;
const H = 1920;

/** 画一张长图并导出 PNG Blob。 */
export async function renderReportImage(input: ReportImageInput): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('当前环境不支持导出长图');

  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#93c5fd';
  ctx.font = '600 36px sans-serif';
  ctx.fillText('WHL Club', 80, 124);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 72px sans-serif';
  ctx.fillText(input.title, 80, 250);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '400 36px sans-serif';
  ctx.fillText(input.subtitle, 80, 320);

  // 关键数字：两列两行（最多 4 个）
  let i = 0;
  for (const n of input.numbers.slice(0, 4)) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 80 + col * 500;
    const y = 470 + row * 230;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '400 30px sans-serif';
    ctx.fillText(n.label, x, y);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 88px sans-serif';
    ctx.fillText(n.value, x, y + 104);
    i += 1;
  }

  // 要点行
  let ly = 980;
  ctx.font = '500 40px sans-serif';
  for (const line of input.lines.slice(0, 8)) {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(line, 80, ly);
    ly += 72;
  }

  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 30px sans-serif';
  ctx.fillText(input.path, 80, H - 140);
  ctx.fillText('数据报告由 WHL Club 自动生成', 80, H - 88);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('长图生成失败'));
    }, 'image/png');
  });
}

export function downloadImage(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
