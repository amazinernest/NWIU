import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { footerNav, legalNav, site } from '../content/site';
import { Logo } from './Header';
import { isDemo } from '../lib/data';

const PREF_KEY = 'nwiu-cookie-prefs';

/** The site sets no tracking cookies by default. This dialog records the visitor's choice for any analytics added later. */
function CookieDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [analytics, setAnalytics] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    try { setAnalytics(JSON.parse(localStorage.getItem(PREF_KEY) ?? '{}').analytics === true); } catch { /* ignore */ }
  }, [open]);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) { setSaved(false); d.showModal(); }
    if (!open && d.open) d.close();
  }, [open]);
  function save() {
    try { localStorage.setItem(PREF_KEY, JSON.stringify({ analytics, savedAt: new Date().toISOString() })); } catch { /* ignore */ }
    setSaved(true);
  }
  return (
    <dialog ref={ref} className="dialog" aria-labelledby="cookie-title" onClose={onClose} onCancel={onClose}>
      <h2 id="cookie-title" className="secondary">Cookie preferences</h2>
      <p>We use only what the site needs to work, such as remembering this choice. We do not use advertising cookies.</p>
      <div className="dialog__row">
        <div><strong>Essential</strong><p className="small muted">Keeps forms and your preferences working. Always on.</p></div>
        <span className="small muted">Always on</span>
      </div>
      <div className="dialog__row">
        <label htmlFor="ck-analytics"><strong>Anonymous statistics</strong><span className="small muted" style={{ display: 'block' }}>Counts visits so we can see which pages help people. Off unless you turn it on. Not active yet.</span></label>
        <input id="ck-analytics" type="checkbox" className="switch" role="switch" checked={analytics} onChange={(e) => { setAnalytics(e.target.checked); setSaved(false); }} />
      </div>
      <p role="status" className="small" aria-live="polite">{saved ? 'Your choice is saved.' : ''}</p>
      <div className="dialog__actions">
        <button type="button" className="btn btn--primary" onClick={save}>Save my choice</button>
        <button type="button" className="btn btn--quiet" onClick={onClose}>Close</button>
      </div>
    </dialog>
  );
}

export function Footer() {
  const [cookies, setCookies] = useState(false);
  const year = new Date().getFullYear();
  return (
    <footer className="footer band-dark on-dark">
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <Logo onDark />
          <p className="footer__slogan">{site.slogan}</p>
          <p className="footer__campaign italic-serif">{site.campaign}</p>
          <p className="footer__tagline">No Woman Is Ugly. <span>All Women Are Beautiful.</span></p>
          <p className="small" style={{ marginTop: 8 }}>{site.tagline}</p>
        </div>
        <nav aria-label="Footer" className="footer__nav">
          <h2 className="footer__h">Explore</h2>
          <ul>{footerNav.map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}</ul>
        </nav>
        <div className="footer__contact">
          <h2 className="footer__h">Write to us</h2>
          <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
          <h2 className="footer__h">Follow</h2>
          <ul>
            {site.social.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer">{s.label} <span className="footer__handle">{s.handle}</span><span className="visually-hidden"> (opens in a new tab)</span></a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="wrap footer__legal">
        <ul>
          {legalNav.map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
          <li><button type="button" className="footer__linkbtn" onClick={() => setCookies(true)}>Cookie Preferences</button></li>
          {isDemo && <li><Link to="/admin">Dashboard (preview)</Link></li>}
        </ul>
        <p className="footer__copy">© {year} No Woman Is Ugly Movement</p>
      </div>
      <CookieDialog open={cookies} onClose={() => setCookies(false)} />
    </footer>
  );
}
