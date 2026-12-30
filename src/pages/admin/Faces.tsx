import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { data, can, FACE_VALUES, type AdminUser, type FaceAction, type FaceRecord, type FaceStatus, type FaceWithdrawal, type FacesHistoryEntry, type SiteSettings, type YouthRecord } from '../../lib/data';
import { AdminHeader, Empty, ExportButton, when } from './shared';

export const facesTabs = [
  { key: 'overview', label: 'Overview', youth: false },
  { key: 'adults', label: 'Adult submissions', youth: false },
  { key: 'youth', label: 'Young Voices submissions', youth: true },
  { key: 'pending', label: 'Pending approvals', youth: false },
  { key: 'approved', label: 'Approved participants', youth: false },
  { key: 'gallery', label: 'Gallery management', youth: false },
  { key: 'consents', label: 'Consent records', youth: false },
  { key: 'withdrawals', label: 'Withdrawal requests', youth: false },
  { key: 'history', label: 'Moderation history', youth: false },
] as const;
type Tab = typeof facesTabs[number]['key'];

const statusLabel: Record<FaceStatus, string> = {
  pending: 'Pending', under_review: 'Under review', approved: 'Approved', rejected: 'Rejected',
  amendment_required: 'Amendment requested', published: 'Published', withdrawn: 'Withdrawn',
};
const isOpen = (s: FaceStatus) => s === 'pending' || s === 'under_review' || s === 'amendment_required';
const overdue = (f: FaceRecord) => f.status === 'published' && !!f.reviewDueAt && f.reviewDueAt <= new Date().toISOString();
const dueSoon = (f: FaceRecord) => f.status === 'published' && !!f.reviewDueAt && !overdue(f) && new Date(f.reviewDueAt).getTime() - Date.now() < 30 * 86400000;
const isSpotlight = (f: FaceRecord) => !!f.spotlightAt && Date.now() - new Date(f.spotlightAt).getTime() < 7 * 86400000;
const shortDate = (iso?: string | null) => (iso ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso)) : '');

function Status({ s, f }: { s: FaceStatus; f?: FaceRecord }) {
  const extra = f && overdue(f) ? ' · review overdue' : '';
  return <span className={`adm-status adm-status--face-${s}`}>{statusLabel[s]}{extra}</span>;
}

function useFacesData(user: AdminUser) {
  const youthOk = can(user, 'youth', 'read');
  const [adults, setAdults] = useState<FaceRecord[] | null>(null);
  const [youth, setYouth] = useState<YouthRecord[]>([]);
  const [withdrawals, setWithdrawals] = useState<FaceWithdrawal[]>([]);
  const [err, setErr] = useState('');
  const reload = useCallback(async () => {
    try {
      const [a, y, w] = await Promise.all([data.faces.list(), youthOk ? data.faces.listYouth() : Promise.resolve([]), data.faces.withdrawals()]);
      setAdults(a); setYouth(y); setWithdrawals(w); setErr('');
    } catch (e) { setErr(e instanceof Error ? e.message : 'Could not load.'); setAdults([]); }
  }, [youthOk]);
  useEffect(() => { reload(); }, [reload]);
  return { adults, youth, withdrawals, reload, err, youthOk };
}

/** Runs a staff action and returns a message for the status line. */
async function run(kind: 'adult' | 'youth', action: FaceAction, id: string, done: string, extra?: { note?: string; fields?: Record<string, unknown> }) {
  const r = await data.faces.act(kind, action, id, extra);
  if (!r.ok) return { ok: false, msg: r.error };
  const mailNote = ['approve', 'reject', 'amend', 'publish'].includes(action) && kind === 'adult' && r.data?.emailed === false
    ? ' No email was sent because the email service is not connected yet, so please let them know from info@nowomanisugly.org.' : '';
  return { ok: true, msg: done + mailNote };
}

export function FacesSection({ user }: { user: AdminUser }) {
  const { tab = 'overview' } = useParams();
  const d = useFacesData(user);
  const [msg, setMsg] = useState('');
  const t = (facesTabs.find((x) => x.key === tab)?.key ?? 'overview') as Tab;
  if (t === 'youth' && !d.youthOk) return <div className="notice"><strong>Safeguarding staff only</strong>Young Voices records can only be opened by the designated safeguarding lead and the people they authorise. Ask the super admin if you need access.</div>;
  const title = facesTabs.find((x) => x.key === t)!.label;
  return (
    <>
      <AdminHeader title={t === 'overview' ? 'Faces of the Movement' : title} intro={t === 'overview' ? 'Adult profiles for the public gallery and, separately, Young Voices contributions. Nothing is published without a person approving it.' : undefined}>
        <Link to="/faces-of-the-movement" className="btn btn--quiet btn--small" target="_blank" rel="noreferrer">View the public page</Link>
      </AdminHeader>
      <nav className="adm-tabs adm-tabs--wrap" aria-label="Faces of the Movement sections">
        {facesTabs.filter((x) => !x.youth || d.youthOk).map((x) => (
          <NavLink key={x.key} to={`/admin/faces/${x.key}`} className={({ isActive }) => `adm-tab${isActive || (x.key === 'overview' && !tab) ? ' is-current' : ''}`} end>{x.label}</NavLink>
        ))}
      </nav>
      <p role="status" className="adm-msg">{msg}</p>
      {d.err && <div className="notice notice--error">{d.err}</div>}
      {!d.adults ? <p className="loading" role="status">Loading…</p> : (
        <>
          {t === 'overview' && <FacesOverview user={user} d={d} />}
          {t === 'adults' && <AdultList user={user} rows={d.adults} reload={d.reload} setMsg={setMsg} filters />}
          {t === 'pending' && <AdultList user={user} rows={d.adults.filter((f) => isOpen(f.status))} reload={d.reload} setMsg={setMsg} empty="No applications are waiting for a decision." />}
          {t === 'approved' && <AdultList user={user} rows={d.adults.filter((f) => f.status === 'approved' || f.status === 'published')} reload={d.reload} setMsg={setMsg} empty="No one has been approved yet." />}
          {t === 'youth' && <YouthList user={user} rows={d.youth} reload={d.reload} setMsg={setMsg} />}
          {t === 'gallery' && <GalleryManagement user={user} rows={d.adults} reload={d.reload} setMsg={setMsg} />}
          {t === 'consents' && <ConsentRecords user={user} adults={d.adults} youth={d.youth} youthOk={d.youthOk} />}
          {t === 'withdrawals' && <Withdrawals user={user} rows={d.withdrawals} reload={d.reload} setMsg={setMsg} youthOk={d.youthOk} />}
          {t === 'history' && <History />}
        </>
      )}
    </>
  );
}

