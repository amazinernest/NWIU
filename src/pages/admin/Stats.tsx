import { useEffect, useState } from 'react';
import { data, isDemo, type SiteStats } from '../../lib/data';
import { AdminHeader, Empty } from './shared';

const ranges = [{ d: 7, label: 'Last 7 days' }, { d: 30, label: 'Last 30 days' }, { d: 90, label: 'Last 90 days' }, { d: 365, label: 'Last 12 months' }];
const n = (x: number) => x.toLocaleString('en-GB');
const pageName = (p: string) => (p === '/' ? 'Home' : p.replace(/^\//, '').replace(/[-/]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()));
const flag = (cc: string) => (cc.length === 2 ? String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 127397 + c.charCodeAt(0))) : '');
const countryName = (cc: string) => {
  if (cc.includes('/')) { const parts = cc.split('/'); return `${parts[parts.length - 1].replace(/_/g, ' ')} (${parts[0]})`; }
  try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(cc) ?? cc; } catch { return cc; }
};

function Bars({ daily }: { daily: SiteStats['daily'] }) {
  if (!daily.length) return <p className="small muted">No visits in this period yet.</p>;
  const max = Math.max(...daily.map((d) => d.views), 1);
  return (
    <div className="stat-bars" role="img" aria-label={`Daily page views: ${daily.map((d) => `${d.day} ${d.views}`).join(', ')}`}>
      {daily.map((d) => (
        <div key={d.day} className="stat-bars__col" title={`${new Date(d.day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}: ${d.views} views, ${d.visitors} visitors`}>
          <span className="stat-bars__bar" style={{ height: `${Math.max(4, (d.views / max) * 100)}%` }} />
        </div>
      ))}
    </div>
  );
}

export function StatsSection() {
  const [days, setDays] = useState(30);
  const [s, setS] = useState<SiteStats | null | undefined>(undefined);
  useEffect(() => { setS(undefined); data.admin.stats(days).then(setS); }, [days]);

  return (
    <>
      <AdminHeader title="Statistics" intro="How many people visit the site, which pages they read, and how often the music is played and downloaded. Counted without cookies; nobody is identified.">
        <label className="adm-export">
          <span className="visually-hidden">Period</span>
          <select className="field__input adm-select" value={days} onChange={(e) => setDays(Number(e.target.value))}>
            {ranges.map((r) => <option key={r.d} value={r.d}>{r.label}</option>)}
          </select>
        </label>
      </AdminHeader>

      {s === undefined ? <p role="status">Loading figures…</p> : s === null ? (
        <Empty>{isDemo ? 'Statistics are collected on the live site only.' : 'The figures could not be loaded. Refresh the page to try again.'}</Empty>
      ) : (
        <>
          <ul className="adm-tiles" role="list">
            <li className="adm-tile"><span className="adm-tile__n">{n(s.visitors)}</span><span>Visitors</span><span className="small muted">{ranges.find((r) => r.d === days)?.label.toLowerCase()}</span></li>
            <li className="adm-tile"><span className="adm-tile__n">{n(s.views)}</span><span>Page views</span><span className="small muted">{n(s.viewsAllTime)} since launch</span></li>
            <li className="adm-tile"><span className="adm-tile__n">{n(s.visitorsToday)}</span><span>Visitors today</span><span className="small muted">{n(s.viewsToday)} page views</span></li>
            <li className="adm-tile"><span className="adm-tile__n">{n(s.plays)}</span><span>Music plays</span></li>
            <li className="adm-tile"><span className="adm-tile__n">{n(s.downloads)}</span><span>Music downloads</span></li>
          </ul>

          <section className="adm-panel">
            <h2 className="adm-h2">Page views per day</h2>
            <Bars daily={s.daily} />
          </section>

          <section className="adm-panel">
            <h2 className="adm-h2">Music</h2>
            {s.music.length ? (
              <div className="adm-scroll">
                <table className="adm-table">
                  <thead><tr><th>Song</th><th className="tnum">Plays</th><th className="tnum">Downloads</th><th className="tnum">Plays, all time</th><th className="tnum">Downloads, all time</th></tr></thead>
                  <tbody>{s.music.map((m) => <tr key={m.id}><td>{m.title}</td><td className="tnum">{n(m.plays)}</td><td className="tnum">{n(m.downloads)}</td><td className="tnum">{n(m.playsAllTime)}</td><td className="tnum">{n(m.downloadsAllTime)}</td></tr>)}</tbody>
                </table>
              </div>
            ) : <p className="small muted">No music added yet. Add a song under Music releases.</p>}
          </section>

          <div className="stat-grid">
            <section className="adm-panel">
              <h2 className="adm-h2">Most visited pages</h2>
              {s.pages.length ? (
                <table className="adm-table"><thead><tr><th>Page</th><th className="tnum">Views</th></tr></thead>
                  <tbody>{s.pages.map((p) => <tr key={p.path}><td><a href={p.path} target="_blank" rel="noreferrer">{pageName(p.path)}</a></td><td className="tnum">{n(p.views)}</td></tr>)}</tbody>
                </table>
              ) : <p className="small muted">No visits yet.</p>}
            </section>
            <section className="adm-panel">
              <h2 className="adm-h2">Where visitors are</h2>
              <p className="small muted">By the time zone of their device, so it is approximate.</p>
              {s.countries.length ? (
                <table className="adm-table"><thead><tr><th>Country</th><th className="tnum">Visitors</th></tr></thead>
                  <tbody>{s.countries.map((c) => <tr key={c.country}><td>{flag(c.country)} {countryName(c.country)}</td><td className="tnum">{n(c.visitors)}</td></tr>)}</tbody>
                </table>
              ) : <p className="small muted">Countries appear as visits come in.</p>}
            </section>
          </div>
        </>
      )}
    </>
  );
}
