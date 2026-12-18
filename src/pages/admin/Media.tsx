import { useEffect, useRef, useState } from 'react';
import { data, isDemo, type AdminUser, type MediaFile } from '../../lib/data';
import { AdminHeader, Empty, when } from './shared';

const kb = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export function MediaSection({ user }: { user: AdminUser }) {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const canUpload = user.role !== 'viewer';
  const canDelete = user.role === 'owner' || user.role === 'editor';
  const load = async () => setFiles(await data.admin.listMedia());
  useEffect(() => { load(); }, []);

  async function upload(list: FileList | null) {
    if (!list?.length) return;
    setBusy(true); setMsg('');
    const done: string[] = [];
    for (const f of Array.from(list)) {
      const r = await data.admin.uploadMedia(f);
      if (!r.ok) { setMsg(`${f.name}: ${r.error}`); break; }
      done.push(f.name);
    }
    setBusy(false);
    if (done.length) setMsg(`Uploaded ${done.join(', ')}. Copy the link and paste it into an article, resource or release.`);
    if (input.current) input.current.value = '';
    load();
  }
  async function copy(url: string) {
    try { await navigator.clipboard.writeText(url); setMsg('Link copied.'); } catch { setMsg(url); }
  }

  return (
    <>
      <AdminHeader title="Media library" intro="Upload photographs, artwork, PDFs and audio here, then paste the file's link into the article, resource or music release that uses it. Files here are public." />
      {canUpload && (
        <section className="adm-panel">
          <label className="field">
            <span className="field__label">Upload files</span>
            <span className="field__hint">JPG, PNG, WebP, SVG, PDF or audio (MP3, M4A, WAV), up to 50 MB each. For photographs, WebP at least 1600px wide works best.</span>
            <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/svg+xml,application/pdf,audio/*" className="field__input" disabled={busy || isDemo} onChange={(e) => upload(e.target.files)} />
          </label>
          {isDemo && <p className="small muted">The preview cannot store files. Uploads work on the live site.</p>}
          {busy && <p className="small" role="status">Uploading…</p>}
        </section>
      )}
      <p role="status" className="adm-msg">{msg}</p>
      {files.length === 0 ? <Empty>No files yet.</Empty> : (
        <div className="adm-scroll">
          <table className="adm-table">
            <thead><tr><th>File</th><th>Size</th><th>Added</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
            <tbody>
              {files.map((f) => (
                <tr key={f.name}>
                  <td>
                    {f.type.startsWith('image/') && <img src={f.url} alt="" width={56} height={56} style={{ objectFit: 'cover', verticalAlign: 'middle', marginRight: 12, borderRadius: 4 }} loading="lazy" />}
                    <a href={f.url} target="_blank" rel="noreferrer" className="text-link">{f.name}</a>
                  </td>
                  <td className="tnum">{kb(f.size)}</td>
                  <td className="tnum">{when(f.createdAt)}</td>
                  <td>
                    <button type="button" className="btn btn--quiet btn--small" onClick={() => copy(f.url)}>Copy link</button>{' '}
                    {canDelete && <button type="button" className="btn btn--quiet btn--small" onClick={async () => {
                      if (!confirm(`Delete ${f.name}? Anything that links to it will show a broken image.`)) return;
                      const r = await data.admin.removeMedia(f.name); setMsg(r.ok ? `Deleted ${f.name}.` : r.error); load();
                    }}>Delete</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
