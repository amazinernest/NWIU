import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { data, can, type AdminUser, type CollectionName } from '../../lib/data';
import { slugify } from '../../lib/validation';
import { AdminHeader, Empty, when } from './shared';

type Field = { key: string; label: string; type: 'text' | 'textarea' | 'url' | 'datetime' | 'date' | 'checkbox' | 'select' | 'multi'; options?: string[]; hint?: string; required?: boolean; upload?: string; max?: number; pattern?: RegExp; patternMsg?: string };
type Config = { name: Extract<CollectionName, 'articles' | 'events' | 'resources' | 'releases'>; title: string; intro: string; singular: string; fields: Field[]; columns: { key: string; label: string; date?: boolean; dayOnly?: boolean }[]; blank: Record<string, unknown>; slugFrom?: string; publishDateKey?: string };

export const contentConfigs: Record<'articles' | 'events' | 'resources' | 'releases', Config> = {
  articles: {
    name: 'articles', title: 'News articles', singular: 'article', slugFrom: 'title', publishDateKey: 'publishedAt',
    intro: 'Only published articles appear on the website. Write subheadings on their own line starting with "## ".',
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true, max: 200 },
      { key: 'standfirst', label: 'Standfirst (one or two sentences under the title)', type: 'textarea', required: true, max: 400 },
      { key: 'author', label: 'Author', type: 'text', required: true, hint: 'Use a real, approved byline.' },
      { key: 'body', label: 'Article', type: 'textarea', required: true },
      { key: 'imageUrl', label: 'Featured image', type: 'url', upload: 'image/jpeg,image/png,image/webp', hint: 'Upload a picture, or paste a link. At least 1600px wide is best.' },
      { key: 'imageAlt', label: 'Image description (alt text)', type: 'text', hint: 'Needed when there is a picture: describe it for people who cannot see it.' },
    ],
    columns: [{ key: 'title', label: 'Title' }, { key: 'author', label: 'Author' }, { key: 'publishedAt', label: 'Published', date: true }],
    blank: { title: '', standfirst: '', author: '', body: '', imageUrl: '', imageAlt: '', status: 'draft', slug: '' },
  },
  events: {
    name: 'events', title: 'Events', singular: 'event', slugFrom: 'title',
    intro: 'Published events appear on the Events page until the day after they end.',
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'summary', label: 'Summary', type: 'textarea', required: true },
      { key: 'body', label: 'Full details', type: 'textarea' },
      { key: 'startsAt', label: 'Starts', type: 'datetime', required: true },
      { key: 'endsAt', label: 'Ends', type: 'datetime' },
      { key: 'online', label: 'Online event', type: 'checkbox' },
      { key: 'venue', label: 'Venue', type: 'text' },
      { key: 'city', label: 'City and country', type: 'text' },
      { key: 'registrationUrl', label: 'Registration link', type: 'url', hint: 'For example an Eventbrite or Google Form link.' },
    ],
    columns: [{ key: 'title', label: 'Title' }, { key: 'startsAt', label: 'Starts', date: true }, { key: 'city', label: 'Where' }],
    blank: { title: '', summary: '', body: '', startsAt: '', endsAt: '', online: false, venue: '', city: '', registrationUrl: '', status: 'draft', slug: '' },
  },
  resources: {
    name: 'resources', title: 'Education resources', singular: 'resource',
    intro: 'Mark a resource "in development" until its file is final; the site then says so instead of offering a download.',
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea', required: true },
      { key: 'audience', label: 'Who it is for', type: 'multi', options: ['Schools', 'Teachers', 'Parents and carers', 'Young people', 'Youth organisations'] },
      { key: 'format', label: 'Format', type: 'text', hint: 'For example "Lesson plan (PDF)".' },
      { key: 'fileUrl', label: 'File (PDF)', type: 'url', upload: 'application/pdf', hint: 'Upload the PDF, or paste a link to it.' },
      { key: 'inDevelopment', label: 'Still in development', type: 'checkbox' },
    ],
    columns: [{ key: 'title', label: 'Title' }, { key: 'format', label: 'Format' }],
    blank: { title: '', description: '', audience: [], format: '', fileUrl: '', inDevelopment: true, status: 'draft' },
  },
  releases: {
    name: 'releases', title: 'Music releases', singular: 'release',
    intro: 'Upload a song, add its cover and press Published. It appears on the Music page and on the homepage straight away. Plays and downloads are counted under Statistics.',
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'kind', label: 'Type', type: 'select', options: ['Anthem', 'Single', 'Album', 'Music video'] },
      { key: 'releasedOn', label: 'Release date', type: 'date' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'audioUrl', label: 'Song file', type: 'url', upload: 'audio/mpeg,audio/mp3,audio/mp4,audio/x-m4a,audio/aac,audio/wav,audio/x-wav,audio/ogg', hint: 'Upload the MP3 (best) or M4A/WAV, up to 50 MB. Visitors can play it on the site.' },
      { key: 'allowDownload', label: 'Let visitors download the song', type: 'checkbox' },
      { key: 'artworkUrl', label: 'Cover artwork', type: 'url', upload: 'image/jpeg,image/png,image/webp', hint: 'A square picture, at least 1000 × 1000.' },
      { key: 'spotifyUrl', label: 'Spotify link', type: 'url', pattern: /^https:\/\/open\.spotify\.com\//, patternMsg: 'Use the link from Spotify: Share → Copy link. It starts with https://open.spotify.com/', hint: 'In Spotify: … → Share → Copy link. The Spotify player then appears on the Music page.' },
      { key: 'appleMusicUrl', label: 'Apple Music link', type: 'url', pattern: /^https:\/\/music\.apple\.com\//, patternMsg: 'Use the link from Apple Music: Share → Copy link. It starts with https://music.apple.com/' },
      { key: 'youtubeUrl', label: 'YouTube link', type: 'url', pattern: /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//, patternMsg: 'Use the link from YouTube: Share → Copy. It starts with https://www.youtube.com/ or https://youtu.be/', hint: 'Videos must have captions before publishing.' },
    ],
    columns: [{ key: 'title', label: 'Title' }, { key: 'kind', label: 'Type' }, { key: 'releasedOn', label: 'Released', dayOnly: true }],
    blank: { title: '', kind: 'Single', releasedOn: '', description: '', audioUrl: '', allowDownload: true, artworkUrl: '', spotifyUrl: '', appleMusicUrl: '', youtubeUrl: '', status: 'draft' },
  },
};

