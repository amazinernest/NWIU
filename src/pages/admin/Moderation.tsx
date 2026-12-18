import { useEffect, useState } from 'react';
import { data, can, type AdminUser, type Story, type StorySubmission } from '../../lib/data';
import { storyThemes, type StoryTheme } from '../../content/site';
import { slugify } from '../../lib/validation';
import { AdminHeader, Empty, ExportButton, when } from './shared';

export function Moderation({ user }: { user: AdminUser }) {
  const [subs, setSubs] = useState<StorySubmission[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [open, setOpen] = useState<StorySubmission | null>(null);
  const [tab, setTab] = useState<'pending' | 'reviewed' | 'published'>('pending');
  const [msg, setMsg] = useState('');
  const write = can(user, 'storySubmissions', 'write');
  const load = async () => { setSubs(await data.admin.list('storySubmissions')); setStories(await data.admin.list('stories')); };
  useEffect(() => { load(); }, []);

  const shown = tab === 'pending' ? subs.filter((s) => s.status === 'pending') : subs.filter((s) => s.status !== 'pending');

  async function reject(s: StorySubmission, note: string) {
    const r = await data.admin.update('storySubmissions', s.id, { status: 'rejected', moderatorNote: note });
    setMsg(r.ok ? `“${s.title}” marked as not published.` : r.error); if (r.ok) setOpen(null); load();
  }
  async function unpublish(st: Story) {
    const r = await data.admin.update('stories', st.id, { status: 'removed' });
    setMsg(r.ok ? `“${st.title}” removed from the website.` : r.error); load();
  }

  return (
    <>
      <AdminHeader title="Stories" intro="Submissions are private. Nothing appears on the website until a moderator publishes it, and only if the contributor gave permission.">
        <ExportButton rows={subs.map(({ story: _s, ...r }) => r)} filename="story-submissions.csv" allowed={user.role === 'owner'} />
      </AdminHeader>
      <p role="status" className="adm-msg">{msg}</p>
      <div className="adm-tabs" role="tablist" aria-label="Story lists">
        {(['pending', 'reviewed', 'published'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className="adm-tab" onClick={() => { setTab(t); setOpen(null); }}>
            {t === 'pending' ? `Waiting (${subs.filter((s) => s.status === 'pending').length})` : t === 'reviewed' ? 'Reviewed' : `Published (${stories.filter((s) => s.status === 'approved').length})`}
          </button>
        ))}
      </div>
      {tab === 'published' ? (
        stories.filter((s) => s.status === 'approved').length === 0 ? <Empty>No stories are published yet.</Empty> : (
          <table className="adm-table">
            <thead><tr><th>Title</th><th>Name</th><th>Published</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
            <tbody>
              {stories.filter((s) => s.status === 'approved').map((s) => (
                <tr key={s.id}><td>{s.title}</td><td>{s.displayName}</td><td className="tnum">{when(s.publishedAt)}</td>
                  <td>{write && <button className="btn btn--quiet btn--small" onClick={() => unpublish(s)}>Remove from site</button>}</td></tr>
              ))}
            </tbody>
          </table>
        )
      ) : shown.length === 0 ? <Empty>{tab === 'pending' ? 'No stories are waiting. New submissions will appear here.' : 'Nothing reviewed yet.'}</Empty> : (
        <div className="adm-split">
          <ul className="adm-list" role="list">
            {shown.map((s) => (
              <li key={s.id}>
                <button className={`adm-list__item${open?.id === s.id ? ' is-open' : ''}`} onClick={() => setOpen(s)} aria-pressed={open?.id === s.id}>
                  <strong>{s.title}</strong>
                  <span className="small muted">{s.displayName}{s.country ? `, ${s.country}` : ''}. {when(s.createdAt)}</span>
                  <span className="small">{s.status === 'pending' ? 'Waiting' : s.status === 'approved' ? 'Published' : 'Not published'}{!s.consentStory ? '. No permission to publish' : ''}</span>
                </button>
              </li>
            ))}
          </ul>
          {open ? <Review key={open.id} sub={open} write={write} onReject={reject} onPublished={(t) => { setMsg(`“${t}” is now live on Beautiful Faces.`); setOpen(null); load(); }} /> : <Empty>Choose a story to read it.</Empty>}
        </div>
      )}
    </>
  );
}

function Review({ sub, write, onReject, onPublished }: { sub: StorySubmission; write: boolean; onReject: (s: StorySubmission, note: string) => void; onPublished: (title: string) => void }) {
  const [title, setTitle] = useState(sub.title);
  const [intro, setIntro] = useState(sub.story.slice(0, 180).replace(/\s+\S*$/, '') + '…');
  const [body, setBody] = useState(sub.story);
  const [themes, setThemes] = useState<StoryTheme[]>(sub.themes);
  const [showCountry, setShowCountry] = useState(!!sub.country);
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [usePhoto, setUsePhoto] = useState(sub.consentPhoto && !!sub.photoPath);
  const [photoAlt, setPhotoAlt] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (sub.photoPath) data.admin.submissionPhotoUrl(sub.photoPath).then(setPhotoUrl); }, [sub.photoPath]);
  async function publish() {
    if (usePhoto && !photoAlt.trim()) { setErr('Describe the photograph for people who cannot see it, or untick "Publish the photograph".'); return; }
    setBusy(true); setErr('');
    const r = await data.admin.publishSubmission(sub.id, {
      slug: slugify(`${title}-${sub.displayName}`), displayName: sub.displayName, country: showCountry ? sub.country : undefined,
      title, intro, body, themes, publishPhoto: usePhoto, photoUrl: undefined, photoAlt: usePhoto ? photoAlt.trim() : undefined,
    }, usePhoto ? sub.photoPath : undefined);
    setBusy(false);
    if (r.ok) onPublished(title); else setErr(r.error);
  }
  return (
    <article className="adm-panel adm-review" aria-labelledby="rv-title">
      <h2 id="rv-title" className="adm-h2">{sub.title}</h2>
      <dl className="adm-facts">
        <div><dt>Display name</dt><dd>{sub.displayName}</dd></div>
        <div><dt>Private email</dt><dd>{sub.email}</dd></div>
        <div><dt>Country</dt><dd>{sub.country || 'Not given'}</dd></div>
        <div><dt>Permission to publish story</dt><dd>{sub.consentStory ? 'Yes' : 'No'}</dd></div>
        <div><dt>Photograph</dt><dd>{sub.photoName ? `${sub.photoName}. Permission to publish: ${sub.consentPhoto ? 'yes' : 'no'}` : 'None'}</dd></div>
        <div><dt>Confirmed 18 or over</dt><dd>{sub.ageConfirmed ? 'Yes' : 'No'}</dd></div>
      </dl>
      {photoUrl && <p><a href={photoUrl} target="_blank" rel="noreferrer"><img src={photoUrl} alt={`Photograph sent with “${sub.title}”`} style={{ maxWidth: 280, maxHeight: 280, borderRadius: 6 }} /></a></p>}
      <div className="adm-story">{sub.story.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}</div>
      {sub.moderatorNote && <p className="small muted">Moderator note: {sub.moderatorNote}</p>}
      {write && sub.status === 'pending' && (
        <>
          {sub.consentStory ? (
            <details className="adm-publish">
              <summary>Prepare for publishing</summary>
              <p className="small muted">Edits must be agreed with the contributor by email before you publish. Remove names of other people, schools and places.</p>
              <label className="field"><span className="field__label">Title</span><input className="field__input" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
              <label className="field"><span className="field__label">Short introduction</span><textarea className="field__input" rows={3} value={intro} onChange={(e) => setIntro(e.target.value)} /></label>
              <label className="field"><span className="field__label">Story as it will appear</span><textarea className="field__input" rows={10} value={body} onChange={(e) => setBody(e.target.value)} /></label>
              <fieldset><legend>Themes</legend><div className="themes-pick">{storyThemes.map((t) => <label key={t}><input type="checkbox" checked={themes.includes(t)} onChange={(e) => setThemes((x) => e.target.checked ? [...x, t] : x.filter((y) => y !== t))} />{t}</label>)}</div></fieldset>
              {sub.country && <label className="check"><input type="checkbox" className="check__box" checked={showCountry} onChange={(e) => setShowCountry(e.target.checked)} /><span className="check__label">Show country ({sub.country})</span></label>}
              {sub.consentPhoto && sub.photoPath && (
                <>
                  <label className="check"><input type="checkbox" className="check__box" checked={usePhoto} onChange={(e) => setUsePhoto(e.target.checked)} /><span className="check__label">Publish the photograph (the contributor gave permission)</span></label>
                  {usePhoto && <label className="field"><span className="field__label">Photograph description (alt text)</span><input className="field__input" value={photoAlt} onChange={(e) => setPhotoAlt(e.target.value)} placeholder="For example: A woman smiling in a yellow headwrap" /></label>}
                </>
              )}
              {err && <p className="field__error"><span>{err}</span></p>}
              <button className="btn btn--primary" onClick={publish} disabled={busy}>{busy ? 'Publishing…' : 'Publish to Beautiful Faces'}</button>
            </details>
          ) : <div className="notice">The contributor did not give permission to publish, so this story can only be read here.</div>}
          <div className="adm-reject">
            <label className="field"><span className="field__label">Reason for not publishing (private)</span><input className="field__input" value={note} onChange={(e) => setNote(e.target.value)} /></label>
            <button className="btn btn--quiet btn--small" onClick={() => onReject(sub, note)}>Do not publish</button>
          </div>
        </>
      )}
    </article>
  );
}
