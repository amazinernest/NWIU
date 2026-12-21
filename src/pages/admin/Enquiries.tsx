import { Fragment, useEffect, useState } from 'react';
import { data, can, type AdminUser, type Enquiry, type EnquiryKind } from '../../lib/data';
import { AdminHeader, Empty, ExportButton, when } from './shared';

const kinds: { k: EnquiryKind | 'all'; label: string }[] = [
  { k: 'all', label: 'All' }, { k: 'support', label: 'Support applications' }, { k: 'mentor', label: 'Mentors' }, { k: 'volunteer', label: 'Volunteers' }, { k: 'ambassador', label: 'Ambassadors' }, { k: 'school', label: 'Schools' }, { k: 'fitness', label: 'Fit & Wellness' },
  { k: 'partner', label: 'Partners' }, { k: 'contact', label: 'Messages' }, { k: 'removal', label: 'Removal requests' },
];

export function Enquiries({ user }: { user: AdminUser }) {
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [k, setK] = useState<EnquiryKind | 'all'>('all');
  const [open, setOpen] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const write = can(user, 'enquiries', 'write');
  const load = async () => setRows(await data.admin.list('enquiries'));
  useEffect(() => { load(); }, []);
  const shown = rows.filter((r) => k === 'all' || r.kind === k);
  return (
    <>
      <AdminHeader title="Applications and enquiries" intro="Rise, Recover & Thrive support applications, mentors, volunteers, ambassadors, school and partnership requests, messages and removal requests. Support applications contain personal stories: keep them confidential. Removal requests must be completed within 30 days.">
        <ExportButton rows={shown.map((r) => ({ kind: r.kind, name: r.name, email: r.email, status: r.status, received: r.createdAt, ...r.fields }))} filename={`enquiries-${k}.csv`} allowed={write} />
      <p role="status" className="adm-msg">{msg}</p>
      </AdminHeader>
      <div className="adm-tabs" role="tablist" aria-label="Type">
        {kinds.map((x) => <button key={x.k} role="tab" aria-selected={k === x.k} className="adm-tab" onClick={() => setK(x.k)}>{x.label} ({x.k === 'all' ? rows.length : rows.filter((r) => r.kind === x.k).length})</button>)}
      </div>
      {shown.length === 0 ? <Empty>Nothing here yet. Forms on the public site send their entries here.</Empty> : (
        <table className="adm-table">
          <thead><tr><th>Received</th><th>Type</th><th>Name</th><th>Status</th><th><span className="visually-hidden">Details</span></th></tr></thead>
          <tbody>
            {shown.map((r) => (
              <Fragment key={r.id}>
                <tr>
                  <td className="tnum">{when(r.createdAt)}</td>
                  <td>{kinds.find((x) => x.k === r.kind)?.label}</td>
                  <td>{r.name}<br /><span className="small muted">{r.email}</span></td>
                  <td>
                    {write ? (
                      <select aria-label={`Status for ${r.name}`} className="field__input adm-select" value={r.status} onChange={async (e) => { const res = await data.admin.update('enquiries', r.id, { status: e.target.value as Enquiry['status'] }); setMsg(res.ok ? `${r.name}: marked ${e.target.value.replace('-', ' ')}.` : res.error); load(); }}>
                        <option value="new">New</option><option value="in-progress">In progress</option><option value="closed">Closed</option>
                      </select>
                    ) : r.status}
                  </td>
                  <td><button className="btn btn--quiet btn--small" aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)}>{open === r.id ? 'Hide' : 'Read'}</button></td>
                </tr>
                {open === r.id && (
                  <tr className="adm-detail"><td colSpan={5}>
                    <dl className="adm-facts">{Object.entries(r.fields).map(([q, a]) => <div key={q}><dt>{q}</dt><dd style={{ whiteSpace: 'pre-wrap' }}>{a || 'Not given'}</dd></div>)}</dl>
                    <p style={{ margin: '12px 0' }}><a className="btn btn--primary btn--small" href={`mailto:${r.email}?subject=${encodeURIComponent('No Woman Is Ugly Movement: your ' + (kinds.find((x) => x.k === r.kind)?.label ?? 'message').toLowerCase())}`}>Reply by email</a></p>
                    {write && <button className="btn btn--quiet btn--small" onClick={async () => { if (!confirm(`Delete the record for ${r.name}?`)) return; const res = await data.admin.remove('enquiries', r.id); setMsg(res.ok ? `Deleted. You can bring it back from Activity.` : res.error); load(); }}>Delete this record</button>}
                  </td></tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
