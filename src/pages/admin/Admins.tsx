import { Fragment, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { data, isDemo, areas, defaultLevel, type AdminUser, type Level, type Role, type TeamMember } from '../../lib/data';
import { AdminHeader } from './shared';

const roles: Role[] = ['owner', 'editor', 'moderator', 'viewer'];
const roleNote: Record<Role, string> = {
  owner: 'Everything, including donations and subscribers',
  editor: 'Writes news, events, resources, music and site content',
  moderator: 'Reviews and publishes stories',
  viewer: 'Can look, cannot change anything',
};
const ago = (iso?: string | null) => {
  if (!iso) return '';
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 90) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.round(s / 86400)} days ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

function Status({ m }: { m: TeamMember }) {
  if (m.lastSignInAt) return <span className="pill pill--ok">Active · seen {ago(m.lastSignInAt)}</span>;
  return <span className="pill pill--wait">Invited {ago(m.invitedAt ?? m.addedAt)} · not accepted yet</span>;
}

function AccessEditor({ m, onSaved }: { m: TeamMember; onSaved: (msg: string) => void }) {
  const [perm, setPerm] = useState<Record<string, Level>>(() => Object.fromEntries(areas.map((a) => [a.key, (m.permissions?.[a.key] as Level | undefined) ?? defaultLevel(m.role, a.key)])));
  const [busy, setBusy] = useState(false);
  const custom = areas.filter((a) => perm[a.key] !== defaultLevel(m.role, a.key));
  async function save(reset = false) {
    setBusy(true);
    const permissions = reset ? null : Object.fromEntries(custom.map((a) => [a.key, perm[a.key]]));
    const r = await data.admin.update('admins', m.id, { permissions: permissions && Object.keys(permissions).length ? permissions : null } as Partial<AdminUser>);
    setBusy(false);
    onSaved(r.ok ? (reset ? `${m.name} is back to the standard ${m.role} access.` : `Access for ${m.name} saved.`) : r.error);
  }
  if (m.role === 'owner') return <p className="small">Owners can see and change all content. Make {m.name} an editor, moderator or viewer to limit what they can do.</p>;
  return (
    <div className="access">
      <table className="adm-table access__table">
        <thead><tr><th>Area</th><th>No access</th><th>View only</th><th>Can change</th></tr></thead>
        <tbody>
          {areas.map((a) => (
            <tr key={a.key} className={perm[a.key] !== defaultLevel(m.role, a.key) ? 'is-custom' : undefined}>
              <td>{a.label}</td>
              {(['none', 'view', 'edit'] as Level[]).map((l) => (
                <td key={l}><input type="radio" name={`${m.id}-${a.key}`} aria-label={`${a.label}: ${l}`} checked={perm[a.key] === l} onChange={() => setPerm({ ...perm, [a.key]: l })} /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small muted">Highlighted rows differ from the standard {m.role} access. The database enforces these rules, not just the dashboard.</p>
      <div className="actions">
        <button type="button" className="btn btn--primary btn--small" disabled={busy} onClick={() => save(false)}>Save access</button>
        {m.permissions && <button type="button" className="btn btn--quiet btn--small" disabled={busy} onClick={() => save(true)}>Reset to standard {m.role}</button>}
      </div>
    </div>
  );
}

export function AdminsSection({ user }: { user: AdminUser }) {
  const [rows, setRows] = useState<TeamMember[]>([]);
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const load = async () => setRows(await data.admin.team());
  useEffect(() => { load(); }, []);
  const done = (m: string) => { setMsg(m); setOpen(null); load(); };
  return (
    <>
      <AdminHeader title="Team" intro={<>Everyone who can sign in to the dashboard. As super admin, you decide what each person can see and change. Everything they do is recorded in <Link to="/admin/activity">Activity</Link>.</>} />
      <p role="status" className="adm-msg">{msg}</p>
      <div className="adm-scroll">
        <table className="adm-table">
          <thead><tr><th>Person</th><th>Status</th><th>Role</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
          <tbody>
            {rows.map((a) => (
              <Fragment key={a.id}>
                <tr>
                  <td><strong>{a.name}</strong>{a.isSuper && <span className="pill pill--super">Super admin</span>}<br /><span className="small muted">{a.email}</span></td>
                  <td><Status m={a} /></td>
                  <td>
                    {a.isSuper ? <span>owner</span> : (
                      <select aria-label={`Role for ${a.name}`} className="field__input adm-select" value={a.role} onChange={async (e) => {
                        const r = await data.admin.update('admins', a.id, { role: e.target.value as Role }); done(r.ok ? `${a.name} is now ${e.target.value}.` : r.error);
                      }}>
                        {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    )}
                    <div className="small muted" style={{ marginTop: 4 }}>{roleNote[a.role]}{a.permissions && !a.isSuper ? ' · custom access' : ''}</div>
                  </td>
                  <td className="adm-actions">
                    {!a.isSuper && <button type="button" className="btn btn--quiet btn--small" aria-expanded={open === a.id} onClick={() => setOpen(open === a.id ? null : a.id)}>Access</button>}
                    <Link className="btn btn--quiet btn--small" to={`/admin/activity?person=${a.id}`}>Activity</Link>
                    {a.id !== user.id && !a.isSuper && <button type="button" className="btn btn--quiet btn--small" onClick={async () => {
                      if (!confirm(`Remove dashboard access for ${a.name}?`)) return;
                      const r = await data.admin.removeAdmin(a.id); done(r.ok ? `${a.name} no longer has access.` : r.error);
                    }}>Remove</button>}
                  </td>
                </tr>
                {open === a.id && <tr><td colSpan={4}><AccessEditor m={a} onSaved={done} /></td></tr>}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <InviteForm onDone={(m) => { setMsg(m); load(); }} />
    </>
  );
}

function InviteForm({ onDone }: { onDone: (msg: string) => void }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('editor');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true);
    const r = await data.admin.inviteAdmin({ email: email.trim(), name: name.trim(), role });
    setBusy(false);
    if (!r.ok) { setErr(r.error); return; }
    onDone(isDemo ? `${name} added (preview only, no email sent).` : r.data.invited ? `Invitation sent to ${email}. They will choose their own password from the email.` : `${name} already had an account and now has ${role} access.`);
    setEmail(''); setName('');
  }
  return (
    <section className="adm-panel">
      <h2 className="adm-h2">Add an administrator</h2>
      <p className="small muted">They receive an email invitation and choose their own password. Give each person the smallest role that lets them do their work.</p>
      <form onSubmit={submit} className="form" noValidate>
        <label className="field"><span className="field__label">Name</span><input className="field__input" value={name} onChange={(e) => setName(e.target.value)} required /></label>
        <label className="field"><span className="field__label">Email address</span><input className="field__input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label className="field"><span className="field__label">Role</span>
          <select className="field__input adm-select" value={role} onChange={(e) => setRole(e.target.value as Role)}>
            {roles.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
        {err && <p className="field__error"><span>{err}</span></p>}
        <div className="actions"><button className="btn btn--primary" disabled={busy}>{busy ? 'Sending…' : 'Send invitation'}</button></div>
      </form>
    </section>
  );
}
