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
import '../../styles/admin.css';

type Item = { to: string; label: string; need: Area };
const nav: Item[] = [
  { to: 'statistics', label: 'Statistics', need: 'statistics' },
  { to: 'stories', label: 'Stories', need: 'storySubmissions' },
  { to: 'enquiries', label: 'Applications and enquiries', need: 'enquiries' },
  { to: 'articles', label: 'News articles', need: 'articles' },
  { to: 'events', label: 'Events', need: 'events' },
  { to: 'resources', label: 'Education resources', need: 'resources' },
  { to: 'music', label: 'Music releases', need: 'releases' },
  { to: 'media', label: 'Media library', need: 'media' },
  { to: 'pledges', label: 'Pledges', need: 'pledges' },
  { to: 'subscribers', label: 'Newsletter subscribers', need: 'subscribers' },
  { to: 'donations', label: 'Donations', need: 'donations' },
  { to: 'site', label: 'Site content', need: 'settings' },
  { to: 'admins', label: 'Team', need: 'admins' },
  { to: 'activity', label: 'Activity', need: 'admins' },
];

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
  useEffect(() => { data.admin.currentUser().then(setUser).catch(() => setUser(null)); }, []);
  if (user === undefined) return <p className="loading wrap" role="status">Checking your session…</p>;
  if (step) return <><Seo title="Choose a password" noindex /><SetPassword step={step} onDone={() => { setStep(null); data.admin.currentUser().then(setUser); }} /></>;
  if (!user) return <><Seo title="Administrator sign-in" noindex /><SignIn onIn={setUser} /></>;
  const items = nav.filter((n) => can(user, n.need, 'read'));
  return (
    <div className="adm">
      <Seo title="Dashboard" noindex />
      <a href="#adm-main" className="skip-link">Skip to content</a>
      <aside className="adm__side on-dark">
        <Link to="/admin" className="adm__brand">No Woman Is Ugly<span>Dashboard</span></Link>
        <nav aria-label="Dashboard">
          <ul>
            <li><NavLink end to="/admin">Overview</NavLink></li>
            {items.map((n) => <li key={n.to}><NavLink to={`/admin/${n.to}`}>{n.label}</NavLink></li>)}
          </ul>
        </nav>
        <div className="adm__who">
          <p>{user.name}<span>{user.role}{isDemo ? ' (preview)' : ''}</span></p>
          <button type="button" className="btn btn--ghost-light btn--small" onClick={async () => { await data.admin.signOut(); setUser(null); }}>Sign out</button>
          {isDemo && <button type="button" className="adm__reset" onClick={() => { resetDemoData(); location.reload(); }}>Reset preview data</button>}
          <Link to="/" className="adm__site">View website</Link>
        </div>
      </aside>
      <main className="adm__main" id="adm-main" tabIndex={-1}>
        <Routes>
          <Route index element={<Overview user={user} />} />
          <Route path="stories" element={guard(user, 'storySubmissions', <Moderation user={user} />)} />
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
