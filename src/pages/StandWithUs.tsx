import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { PledgeForm } from '../components/PledgeForm';
import { data, type PledgeStats, type PublicSupporter } from '../lib/data';
import { pledgeShareMessage, site } from '../content/site';

const PAGE_URL = site.url.replace(/\/$/, '') + '/stand-with-us';

const stages = [
  { title: 'Scan the QR code', text: 'You scanned the code and landed here. Step one is done.' },
  { title: 'Read the declaration', text: 'Understand what you are supporting.' },
  { title: 'Make the public pledge', text: 'Complete the short form. It takes about a minute.' },
  { title: 'Receive confirmation', text: 'A thank-you appears straight away.' },
  { title: 'Share and invite others', text: 'Send the campaign to friends, family, colleagues, schools and communities.' },
];

const participationLabel: Record<string, string> = { organisation: 'Organisation', school: 'School', community: 'Community' };

/** Share buttons with the ready-made message. Instagram has no share link, so it uses copy. */
function ShareBar() {
  const [copied, setCopied] = useState<'msg' | 'link' | null>(null);
  const text = encodeURIComponent(pledgeShareMessage);
  const url = encodeURIComponent(PAGE_URL);
  async function copy(what: 'msg' | 'link') {
    const value = what === 'msg' ? pledgeShareMessage : PAGE_URL;
    try { await navigator.clipboard.writeText(value); setCopied(what); setTimeout(() => setCopied(null), 2500); }
    catch { window.prompt('Copy this:', value); }
  }
  return (
    <div className="sws-share">
      <a className="sws-share__btn sws-share__btn--wa" href={`https://wa.me/?text=${text}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a className="sws-share__btn" href={`https://www.facebook.com/sharer/sharer.php?u=${url}`} target="_blank" rel="noopener noreferrer">Facebook</a>
      <a className="sws-share__btn" href={`https://www.linkedin.com/sharing/share-offsite/?url=${url}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a className="sws-share__btn" href={`https://x.com/intent/post?text=${encodeURIComponent('I stand with the No Woman Is Ugly Movement. Stop calling women ugly. Start showing respect. #NoWomanIsUgly #IStandWithNWIU')}&url=${url}`} target="_blank" rel="noopener noreferrer">X</a>
      <button type="button" className="sws-share__btn" onClick={() => copy('msg')}>{copied === 'msg' ? 'Message copied' : 'Copy message (for Instagram)'}</button>
      <button type="button" className="sws-share__btn" onClick={() => copy('link')}>{copied === 'link' ? 'Link copied' : 'Copy link'}</button>
    </div>
  );
}

function ShareMessage() {
  return (
    <div className="sws-msg">
      <p className="sws-msg__label">Your ready-made message</p>
      <pre className="sws-msg__text">{pledgeShareMessage}</pre>
    </div>
  );
}

function Stat({ value, label }: { value: number | null; label: string }) {
  return (
    <div className="sws-stat">
      <span className="sws-stat__num tnum">{value === null ? '–' : value.toLocaleString('en-GB')}</span>
      <span className="sws-stat__label">{label}</span>
    </div>
  );
}

export function StandWithUs() {
  const [stats, setStats] = useState<PledgeStats | null>(null);
  const [supporters, setSupporters] = useState<PublicSupporter[]>([]);
  const refresh = () => {
    data.pledgeStats().then(setStats).catch(() => setStats(null));
    data.publicSupporters(60).then(setSupporters).catch(() => setSupporters([]));
  };
  useEffect(refresh, []);
  // Links such as /stand-with-us#declare (homepage button, QR campaigns) open at the form.
  useEffect(() => {
    if (!window.location.hash) return;
    const id = window.location.hash.slice(1);
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <Seo
        title="I Stand With NWIU: Global Declaration of Support"
        description="Stop calling women ugly. Start showing respect. Make the No Woman Is Ugly Movement Global Declaration of Support and invite others to join."
      />

      {/* 1. The direct public message */}
      <section className="band-dark on-dark sws-hero" aria-labelledby="page-title">
        <div className="wrap sws-hero__grid">
          <div>
            <p className="sws-eyebrow">Global Declaration of Support</p>
            <h1 id="page-title" tabIndex={-1} className="display sws-title">Stop Calling Women Ugly!</h1>
            <p className="sws-sub">Beauty is not a licence to judge. Every woman deserves respect.</p>
            <p className="lead">Join people across all countries, cultures, races, ages and backgrounds who believe that every woman and girl deserves dignity, respect and acceptance.</p>
            <div className="actions"><a href="#declare" className="btn btn--primary">Make your declaration</a></div>
          </div>
          <div className="sws-board" aria-label="Global support declarations">
            <p className="sws-board__title">Global support declarations</p>
            <Stat value={stats?.total ?? null} label="People standing for dignity and respect" />
            <div className="sws-board__row">
              <Stat value={stats?.countries ?? null} label="Countries represented" />
              <Stat value={stats?.organisations ?? null} label="Organisations supporting" />
            </div>
            <p className="sws-board__note">Live figures from genuine declarations.</p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="message">
        <div className="wrap sws-message">
          <h2 id="message" className="major">Think before you speak.</h2>
          <div className="prose sws-message__body">
            <p className="lead">Her face is not an invitation to ridicule. Her skin colour is not a reason for discrimination. Her body shape, age, height, weight or physical features do not give anyone the right to humiliate her.</p>
            <p>Words can destroy confidence, damage self-esteem and leave lasting emotional scars.</p>
            <p>Calling a woman or girl “ugly” to mock, shame, intimidate or degrade her is not harmless humour. It is an act of disrespect that we should challenge.</p>
            <p>You may have your personal preferences about beauty, but you do not have the right to use those preferences to humiliate another human being. Women and girls are human beings, not objects for public beauty assessments.</p>
            <p>We are calling on individuals, families, schools, communities, organisations and governments across the world to reject appearance-based insults and promote dignity, kindness and inclusion.</p>
          </div>
          <div className="sws-callouts">
            <p className="sws-callout sws-callout--red">Do not call women ugly to degrade them.</p>
            <p className="sws-callout">Do not compare. Do not humiliate. Do not body-shame.</p>
            <p className="sws-callout sws-callout--yellow">Respect women. Value women. Encourage women.</p>
          </div>
          <p className="sws-note">This is not about forcing everyone to have the same opinion about beauty. It is about challenging the use of appearance-based insults to degrade human beings. <strong>You do not have to be a woman to support this cause.</strong></p>
        </div>
      </section>

      {/* 2. The five stages */}
      <section className="section sws-stages-band" aria-labelledby="how">
        <div className="wrap">
          <h2 id="how" className="major">How it works</h2>
          <ol className="sws-stages">
            {stages.map((s, i) => (
              <li key={s.title} className={i === 0 ? 'is-done' : undefined}>
                <span className="sws-stages__n" aria-hidden="true">{i === 0 ? '✓' : i + 1}</span>
                <strong>{s.title}</strong>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3 and 4. The pledge form and confirmation */}
      <section className="section" aria-labelledby="declare-title" id="declare">
        <div className="wrap sws-body">
          <div className="sws-declaration">
            <p className="sws-eyebrow">I Stand With NWIU</p>
            <h2 id="declare-title" className="major">Make your declaration</h2>
            <p className="lead">Global Public Declaration of Support<br />No Woman Is Ugly Movement</p>
            <ul className="sws-declaration__list">
              <li>Your name, email, country and the declaration tick are required.</li>
              <li>Your email is never shown publicly.</li>
              <li>Your name is shown publicly only if you give permission.</li>
              <li>You are never added to a mailing list unless you ask.</li>
            </ul>
          </div>

          <div className="sws-form">
            <PledgeForm
              tone="light"
              hideCount
              onCount={refresh}
              success={({ name, emailSent, email }) => (
                <div className="sws-thanks">
                  <h3 className="secondary">Thank you for standing with us{name ? `, ${name}` : ''}!</h3>
                  <p><strong>Your voice matters.</strong></p>
                  <p>You have joined people across different countries, cultures, races, ages and backgrounds who believe that women and girls deserve dignity, respect and acceptance.</p>
                  <p>By making this declaration, you have helped amplify an important message:</p>
                  <p className="sws-thanks__slogan">Stop calling women ugly. Start showing respect.</p>
                  <p>Your support is part of a growing global movement challenging appearance-based insults, body shaming and beauty discrimination.</p>
                  {emailSent && <p>We have sent a confirmation to {email}.</p>}
                  <p><strong>But don’t let your voice stop here.</strong> Invite your friends, family, colleagues and community to stand with us.</p>
                  <ShareBar />
                  <ShareMessage />
                  <p className="sws-thanks__sign">One voice. One commitment. One movement.<br />No Woman Is Ugly Movement · Compliment, Don’t Compare.</p>
                </div>
              )}
            />
          </div>
        </div>
      </section>

      {/* 6. Public supporters, with permission only */}
      {supporters.length > 0 && (
        <section className="section sws-wall-band" aria-labelledby="wall">
          <div className="wrap">
            <h2 id="wall" className="major">Standing with us</h2>
            <p className="muted">Supporters who chose to show their name.</p>
            <ul className="sws-wall">
              {supporters.map((s, i) => (
                <li key={`${s.name}-${s.createdAt}-${i}`}>
                  <strong>{s.name}</strong>
                  {s.orgName && <span>{participationLabel[s.participation] ?? ''}: {s.orgName}</span>}
                  {s.country && <span className="muted">{s.country}</span>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 5. Share */}
      <section className="section sws-spread" aria-labelledby="share">
        <div className="wrap">
          <h2 id="share" className="major">Make your voice count</h2>
          <p className="lead">Share this campaign and encourage others to make the declaration.</p>
          <ShareBar />
        </div>
      </section>

      <section className="band-dark on-dark sws-close" aria-label="Campaign message">
        <div className="wrap">
          <p className="sws-close__big">I stand with No Woman Is Ugly.</p>
          <p className="sws-close__line">I will not use beauty as a weapon against women.</p>
          <p className="sws-close__line sws-close__line--yellow">Compliment, Don’t Compare.</p>
          <p className="sws-close__small">One voice. One commitment. One movement.</p>
          <p className="sws-more">
            <Link className="text-link" to="/share-your-story">Share your story <span aria-hidden="true">→</span></Link>
            <Link className="text-link" to="/get-involved">More ways to get involved <span aria-hidden="true">→</span></Link>
          </p>
        </div>
      </section>
    </>
  );
}
