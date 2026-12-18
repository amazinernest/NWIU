import { useEffect, useState } from 'react';
import { data, can, type AdminUser, type SiteSettings } from '../../lib/data';
import { AdminHeader } from './shared';

export function SettingsSection({ user }: { user: AdminUser }) {
  const [s, setS] = useState<SiteSettings | null>(null);
  const [msg, setMsg] = useState('');
  const write = can(user, 'settings', 'write');
  useEffect(() => { data.settings().then(setS); }, []);
  if (!s) return null;
  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setS({ ...s, [k]: v });
  async function save() {
    const r = await data.admin.saveSettings(s!);
    setMsg(r.ok ? 'Saved. Changes are live on the website.' : r.error);
  }
  const blockConvener = s.convenerPublished && (!s.convenerBio.trim() || !s.convenerMessage.trim());
  return (
    <>
      <AdminHeader title="Site content" intro="Sections that stay hidden until approved content exists." />
      <fieldset className="adm-panel" disabled={!write}>
        <legend className="adm-h2">Meet the Convener</legend>
        <p className="small muted">The homepage section stays hidden until it is published here. Use only a biography and message the Convener has approved. To change the Convener’s photograph, send the new picture to your web developer.</p>
        <label className="field"><span className="field__label">Personal message</span><textarea className="field__input" rows={4} value={s.convenerMessage} onChange={(e) => set('convenerMessage', e.target.value)} /></label>
        <label className="field"><span className="field__label">Biography</span><textarea className="field__input" rows={8} value={s.convenerBio} onChange={(e) => set('convenerBio', e.target.value)} /></label>
        <label className="check"><input type="checkbox" className="check__box" checked={s.convenerPublished} onChange={(e) => set('convenerPublished', e.target.checked)} /><span className="check__label">Publish the Convener section</span></label>
        {blockConvener && <p className="field__error"><span>Add the approved message and biography before publishing.</span></p>}
      </fieldset>
      <fieldset className="adm-panel" disabled={!write}>
        <legend className="adm-h2">Figures on the website</legend>
        <p className="small muted">Shows “The movement in numbers” on the homepage (visitors, places reached, pledges, stories, music plays) and play counts on each song. Figures that are still zero are not shown.</p>
        <label className="check"><input type="checkbox" className="check__box" checked={s.showPublicStats !== false} onChange={(e) => set('showPublicStats', e.target.checked)} /><span className="check__label">Show figures on the website</span></label>
      </fieldset>
      <fieldset className="adm-panel" disabled={user.role !== 'owner'}>
        <legend className="adm-h2">Online donations</legend>
        <p className="small muted">Only the owner can change this. Switch it on only after the payment account, fundraising arrangements and receipts have been confirmed and tested. Until then, the donation form takes no money.</p>
        <label className="check"><input type="checkbox" className="check__box" checked={s.donationsLive} disabled onChange={() => undefined} /><span className="check__label">Donations are live (needs the payment provider configured: see docs/INTEGRATIONS.md)</span></label>
      </fieldset>
      {write && <div className="actions"><button className="btn btn--primary" onClick={save} disabled={blockConvener}>Save changes</button><span role="status" className="small">{msg}</span></div>}
    </>
  );
}