// ---------------------------------------------------------------- overview

function FacesOverview({ user, d }: { user: AdminUser; d: ReturnType<typeof useFacesData> }) {
  const a = d.adults ?? [];
  const y = d.youth;
  const stats: [string, number, string?][] = [
    ['Adult submissions', a.length, 'adults'],
    ['Pending', a.filter((f) => isOpen(f.status)).length, 'pending'],
    ['Approved', a.filter((f) => f.status === 'approved' || f.status === 'published').length, 'approved'],
    ['Rejected', a.filter((f) => f.status === 'rejected').length, 'adults'],
    ['Published in gallery', a.filter((f) => f.status === 'published' && !overdue(f)).length, 'gallery'],
    ...(d.youthOk ? [
      ['Young Voices submissions', y.length, 'youth'],
      ['Youth awaiting safeguarding', y.filter((v) => !v.safeguardingApprovedAt && isOpen(v.status)).length, 'youth'],
      ['Published youth', y.filter((v) => v.status === 'published').length, 'youth'],
    ] as [string, number, string][] : []),
    ['Withdrawal requests', d.withdrawals.filter((w) => w.status === 'new').length, 'withdrawals'],
  ];
  const attention: { text: string; to: string }[] = [];
  const pend = a.filter((f) => f.status === 'pending').length;
  if (pend) attention.push({ text: `${pend} new ${pend === 1 ? 'application is' : 'applications are'} waiting for review.`, to: 'pending' });
  const od = a.filter(overdue).length;
  if (od) attention.push({ text: `${od} published ${od === 1 ? 'profile has' : 'profiles have'} passed the six-month review and ${od === 1 ? 'is' : 'are'} hidden from the gallery until permission is renewed.`, to: 'gallery' });
  const ds = a.filter(dueSoon).length;
  if (ds) attention.push({ text: `${ds} ${ds === 1 ? 'profile is' : 'profiles are'} due for the six-month review within 30 days.`, to: 'gallery' });
  const nw = d.withdrawals.filter((w) => w.status === 'new').length;
  if (nw) attention.push({ text: `${nw} removal ${nw === 1 ? 'request needs' : 'requests need'} action.`, to: 'withdrawals' });
  if (d.youthOk) {
    const ys = y.filter((v) => !v.safeguardingApprovedAt && isOpen(v.status)).length;
    if (ys) attention.push({ text: `${ys} Young Voices ${ys === 1 ? 'contribution needs' : 'contributions need'} safeguarding review.`, to: 'youth' });
  }
  return (
    <>
      <ul className="adm-stats" role="list">
        {stats.map(([label, n, to]) => (
          <li key={label} className="adm-stat"><Link to={`/admin/faces/${to}`} className="adm-stat__link"><span className="adm-stat__n tnum">{n}</span><span className="adm-stat__l">{label}</span></Link></li>
        ))}
      </ul>
      <section className="adm-panel">
        <h2 className="adm-h2">Needs attention</h2>
        {attention.length ? <ul className="adm-attn">{attention.map((x) => <li key={x.text}><Link to={`/admin/faces/${x.to}`}>{x.text}</Link></li>)}</ul> : <p className="muted">Nothing is waiting. New applications will appear here.</p>}
      </section>
      <YouthSwitch user={user} />
      <section className="adm-panel small">
        <h2 className="adm-h2">How it works</h2>
        <ol>
          <li><strong>Review</strong> an application: look at the photograph and answers, then approve, reject or ask for a change.</li>
          <li><strong>Publish</strong> an approved profile. Only then is the photograph copied to the public gallery.</li>
          <li>Every profile comes up for <strong>review after six months</strong>. Ask the person if they are happy to stay, then press “Permission renewed”. If you do nothing, the profile hides itself.</li>
          <li>Pick a <strong>Supporter of the Week</strong> from Gallery management. They are shown at the top of the Faces page and on the homepage for seven days.</li>
          <li>For people who gave video permission, paste a YouTube link on their profile to add a <strong>video testimonial</strong>.</li>
          <li>A <strong>removal request</strong> means unpublish or withdraw the profile straight away, then mark the request done.</li>
        </ol>
      </section>
    </>
  );
}