type Rec = Record<string, unknown> & { id: string; status: string; createdAt: string };

/** True when an item is published but waiting for its scheduled time. */
const isScheduled = (r: Record<string, unknown>) => r.status === 'published' && !!r.publishAt && new Date(String(r.publishAt)).getTime() > Date.now();
const whenNice = (iso: string) => new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export function ContentSection({ user, config }: { user: AdminUser; config: Config }) {
  const [rows, setRows] = useState<Rec[]>([]);
  const [editing, setEditing] = useState<Rec | null>(null);
  const [msg, setMsg] = useState('');
  const write = can(user, config.name, 'write');
  const load = async () => setRows((await data.admin.list(config.name)) as unknown as Rec[]);
  const [params, setParams] = useSearchParams();
  useEffect(() => {
    load(); setMsg('');
    // ?new=1 (from the Overview quick actions) opens a blank editor straight away.
    if (params.get('new') && write) { setEditing({ ...config.blank, id: '', createdAt: '' } as Rec); setParams({}, { replace: true }); }
    else setEditing(null);
  }, [config.name]); // eslint-disable-line react-hooks/exhaustive-deps

  async function setStatus(r: Rec, status: 'draft' | 'published') {
    // Publishing from the list (or "Publish now" on a scheduled item) goes live straight away.
    const patch: Record<string, unknown> = { status, publishAt: null };
    if (status === 'published' && config.publishDateKey && (!r[config.publishDateKey] || isScheduled(r))) patch[config.publishDateKey] = new Date().toISOString();
    const res = await data.admin.update(config.name, r.id, patch as never);
    setMsg(res.ok ? `“${r.title}” ${status === 'published' ? 'is now live' : 'is now a draft and hidden from the website'}.` : res.error); load();
  }

  if (editing) return <Editor config={config} rec={editing} onDone={(m) => { setEditing(null); setMsg(m); load(); }} />;

  return (
    <>
      <AdminHeader title={config.title} intro={config.intro}>
        {write && <button className="btn btn--primary btn--small" onClick={() => setEditing({ ...config.blank, id: '', createdAt: '' } as Rec)}>New {config.singular}</button>}
      </AdminHeader>
      <p role="status" className="adm-msg">{msg}</p>
      {rows.length === 0 ? <Empty>No {config.title.toLowerCase()} yet.</Empty> : (
        <table className="adm-table">
          <thead><tr>{config.columns.map((c) => <th key={c.key}>{c.label}</th>)}<th>Status</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                {config.columns.map((c) => <td key={c.key} className={c.date || c.dayOnly ? 'tnum' : undefined}>{c.dayOnly ? (r[c.key] ? new Date(String(r[c.key])).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '') : c.date ? when(r[c.key] as string) : String(r[c.key] ?? '')}</td>)}
                <td>{isScheduled(r)
                  ? <span className="adm-status adm-status--scheduled" title="Goes live automatically at this time">Scheduled · {whenNice(String(r.publishAt))}</span>
                  : <span className={`adm-status adm-status--${r.status}`}>{r.status === 'published' ? 'Live' : 'Draft'}</span>}</td>
                <td className="adm-actions">
                  {write ? (
                    <>
                      <button className="btn btn--quiet btn--small" onClick={() => setEditing(r)}>Edit</button>
                      {isScheduled(r) && <button className="btn btn--quiet btn--small" onClick={() => setStatus(r, 'published')}>Publish now</button>}
                      <button className="btn btn--quiet btn--small" onClick={() => setStatus(r, r.status === 'published' ? 'draft' : 'published')}>{isScheduled(r) ? 'Cancel schedule' : r.status === 'published' ? 'Unpublish' : 'Publish'}</button>
                    </>
                  ) : <span className="small muted">View only</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

function Editor({ config, rec, onDone }: { config: Config; rec: Rec; onDone: (msg: string) => void }) {
  const [v, setV] = useState<Rec>(rec);
  const [mode, setMode] = useState<'draft' | 'now' | 'schedule'>(rec.status !== 'published' ? 'draft' : isScheduled(rec) ? 'schedule' : 'now');
  const [when, setWhen] = useState<string>(isScheduled(rec) ? toLocalInput(String(rec.publishAt)) : '');
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [uploading, setUploading] = useState(0);
  const isNew = !rec.id;
  const set = (k: string, val: unknown) => setV((s) => ({ ...s, [k]: val }));

  async function save(e: FormEvent) {
    e.preventDefault();
    const out: Record<string, unknown> = { ...v };
    // Tidy what was typed: trim spaces, fix common link variants.
    for (const [k, val] of Object.entries(out)) if (typeof val === 'string') out[k] = val.trim();
    if (typeof out.youtubeUrl === 'string') out.youtubeUrl = out.youtubeUrl.replace(/^https:\/\/m\.youtube\.com\//, 'https://www.youtube.com/');
    for (const f of config.fields) if (f.type === 'url' && typeof out[f.key] === 'string' && /^http:\/\//.test(String(out[f.key]))) out[f.key] = String(out[f.key]).replace(/^http:/, 'https:');

    const er: Record<string, string> = {};
    for (const f of config.fields) {
      const val = String(out[f.key] ?? '');
      if (f.required && !val) er[f.key] = `${f.label} is required.`;
      else if (f.max && val.length > f.max) er[f.key] = `Keep this to ${f.max} characters or fewer (now ${val.length}).`;
      else if (f.pattern && val && !f.pattern.test(val)) er[f.key] = f.patternMsg ?? 'This link is not in the right format.';
      else if (f.type === 'url' && val && !/^https:\/\/\S+$/.test(val)) er[f.key] = 'Use a full link starting with https://';
    }
    if (config.name === 'articles' && out.imageUrl && !out.imageAlt) er.imageAlt = 'Describe the picture in a few words.';
    if (config.name === 'events' && out.endsAt && out.startsAt && new Date(String(out.endsAt)) < new Date(String(out.startsAt))) er.endsAt = 'The end must be after the start.';
    if (mode === 'schedule') {
      if (!when) er._when = 'Choose the date and time it should go live.';
      else if (new Date(when).getTime() <= Date.now() + 60000) er._when = 'Choose a time in the future, or pick “Publish now”.';
    }
    setErrs(Object.keys(er).length ? { ...er, _: 'Please check the highlighted fields.' } : {});
    if (Object.keys(er).length) return;

    // Empty optional fields are stored as "nothing", which the database accepts.
    for (const f of config.fields) if (!f.required && ['url', 'date', 'datetime'].includes(f.type) && !out[f.key]) out[f.key] = null;
    if (config.name === 'articles' && !out.imageUrl) { out.imageUrl = null; out.imageAlt = null; }
    for (const f of config.fields) if (f.type === 'datetime' && out[f.key]) out[f.key] = new Date(String(out[f.key])).toISOString();
    if (config.slugFrom && !out.slug) out.slug = slugify(String(out[config.slugFrom])) || `item-${Date.now().toString(36)}`;
    if (mode === 'draft') { out.status = 'draft'; out.publishAt = null; }
    else if (mode === 'now') {
      out.status = 'published'; out.publishAt = null;
      if (config.publishDateKey && (!out[config.publishDateKey] || isScheduled(rec))) out[config.publishDateKey] = new Date().toISOString();
    } else {
      out.status = 'published'; out.publishAt = new Date(when).toISOString();
      if (config.publishDateKey) out[config.publishDateKey] = out.publishAt; // the article shows its go-live date
    }

    setBusy(true);
    const { id, createdAt: _c, ...rest } = out;
    let r = isNew ? await data.admin.create(config.name, rest as never) : await data.admin.update(config.name, String(id), rest as never);
    if (!r.ok && isNew && rest.slug && /duplicate|already exists|unique/i.test(r.error)) {
      rest.slug = `${String(rest.slug).slice(0, 90)}-${Date.now().toString(36).slice(-4)}`; // same title as an older item
      r = await data.admin.create(config.name, rest as never);
    }
    setBusy(false);
    if (r.ok) onDone(`Saved “${String(out.title)}”. ${mode === 'schedule' ? `It will go live automatically on ${whenNice(String(out.publishAt))}.` : out.status === 'published' ? 'It is live on the website.' : 'It is a draft, hidden from the website.'}`);
    else setErrs({ _: r.error });
  }

  return (
    <>
      <AdminHeader title={isNew ? `New ${config.singular}` : `Edit ${config.singular}`}>
        <button className="btn btn--quiet btn--small" onClick={() => onDone('')}>Back to list</button>
      </AdminHeader>
      <form className="form adm-form" onSubmit={save} noValidate>
        {errs._ && <div className="notice notice--error" role="alert"><strong>Not saved</strong>{errs._}</div>}
        {config.fields.map((f) => {
          const id = `f-${f.key}`;
          const err = errs[f.key];
          const val = v[f.key];
          if (f.type === 'checkbox') return <label key={f.key} className="check"><input id={id} type="checkbox" className="check__box" checked={!!val} onChange={(e) => set(f.key, e.target.checked)} /><span className="check__label">{f.label}</span></label>;
          if (f.type === 'multi') return (
            <fieldset key={f.key}><legend>{f.label}</legend><div className="themes-pick">
              {f.options!.map((o) => { const arr = (val as string[]) ?? []; return <label key={o}><input type="checkbox" checked={arr.includes(o)} onChange={(e) => set(f.key, e.target.checked ? [...arr, o] : arr.filter((x) => x !== o))} />{o}</label>; })}
            </div></fieldset>
          );
          return (
            <div key={f.key} className={`field${err ? ' has-error' : ''}`}>
              <label className="field__label" htmlFor={id}>{f.label}{!f.required && <span className="field__optional"> (optional)</span>}</label>
              {f.hint && <p className="field__hint">{f.hint}</p>}
              {err && <p className="field__error"><span>{err}</span></p>}
              {f.type === 'textarea' ? <textarea id={id} className="field__input" rows={f.key === 'body' ? 16 : 3} value={String(val ?? '')} onChange={(e) => set(f.key, e.target.value)} aria-invalid={!!err || undefined} />
                : f.type === 'select' ? <select id={id} className="field__input field__select" value={String(val ?? '')} onChange={(e) => set(f.key, e.target.value)}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
                : f.upload ? <UploadField id={id} accept={f.upload} value={String(val ?? '')} onChange={(u) => set(f.key, u)} invalid={!!err} onBusy={(b) => setUploading((n) => n + (b ? 1 : -1))} />
                : <input id={id} className="field__input" type={f.type === 'datetime' ? 'datetime-local' : f.type} value={f.type === 'datetime' && val ? toLocalInput(String(val)) : String(val ?? '')} onChange={(e) => set(f.key, e.target.value)} aria-invalid={!!err || undefined} />}
            </div>
          );
        })}
        <fieldset><legend>Visibility</legend>
          <div className="seg">
            {([['draft', 'Draft'], ['now', 'Publish now'], ['schedule', 'Schedule']] as const).map(([m, label]) => (
              <label key={m}><input type="radio" name="mode" checked={mode === m} onChange={() => setMode(m)} /><span>{label}</span></label>
            ))}
          </div>
          {mode === 'schedule' && (
            <div className={`field${errs._when ? ' has-error' : ''}`} style={{ marginTop: 16 }}>
              <label className="field__label" htmlFor="f-when">Go live on</label>
              <p className="field__hint">Your local time. It appears on the website automatically at this time. Nobody needs to be signed in.</p>
              {errs._when && <p className="field__error"><span>{errs._when}</span></p>}
              <input id="f-when" className="field__input" type="datetime-local" value={when} min={toLocalInput(new Date(Date.now() + 5 * 60000).toISOString())} onChange={(e) => setWhen(e.target.value)} aria-invalid={!!errs._when || undefined} style={{ maxWidth: 320 }} />
            </div>
          )}
        </fieldset>
        <div className="actions" style={{ marginTop: 0 }}>
          <button type="submit" className="btn btn--primary" disabled={busy || uploading > 0}>{busy ? 'Saving…' : uploading > 0 ? 'Waiting for upload…' : mode === 'schedule' ? 'Schedule' : mode === 'now' ? 'Save and publish' : 'Save draft'}</button>
          {!isNew && (confirmDelete ? (
            <span className="adm-confirm">Delete permanently? <button type="button" className="btn btn--quiet btn--small" onClick={async () => { const r = await data.admin.remove(config.name, rec.id); if (r.ok) onDone(`Deleted “${String(rec.title)}”. You can bring it back from Activity.`); else { setConfirmDelete(false); setErrs({ _: r.error }); } }}>Yes, delete</button> <button type="button" className="btn btn--quiet btn--small" onClick={() => setConfirmDelete(false)}>Keep it</button></span>
          ) : <button type="button" className="btn btn--quiet btn--small" onClick={() => setConfirmDelete(true)}>Delete</button>)}
        </div>
      </form>
    </>
  );
}

/** A link field with an Upload button: the file goes to the media library and its link fills the field. */
function UploadField({ id, accept, value, onChange, invalid, onBusy }: { id: string; accept: string; value: string; onChange: (url: string) => void; invalid: boolean; onBusy: (busy: boolean) => void }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const isAudio = accept.startsWith('audio');
  const isImage = accept.startsWith('image');
  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true); onBusy(true); setMsg(`Uploading ${file.name} (${(file.size / 1048576).toFixed(1)} MB)… keep this page open.`);
    const r = await data.admin.uploadMedia(file);
    setBusy(false); onBusy(false);
    if (r.ok) { onChange(r.data.url); setMsg(`Uploaded ${file.name}. Remember to press Save.`); } else setMsg(r.error);
  }
  return (
    <div className="upload-field">
      <div className="upload-field__row">
        <input id={id} className="field__input" type="url" placeholder="https://…" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid || undefined} />
        <label className={`btn btn--quiet btn--small upload-field__btn${busy ? ' is-busy' : ''}`}>
          {busy ? 'Uploading…' : 'Upload'}
          <input type="file" accept={accept} className="visually-hidden" disabled={busy} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
      </div>
      {msg && <p className="small" role="status" style={{ marginTop: 6 }}>{msg}</p>}
      {value && isAudio && <audio controls preload="none" src={value} style={{ width: '100%', marginTop: 8 }} />}
      {value && isImage && <img src={value} alt="" style={{ marginTop: 8, maxWidth: 160, maxHeight: 160, borderRadius: 8, objectFit: 'cover' }} />}
    </div>
  );
}

/** A stored time (UTC) shown in the visitor's own time zone for a datetime-local box. */
function toLocalInput(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 16);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
