import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { PledgeForm } from '../components/PledgeForm';
import { data } from '../lib/data';
import { site } from '../content/site';

const PAGE_URL = site.url.replace(/\/$/, '') + '/stand-with-us';
const SHARE_TEXT = 'I have taken the No Woman Is Ugly pledge. Every woman is beautiful. Stand with us:';

const declaration = [
  'Every woman and girl is beautiful, and no one should be called ugly.',
  'I will compliment, not compare.',
  'I will share hope, not despair.',
  'I will speak up when a woman is judged by her looks.',
  'Women deserve respect, not a beauty judgement.',
];

/** Share links for WhatsApp, Facebook and X, plus a copy-link button. */
function ShareBar() {
  const [copied, setCopied] = useState(false);
  const text = encodeURIComponent(`${SHARE_TEXT} ${PAGE_URL}`);
  const url = encodeURIComponent(PAGE_URL);
  async function copy() {
    try { await navigator.clipboard.writeText(PAGE_URL); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    catch { window.prompt('Copy this link:', PAGE_URL); }
  }
  return (
    <div className="sws-share">
      <a className="sws-share__btn sws-share__btn--wa" href={`https://wa.me/?text=${text}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a className="sws-share__btn" href={`https://www.facebook.com/sharer/sharer.php?u=${url}`} target="_blank" rel="noopener noreferrer">Facebook</a>
      <a className="sws-share__btn" href={`https://x.com/intent/post?text=${text}`} target="_blank" rel="noopener noreferrer">X</a>
      <button type="button" className="sws-share__btn" onClick={copy}>{copied ? 'Link copied' : 'Copy link'}</button>
    </div>
  );
}

export function StandWithUs() {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => { data.pledgeCount().then(setCount).catch(() => setCount(null)); }, []);

  return (
    <>
      <Seo
        title="Stand With Us"
        description="Add your support to the No Woman Is Ugly Movement public pledge. Scan, support and share: every woman is beautiful."
      />

      <section className="band-dark on-dark sws-hero" aria-labelledby="page-title">
        <div className="wrap sws-hero__grid">
          <div>
            <p className="sws-eyebrow">Public Support Pledge</p>
            <h1 id="page-title" tabIndex={-1} className="display sws-title">Stand With Us</h1>
            <p className="sws-steps" aria-label="Scan, support, share">
              <span>Scan.</span> <span>Support.</span> <span>Share.</span>
            </p>
            <p className="lead">You found us. Now add your support to the No Woman Is Ugly Movement. It takes less than a minute.</p>
          </div>
          <div className="sws-counter" role="status" aria-live="polite">
            {count && count > 0 ? (
              <>
                <span className="sws-counter__num tnum">{count.toLocaleString('en-GB')}</span>
                <span className="sws-counter__label">{count === 1 ? 'supporter has' : 'supporters have'} taken the pledge</span>
              </>
            ) : (
              <>
                <span className="sws-counter__num">Be one of the first</span>
                <span className="sws-counter__label">to take the pledge</span>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="declaration">
        <div className="wrap sws-body">
          <div className="sws-declaration">
            <h2 id="declaration" className="major">Our public declaration</h2>
            <p className="muted">When you take the pledge, you agree with these words.</p>
            <ol className="sws-declaration__list">
              {declaration.map((line) => <li key={line}>{line}</li>)}
            </ol>
          </div>

          <div className="sws-form" id="pledge">
            <h2 className="major">Take the pledge</h2>
            <PledgeForm
              tone="light"
              hideCount
              onCount={setCount}
              after={
                <>
                  <p><strong>Now share it.</strong> Send this page to three people who should see it.</p>
                  <ShareBar />
                </>
              }
            />
            <p className="small muted sws-privacy">
              Your name and country are optional. We never publish them. Read our <Link className="text-link" to="/privacy">privacy notice</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="section sws-spread" aria-labelledby="share">
        <div className="wrap">
          <h2 id="share" className="major">Share the movement</h2>
          <p className="lead">One share can reach a woman who needs to hear that she is beautiful.</p>
          <ShareBar />
          <p className="sws-more">
            <Link className="text-link" to="/share-your-story">Share your story <span aria-hidden="true">→</span></Link>
            <Link className="text-link" to="/get-involved">More ways to get involved <span aria-hidden="true">→</span></Link>
          </p>
        </div>
      </section>
    </>
  );
}
