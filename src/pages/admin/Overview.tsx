import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { data, can, isDemo, type AdminUser, type AuditEntry, type Enquiry, type Pledge, type PledgeStats, type SiteStats } from '../../lib/data';
import { sentence } from './Activity';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}
const firstName = (n: string) => n.trim().split(/\s+/)[0] || n;
const ago = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} hour${h === 1 ? '' : 's'} ago`;
  const d = Math.round(h / 24); if (d < 31) return `${d} day${d === 1 ? '' : 's'} ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};
const kindLabel: Record<string, string> = {
  support: 'Support application', mentor: 'Mentor offer', volunteer: 'Volunteer', ambassador: 'Ambassador', partner: 'Partnership',
  school: 'School request', contact: 'Message', removal: 'Removal request', fitness: 'Fit & Wellness',
};

type Counts = { stories?: number; enquiries?: number; support?: number; removal?: number; drafts?: number; subscribers?: number };

export function Overview({ user }: { user: AdminUser }) {
  const [c, setC] = useState<Counts>({});
  const [inbox, setInbox] = useState<Enquiry[]>([]);
  const [pledges, setPledges] = useState<Pledge[]>([]);
  const [ps, setPs] = useState<PledgeStats | null>(null);
  const [stats, setStats] = useState<SiteStats | null>(null);

  useEffect(() => {
    const load = async () => {
      const next: Counts = {};
      if (can(user, 'storySubmissions', 'read')) next.stories = (await data.admin.list('storySubmissions')).filter((s) => s.status === 'pending').length;
      if (can(user, 'enquiries', 'read')) {
        const all = await data.admin.list('enquiries');
        const fresh = all.filter((s) => s.status === 'new');
        next.enquiries = fresh.length;
        next.support = fresh.filter((e) => e.kind === 'support').length;
        next.removal = fresh.filter((e) => e.kind === 'removal').length;
        setInbox(fresh.slice(0, 5));
      }
      if (can(user, 'pledges', 'read')) setPledges((await data.admin.list('pledges')).slice(0, 5));
      if (can(user, 'subscribers', 'read')) next.subscribers = (await data.admin.list('subscribers')).filter((s) => s.status === 'subscribed').length;
      if (can(user, 'articles', 'read')) next.drafts = (await data.admin.list('articles')).filter((a) => a.status === 'draft').length;
      setC(next);
    };
    load().catch(() => setC({}));
    data.pledgeStats().then(setPs).catch(() => setPs(null));
    if (can(user, 'statistics', 'read')) data.admin.stats(7).then(setStats).catch(() => setStats(null));
  }, [user]);

  const attention = [
    c.removal ? { n: c.removal, label: c.removal === 1 ? 'removal request (reply within 30 days)' : 'removal requests (reply within 30 days)', to: '/admin/enquiries', tone: 'red' } : null,
    c.support ? { n: c.support, label: c.support === 1 ? 'new support application' : 'new support applications', to: '/admin/enquiries', tone: 'red' } : null,
    c.stories ? { n: c.stories, label: c.stories === 1 ? 'story waiting for review' : 'stories waiting for review', to: '/admin/stories', tone: 'yellow' } : null,
    c.enquiries ? { n: c.enquiries, label: c.enquiries === 1 ? 'new form entry to read' : 'new form entries to read', to: '/admin/enquiries', tone: 'navy' } : null,
    c.drafts ? { n: c.drafts, label: c.drafts === 1 ? 'draft article not yet published' : 'draft articles not yet published', to: '/admin/articles', tone: 'grey' } : null,
  ].filter(Boolean) as { n: number; label: string; to: string; tone: string }[];

  const quick = [
    { to: '/admin/articles?new=1', label: 'Write a news article', need: 'articles' as const, icon: '✎' },
    { to: '/admin/events?new=1', label: 'Add an event', need: 'events' as const, icon: '📅' },
    { to: '/admin/music?new=1', label: 'Add a song (Spotify link)', need: 'releases' as const, icon: '♪' },
    { to: '/admin/resources?new=1', label: 'Add a resource', need: 'resources' as const, icon: '📘' },
    { to: '/admin/media', label: 'Upload a photo or file', need: 'media' as const, icon: '⬆' },
    { to: '/admin/site', label: 'Edit site content', need: 'settings' as const, icon: '⚙' },
  ].filter((q) => can(user, q.need, 'write'));

  return (
    <>
      <header className="ov-hello">
        <div>
          <p className="ov-hello__date">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          <h1 id="page-title" tabIndex={-1} className="ov-hello__title">{greeting()}, {firstName(user.name)} 👋</h1>
          <p className="ov-hello__role">{roleHelp[user.role]}{user.isSuper ? ' As super admin, you also manage the team and can see everything they do.' : ''}</p>
        </div>
        <div className="ov-hello__links">
          <a href="/" target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--small">View website ↗</a>
          <a href="/stand-with-us" target="_blank" rel="noopener noreferrer" className="btn btn--quiet btn--small">Pledge page ↗</a>
        </div>
      </header>

      {isDemo && <div className="notice" style={{ marginBottom: 24 }}><strong>Preview data</strong>Everything here is stored in this browser only.</div>}
      {user.isSuper && <JoinedNotices />}

      <section aria-labelledby="att-h" className="ov-block">
        <h2 id="att-h" className="ov-h2">Needs your attention</h2>
        {attention.length ? (
          <ul className="ov-attn" role="list">
            {attention.map((a) => (
              <li key={a.label}><Link to={a.to} className={`ov-attn__item ov-attn__item--${a.tone}`}><span className="ov-attn__n tnum">{a.n}</span><span>{a.label}</span><span aria-hidden="true" className="ov-attn__go">→</span></Link></li>
            ))}
          </ul>
        ) : <p className="ov-allclear">✅ All caught up. Nothing is waiting for you right now.</p>}
      </section>

      <section aria-labelledby="glance-h" className="ov-block">
        <h2 id="glance-h" className="ov-h2">Website at a glance</h2>
        <ul className="ov-glance" role="list">
          {stats && <li className="ov-g ov-g--navy"><span className="ov-g__n tnum">{stats.visitors.toLocaleString('en-GB')}</span><span>visitors in the last 7 days</span><span className="ov-g__sub">{stats.visitorsToday} today</span></li>}
          {stats && <li className="ov-g"><span className="ov-g__n tnum">{stats.views.toLocaleString('en-GB')}</span><span>pages viewed in 7 days</span></li>}
          {ps && <li className="ov-g ov-g--yellow"><span className="ov-g__n tnum">{ps.total.toLocaleString('en-GB')}</span><span>pledges (Global Declaration)</span><span className="ov-g__sub">{ps.countries} {ps.countries === 1 ? 'country' : 'countries'} · {ps.organisations} {ps.organisations === 1 ? 'organisation' : 'organisations'}</span></li>}
          {c.subscribers !== undefined && <li className="ov-g"><span className="ov-g__n tnum">{c.subscribers.toLocaleString('en-GB')}</span><span>newsletter subscribers</span></li>}
          {stats && (stats.plays > 0 || stats.downloads > 0) && <li className="ov-g ov-g--red"><span className="ov-g__n tnum">{stats.plays.toLocaleString('en-GB')}</span><span>song plays in 7 days</span><span className="ov-g__sub">{stats.downloads} downloads</span></li>}
        </ul>
        {stats && <p className="small"><Link to="/admin/statistics" className="text-link">Full statistics <span aria-hidden="true">→</span></Link></p>}
      </section>

      {quick.length > 0 && (
        <section aria-labelledby="quick-h" className="ov-block">
          <h2 id="quick-h" className="ov-h2">Quick actions</h2>
          <ul className="ov-quick" role="list">
            {quick.map((q) => <li key={q.to}><Link to={q.to} className="ov-quick__item"><span className="ov-quick__icon" aria-hidden="true">{q.icon}</span>{q.label}</Link></li>)}
          </ul>
        </section>
      )}

      <div className="ov-cols">
        {can(user, 'enquiries', 'read') && (
          <section aria-labelledby="inbox-h" className="adm-panel ov-panel">
            <h2 id="inbox-h" className="ov-h2">Latest form entries</h2>
            {inbox.length ? (
              <ul className="ov-feed">{inbox.map((e) => <li key={e.id}><span className={`ov-tag ov-tag--${e.kind}`}>{kindLabel[e.kind] ?? e.kind}</span><strong>{e.name}</strong><span className="ov-feed__when">{ago(e.createdAt)}</span></li>)}</ul>
            ) : <p className="small muted">No new entries.</p>}
            <p className="small"><Link to="/admin/enquiries" className="text-link">Open all entries <span aria-hidden="true">→</span></Link></p>
          </section>
        )}
        {can(user, 'pledges', 'read') && (
          <section aria-labelledby="pl-h" className="adm-panel ov-panel">
            <h2 id="pl-h" className="ov-h2">Latest pledges</h2>
            {pledges.length ? (
              <ul className="ov-feed">{pledges.map((p) => <li key={p.id}><strong>{p.firstName || 'Anonymous supporter'}</strong><span className="muted">{[p.country, p.orgName].filter(Boolean).join(' · ')}</span><span className="ov-feed__when">{ago(p.createdAt)}</span></li>)}</ul>
            ) : <p className="small muted">No pledges yet.</p>}
            <p className="small"><Link to="/admin/pledges" className="text-link">Open all pledges <span aria-hidden="true">→</span></Link></p>
          </section>
        )}
        {user.isSuper && <TeamActivity />}
      </div>

      <section className="adm-panel ov-tips" aria-labelledby="tips-h">
        <h2 id="tips-h" className="ov-h2">Good to know</h2>
        <ul className="adm-check">
          <li>Nothing appears on the website until you publish it. Drafts are private. To publish later, choose <strong>Schedule</strong> and pick a date and time. It goes live by itself.</li>
          <li>For music, paste the <strong>Spotify link</strong> of the song. The player appears on the website by itself.</li>
          <li>If someone puts a rude name on the pledge list, open <strong>Pledges</strong> and click <strong>Hide</strong>.</li>
          <li>Support applications contain personal stories. Keep them private and never share them without permission.</li>
          {user.isSuper && <li>Every change the team makes is recorded in <strong>Activity</strong>, and most can be undone there.</li>}
        </ul>
      </section>
    </>
  );
}

