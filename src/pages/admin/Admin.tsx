import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { data, can, isDemo, type AdminUser, type Role, type Area } from '../../lib/data';
import { resetDemoData } from '../../lib/data/local';
import { Seo } from '../../components/Seo';
import { TextField, SubmitButton } from '../../components/Form';
import { Overview } from './Overview';
import { Moderation } from './Moderation';
import { Enquiries } from './Enquiries';
import { ContentSection, contentConfigs } from './ContentSection';
import { RecordsSection } from './Records';
import { SettingsSection } from './Settings';
import { AdminsSection } from './Admins';
import { MediaSection } from './Media';
import { StatsSection } from './Stats';
import { ActivitySection } from './Activity';
import { FacesSection, facesTabs } from './Faces';
import '../../styles/admin.css';

type Item = { to: string; label: string; need: Area; icon: string; badge?: 'stories' | 'enquiries' | 'faces' | 'youth' };
const groups: { title: string; items: Item[] }[] = [
  { title: 'Inbox', items: [
    { to: 'enquiries', label: 'Forms and applications', need: 'enquiries', icon: '✉', badge: 'enquiries' },
    { to: 'stories', label: 'Story submissions', need: 'storySubmissions', icon: '✍', badge: 'stories' },
    { to: 'pledges', label: 'Pledges', need: 'pledges', icon: '✊' },
    { to: 'subscribers', label: 'Newsletter subscribers', need: 'subscribers', icon: '📨' },
    { to: 'donations', label: 'Donations', need: 'donations', icon: '♥' },
  ] },
  { title: 'Faces of the Movement', items: facesTabs.map((t) => ({
    to: `faces/${t.key}`, label: t.label, need: (t.youth ? 'youth' : 'faces') as Area,
    icon: ({ overview: '◎', adults: '🙂', youth: '🛡', pending: '⏳', approved: '✓', gallery: '🖼', consents: '📝', withdrawals: '↩', history: '🕘' } as Record<string, string>)[t.key],
    badge: t.key === 'pending' ? 'faces' as const : t.key === 'youth' ? 'youth' as const : undefined,
  })) },
  { title: 'Publish', items: [
    { to: 'articles', label: 'News articles', need: 'articles', icon: '📰' },
    { to: 'events', label: 'Events', need: 'events', icon: '📅' },
    { to: 'music', label: 'Music', need: 'releases', icon: '♪' },
    { to: 'resources', label: 'Education resources', need: 'resources', icon: '📘' },
    { to: 'media', label: 'Media library', need: 'media', icon: '🖼' },
    { to: 'site', label: 'Site content', need: 'settings', icon: '⚙' },
  ] },
  { title: 'Insights and team', items: [
    { to: 'statistics', label: 'Statistics', need: 'statistics', icon: '📊' },
    { to: 'admins', label: 'Team', need: 'admins', icon: '👥' },
    { to: 'activity', label: 'Activity', need: 'admins', icon: '🕘' },
  ] },
];

/** Small red counts beside Inbox items that need attention. */
function useBadges(user: AdminUser | null | undefined) {
  const [b, setB] = useState<{ stories?: number; enquiries?: number; faces?: number; youth?: number }>({});
  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const next: { stories?: number; enquiries?: number; faces?: number; youth?: number } = {};
      if (can(user, 'faces', 'read')) next.faces = (await data.faces.list()).filter((f) => f.status === 'pending').length;
      if (can(user, 'youth', 'read')) next.youth = (await data.faces.listYouth()).filter((y) => !y.safeguardingApprovedAt && (y.status === 'pending' || y.status === 'under_review')).length;
      if (can(user, 'storySubmissions', 'read')) next.stories = (await data.admin.list('storySubmissions')).filter((s) => s.status === 'pending').length;
      if (can(user, 'enquiries', 'read')) next.enquiries = (await data.admin.list('enquiries')).filter((s) => s.status === 'new').length;
      setB(next);
    };
    load().catch(() => undefined);
    const t = setInterval(() => load().catch(() => undefined), 120000);
    return () => clearInterval(t);
  }, [user]);
  return b;
}