function YouthSwitch({ user }: { user: AdminUser }) {
  const [s, setS] = useState<SiteSettings | null>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { data.settings().then(setS); }, []);
  if (!can(user, 'youth', 'read') || !s) return null;
  const allowed = can(user, 'youth', 'write') && can(user, 'settings', 'write');
  async function toggle(open: boolean) {
    const r = await data.admin.saveSettings({ youthOpen: open });
    if (r.ok) { setS({ ...s!, youthOpen: open }); setMsg(open ? 'Young Voices is now open for contributions.' : 'Young Voices is closed. The form now shows “Opening soon”.'); }
    else setMsg(r.error);
  }
  return (
    <section className="adm-panel">
      <h2 className="adm-h2">Young Voices contributions: {s.youthOpen ? <span className="adm-status adm-status--face-published">Open</span> : <span className="adm-status adm-status--face-pending">Closed</span>}</h2>
      <p className="small muted">Keep this closed until the designated safeguarding lead has confirmed the safeguarding policy, the reviewers, and a test contribution from start to finish. While closed, the Young Voices page shows “Opening soon” and the server refuses contributions.</p>
      {allowed ? (
        s.youthOpen
          ? <button className="btn btn--quiet btn--small" onClick={() => toggle(false)}>Close Young Voices</button>
          : <ConfirmButton label="Open Young Voices for contributions" confirm="Yes, safeguarding checks are complete: open it" onConfirm={() => toggle(true)} />
      ) : <p className="small">Only the owner (with safeguarding access) can open or close it.</p>}
      <span role="status" className="small" style={{ marginLeft: 12 }}>{msg}</span>
    </section>
  );
}

/** Two-step button instead of a browser confirm box. */
function ConfirmButton({ label, confirm, onConfirm, danger }: { label: string; confirm: string; onConfirm: () => void; danger?: boolean }) {
  const [ask, setAsk] = useState(false);
  if (!ask) return <button type="button" className={`btn btn--small ${danger ? 'btn--quiet adm-danger' : 'btn--quiet'}`} onClick={() => setAsk(true)}>{label}</button>;
  return (
    <span className="adm-confirm">
      <button type="button" className={`btn btn--small ${danger ? 'adm-danger-solid' : 'btn--primary'}`} onClick={() => { setAsk(false); onConfirm(); }}>{confirm}</button>
      <button type="button" className="btn btn--quiet btn--small" onClick={() => setAsk(false)}>Cancel</button>
    </span>
  );
}

// ---------------------------------------------------------------- adults

type ListProps = { user: AdminUser; reload: () => Promise<void>; setMsg: (m: string) => void };

