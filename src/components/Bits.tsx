import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { site } from '../content/site';

/** Internal page opening: one H1, an optional standfirst, and a way back. */
export function PageHeader({ title, standfirst, back, children, tone = 'light' }: {
  title: ReactNode; standfirst?: ReactNode; back?: { to: string; label: string }; children?: ReactNode; tone?: 'light' | 'surface' | 'dark';
}) {
  const band = tone === 'dark' ? 'band-dark on-dark' : tone === 'surface' ? 'band-surface' : '';
  return (
    <header className={`page-header ${band}`}>
      <div className="wrap">
        {back && (
          <nav aria-label="Breadcrumb" className="crumb">
            <Link to={back.to} className="crumb__link"><span aria-hidden="true">←</span> {back.label}</Link>
          </nav>
        )}
        <h1 className="major page-header__title" tabIndex={-1} id="page-title">{title}</h1>
        {standfirst && <div className="lead page-header__standfirst">{standfirst}</div>}
        {children}
      </div>
    </header>
  );
}

export function Loading({ label = 'Loading' }: { label?: string }) {
  return <p className="loading" role="status"><span className="loading__bar" aria-hidden="true" />{label}…</p>;
}

export function LoadError({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="notice notice--error" role="alert">
      <strong>This section did not load.</strong>
      Check your connection and try again.
      {onRetry && <div><button className="btn btn--quiet btn--small" style={{ marginTop: 12 }} onClick={onRetry}>Try again</button></div>}
    </div>
  );
}

/** Copy link plus share links that work without any third-party script. */
export function ShareLinks({ title, path }: { title: string; path: string }) {
  const url = site.url.replace(/\/$/, '') + path;
  const [copied, setCopied] = useState<'idle' | 'done' | 'fail'>('idle');
  const enc = encodeURIComponent;
  const links = [
    { label: 'WhatsApp', href: `https://wa.me/?text=${enc(title + ' ' + url)}` },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { label: 'X', href: `https://x.com/intent/post?text=${enc(title)}&url=${enc(url)}` },
    { label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
  ];
  async function copy() {
    try { await navigator.clipboard.writeText(url); setCopied('done'); } catch { setCopied('fail'); }
    setTimeout(() => setCopied('idle'), 2500);
  }
  return (
    <div className="share">
      <h2 className="share__title">Share this</h2>
      <ul className="share__list">
        <li><button type="button" className="share__btn" onClick={copy}>Copy link</button></li>
        {links.map((l) => (
          <li key={l.label}><a className="share__btn" href={l.href} target="_blank" rel="noopener noreferrer">{l.label}<span className="visually-hidden"> (opens in a new tab)</span></a></li>
        ))}
      </ul>
      <p className="small muted" role="status" aria-live="polite">
        {copied === 'done' ? 'Link copied.' : copied === 'fail' ? `Copy this link: ${url}` : ''}
      </p>
    </div>
  );
}

/** A section heading with an optional link, used where a section leads to a full page. */
export function SectionHead({ title, children, link }: { title: ReactNode; children?: ReactNode; link?: { to: string; label: string } }) {
  return (
    <div className="section-head">
      <h2 className="major">{title}</h2>
      {children && <div className="lead section-head__text">{children}</div>}
      {link && <Link to={link.to} className="text-link">{link.label} <span className="arrow" aria-hidden="true">→</span></Link>}
    </div>
  );
}
