import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Loading, PageHeader } from '../components/Bits';
import { data, type MusicRelease } from '../lib/data';
import { Newsletter } from '../components/Newsletter';
import { formatDate, useAsync } from '../lib/hooks';

/** A friendly file name, and a link that downloads rather than plays. */
function downloadLink(r: MusicRelease) {
  const ext = (r.audioUrl!.split('?')[0].match(/\.(mp3|m4a|aac|wav|ogg)$/i)?.[1] ?? 'mp3').toLowerCase();
  const name = `${r.title.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, ' ') || 'song'} - No Woman Is Ugly Movement.${ext}`;
  // Supabase storage needs ?download= to send the file as a download; files on this site use the download attribute.
  const href = r.audioUrl!.includes('.supabase.co/') ? `${r.audioUrl}${r.audioUrl!.includes('?') ? '&' : '?'}download=${encodeURIComponent(name)}` : r.audioUrl!;
  return { href, name };
}

/** Spotify and YouTube links become their own players. */
function spotifyEmbed(url?: string) {
  const m = url?.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist|episode)\/([A-Za-z0-9]+)/);
  return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator` : null;
}
function youtubeEmbed(url?: string) {
  const m = url?.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : null;
}

export function Release({ r, counts }: { r: MusicRelease; counts?: { plays: number; downloads: number } }) {
  const counted = useRef(false);
  return (
    <li className="release">
      <div className="release__art">
        {r.artworkUrl ? <img src={r.artworkUrl} alt={`Artwork for ${r.title}`} width={480} height={480} loading="lazy" /> : <span className="release__art-blank" aria-hidden="true">♪</span>}
      </div>
      <div className="release__body">
        <p className="release__kind">{r.kind}{r.releasedOn ? ` · ${formatDate(r.releasedOn)}` : ''}</p>
        {counts && (counts.plays > 0 || counts.downloads > 0) && (
          <p className="release__counts">
            {counts.plays > 0 && <span>▶ {counts.plays.toLocaleString('en-GB')} {counts.plays === 1 ? 'play' : 'plays'}</span>}
            {counts.downloads > 0 && <span>⬇ {counts.downloads.toLocaleString('en-GB')} {counts.downloads === 1 ? 'download' : 'downloads'}</span>}
          </p>
        )}
        <h2 className="release__title">{r.title}</h2>
        {r.description && <p className="release__desc">{r.description}</p>}
        {r.audioUrl && (
          <audio
            className="release__player"
            controls
            preload="metadata"
            src={r.audioUrl}
            onPlay={() => { if (!counted.current) { counted.current = true; data.track('play', '/music', r.id); } }}
          >
            Your browser cannot play this audio. <a href={r.audioUrl}>Open the file</a>.
          </audio>
        )}
        {!r.audioUrl && spotifyEmbed(r.spotifyUrl) && (
          <iframe className="release__spotify" title={`${r.title} on Spotify`} src={spotifyEmbed(r.spotifyUrl)!} height={r.spotifyUrl!.includes('/track/') ? 152 : 352} loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
        )}
        {r.kind === 'Music video' && youtubeEmbed(r.youtubeUrl) && (
          <div className="release__video"><iframe title={`${r.title} on YouTube`} src={youtubeEmbed(r.youtubeUrl)!} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen /></div>
        )}
        <div className="release__actions">
          {r.audioUrl && r.allowDownload !== false && (
            <a className="btn btn--primary btn--small" href={downloadLink(r).href} download={downloadLink(r).name} onClick={() => data.track('download', '/music', r.id)}>
              Download
            </a>
          )}
          {r.spotifyUrl && <a className="btn btn--quiet btn--small" href={r.spotifyUrl} target="_blank" rel="noopener noreferrer" onClick={() => data.track('play', '/music', r.id)}>Spotify<span className="visually-hidden"> (opens in a new tab)</span></a>}
          {r.appleMusicUrl && <a className="btn btn--quiet btn--small" href={r.appleMusicUrl} target="_blank" rel="noopener noreferrer">Apple Music<span className="visually-hidden"> (opens in a new tab)</span></a>}
          {r.youtubeUrl && <a className="btn btn--quiet btn--small" href={r.youtubeUrl} target="_blank" rel="noopener noreferrer">YouTube<span className="visually-hidden"> (opens in a new tab)</span></a>}
        </div>
      </div>
    </li>
  );
}

export function Music() {
  const { data: releases, loading } = useAsync(() => data.releases());
  const { data: counts } = useAsync(() => data.publicStats());
  const live = !!releases && releases.length > 0;
  return (
    <>
      <Seo title="Music and Media" description="The Sound of the Movement: music, videos and creative work from the No Woman Is Ugly Movement." />
      <PageHeader title="The Sound of the Movement" standfirst="Music gives the message another voice. Listen here, download, and share it." tone="dark" />
      <section className="section">
        <div className="wrap">
          {loading ? <Loading label="Loading music" /> : live ? (
            <ul className="releases" role="list">
              {releases!.map((r) => <Release key={r.id} r={r} counts={counts?.music[r.id]} />)}
            </ul>
          ) : (
            <div className="empty">
              <h2>The first release is still in the studio.</h2>
              <p>When the campaign anthem and other music are ready, you will be able to listen here and on the streaming services, with captions and transcripts for every video.</p>
              <p>Subscribe below to hear when it comes out.</p>
              <div className="actions"><Link to="/contact" className="text-link">Musicians and producers, contact us <span className="arrow" aria-hidden="true">→</span></Link></div>
            </div>
          )}
        </div>
      </section>
      {!live && !loading && <Newsletter />}
    </>
  );
}
