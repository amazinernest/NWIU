import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Loading, PageHeader } from '../components/Bits';
import { data } from '../lib/data';
import { Newsletter } from '../components/Newsletter';
import { formatDate, useAsync } from '../lib/hooks';

export function Music() {
  const { data: s } = useAsync(() => data.settings());
  const { data: releases, loading } = useAsync(() => data.releases());
  const live = s?.musicPublished && releases && releases.length > 0;
  return (
    <>
      <Seo title="Music and Media" description="The Sound of the Movement: music, videos and creative work from the No Woman Is Ugly Movement." />
      <PageHeader title="The Sound of the Movement" standfirst="Music gives the message another voice." tone="dark" />
      <section className="section">
        <div className="wrap">
          {loading ? <Loading label="Loading music" /> : live ? (
            <ul className="cards-rows" role="list">
              {releases!.map((r) => (
                <li key={r.id} className="row-item">
                  <div>
                    {r.artworkUrl && <img src={r.artworkUrl} alt={`Artwork for ${r.title}`} width={480} height={480} loading="lazy" style={{ width: '100%', maxWidth: 320, aspectRatio: '1', objectFit: 'cover', marginBottom: 16 }} />}
                    <h3>{r.title}</h3>
                    <p className="small muted">{r.kind}{r.releasedOn ? `, ${formatDate(r.releasedOn)}` : ''}</p>
                  </div>
                  <p>{r.description}</p>
                  <ul className="share__list" role="list" aria-label={`Listen to ${r.title}`}>
                    {r.spotifyUrl && <li><a className="share__btn" href={r.spotifyUrl} target="_blank" rel="noopener noreferrer">Spotify<span className="visually-hidden"> (opens in a new tab)</span></a></li>}
                    {r.appleMusicUrl && <li><a className="share__btn" href={r.appleMusicUrl} target="_blank" rel="noopener noreferrer">Apple Music<span className="visually-hidden"> (opens in a new tab)</span></a></li>}
                    {r.youtubeUrl && <li><a className="share__btn" href={r.youtubeUrl} target="_blank" rel="noopener noreferrer">YouTube<span className="visually-hidden"> (opens in a new tab)</span></a></li>}
                  </ul>
                </li>
              ))}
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