function AdultList({ user, rows, reload, setMsg, filters, empty = 'No applications yet. They will appear here as soon as someone applies.' }: ListProps & { rows: FaceRecord[]; filters?: boolean; empty?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const [status, setStatus] = useState<FaceStatus | ''>('');
  const [q, setQ] = useState('');
  const shown = rows.filter((f) => (!status || f.status === status) && (!q || `${f.fullName} ${f.displayName} ${f.email} ${f.country} ${f.profession}`.toLowerCase().includes(q.toLowerCase())));
  const current = rows.find((f) => f.id === open) ?? null;
  return (
    <>
      {filters && rows.length > 0 && (
        <div className="adm-filters">
          <label className="field"><span className="field__label">Search</span><input className="field__input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, email, country…" /></label>
          <label className="field"><span className="field__label">Status</span>
            <select className="field__input" value={status} onChange={(e) => setStatus(e.target.value as FaceStatus | '')}>
              <option value="">All</option>{(Object.keys(statusLabel) as FaceStatus[]).map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
            </select>
          </label>
          <ExportButton rows={shown.map(({ photoPath: _p, ...r }) => r)} filename="faces-of-the-movement.csv" allowed={user.role === 'owner'} />
        </div>
      )}
      {!shown.length ? <Empty>{empty}</Empty> : (
        <div className="adm-split">
          <ul className="adm-list" role="list">
            {shown.map((f) => (
              <li key={f.id}>
                <button className={`adm-list__item${open === f.id ? ' is-open' : ''}`} onClick={() => setOpen(f.id)} aria-pressed={open === f.id}>
                  <strong>{f.displayName}</strong>
                  <span className="small muted">{f.profession}, {f.country}. {shortDate(f.createdAt)}</span>
                  <Status s={f.status} f={f} />
                </button>
              </li>
            ))}
          </ul>
          {current ? <AdultReview key={current.id + current.status + (current.updatedAt ?? '') + (current.spotlightAt ?? '') + (current.videoUrl ?? '')} f={current} user={user} reload={reload} setMsg={setMsg} /> : <Empty>Choose an application to open it.</Empty>}
        </div>
      )}
    </>
  );
}

function AdultReview({ f, user, reload, setMsg }: ListProps & { f: FaceRecord }) {
  const write = can(user, 'faces', 'write');
  const [photo, setPhoto] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState(false);
  const [p, setP] = useState({ displayName: f.displayName, profession: f.profession, country: f.country, city: f.city ?? '', statement: f.statement, values: f.valuesRepresented ?? [], featured: f.featured });
  const [video, setVideo] = useState(f.videoUrl ?? '');
  useEffect(() => { if (f.photoPath) data.faces.photoUrl(f.photoPath).then(setPhoto); }, [f.photoPath]);

  async function extraAct(fn: () => Promise<{ ok: boolean; error?: string }>, done: string) {
    setBusy(true);
    const r = await fn();
    setBusy(false); setMsg(r.ok ? done : (r as { error: string }).error);
    if (r.ok) await reload();
  }
  async function act(action: FaceAction, done: string, extra?: { note?: string; fields?: Record<string, unknown> }) {
    setBusy(true);
    const r = await run('adult', action, f.id, done, extra);
    setBusy(false); setMsg(r.msg);
    if (r.ok) { setNote(''); setEdit(false); await reload(); }
  }
  const canPublish = (f.status === 'approved' || (f.status === 'published' && !f.photoUrl)) && f.consentWebsite;

  return (
    <article className="adm-panel adm-review" aria-labelledby="fr-title">
      <div className="adm-face-head">
        {photo ? <a href={photo} target="_blank" rel="noreferrer"><img src={photo} alt={`Photograph sent by ${f.displayName}`} className="adm-face-photo" /></a> : <div className="adm-face-photo adm-face-photo--none">No photo</div>}
        <div>
          <h2 id="fr-title" className="adm-h2">{f.displayName}</h2>
          <p><Status s={f.status} f={f} /> {f.featured && <span className="adm-status adm-status--scheduled">Featured</span>} {isSpotlight(f) && <span className="adm-status adm-status--face-rejected">Supporter of the Week</span>}</p>
          <p className="small muted">Applied {when(f.createdAt)}{f.publishedAt ? `. Published ${shortDate(f.publishedAt)}` : ''}{f.reviewDueAt ? `. Review due ${shortDate(f.reviewDueAt)}` : ''}</p>
        </div>
      </div>
      <dl className="adm-facts">
        <div><dt>Full name (private)</dt><dd>{f.fullName}</dd></div>
        <div><dt>Email (private)</dt><dd><a href={`mailto:${f.email}`}>{f.email}</a></dd></div>
        <div><dt>Profession</dt><dd>{f.profession}</dd></div>
        <div><dt>Country, city</dt><dd>{f.country}{f.city ? `, ${f.city}` : ''}</dd></div>
        <div><dt>Social handle</dt><dd>{f.socialHandle || 'Not given'}</dd></div>
        <div><dt>Website / LinkedIn</dt><dd>{f.websiteUrl ? <a href={f.websiteUrl} target="_blank" rel="noreferrer noopener">{f.websiteUrl}</a> : 'Not given'}</dd></div>
        <div><dt>Values</dt><dd>{(f.valuesRepresented ?? []).join(', ')}</dd></div>
      </dl>
      <h3 className="adm-h3">Personal statement (public)</h3>
      <blockquote className="adm-quote">“{f.statement}”</blockquote>
      <h3 className="adm-h3">Why they support NWIU (private)</h3>
      <div className="adm-story"><p>{f.whySupport}</p></div>
      <ConsentList f={f} />
      {f.adminNote && <p className="small"><strong>Team note:</strong> {f.adminNote}</p>}

      {write && (
        <div className="adm-actions-block">
          {isOpen(f.status) && (
            <>
              <div className="actions">
                {f.status === 'pending' && <button className="btn btn--quiet btn--small" disabled={busy} onClick={() => act('review', `${f.displayName} marked as under review.`)}>Mark under review</button>}
                <button className="btn btn--primary btn--small" disabled={busy} onClick={() => act('approve', `${f.displayName} approved. Press Publish to add them to the gallery.`, { note: note || undefined })}>Approve</button>
              </div>
              <label className="field"><span className="field__label">Message to the applicant</span><textarea className="field__input" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Needed for “Request amendment”. Optional for “Reject”." /></label>
              <div className="actions">
                <button className="btn btn--quiet btn--small" disabled={busy || !note.trim()} onClick={() => act('amend', `Amendment requested from ${f.displayName}.`, { note })}>Request amendment</button>
                <ConfirmButton label="Reject" confirm="Yes, reject" danger onConfirm={() => act('reject', `${f.displayName}’s application rejected.`, { note: note || undefined })} />
              </div>
            </>
          )}
          {canPublish && (
            <div className="actions"><button className="btn btn--primary" disabled={busy} onClick={() => act('publish', `${f.displayName} is now live in the gallery.`)}>{busy ? 'Publishing…' : 'Publish to the gallery'}</button></div>
          )}
          {f.status === 'approved' && !f.consentWebsite && <div className="notice">This person did not give permission for a website profile, so it cannot be published.</div>}
          {f.status === 'published' && (
            <div className="actions">
              {overdue(f) && <button className="btn btn--primary btn--small" disabled={busy} onClick={() => act('renew', `Permission renewed. ${f.displayName} is back in the gallery for six months.`)}>Permission renewed</button>}
              <button className="btn btn--quiet btn--small" disabled={busy} onClick={() => act('unpublish', `${f.displayName} removed from the gallery (still approved).`)}>Unpublish</button>
            </div>
          )}
          {f.status === 'published' && !overdue(f) && (
            <div className="adm-extra">
              <h3 className="adm-h3">Supporter of the Week</h3>
              {isSpotlight(f)
                ? <p className="small">Chosen {when(f.spotlightAt ?? undefined)}. Shown at the top of the Faces page and on the homepage until {shortDate(new Date(new Date(f.spotlightAt!).getTime() + 7 * 86400000).toISOString())}, or until you choose someone else.</p>
                : <p className="small muted">Shows this person at the top of the Faces page and on the homepage for seven days. Choosing someone new replaces the current one.</p>}
              <div className="actions">
                {isSpotlight(f)
                  ? <button className="btn btn--quiet btn--small" disabled={busy} onClick={() => extraAct(() => data.faces.setSpotlight(f.id, false), 'Supporter of the Week ended.')}>End Supporter of the Week</button>
                  : <button className="btn btn--primary btn--small" disabled={busy} onClick={() => extraAct(() => data.faces.setSpotlight(f.id, true), `${f.displayName} is now Supporter of the Week.`)}>Make Supporter of the Week</button>}
              </div>
              <h3 className="adm-h3">Video testimonial</h3>
              {f.consentVideo ? (
                <>
                  <p className="small muted">Upload the video to the movement’s YouTube channel (it can be “Unlisted”), then paste its link here. It plays on their profile page.</p>
                  <div className="adm-inline-field">
                    <input className="field__input" type="url" placeholder="https://www.youtube.com/watch?v=…" value={video} onChange={(e) => setVideo(e.target.value)} aria-label="YouTube link" />
                    <button className="btn btn--quiet btn--small" disabled={busy || !video.trim()} onClick={() => extraAct(() => data.faces.setVideo(f.id, video.trim()), 'Video added to the profile.')}>Save video</button>
                    {f.videoUrl && <button className="btn btn--quiet btn--small" disabled={busy} onClick={() => { setVideo(''); extraAct(() => data.faces.setVideo(f.id, null), 'Video removed.'); }}>Remove</button>}
                  </div>
                </>
              ) : <p className="small muted">This person did not give video permission, so a video cannot be added.</p>}
            </div>
          )}
          {(f.status === 'approved' || f.status === 'published') && (
            <details className="adm-publish" open={edit} onToggle={(e) => setEdit((e.target as HTMLDetailsElement).open)}>
              <summary>Edit public profile</summary>
              <p className="small muted">Agree changes with the person first. Changes show in the gallery straight away.</p>
              <label className="field"><span className="field__label">Display name</span><input className="field__input" value={p.displayName} onChange={(e) => setP({ ...p, displayName: e.target.value })} /></label>
              <label className="field"><span className="field__label">Profession</span><input className="field__input" value={p.profession} onChange={(e) => setP({ ...p, profession: e.target.value })} /></label>
              <label className="field"><span className="field__label">Country</span><input className="field__input" value={p.country} onChange={(e) => setP({ ...p, country: e.target.value })} /></label>
              <label className="field"><span className="field__label">City</span><input className="field__input" value={p.city} onChange={(e) => setP({ ...p, city: e.target.value })} /></label>
              <label className="field"><span className="field__label">Statement (max 300 characters)</span><textarea className="field__input" rows={3} maxLength={300} value={p.statement} onChange={(e) => setP({ ...p, statement: e.target.value })} /></label>
              <fieldset><legend>Values</legend><div className="themes-pick">{FACE_VALUES.map((v) => <label key={v}><input type="checkbox" checked={p.values.includes(v)} onChange={(e) => setP({ ...p, values: e.target.checked ? [...p.values, v] : p.values.filter((x) => x !== v) })} />{v}</label>)}</div></fieldset>
              <label className="check"><input type="checkbox" className="check__box" checked={p.featured} onChange={(e) => setP({ ...p, featured: e.target.checked })} /><span className="check__label">Featured supporter (shown first, with a Featured label)</span></label>
              <button className="btn btn--primary btn--small" disabled={busy} onClick={() => act('edit', 'Public profile updated.', { fields: { display_name: p.displayName, profession: p.profession, country: p.country, city: p.city, statement: p.statement, values_represented: p.values, featured: p.featured } })}>Save profile</button>
            </details>
          )}
          <div className="actions adm-danger-zone">
            {f.status !== 'withdrawn' && <ConfirmButton label="Withdraw (they asked to leave)" confirm="Yes, withdraw" onConfirm={() => act('withdraw', `${f.displayName} withdrawn and removed from public view.`, { note: note || undefined })} />}
            {user.role === 'owner' && <ConfirmButton label="Delete permanently" confirm="Delete record and photo for good" danger onConfirm={() => act('erase', 'Record and photographs deleted permanently.')} />}
          </div>
        </div>
      )}
    </article>
  );
}

function ConsentList({ f }: { f: FaceRecord }) {
  const yes = (b: boolean) => (b ? '✓ Yes' : '✗ No');
  return (
    <>
      <h3 className="adm-h3">Permissions given {when(f.consentAt)}</h3>
      <ul className="adm-consents">
        <li><span>Website profile</span><strong>{yes(f.consentWebsite)}</strong></li>
        <li><span>Social media</span><strong>{yes(f.consentSocial)}</strong></li>
        <li><span>Printed publicity</span><strong>{yes(f.consentPrint)}</strong></li>
        <li><span>Video / publicity</span><strong>{yes(f.consentVideo)}</strong></li>
        <li><span>Read the privacy notice</span><strong>{yes(f.privacyAck)}</strong></li>
        <li><span>Confirmed 18 or over</span><strong>{yes(f.ageConfirmed)}</strong></li>
      </ul>
    </>
  );
}

// ---------------------------------------------------------------- youth

function YouthList({ user, rows, reload, setMsg }: ListProps & { rows: YouthRecord[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const current = rows.find((y) => y.id === open) ?? null;
  return (
    <>
      <div className="notice small"><strong>Restricted: safeguarding staff only.</strong> These records belong to children. Do not copy guardian details elsewhere, and do not contact a young person directly; always go through their parent or guardian.</div>
      {!rows.length ? <Empty>No Young Voices contributions yet.</Empty> : (
        <div className="adm-split">
          <ul className="adm-list" role="list">
            {rows.map((y) => (
              <li key={y.id}>
                <button className={`adm-list__item${open === y.id ? ' is-open' : ''}`} onClick={() => setOpen(y.id)} aria-pressed={open === y.id}>
                  <strong>{y.chosenName}</strong>
                  <span className="small muted">Aged {y.ageBand.replace('-', '–')}{y.country ? `, ${y.country}` : ''}. {shortDate(y.createdAt)}</span>
                  <span><Status s={y.status} />{y.safeguardingApprovedAt ? '' : isOpen(y.status) ? <span className="small"> · needs safeguarding review</span> : null}</span>
                </button>
              </li>
            ))}
          </ul>
          {current ? <YouthReview key={current.id + current.status} y={current} user={user} reload={reload} setMsg={setMsg} /> : <Empty>Choose a contribution to open it.</Empty>}
        </div>
      )}
    </>
  );
}

function YouthReview({ y, user, reload, setMsg }: ListProps & { y: YouthRecord }) {
  const write = can(user, 'youth', 'write');
  const [pub, setPub] = useState(y.publicContribution ?? y.contribution);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  async function act(action: FaceAction, done: string, extra?: { note?: string; fields?: Record<string, unknown> }) {
    setBusy(true);
    const r = await run('youth', action, y.id, done, extra);
    setBusy(false); setMsg(r.msg);
    if (r.ok) await reload();
  }
  return (
    <article className="adm-panel adm-review" aria-labelledby="yr-title">
      <h2 id="yr-title" className="adm-h2">{y.chosenName}, aged {y.ageBand.replace('-', '–')}</h2>
      <p><Status s={y.status} /> {y.safeguardingApprovedAt && <span className="small muted">Safeguarding approved {when(y.safeguardingApprovedAt)}</span>}</p>
      <h3 className="adm-h3">Contribution as sent</h3>
      <div className="adm-story">{y.contribution.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}</div>
      <dl className="adm-facts">
        <div><dt>Country</dt><dd>{y.country || 'Not given'}</dd></div>
        <div><dt>Parent / guardian (never public)</dt><dd>{y.guardianName} ({y.guardianRelationship})</dd></div>
        <div><dt>Guardian email (never public)</dt><dd><a href={`mailto:${y.guardianEmail}`}>{y.guardianEmail}</a></dd></div>
        <div><dt>Guardian permission</dt><dd>{y.guardianPermission ? '✓ Given' : '✗ Not given'} ({when(y.consentAt)})</dd></div>
        <div><dt>Young person’s agreement</dt><dd>{y.youngAgreement ? '✓ Given' : '✗ Not given'}</dd></div>
      </dl>
      {y.adminNote && <p className="small"><strong>Safeguarding note:</strong> {y.adminNote}</p>}
      {write && (
        <div className="adm-actions-block">
          <label className="field"><span className="field__label">Version to publish</span><textarea className="field__input" rows={6} maxLength={1500} value={pub} onChange={(e) => setPub(e.target.value)} /></label>
          <p className="small muted">Remove anything that could identify the young person or others: surnames, schools, places, social handles. Keep their meaning.</p>
          <div className="actions">
            <button className="btn btn--quiet btn--small" disabled={busy} onClick={() => act('edit', 'Publishable version saved.', { fields: { public_contribution: pub } })}>Save publishable version</button>
          </div>
          <label className="field"><span className="field__label">Safeguarding note (private)</span><input className="field__input" value={note} onChange={(e) => setNote(e.target.value)} /></label>
          <div className="actions">
            {isOpen(y.status) && <ConfirmButton label="Safeguarding approve" confirm="I have reviewed it: approve" onConfirm={async () => { await data.faces.act('youth', 'edit', y.id, { fields: { public_contribution: pub } }); act('approve', `Safeguarding approval recorded for ${y.chosenName}.`, { note: note || undefined }); }} />}
            {y.status === 'approved' && y.safeguardingApprovedAt && <button className="btn btn--primary btn--small" disabled={busy} onClick={() => act('publish', `${y.chosenName}’s contribution is now on the Young Voices page.`)}>Publish</button>}
            {y.status === 'published' && <button className="btn btn--quiet btn--small" disabled={busy} onClick={() => act('unpublish', 'Removed from the Young Voices page.')}>Unpublish</button>}
            {isOpen(y.status) && <ConfirmButton label="Do not publish" confirm="Yes, reject" danger onConfirm={() => act('reject', 'Contribution will not be published.', { note: note || undefined })} />}
            {y.status !== 'withdrawn' && <ConfirmButton label="Withdraw" confirm="Yes, withdraw" onConfirm={() => act('withdraw', 'Contribution withdrawn.', { note: note || undefined })} />}
            {user.role === 'owner' && <ConfirmButton label="Delete permanently" confirm="Delete for good" danger onConfirm={() => act('erase', 'Contribution deleted permanently.')} />}
          </div>
        </div>
      )}
    </article>
  );
}

// ---------------------------------------------------------------- gallery management

function GalleryManagement({ user, rows, reload, setMsg }: ListProps & { rows: FaceRecord[] }) {
  const write = can(user, 'faces', 'write');
  const live = rows.filter((f) => f.status === 'published').sort((a, b) => (a.reviewDueAt ?? '').localeCompare(b.reviewDueAt ?? ''));
  const ready = rows.filter((f) => f.status === 'approved' && f.consentWebsite);
  async function act(f: FaceRecord, action: FaceAction, done: string, extra?: { fields?: Record<string, unknown> }) {
    const r = await run('adult', action, f.id, done, extra); setMsg(r.msg); if (r.ok) await reload();
  }
  return (
    <>
      {ready.length > 0 && (
        <section className="adm-panel">
          <h2 className="adm-h2">Approved, ready to publish ({ready.length})</h2>
          <ul className="adm-attn">{ready.map((f) => <li key={f.id}>{f.displayName}, {f.profession} {write && <button className="btn btn--primary btn--small" onClick={() => act(f, 'publish', `${f.displayName} is now live in the gallery.`)}>Publish</button>}</li>)}</ul>
        </section>
      )}
      {!live.length ? <Empty>No profiles are in the gallery yet. Approve and publish an application to add one.</Empty> : (
        <table className="adm-table">
          <thead><tr><th>Photo</th><th>Name</th><th>Country</th><th>Published</th><th>Six-month review</th><th>Featured</th><th>Supporter of the Week</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
          <tbody>
            {live.map((f) => (
              <tr key={f.id}>
                <td>{f.photoUrl && <img src={f.photoUrl} alt="" className="adm-thumb" />}</td>
                <td><Link to={`/faces-of-the-movement/${f.id}`} target="_blank" rel="noreferrer">{f.displayName}</Link><br /><span className="small muted">{f.profession}</span></td>
                <td>{f.country}</td>
                <td className="tnum">{shortDate(f.publishedAt)}</td>
                <td className="tnum">{overdue(f) ? <span className="adm-status adm-status--face-rejected">Overdue: hidden</span> : dueSoon(f) ? <span className="adm-status adm-status--face-amendment_required">Due {shortDate(f.reviewDueAt)}</span> : shortDate(f.reviewDueAt)}</td>
                <td>{write ? <label className="adm-inline-check"><input type="checkbox" checked={f.featured} onChange={(e) => act(f, 'edit', e.target.checked ? `${f.displayName} is now featured.` : `${f.displayName} is no longer featured.`, { fields: { featured: e.target.checked } })} /> <span className="visually-hidden">Featured</span></label> : f.featured ? 'Yes' : ''}</td>
                <td>{isSpotlight(f) ? <span className="adm-status adm-status--face-rejected">This week</span> : write && !overdue(f) ? <button className="btn btn--quiet btn--small" onClick={async () => { const r = await data.faces.setSpotlight(f.id, true); setMsg(r.ok ? `${f.displayName} is now Supporter of the Week.` : r.error); if (r.ok) await reload(); }}>Choose</button> : null}</td>
                <td className="adm-row-actions">{write && <>
                  {(overdue(f) || dueSoon(f)) && <button className="btn btn--quiet btn--small" onClick={() => act(f, 'renew', `Permission renewed for ${f.displayName} for another six months.`)}>Permission renewed</button>}
                  <button className="btn btn--quiet btn--small" onClick={() => act(f, 'unpublish', `${f.displayName} removed from the gallery.`)}>Unpublish</button>
                </>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="small muted" style={{ marginTop: 16 }}>Profiles hide themselves from the public gallery when their six-month review date passes. Before pressing “Permission renewed”, confirm by email that the person is happy to stay.</p>
    </>
  );
}

// ---------------------------------------------------------------- consent records

function ConsentRecords({ user, adults, youth, youthOk }: { user: AdminUser; adults: FaceRecord[]; youth: YouthRecord[]; youthOk: boolean }) {
  const yn = (b: boolean) => (b ? 'Yes' : 'No');
  const adultRows = useMemo(() => adults.map((f) => ({ name: f.fullName, displayName: f.displayName, email: f.email, status: statusLabel[f.status], consentAt: f.consentAt, website: yn(f.consentWebsite), social: yn(f.consentSocial), print: yn(f.consentPrint), video: yn(f.consentVideo), privacy: yn(f.privacyAck), over18: yn(f.ageConfirmed), reviewDue: f.reviewDueAt ?? '' })), [adults]);
  return (
    <>
      <section className="adm-panel">
        <div className="adm-panel__head"><h2 className="adm-h2">Adults ({adults.length})</h2><ExportButton rows={adultRows} filename="faces-consent-records.csv" allowed={user.role === 'owner'} /></div>
        {!adults.length ? <p className="muted">No records yet.</p> : (
          <div className="adm-scroll">
            <table className="adm-table adm-table--compact">
              <thead><tr><th>Name</th><th>Given on</th><th>Website</th><th>Social</th><th>Print</th><th>Video</th><th>Privacy</th><th>18+</th><th>Status</th></tr></thead>
              <tbody>{adults.map((f) => (
                <tr key={f.id}><td>{f.fullName}<br /><span className="small muted">{f.displayName}</span></td><td className="tnum">{when(f.consentAt)}</td>
                  {[f.consentWebsite, f.consentSocial, f.consentPrint, f.consentVideo, f.privacyAck, f.ageConfirmed].map((b, i) => <td key={i} className={b ? 'adm-yes' : 'adm-no'}>{b ? '✓' : '✗'}</td>)}
                  <td><Status s={f.status} f={f} /></td></tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
      {youthOk && (
        <section className="adm-panel">
          <h2 className="adm-h2">Young Voices ({youth.length}) <span className="small muted">safeguarding staff only</span></h2>
          {!youth.length ? <p className="muted">No records yet.</p> : (
            <table className="adm-table adm-table--compact">
              <thead><tr><th>Chosen name</th><th>Age</th><th>Given on</th><th>Guardian permission</th><th>Young person agreed</th><th>Safeguarding approved</th><th>Status</th></tr></thead>
              <tbody>{youth.map((y) => (
                <tr key={y.id}><td>{y.chosenName}</td><td>{y.ageBand}</td><td className="tnum">{when(y.consentAt)}</td><td>{y.guardianPermission ? '✓' : '✗'}</td><td>{y.youngAgreement ? '✓' : '✗'}</td><td className="tnum">{y.safeguardingApprovedAt ? when(y.safeguardingApprovedAt) : 'Not yet'}</td><td><Status s={y.status} /></td></tr>
              ))}</tbody>
            </table>
          )}
        </section>
      )}
    </>
  );
}

// ---------------------------------------------------------------- withdrawals

function Withdrawals({ user, rows, reload, setMsg, youthOk }: ListProps & { rows: FaceWithdrawal[]; youthOk: boolean }) {
  const write = can(user, 'faces', 'write');
  async function done(w: FaceWithdrawal) {
    const r = await data.faces.act(w.kind, 'withdrawal_done', w.id);
    setMsg(r.ok ? `Request from ${w.name} marked as done.` : r.error); if (r.ok) await reload();
  }
  if (!rows.length) return <Empty>No removal requests. When someone asks to be removed, it appears here.</Empty>;
  return (
    <>
      <p className="small muted">For each request: find the person under Adult submissions{youthOk ? ' or Young Voices' : ''}, press Withdraw (which removes them from public view at once), reply by email to confirm, then mark the request done.</p>
      <table className="adm-table">
        <thead><tr><th>Received</th><th>Type</th><th>Name</th><th>Email</th><th>Details</th><th>Status</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
        <tbody>{rows.map((w) => (
          <tr key={w.id}><td className="tnum">{when(w.createdAt)}</td><td>{w.kind === 'youth' ? 'Young Voices' : 'Adult profile'}</td><td>{w.name}</td><td><a href={`mailto:${w.email}`}>{w.email}</a></td><td className="small">{w.details}</td>
            <td>{w.status === 'done' ? <span className="adm-status adm-status--face-published">Done {shortDate(w.handledAt)}</span> : <span className="adm-status adm-status--face-pending">New</span>}</td>
            <td>{write && w.status === 'new' && <button className="btn btn--quiet btn--small" onClick={() => done(w)}>Mark done</button>}</td></tr>
        ))}</tbody>
      </table>
    </>
  );
}

// ---------------------------------------------------------------- history

const actionWords: Record<string, string> = { created: 'New submission', edited: 'Changed', deleted: 'Deleted', restored: 'Restored' };

function History() {
  const [rows, setRows] = useState<FacesHistoryEntry[] | null>(null);
  useEffect(() => { data.faces.history().then(setRows); }, []);
  if (!rows) return <p className="loading" role="status">Loading…</p>;
  if (!rows.length) return <Empty>No moderation activity yet.</Empty>;
  const describe = (h: FacesHistoryEntry) => {
    const c = h.changes ?? {};
    const st = (c as { status?: unknown }).status;
    const to = Array.isArray(st) ? String(st[1] ?? '') : undefined;
    if (to === 'done') return 'Removal request marked done';
    if (to && to in statusLabel) return `Status → ${statusLabel[to as FaceStatus]}`;
    const keys = Object.keys(c).filter((k) => !['updated_at', 'reviewed_by', 'reviewed_at', 'safeguarding_approved_by'].includes(k));
    return keys.length && h.action === 'edited' ? `Changed ${keys.map((k) => k.replace(/_/g, ' ')).join(', ')}` : actionWords[h.action] ?? h.action;
  };
  return (
    <table className="adm-table">
      <thead><tr><th>When</th><th>Who</th><th>Area</th><th>Record</th><th>What happened</th></tr></thead>
      <tbody>{rows.map((h) => (
        <tr key={h.id}><td className="tnum">{when(h.at)}</td><td>{h.actorName ?? 'Website (public form)'}</td><td>{h.area === 'youth' ? 'Young Voices' : 'Faces'}</td><td>{h.label ?? (h.area === 'youth' ? 'Young Voices contribution' : '')}</td><td>{describe(h)}</td></tr>
      ))}</tbody>
    </table>
  );
}