function SignIn({ onIn }: { onIn: (u: AdminUser) => void }) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string>();
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setErr(undefined);
    const r = await data.admin.signIn(email, pw);
    setBusy(false);
    if (r.ok) onIn(r.data); else setErr(r.error);
  }
  async function demo(role: Role) { const r = await data.admin.signInDemo?.(role); if (r?.ok) onIn(r.data); }
  return (
    <main className="adm-signin" id="main">
      <div className="adm-signin__box">
        <p className="logo__name" style={{ color: 'var(--navy)' }}>No Woman Is Ugly</p>
        <h1 id="page-title" className="secondary" style={{ marginTop: 16 }}>Administrator sign-in</h1>
        {isDemo ? (
          <>
            <div className="notice" style={{ marginTop: 24 }}>
              <strong>Preview mode</strong>
              This preview has no sign-in server and keeps all data in your browser only. Choose a role to see what each one can do.
            </div>
            <div className="adm-demo">
              {(['owner', 'editor', 'moderator', 'viewer'] as Role[]).map((r) => (
                <button key={r} type="button" className="btn btn--quiet" onClick={() => demo(r)}>Enter as {r}</button>
              ))}
            </div>
          </>
        ) : (
          <form onSubmit={submit} className="form" style={{ marginTop: 24 }} noValidate>
            {err && <div className="notice notice--error" role="alert"><strong>Not signed in</strong>{err}</div>}
            <TextField name="email" label="Email address" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
            <TextField name="password" label="Password" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} />
            <SubmitButton busy={busy} busyLabel="Signing in…">Sign in</SubmitButton>
            <p className="small muted">Accounts are created by the site owner.</p>
            <ForgotPassword email={email} />
          </form>
        )}
        <p style={{ marginTop: 24 }}><Link to="/" className="text-link">Back to the website</Link></p>
      </div>
    </main>
  );
}

function ForgotPassword({ email }: { email: string }) {
  const [msg, setMsg] = useState('');
  return (
    <p className="small">
      <button type="button" className="text-link" style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer' }} onClick={async () => {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) { setMsg('Type your email address above first.'); return; }
        const r = await data.admin.requestPasswordReset(email);
        setMsg(r.ok ? 'If that address has an account, a reset link is on its way.' : r.error);
      }}>Forgotten your password?</button>
      <span role="status" style={{ display: 'block', marginTop: 8 }}>{msg}</span>
    </p>
  );
}

function SetPassword({ step, onDone }: { step: 'invite' | 'recovery'; onDone: () => void }) {
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string>();
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr(undefined);
    if (pw.length < 10) { setErr('Use at least 10 characters.'); return; }
    if (pw !== pw2) { setErr('The two passwords do not match.'); return; }
    setBusy(true);
    const r = await data.admin.setPassword(pw);
    setBusy(false);
    if (r.ok) onDone(); else setErr(r.error);
  }
  return (
    <main className="adm-signin" id="main">
      <div className="adm-signin__box">
        <p className="logo__name" style={{ color: 'var(--navy)' }}>No Woman Is Ugly</p>
        <h1 id="page-title" className="secondary" style={{ marginTop: 16 }}>{step === 'invite' ? 'Welcome. Choose your password' : 'Choose a new password'}</h1>
        <form onSubmit={submit} className="form" style={{ marginTop: 24 }} noValidate>
          {err && <div className="notice notice--error" role="alert"><strong>Not saved</strong>{err}</div>}
          <TextField name="new-password" label="New password" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
          <TextField name="confirm-password" label="Type it again" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
          <SubmitButton busy={busy} busyLabel="Saving…">Save password</SubmitButton>
        </form>
      </div>
    </main>
  );
}

