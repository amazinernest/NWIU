import { useEffect, useState } from 'react';
import { data, can, type AdminUser } from '../../lib/data';
import { AdminHeader, Empty, ExportButton, when } from './shared';

type Name = 'pledges' | 'subscribers' | 'donations';
const meta: Record<Name, { title: string; intro: string; cols: { key: string; label: string; fmt?: (v: unknown, r: Record<string, unknown>) => string }[] }> = {
  pledges: {
    title: 'Pledges',
    intro: 'Each row is one Global Declaration of Support. The public figures are calculated from these records only. A name appears on the Stand With Us page only when the person ticked "show my name". If a name is rude or fake, click Hide and it disappears from the public list (the declaration still counts).',
    cols: [
      { key: 'createdAt', label: 'Date', fmt: (v) => when(v as string) },
      { key: 'firstName', label: 'Name' },
      { key: 'country', label: 'Country' },
      { key: 'participation', label: 'Taking part as', fmt: (v) => ({ individual: 'Individual', organisation: 'Organisation', school: 'School', community: 'Community' } as Record<string, string>)[String(v ?? 'individual')] ?? '' },
      { key: 'orgName', label: 'Organisation' },
      { key: 'email', label: 'Email' },
      { key: 'showName', label: 'Show name publicly', fmt: (v, r) => (v ? (r.hidden ? 'Yes, but hidden' : 'Yes') : 'No') },
      { key: 'emailOptIn', label: 'Wants news', fmt: (v) => (v ? 'Yes' : 'No') },
    ],
  },
  subscribers: {
    title: 'Newsletter subscribers',
    intro: 'People are added as "pending" and become "subscribed" when they click the confirmation link. Send newsletters only to subscribed addresses.',
    cols: [{ key: 'email', label: 'Email' }, { key: 'status', label: 'Status' }, { key: 'createdAt', label: 'Joined', fmt: (v) => when(v as string) }, { key: 'consentText', label: 'Agreed to' }],
  },
  donations: {
    title: 'Donations',
    intro: 'Records arrive from the payment provider once donations are switched on. Online giving is currently off, so this list is empty.',
    cols: [{ key: 'createdAt', label: 'Date', fmt: (v) => when(v as string) }, { key: 'amountPence', label: 'Amount', fmt: (v, r) => `${r.currency} ${((v as number) / 100).toFixed(2)}` }, { key: 'frequency', label: 'Frequency' }, { key: 'status', label: 'Status' }, { key: 'receiptSent', label: 'Receipt sent', fmt: (v) => (v ? 'Yes' : 'No') }],
  },
};

export function RecordsSection({ user, name }: { user: AdminUser; name: Name }) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const m = meta[name];
  const [busy, setBusy] = useState<unknown>(null);
  const [err, setErr] = useState('');
  const load = () => data.admin.list(name).then((r) => setRows(r as unknown as Record<string, unknown>[]));
  useEffect(() => { load(); }, [name]); // eslint-disable-line react-hooks/exhaustive-deps
  const canHide = name === 'pledges' && can(user, 'pledges', 'write');
  async function toggleHidden(r: Record<string, unknown>) {
    setBusy(r.id); setErr('');
    const res = await data.admin.update('pledges', String(r.id), { hidden: !r.hidden });
    setBusy(null);
    if (!res.ok) setErr(res.error); else load();
  }
  return (
    <>
      <AdminHeader title={m.title} intro={m.intro}>
        <ExportButton rows={rows} filename={`${name}.csv`} allowed={can(user, name, 'write')} />
      </AdminHeader>
      {err && <div className="notice notice--error" role="alert">{err}</div>}
      <p className="adm-count tnum">{rows.length.toLocaleString('en-GB')} {rows.length === 1 ? 'record' : 'records'}</p>
      {rows.length === 0 ? <Empty>No records yet.</Empty> : (
        <div className="adm-scroll">
          <table className="adm-table">
            <thead><tr>{m.cols.map((c) => <th key={c.key}>{c.label}</th>)}{canHide && <th>Public list</th>}</tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={String(r.id)}>
                {m.cols.map((c) => <td key={c.key}>{c.fmt ? c.fmt(r[c.key], r) : String(r[c.key] ?? '')}</td>)}
                {canHide && <td>{r.showName ? <button type="button" className="btn btn--small" disabled={busy === r.id} onClick={() => toggleHidden(r)}>{r.hidden ? 'Show again' : 'Hide'}</button> : null}</td>}
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}
