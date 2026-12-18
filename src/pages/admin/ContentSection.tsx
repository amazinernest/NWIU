import { useEffect, useState, type FormEvent } from 'react';
import { data, can, type AdminUser, type CollectionName } from '../../lib/data';
import { slugify } from '../../lib/validation';
import { AdminHeader, Empty, when } from './shared';

type Field = { key: string; label: string; type: 'text' | 'textarea' | 'url' | 'datetime' | 'date' | 'checkbox' | 'select' | 'multi'; options?: string[]; hint?: string; required?: boolean; upload?: string };
type Config = { name: Extract<CollectionName, 'articles' | 'events' | 'resources' | 'releases'>; title: string; intro: string; singular: string; fields: Field[]; columns: { key: string; label: string; date?: boolean }[]; blank: Record<string, unknown>; slugFrom?: string; publishDateKey?: string };

export const contentConfigs: Record<'articles' | 'events' | 'resources' | 'releases', Config> = {
  articles: {
    name: 'articles', title: 'News articles', singular: 'article', slugFrom: 'title', publishDateKey: 'publishedAt',
    intro: 'Only published articles appear on the website. Write subheadings on their own line starting with "## ".',
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'standfirst', label: 'Standfirst (one or two sentences under the title)', type: 'textarea', required: true },
      { key: 'author', label: 'Author', type: 'text', required: true, hint: 'Use a real, approved byline.' },
      { key: 'body', label: 'Article', type: 'textarea', required: true },
      { key: 'imageUrl', label: 'Featured image', type: 'url', upload: 'image/jpeg,image/png,image/webp', hint: 'Upload a picture, or paste a link. At least 1600px wide is best.' },
      { key: 'imageAlt', label: 'Image description (alt text)', type: 'text' },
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
      { key: 'registrationUrl', label: 'Registration link', type: 'url' },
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
      { key: 'spotifyUrl', label: 'Spotify link', type: 'url' },
      { key: 'appleMusicUrl', label: 'Apple Music link', type: 'url' },
      { key: 'youtubeUrl', label: 'YouTube link', type: 'url', hint: 'Videos must have captions before publishing.' },
    ],
    columns: [{ key: 'title', label: 'Title' }, { key: 'kind', label: 'Type' }, { key: 'releasedOn', label: 'Released', date: true }],
    blank: { title: '', kind: 'Single', releasedOn: '', description: '', audioUrl: '', allowDownload: true, artworkUrl: '', spotifyUrl: '', appleMusicUrl: '', youtubeUrl: '', status: 'draft' },
  },
};

type Rec = Record<string, unknown> & { id: string; status: string; createdAt: string };

export function ContentSection({ user, config }: { user: AdminUser; config: Config }) {
  const [rows, setRows] = useState<Rec[]>([]);
  const [editing, setEditing] = useState<Rec | null>(null);
  const [msg, setMsg] = useState('');
  const write = can(user.role, config.name, 'write');
  const load = async () => setRows((await data.admin.list(config.name)) as unknown as Rec[]);
  useEffect(() => { load(); setEditing(null); setMsg(''); }, [config.name]);

  async function setStatus(r: Rec, status: 'draft' | 'published') {
    const patch: Record<string, unknown> = { status };
    if (status === 'published' && config.publishDateKey && !r[config.publishDateKey]) patch[config.publishDateKey] = new Date().toISOString();
    await data.admin.update(config.name, r.id, patch as never);
    setMsg(`“${r.title}” ${status === 'published' ? 'is now live' : 'is now a draft and hidden from the website'}.`); load();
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
                {config.columns.map((c) => <td key={c.key} className={c.date ? 'tnum' : undefined}>{c.date ? when(r[c.key] as string) : String(r[c.key] ?? '')}</td>)}
                <td><span className={`adm-status adm-status--${r.status}`}>{r.status === 'published' ? 'Live' : 'Draft'}</span></td>
                <td className="adm-actions">
                  {write ? (
                    <>
                      <button className="btn btn--quiet btn--small" onClick={() => setEditing(r)}>Edit</button>
                      <button className="btn btn--quiet btn--small" onClick={() => setStatus(r, r.status === 'published' ? 'draft' : 'published')}>{r.status === 'published' ? 'Unpublish' : 'Publish'}</button>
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
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isNew = !rec.id;
  const set = (k: string, val: unknown) => setV((s) => ({ ...s, [k]: val }));

  async function save(e: FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    for (const f of config.fields) if (f.required && !String(v[f.key] ?? '').trim()) er[f.key] = `${f.label} is required.`;
    for (const f of config.fields) if (f.type === 'url' && v[f.key] && !/^https:\/\//.test(String(v[f.key]))) er[f.key] = 'Use a full link starting with https://';
    setErrs(er); if (Object.keys(er).length) return;
    setBusy(true);
    const out: Record<string, unknown> = { ...v };
    if (config.slugFrom && !out.slug) out.slug = slugify(String(out[config.slugFrom]));
    for (const f of config.fields) if (f.type === 'datetime' && out[f.key]) out[f.key] = new Date(String(out[f.key])).toISOString();
    const { id, createdAt: _c, ...rest } = out;
    const r = isNew ? await data.admin.create(config.name, rest as never) : await data.admin.update(config.name, String(id), rest as never);
    setBusy(false);
    if (r.ok) onDone(`Saved “${String(v.title)}”. ${v.status === 'published' ? 'It is live.' : 'It is a draft.'}`);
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
                : f.upload ? <UploadField id={id} accept={f.upload} value={String(val ?? '')} onChange={(u) => set(f.key, u)} invalid={!!err} />
                : <input id={id} className="field__input" type={f.type === 'datetime' ? 'datetime-local' : f.type} value={f.type === 'datetime' && val ? String(val).slice(0, 16) : String(val ?? '')} onChange={(e) => set(f.key, e.target.value)} aria-invalid={!!err || undefined} />}
            </div>
          );
        })}
        <fieldset><legend>Visibility</legend>
          <div className="seg">
            {(['draft', 'published'] as const).map((s) => <label key={s}><input type="radio" name="status" checked={v.status === s} onChange={() => set('status', s)} /><span>{s === 'draft' ? 'Draft' : 'Published'}</span></label>)}
          </div>
        </fieldset>
        <div className="actions" style={{ marginTop: 0 }}>
          <button type="submit" className="btn btn--primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
          {!isNew && (confirmDelete ? (
            <span className="adm-confirm">Delete permanently? <button type="button" className="btn btn--quiet btn--small" onClick={async () => { await data.admin.remove(config.name, rec.id); onDone(`Deleted “${String(rec.title)}”.`); }}>Yes, delete</button> <button type="button" className="btn btn--quiet btn--small" onClick={() => setConfirmDelete(false)}>Keep it</button></span>
          ) : <button type="button" className="btn btn--quiet btn--small" onClick={() => setConfirmDelete(true)}>Delete</button>)}
        </div>
      </form>
    </>
  );
}

/** A link field with an Upload button: the file goes to the media library and its link fills the field. */
function UploadField({ id, accept, value, onChange, invalid }: { id: string; accept: string; value: string; onChange: (url: string) => void; invalid: boolean }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const isAudio = accept.startsWith('audio');
  const isImage = accept.startsWith('image');
  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true); setMsg(`Uploading ${file.name}…`);
    const r = await data.admin.uploadMedia(file);
    setBusy(false);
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
