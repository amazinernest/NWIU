import { useEffect, useState } from 'react';
import { data, can, type AdminUser } from '../../lib/data';
import { AdminHeader, Empty, ExportButton, when } from './shared';

type Name = 'pledges' | 'subscribers' | 'donations';
const meta: Record<Name, { title: string; intro: string; cols: { key: string; label: string; fmt?: (v: unknown, r: Record<string, unknown>) => string }[] }> = {
  pledges: {
    title: 'Pledges',
    intro: 'Each row is one stored pledge. The public count is calculated from these records only. Names are never published.',
    cols: [{ key: 'createdAt', label: 'Date', fmt: (v) => when(v as string) }, { key: 'firstName', label: 'First name' }, { key: 'country', label: 'Country' }, { key: 'emailOptIn', label: 'Wants email', fmt: (v) => (v ? 'Yes' : 'No') }],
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
  useEffect(() => { data.admin.list(name).then((r) => setRows(r as unknown as Record<string, unknown>[])); }, [name]);
  return (
    <>
      <AdminHeader title={m.title} intro={m.intro}>
        <ExportButton rows={rows} filename={`${name}.csv`} allowed={can(user.role, name, 'write')} />
      </AdminHeader>
      <p className="adm-count tnum">{rows.length.toLocaleString('en-GB')} {rows.length === 1 ? 'record' : 'records'}</p>
      {rows.length === 0 ? <Empty>No records yet.</Empty> : (
        <div className="adm-scroll">
          <table className="adm-table">
            <thead><tr>{m.cols.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
            <tbody>{rows.map((r) => <tr key={String(r.id)}>{m.cols.map((c) => <td key={c.key}>{c.fmt ? c.fmt(r[c.key], r) : String(r[c.key] ?? '')}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </>
  );
}
