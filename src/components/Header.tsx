import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { navGroups, type NavGroup } from '../content/site';

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link to="/" className={`logo${onDark ? ' logo--dark' : ''}`}>
      <span className="logo__mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" width="40" height="40">
          <circle cx="20" cy="20" r="20" fill="#0b2a6b" />
          <path d="M8 26c5 5 19 5 24 0" fill="none" stroke="#ffc72c" strokeWidth="3" strokeLinecap="round" />
          <text x="20" y="22" textAnchor="middle" fontFamily="Bowlby One, Arial Black, sans-serif" fontSize="11" fill="#fff">NWIU</text>
        </svg>
      </span>
      <span className="logo__words">
        <span className="logo__name">No Woman Is Ugly</span>{' '}
        <span className="logo__sub">Movement</span>
      </span>
      <span className="visually-hidden">, home</span>
    </Link>
  );
}

const Chevron = () => (
  <svg className="hnav__chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
);

function Group({ group, open, onOpen, onClose }: { group: NavGroup; open: boolean; onOpen: () => void; onClose: () => void }) {
  const id = useId();
  const btn = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  const active = group.items.some((i) => pathname === i.to || pathname.startsWith(i.to + '/'));
  const wide = group.items.length > 4;
  return (
    <li className="hnav__item" onMouseEnter={onOpen} onMouseLeave={onClose}>
      <button
        ref={btn}
        type="button"
        className={`hnav__btn${active ? ' is-active' : ''}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={(e) => { if (e.detail === 0) { if (open) onClose(); else onOpen(); } else onOpen(); /* a mouse click after hovering keeps it open */ }}
        onKeyDown={(e) => { if (e.key === 'Escape') { onClose(); btn.current?.focus(); } }}
      >
        {group.label}
        <Chevron />
      </button>
      <div id={id} className={`hnav__panel${wide ? ' hnav__panel--wide' : ''}`} hidden={!open}>
        <ul role="list">
          {group.items.map((i) => (
            <li key={i.to}>
              <NavLink to={i.to} end className="hnav__link" onKeyDown={(e) => { if (e.key === 'Escape') { onClose(); btn.current?.focus(); } }}>
                <span className="hnav__link-label">{i.label}</span>
                {i.note && <span className="hnav__link-note">{i.note}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

function DesktopNav() {
  const [open, setOpen] = useState<string | null>(null);
  const wrap = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(null), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(null); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);
  return (
    <nav className="hnav" aria-label="Main" ref={wrap} onBlur={(e) => { if (!wrap.current?.contains(e.relatedTarget as Node)) setOpen(null); }}>
      <ul className="hnav__list" role="list">
        {navGroups.map((g) => (
          <Group key={g.label} group={g} open={open === g.label} onOpen={() => setOpen(g.label)} onClose={() => setOpen((o) => (o === g.label ? null : o))} />
        ))}
      </ul>
    </nav>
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
        <Link to="/campaigns/pledge" className="btn btn--primary mnav__cta" onClick={onClose}>Join the Movement</Link>
        <div className="mnav__groups">
          {navGroups.map((g) => (
            <section key={g.label} className="mnav__group" aria-label={g.label}>
              <h2 className="mnav__h">{g.label}</h2>
              <ul role="list">
                {g.items.map((i) => <li key={i.to}><NavLink to={i.to} end onClick={onClose}>{i.label}</NavLink></li>)}
              </ul>
            </section>
          ))}
        </div>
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
        <DesktopNav />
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