const roleHelp: Record<AdminUser['role'], string> = {
  owner: 'You can see and change everything, export records and look after the website.',
  editor: 'You can publish articles, events, resources and music, edit site content and handle form entries.',
  moderator: 'You can review story submissions, publish approved stories and see pledges.',
  viewer: 'You can look around, but cannot change anything or see private submissions.',
};

/** Super admin: a banner when someone accepts an invitation. */
function JoinedNotices() {
  const [rows, setRows] = useState<AuditEntry[]>([]);
  useEffect(() => { data.admin.activity({ limit: 60 }).then(setRows).catch(() => setRows([])); }, []);
  const fortnight = Date.now() - 14 * 864e5;
  const joined = rows.filter((r) => r.action === 'accepted' && new Date(r.at).getTime() > fortnight);
  return (
    <>
      {joined.map((j) => (
        <div key={j.id} className="notice notice--success" style={{ marginBottom: 16 }}>
          <strong>🎉 {j.actorName ?? j.actorEmail} accepted your invitation</strong>
          Signed in for the first time {ago(j.at)}. <Link to="/admin/admins">Check their access</Link>
        </div>
      ))}
    </>
  );
}

function TeamActivity() {
  const [rows, setRows] = useState<AuditEntry[] | null>(null);
  useEffect(() => { data.admin.activity({ limit: 40 }).then(setRows).catch(() => setRows([])); }, []);
  const recent = (rows ?? []).filter((r) => r.action !== 'signed_in').slice(0, 5);
  return (
    <section aria-labelledby="team-h" className="adm-panel ov-panel">
      <h2 id="team-h" className="ov-h2">Latest team activity</h2>
      {recent.length ? (
        <ul className="ov-feed">{recent.map((r) => <li key={r.id}><span>{sentence(r)}</span><span className="ov-feed__when">{ago(r.at)}</span></li>)}</ul>
      ) : <p className="small muted">No changes yet. Everything your team does will appear here.</p>}
      <p className="small"><Link to="/admin/activity" className="text-link">See all activity <span aria-hidden="true">→</span></Link></p>
    </section>
  );
}