export default function Admin() {
  const [user, setUser] = useState<AdminUser | null | undefined>(undefined);
  const [step, setStep] = useState(data.admin.pendingPasswordStep());
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { data.admin.currentUser().then(setUser).catch(() => setUser(null)); }, []);
  const badges = useBadges(user);
  if (user === undefined) return <p className="loading wrap" role="status">Checking your session…</p>;
  if (step) return <><Seo title="Choose a password" noindex /><SetPassword step={step} onDone={() => { setStep(null); data.admin.currentUser().then(setUser); }} /></>;
  if (!user) return <><Seo title="Administrator sign-in" noindex /><SignIn onIn={setUser} /></>;
  const visible = groups.map((g) => ({ ...g, items: g.items.filter((n) => can(user, n.need, 'read')) })).filter((g) => g.items.length);
  return (
    <div className="adm">
      <Seo title="Dashboard" noindex />
      <a href="#adm-main" className="skip-link">Skip to content</a>
      <aside className="adm__side on-dark">
        <div className="adm__top">
          <Link to="/admin" className="adm__brand"><span className="adm__badge" aria-hidden="true">NWIU</span><span className="adm__brandtext">No Woman Is Ugly<span>Dashboard</span></span></Link>
          <button type="button" className="adm__menu" aria-expanded={menuOpen} aria-controls="adm-nav" onClick={() => setMenuOpen((o) => !o)}>{menuOpen ? 'Close' : 'Menu'}</button>
        </div>
        <nav aria-label="Dashboard" id="adm-nav" className={`adm__nav${menuOpen ? ' is-open' : ''}`} onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setMenuOpen(false); }}>
          <ul>
            <li><NavLink end to="/admin"><span className="adm__ico" aria-hidden="true">🏠</span>Overview</NavLink></li>
          </ul>
          {visible.map((g) => (
            <div key={g.title} className="adm__group">
              <p className="adm__gtitle">{g.title}</p>
              <ul>
                {g.items.map((n) => {
                  const count = n.badge ? badges[n.badge] : 0;
                  return (
                    <li key={n.to}>
                      <NavLink to={`/admin/${n.to}`}>
                        <span className="adm__ico" aria-hidden="true">{n.icon}</span>{n.label}
                        {count ? <span className="adm__count" aria-label={`${count} new`}>{count}</span> : null}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="adm__who">
          <p className="adm__me"><span className="adm__avatar" aria-hidden="true">{user.name.trim().charAt(0).toUpperCase()}</span><span>{user.name}<span>{user.isSuper ? 'Super admin' : user.role}{isDemo ? ' (preview)' : ''}</span></span></p>
          <button type="button" className="btn btn--ghost-light btn--small" onClick={async () => { await data.admin.signOut(); setUser(null); }}>Sign out</button>
          {isDemo && <button type="button" className="adm__reset" onClick={() => { resetDemoData(); location.reload(); }}>Reset preview data</button>}
          <Link to="/" className="adm__site">View website</Link>
        </div>
      </aside>
      <main className="adm__main" id="adm-main" tabIndex={-1}>
        <Routes>
          <Route index element={<Overview user={user} />} />
          <Route path="stories" element={guard(user, 'storySubmissions', <Moderation user={user} />)} />
          <Route path="faces" element={<Navigate to="/admin/faces/overview" replace />} />
          <Route path="faces/:tab" element={guard(user, 'faces', <FacesSection user={user} />)} />
          <Route path="enquiries" element={guard(user, 'enquiries', <Enquiries user={user} />)} />
          <Route path="articles" element={guard(user, 'articles', <ContentSection user={user} config={contentConfigs.articles} />)} />
          <Route path="events" element={guard(user, 'events', <ContentSection user={user} config={contentConfigs.events} />)} />
          <Route path="resources" element={guard(user, 'resources', <ContentSection user={user} config={contentConfigs.resources} />)} />
          <Route path="music" element={guard(user, 'releases', <ContentSection user={user} config={contentConfigs.releases} />)} />
          <Route path="pledges" element={guard(user, 'pledges', <RecordsSection user={user} name="pledges" />)} />
          <Route path="subscribers" element={guard(user, 'subscribers', <RecordsSection user={user} name="subscribers" />)} />
          <Route path="donations" element={guard(user, 'donations', <RecordsSection user={user} name="donations" />)} />
          <Route path="statistics" element={guard(user, 'statistics', <StatsSection />)} />
          <Route path="activity" element={guard(user, 'admins', <ActivitySection />)} />
          <Route path="media" element={guard(user, 'media', <MediaSection user={user} />)} />
          <Route path="site" element={guard(user, 'settings', <SettingsSection user={user} />)} />
          <Route path="admins" element={guard(user, 'admins', <AdminsSection user={user} />)} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function guard(user: AdminUser, need: Area, el: JSX.Element) {
  return can(user, need, 'read') ? el : (
    <div className="notice"><strong>Not available for your role</strong>You do not have access to this section. Ask the super admin if you need it.</div>
  );
}
