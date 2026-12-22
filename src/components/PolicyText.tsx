import { Fragment, type ReactNode } from 'react';
import { site } from '../content/site';

/** Inline: **bold**, [text](url) and {email}. */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)|\{email\}/g;
  let last = 0; let m: RegExpExecArray | null; let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={k++}>{inline(m[1])}</strong>);
    else if (m[2]) {
      const external = /^https?:/.test(m[3]) && !m[3].includes('nowomanisugly.org');
      out.push(<a key={k++} href={m[3]} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{m[2]}</a>);
    } else out.push(<a key={k++} href={`mailto:${site.email}`}>{site.email}</a>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export const slug = (h: string) => h.toLowerCase().replace(/^[\d.]+\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/** Renders the plain policy texts in src/content/policies: ## and ### headings, paragraphs, - and 1. lists. */
export function PolicyText({ source }: { source: string }) {
  const blocks: ReactNode[] = [];
  const lines = source.split('\n');
  let i = 0; let k = 0;
  while (i < lines.length) {
    const l = lines[i].trim();
    if (!l) { i++; continue; }
    if (l.startsWith('## ')) { const h = l.slice(3); blocks.push(<h2 key={k++} id={slug(h)}>{inline(h)}</h2>); i++; continue; }
    if (l.startsWith('### ')) { blocks.push(<h3 key={k++}>{inline(l.slice(4))}</h3>); i++; continue; }
    const isUl = (s: string) => /^- /.test(s.trim());
    const isOl = (s: string) => /^\d+\. /.test(s.trim());
    if (isUl(l) || isOl(l)) {
      const ordered = isOl(l); const items: string[] = [];
      while (i < lines.length && (lines[i].trim() === '' || (ordered ? isOl(lines[i]) : isUl(lines[i])))) {
        const t = lines[i].trim();
        if (t) items.push(t.replace(ordered ? /^\d+\.\s+/ : /^-\s+/, ''));
        i++;
        if (t === '' && !(i < lines.length && (ordered ? isOl(lines[i]) : isUl(lines[i])))) break;
      }
      const L = ordered ? 'ol' : 'ul';
      blocks.push(<L key={k++}>{items.map((t, j) => <li key={j}>{inline(t)}</li>)}</L>);
      continue;
    }
    blocks.push(<p key={k++}>{inline(l)}</p>); i++;
  }
  return <Fragment>{blocks}</Fragment>;
}
