import { useState, type ReactNode } from 'react';

export function toCsv(rows: Record<string, unknown>[]) {
  if (!rows.length) return '';
  const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const cell = (v: unknown) => {
    const s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    // Neutralise spreadsheet formulas (CSV injection) and quote every cell.
    const safe = /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  return [keys.map(cell).join(','), ...rows.map((r) => keys.map((k) => cell(r[k])).join(','))].join('\r\n');
}

/** Download as a file where the browser allows it, and always offer a copy fallback. */
export function ExportButton({ rows, filename, allowed }: { rows: Record<string, unknown>[]; filename: string; allowed: boolean }) {
  const [msg, setMsg] = useState('');
  if (!allowed) return null;
  const csv = toCsv(rows);
  function download() {
    try {
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMsg(`Exported ${rows.length} records.`);
    } catch { setMsg('Download blocked here. Use Copy CSV instead.'); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(csv); setMsg('CSV copied. Paste it into a spreadsheet.'); } catch { setMsg('Copy was blocked by the browser.'); }
  }
  return (
    <div className="adm-export">
      <button type="button" className="btn btn--quiet btn--small" onClick={download} disabled={!rows.length}>Export CSV</button>
      <button type="button" className="btn btn--quiet btn--small" onClick={copy} disabled={!rows.length}>Copy CSV</button>
      <span className="small muted" role="status">{msg}</span>
    </div>
  );
}

export function AdminHeader({ title, children, intro }: { title: string; children?: ReactNode; intro?: ReactNode }) {
  return (
    <header className="adm-head">
      <div>
        <h1 id="page-title" tabIndex={-1} className="secondary">{title}</h1>
        {intro && <p className="muted adm-head__intro">{intro}</p>}
      </div>
      {children && <div className="adm-head__tools">{children}</div>}
    </header>
  );
}

export const when = (iso?: string) => (iso ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)) : '');

export function Empty({ children }: { children: ReactNode }) {
  return <div className="adm-empty">{children}</div>;
}
