import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { primaryNav, secondaryNav } from '../content/site';

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link to="/" className={`logo${onDark ? ' logo--dark' : ''}`}>
      <span className="logo__name">No Woman Is Ugly</span>{' '}
      <span className="logo__sub">Movement</span>
      <span className="visually-hidden">, home</span>
    </Link>
  );
}

function MoreMenu() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open]);
  const active = secondaryNav.some((n) => pathname.startsWith(n.to));
  return (
    <div className="more" ref={wrap} onBlur={(e) => { if (!wrap.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <button ref={btn} type="button" className={`nav__link more__btn${active ? ' is-active' : ''}`} aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        More
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      </button>
      <ul id={id} className="more__panel" hidden={!open}>
        {secondaryNav.map((n) => (
          <li key={n.to}><NavLink to={n.to} className="more__link">{n.label}</NavLink></li>
        ))}
      </ul>
    </div>
  );
}

function MobileMenu({ open, onClose, returnFocus }: { open: boolean; onClose: () => void; returnFocus: React.RefObject<HTMLButtonElement> }) {
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab' || !panel.current) return;
      const f = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    const rf = returnFocus.current;
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', onKey); rf?.focus(); };
  }, [open, onClose, returnFocus]);

  if (!open) return null;
  return (
    <div className="mnav on-dark" role="dialog" aria-modal="true" aria-label="Site menu" ref={panel} id="mobile-menu">
      <div className="mnav__top wrap">
        <Logo onDark />
        <button ref={closeBtn} type="button" className="mnav__close" onClick={onClose}>
          <span>Close</span>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" /></svg>
        </button>
      </div>
      <nav className="mnav__body wrap" aria-label="Main">
        <ul className="mnav__primary">
          {primaryNav.map((n) => (
            <li key={n.to}><NavLink to={n.to} end={n.to === '/'} onClick={onClose}>{n.label}</NavLink></li>
          ))}
        </ul>
        <ul className="mnav__secondary">
          {secondaryNav.map((n) => (
            <li key={n.to}><NavLink to={n.to} onClick={onClose}>{n.label}</NavLink></li>
          ))}
        </ul>
        <Link to="/campaigns/pledge" className="btn btn--light mnav__cta" onClick={onClose}>Join the Movement</Link>
      </nav>
    </div>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  return (
    <header className="header">
      <div className="header__inner wrap">
        <Logo />
        <nav className="nav" aria-label="Main">
          <ul className="nav__list">
            {primaryNav.map((n) => (
              <li key={n.to}><NavLink to={n.to} end={n.to === '/'} className="nav__link">{n.label}</NavLink></li>
            ))}
            <li><MoreMenu /></li>
          </ul>
        </nav>
        <Link to="/campaigns/pledge" className="btn btn--primary header__cta">Join the Movement</Link>
        <button ref={burger} type="button" className="burger" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(true)}>
          <span>Menu</span>
          <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden="true"><path d="M0 2h22M0 8h22M0 14h14" stroke="currentColor" strokeWidth="2" /></svg>
        </button>
      </div>
      <MobileMenu open={open} onClose={() => setOpen(false)} returnFocus={burger} />
    </header>
  );
}
