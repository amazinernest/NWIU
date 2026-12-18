import { useEffect, useState, type FormEvent } from 'react';
import { data, isDemo, access, type AdminUser, type Role } from '../../lib/data';
import { AdminHeader } from './shared';

const roles: Role[] = ['owner', 'editor', 'moderator', 'viewer'];
const label: Record<string, string> = {
  stories: 'Published stories', storySubmissions: 'Story submissions', articles: 'Articles', events: 'Events', resources: 'Resources', releases: 'Music',
  settings: 'Site content', enquiries: 'Enquiries', pledges: 'Pledges', subscribers: 'Subscribers', donations: 'Donations', admins: 'Administrators',
};

export function AdminsSection({ user }: { user: AdminUser }) {
  const [rows, setRows] = useState<AdminUser[]>([]);
  const [msg, setMsg] = useState('');
  const load = async () => setRows(await data.admin.list('admins'));
  useEffect(() => { load(); }, []);
  return (
    <>
      <AdminHeader title="Administrators" intro="Give each person the smallest role that lets them do their work." />
      <div className="adm-scroll">
        <table className="adm-table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id}>
                <td>{a.name}</td><td>{a.email}</td>
                <td>
                  <select aria-label={`Role for ${a.name}`} className="field__input adm-select" value={a.role} onChange={async (e) => {
                    const owners = rows.filter((r) => r.role === 'owner').length;
                    if (a.role === 'owner' && owners === 1 && e.target.value !== 'owner') { setMsg('There must always be at least one owner.'); return; }
                    const r = await data.admin.update('admins', a.id, { role: e.target.value as Role }); setMsg(r.ok ? `${a.name} is now ${e.target.value}.` : r.error); load();
                  }}>
                    {roles.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </td>
                <td>{a.id !== user.id && <button type="button" className="btn btn--quiet btn--small" onClick={async () => {
                  if (!confirm(`Remove dashboard access for ${a.name}?`)) return;
                  const r = await data.admin.removeAdmin(a.id); setMsg(r.ok ? `${a.name} no longer has access.` : r.error); load();
                }}>Remove access</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p role="status" className="adm-msg">{msg}</p>
      <InviteForm onDone={(m) => { setMsg(m); load(); }} />
      <section className="adm-panel">
        <h2 className="adm-h2">What each role can do</h2>
        <div className="adm-scroll">
          <table className="adm-table adm-matrix">
            <thead><tr><th>Area</th>{roles.map((r) => <th key={r}>{r}</th>)}</tr></thead>
            <tbody>
              {Object.entries(access).map(([k, v]) => (
                <tr key={k}><td>{label[k]}</td>{roles.map((r) => <td key={r}>{v.write.includes(r) ? 'Change' : v.read.includes(r) ? 'See' : '–'}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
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
