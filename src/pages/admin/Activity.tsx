import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { data, areas, type AuditEntry, type TeamMember } from '../../lib/data';
import { AdminHeader, Empty } from './shared';

const areaLabel = (a?: string | null) =>
  a === 'admins' ? 'the team' : (areas.find((x) => x.key === a)?.label.toLowerCase() ?? a ?? '');

const field = (k: string) => k.replace(/_/g, ' ').replace(/\burl\b/, 'link');

const verb: Record<AuditEntry['action'], string> = {
  created: 'added', edited: 'changed', deleted: 'deleted', accepted: 'accepted the invitation and signed in for the first time',
  signed_in: 'signed in', invited: 'invited', removed: 'removed', restored: 'undid a change to',
};

export function sentence(e: AuditEntry) {
  const who = e.actorName || e.actorEmail || 'Someone';
  if (e.action === 'accepted' || e.action === 'signed_in') return `${who} ${verb[e.action]}`;
  if (e.action === 'invited') return `${who} invited ${e.label ?? 'someone'} to the dashboard`;
  if (e.action === 'removed') return `${who} removed ${e.label ?? 'someone'} from the dashboard`;
  const thing = e.label ? `“${e.label}”` : 'an item';
  return `${who} ${verb[e.action]} ${thing} in ${areaLabel(e.area)}`;
}

const when = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const restorable = (e: AuditEntry) => ['created', 'edited', 'deleted'].includes(e.action) && e.tableName && e.tableName !== 'admin_profiles' && !e.restoredAt;
const undoLabel: Record<string, string> = { created: 'Remove it again', edited: 'Restore previous version', deleted: 'Bring it back' };

function Changes({ c }: { c: Record<string, unknown> }) {
  const rows = Object.entries(c).filter(([, v]) => Array.isArray(v)) as [string, [string | null, string | null]][];
  if (!rows.length) return null;
  return (
    <details className="act__details">
      <summary>What changed ({rows.length})</summary>
      <table className="adm-table act__diff">
        <thead><tr><th>Field</th><th>Before</th><th>After</th></tr></thead>
        <tbody>{rows.map(([k, [a, b]]) => <tr key={k}><td>{field(k)}</td><td><del>{a ?? '(empty)'}</del></td><td><ins>{b ?? '(empty)'}</ins></td></tr>)}</tbody>
      </table>
    </details>
  );
}

export function ActivitySection() {
  const [params, setParams] = useSearchParams();
  const person = params.get('person') ?? '';
  const [area, setArea] = useState('');
  const [showSignIns, setShowSignIns] = useState(false);
  const [rows, setRows] = useState<AuditEntry[] | null>(null);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [msg, setMsg] = useState('');
  const load = () => data.admin.activity({ actorId: person || undefined, area: area || undefined, limit: 300 }).then(setRows);
  useEffect(() => { data.admin.team().then(setTeam); }, []);
  useEffect(() => { setRows(null); load(); }, [person, area]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = useMemo(() => (rows ?? []).filter((r) => showSignIns || r.action !== 'signed_in'), [rows, showSignIns]);

  async function undo(e: AuditEntry) {
    if (!confirm(`${undoLabel[e.action]}: ${e.label ?? 'this item'}?`)) return;
    const r = await data.admin.restore(e.id);
    setMsg(r.ok ? `Done. “${e.label ?? 'The item'}” is back as it was.` : r.error);
    load();
  }

  return (
    <>
      <AdminHeader title="Activity" intro="Everything your team does in the dashboard, newest first. If someone changes or deletes something by mistake, you can put it back.">
        <select className="field__input adm-select" aria-label="Person" value={person} onChange={(e) => setParams(e.target.value ? { person: e.target.value } : {})}>
          <option value="">Everyone</option>
          {team.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select className="field__input adm-select" aria-label="Area" value={area} onChange={(e) => setArea(e.target.value)}>
          <option value="">All areas</option>
          {areas.map((a) => <option key={a.key} value={a.key}>{a.label}</option>)}
          <option value="admins">Team</option>
        </select>
        <label className="check" style={{ margin: 0 }}><input type="checkbox" className="check__box" checked={showSignIns} onChange={(e) => setShowSignIns(e.target.checked)} /><span className="check__label">Show sign-ins</span></label>
      </AdminHeader>
      <p role="status" className="adm-msg">{msg}</p>
      {rows === null ? <p role="status">Loading…</p> : shown.length === 0 ? <Empty>Nothing recorded yet.</Empty> : (
        <ol className="act" role="list">
          {shown.map((e) => (
            <li key={e.id} className={`act__item act__item--${e.action}`}>
              <span className="act__dot" aria-hidden="true" />
              <div className="act__body">
                <p className="act__line">{sentence(e)}</p>
                <p className="small muted">{when(e.at)}{e.restoredAt ? ` · undone ${when(e.restoredAt)}` : ''}</p>
                {e.action === 'edited' && e.changes && <Changes c={e.changes} />}
              </div>
              {restorable(e) && <button type="button" className="btn btn--quiet btn--small" onClick={() => undo(e)}>{undoLabel[e.action]}</button>}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
