import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { data, can, isDemo, type AdminUser, type AuditEntry } from '../../lib/data';
import { sentence } from './Activity';
import { AdminHeader } from './shared';

export function Overview({ user }: { user: AdminUser }) {
  const [c, setC] = useState<Record<string, number | null>>({});
  useEffect(() => {
    const load = async () => {
      const next: Record<string, number | null> = {};
      if (can(user, 'storySubmissions', 'read')) next.stories = (await data.admin.list('storySubmissions')).filter((s) => s.status === 'pending').length;
      if (can(user, 'enquiries', 'read')) next.enquiries = (await data.admin.list('enquiries')).filter((s) => s.status === 'new').length;
      if (can(user, 'pledges', 'read')) next.pledges = (await data.admin.list('pledges')).length;
      if (can(user, 'subscribers', 'read')) next.subscribers = (await data.admin.list('subscribers')).filter((s) => s.status !== 'unsubscribed').length;
      next.drafts = (await data.admin.list('articles')).filter((a) => a.status === 'draft').length;
      setC(next);
    };
    load().catch(() => setC({}));
  }, [user.role]);
  const tiles = [
    { k: 'stories', label: 'stories waiting for moderation', to: '/admin/stories' },
    { k: 'enquiries', label: 'new applications and enquiries', to: '/admin/enquiries' },
    { k: 'drafts', label: 'draft articles', to: '/admin/articles' },
    { k: 'pledges', label: 'pledges recorded', to: '/admin/pledges' },
    { k: 'subscribers', label: 'newsletter subscribers', to: '/admin/subscribers' },
  ].filter((t) => c[t.k] !== undefined);
  return (
    <>
      <AdminHeader title={`Welcome, ${user.name}`} intro={<>You are signed in as <strong>{user.role}</strong>. {roleHelp[user.role]}</>} />
      {user.isSuper && <TeamNews />}
      {isDemo && <div className="notice" style={{ marginBottom: 32 }}><strong>Preview data</strong>Everything here is stored in this browser only. Submit a story or a form on the public site, then come back to moderate it.</div>}
      <ul className="adm-tiles" role="list">
        {tiles.map((t) => (
          <li key={t.k}><Link to={t.to} className="adm-tile"><span className="adm-tile__n tnum">{c[t.k] ?? '–'}</span><span>{t.label}</span></Link></li>
        ))}
      </ul>
      <section className="adm-panel" aria-labelledby="todo">
        <h2 id="todo" className="adm-h2">Before launch</h2>
        <ul className="adm-check">
          <li>Approve the Convener’s photograph, biography and message, then publish them in Site content.</li>
          <li>Replace photograph slots with approved, licensed images (see docs/CONTENT_APPROVAL.md).</li>
          <li>Have the privacy policy, terms and safeguarding page reviewed, and name a safeguarding lead.</li>
          <li>Confirm the social media links and the payment account before switching on donations.</li>
        </ul>
      </section>
    </>
  );
}

const roleHelp: Record<AdminUser['role'], string> = {
  owner: 'You can see and change everything, export records and manage administrators.',
  editor: 'You can publish articles, events, resources and music, edit site content and handle enquiries.',
  moderator: 'You can review story submissions, publish approved stories and see pledges.',
  viewer: 'You can see published content but cannot change anything or see private submissions.',
};

/** Super admin: who accepted an invitation lately, and the latest changes. */
function TeamNews() {
  const [rows, setRows] = useState<AuditEntry[] | null>(null);
  useEffect(() => { data.admin.activity({ limit: 60 }).then(setRows); }, []);
  if (!rows) return null;
  const fortnight = Date.now() - 14 * 864e5;
  const joined = rows.filter((r) => r.action === 'accepted' && new Date(r.at).getTime() > fortnight);
  const recent = rows.filter((r) => r.action !== 'signed_in').slice(0, 6);
  const when = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return (
    <>
      {joined.map((j) => (
        <div key={j.id} className="notice notice--success" style={{ marginBottom: 16 }}>
          <strong>{j.actorName ?? j.actorEmail} accepted your invitation</strong>
          Signed in for the first time on {when(j.at)}. <Link to="/admin/admins">Check their access</Link>
        </div>
      ))}
      <section className="adm-panel" aria-labelledby="team-news" style={{ marginTop: 0, marginBottom: 32 }}>
        <h2 id="team-news" className="adm-h2">Latest team activity</h2>
        {recent.length ? (
          <ul className="adm-check">{recent.map((r) => <li key={r.id}>{sentence(r)} <span className="small muted">· {when(r.at)}</span></li>)}</ul>
        ) : <p className="small muted">No changes yet. Everything your team does will appear here.</p>}
        <p><Link to="/admin/activity" className="text-link">See all activity <span className="arrow" aria-hidden="true">→</span></Link></p>
      </section>
    </>
  );
}
