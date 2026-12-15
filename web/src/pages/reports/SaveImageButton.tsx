// 保存长图按钮（v6.90.0）：三类报告页共用；导出走 report-image.ts 的原生 canvas。
import { useState } from 'react';
import { downloadImage, renderReportImage, type ReportImageInput } from '../../lib/report-image.ts';

export default function SaveImageButton({ input, filename }: { input: ReportImageInput; filename: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onClick() {
    setBusy(true);
    setErr(null);
    try {
      const blob = await renderReportImage(input);
      downloadImage(blob, filename);
    } catch (e) {
      setErr(e instanceof Error ? e.message : '导出失败');
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="report-save">
      <button type="button" className="btn" onClick={() => void onClick()} disabled={busy}>
        {busy ? '生成中…' : '保存长图'}
      </button>
      {err && <span className="muted"> {err}</span>}
    </span>
  );
}
