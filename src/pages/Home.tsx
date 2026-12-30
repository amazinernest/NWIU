import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Strike } from '../components/Strike';
import { Photo, srcSetFor } from '../components/Photo';
import { ComplimentSwitch } from '../components/Compliment';
import { Newsletter } from '../components/Newsletter';
import { FirstFaces, StoryMosaic } from '../components/Stories';
import { Loading, LoadError } from '../components/Bits';
import { data } from '../lib/data';
import { useAsync, formatDate, readingTime } from '../lib/hooks';
import { site, storyThemes, pledgeText } from '../content/site';
import { Release } from './Music';
import { FacesHomeBand } from './FacesMovement';
import { heroFaces } from '../content/media';
import { Fragment, useEffect, useState, type CSSProperties } from 'react';

export const values = [
  { term: 'Our vision', text: 'A world in which no woman or girl is judged, excluded or ranked by how she looks.' },
  { term: 'Our mission', text: 'To challenge appearance-based stereotypes and bullying through campaigns, education, storytelling and community action, starting with the words people use every day.' },
  { term: 'What we hold to', text: 'Dignity for every woman. Respect for difference. Kindness in speech. Honesty in everything we publish, including what we have not done yet.' },
];

export const involvement = [
  { title: 'Rise, Recover & Thrive', to: '/get-involved/rise-recover-thrive', text: 'Our support programme for women and girls affected by appearance-based bullying. Donate, apply, partner or mentor.' },
  { title: 'Become a Volunteer', to: '/get-involved/volunteer', text: 'Help at events, in schools or online. Tell us the hours you have and the skills you would like to use.' },
  { title: 'Become an Ambassador', to: '/get-involved/ambassador', text: 'Carry the message in your school, workplace, faith community or city, with our materials and support.' },
  { title: 'Become a Partner', to: '/get-involved/partner', text: 'Organisations, schools, brands and media who want to work with us on campaigns or programmes.' },
  { title: 'Bring the Programme to Your School', to: '/education/school-partnerships', text: 'Request sessions, materials or a conversation about what would help your pupils.' },
  { title: 'Share Your Story', to: '/share-your-story', text: 'Write about a moment that changed how you saw yourself, or how you see other women.' },
  { title: 'Support Our Work', to: '/support-us', text: 'Fund the resources, programmes and campaigns that are still being built.' },
];

export const plannedTopics = [
  'Why appearance-based stereotypes matter',
  'The language we use around young girls',
  'Understanding appearance-based bullying',
  'Celebrating women beyond physical appearance',
  'Helping young people develop a positive identity',
];

const pillars = [
  { title: 'Self-Worth', text: 'Every woman deserves to know her value.', icon: 'gem' },
  { title: 'Respect', text: 'Replace judgement with kindness.', icon: 'hands' },
  { title: 'Inclusion', text: 'Celebrate every woman and girl.', icon: 'people' },
  { title: 'Empowerment', text: 'Build confidence, achieve more.', icon: 'heart' },
  { title: 'A Fairer World', text: 'Together for a more respectful society.', icon: 'globe' },
] as const;

function PillarIcon({ name }: { name: (typeof pillars)[number]['icon'] }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      {name === 'gem' && <><path {...p} d="M9 6h14l5 7-12 13L4 13z" /><path {...p} d="M4 13h24M12 6l-2 7 6 13 6-13-2-7" /></>}
      {name === 'hands' && <><path {...p} d="M3 14l5-5 6 3 4-3 6 1 5 5" /><path {...p} d="M8 9l-3 9 7 6c1 1 3 1 4 0l8-7" /><path {...p} d="M14 12l-3 3c-1 1 0 3 2 2l4-3 5 4" /></>}
      {name === 'people' && <><circle {...p} cx="16" cy="10" r="4" /><circle {...p} cx="7" cy="13" r="3" /><circle {...p} cx="25" cy="13" r="3" /><path {...p} d="M9 26c0-4 3-8 7-8s7 4 7 8M2 25c0-3 2-6 5-6M30 25c0-3-2-6-5-6" /></>}
      {name === 'heart' && <path {...p} d="M16 27S4 19.5 4 11.5A6 6 0 0 1 16 9a6 6 0 0 1 12 2.5C28 19.5 16 27 16 27z" />}
      {name === 'globe' && <><circle {...p} cx="16" cy="16" r="12" /><path {...p} d="M4 16h24M16 4c4 3.5 5 8 5 12s-1 8.5-5 12c-4-3.5-5-8-5-12s1-8.5 5-12z" /></>}
    </svg>
  );
}

function Hero() {
  return (
    <section className="opening" aria-labelledby="page-title">
      <div className="opening__band">
        <div className="wrap opening__grid">
          <div className="opening__text">
            <p className="opening__eyebrow">A global movement</p>
            <h1 id="page-title" className="opening__title" tabIndex={-1}>No Woman Is Ugly</h1>
            <p className="opening__script">All Women Are Beautiful.</p>
            <p className="opening__lead">A world where every woman is valued, respected and celebrated for who she is, not judged by how she looks.</p>
            <div className="actions">
              <Link to="/get-involved" className="btn btn--primary">Be Part of the Movement</Link>
              <Link to="/share-your-story" className="btn btn--ghost-light btn--on-navy">Share Your Story</Link>
            </div>
          </div>
          <div className="opening__photo"><Photo slot="hero" eager sizes="(min-width: 1024px) 50vw, 100vw" /></div>
        </div>
      </div>
      <div className="wrap">
        <ul className="pillars" role="list" aria-label="What we stand for">
          {pillars.map((x) => (
            <li key={x.title} className="pillar">
              <span className="pillar__icon"><PillarIcon name={x.icon} /></span>
              <span><strong className="pillar__title">{x.title}</strong><span className="pillar__text">{x.text}</span></span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function MoreThan() {
  return (
    <section className="more-than section" aria-labelledby="more-title">
      <div className="wrap">
        <div className="more-than__head">
          <p className="opening__eyebrow opening__eyebrow--red">Beauty has no single definition. Every woman has a place.</p>
          <h2 id="more-title" className="major">We Are More Than Appearance.</h2>
        </div>
        <ul className="hero__fan" role="list">
          {heroFaces.map((f, i) => (
            <li key={f.word} className="hero__card" style={{ '--i': i } as CSSProperties}>
              <div className="hero__frame">
                <img src={f.src} srcSet={srcSetFor(f.src)} sizes="(min-width: 1024px) 16vw, 33vw" alt={f.alt} width={560} height={700} loading="lazy" decoding="async" />
              </div>
              <p className="hero__word">{f.word}</p>
            </li>
          ))}
        </ul>
        <div className="more-than__copy prose">
          <p className="lead">For too long, women and girls have been measured against unrealistic beauty standards, given hurtful labels, and made to question their worth because of how they look.</p>
          <p>We believe every woman deserves to live confidently, freely and without fear of appearance-based judgement. We celebrate every skin tone, every body shape, every age, every culture and every unique expression of womanhood.</p>
          <p className="more-than__punch">We are not here to tell women how to look. We are here to remind the world how to treat them.</p>
          <Link to="/our-movement" className="text-link">Discover Our Movement <span className="arrow" aria-hidden="true">→</span></Link>
        </div>
        <p className="hero__credit">Illustrative photographs via Pexels: {heroFaces.map((f) => f.credit).join(', ')}.</p>
      </div>
    </section>
  );
}

function MissionBand() {
  return (
    <section className="mission-band" aria-labelledby="mission-title">
      <div className="mission-band__mission on-dark">
        <h2 id="mission-title" className="opening__script mission-band__h">Our Mission</h2>
        <p>To end appearance-based judgement, promote positive body image and advance the <strong>dignity, confidence and social inclusion</strong> of all women and girls.</p>
      </div>
      <blockquote className="mission-band__quote">
        <p>Compliment, Don’t Compare.<br />Share Hope, Not Despair.<br />Women Deserve Respect, Not a Beauty Judgement.</p>
      </blockquote>
      <div className="mission-band__join">
        <h2 className="secondary">Join the Movement</h2>
        <p>Whether you are a woman, a man, a student, a parent, an educator or an organisation, there is a place for you.</p>
        <p>Together, we can change the conversation. Together, we can change lives.</p>
        <Link to="/get-involved" className="btn btn--navy">Get Involved</Link>
      </div>
    </section>
  );
}

function Numbers() {
  const { data: st } = useAsync(() => data.publicStats());
  if (!st) return null;
  const items = [
    { n: st.visitors, label: 'Visitors to this site' },
    { n: st.places, label: 'Countries and regions reached' },
    { n: st.pledges, label: 'People who took the pledge' },
    { n: st.stories, label: 'Stories shared' },
    { n: st.plays, label: 'Music plays' },
  ].filter((i) => i.n > 0);
  if (!items.length) return null;
  return (
    <section className="numbers" aria-labelledby="numbers-title">
      <div className="wrap">
        <h2 id="numbers-title" className="numbers__title">The movement in numbers</h2>
        <ul className="numbers__list" role="list">
          {items.map((i) => (
            <li key={i.label} className="numbers__item">
              <span className="numbers__n tnum">{i.n.toLocaleString('en-GB')}</span>
              <span className="numbers__label">{i.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function FitnessTeaser() {
  return (
    <section className="fit-teaser section" aria-labelledby="fit-title">
      <div className="wrap fit-teaser__grid">
        <div className="fit-teaser__photo"><Photo slot="fitness" sizes="(min-width: 1024px) 50vw, 100vw" /></div>
        <div className="fit-teaser__text">
          <p className="opening__eyebrow opening__eyebrow--red">NWIU Fit &amp; Wellness</p>
          <h2 id="fit-title" className="major">Move your body. Celebrate yourself.</h2>
          <p className="lead">Fitness is not about reaching a particular body shape. It is about being healthy, confident, energetic and comfortable in your own body.</p>
          <p>Group fitness sessions, online classes, wellness talks and community events for women and girls of every age, size and ability.</p>
          <div className="actions">
            <Link to="/fit-and-wellness" className="btn btn--primary">Explore Fit &amp; Wellness</Link>
            <Link to="/fit-and-wellness#join" className="text-link">Register your interest <span className="arrow" aria-hidden="true">→</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Faces() {
  const { data: stories, loading, error, reload } = useAsync(() => data.publishedStories());
  return (
    <section className="faces section band-surface" aria-labelledby="faces-title">
      <div className="wrap">
        <div className="faces__head">
          <h2 id="faces-title" className="major">Beautiful Faces</h2>
          <p className="faces__statement italic-serif">Every face has a story.<br />Every woman has a journey.</p>
        </div>
        {loading ? <Loading label="Loading stories" /> : error ? <LoadError onRetry={reload} /> : stories && stories.length > 0 ? (
          <>
            <StoryMosaic stories={stories.slice(0, 5)} />
            <div className="actions faces__actions">
              <Link to="/beautiful-faces" className="btn btn--quiet">Explore Beautiful Faces</Link>
              <Link to="/share-your-story" className="text-link">Share Your Story <span className="arrow" aria-hidden="true">→</span></Link>
            </div>
          </>
        ) : (
          <FirstFaces />
        )}
        <p className="faces__themes">
          Stories will be gathered around{' '}
          {storyThemes.map((t, i) => (
            <Fragment key={t}>
              <Link to={`/beautiful-faces?theme=${encodeURIComponent(t)}`}>{t.toLowerCase()}</Link>
              {i < storyThemes.length - 2 ? ', ' : i === storyThemes.length - 2 ? ' and ' : '.'}
            </Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}

function Compare() {
  return (
    <section className="compare band-dark on-dark" aria-labelledby="compare-title">
      <div className="wrap compare__grid section">
        <h2 id="compare-title" className="compare__title display">Compliment,<br />Don’t Compare.</h2>
        <div className="compare__switch"><ComplimentSwitch /></div>
        <div className="compare__pledge">
          <h3 className="compare__pledge-h">I stand with No Woman Is Ugly</h3>
          <PledgeInvite />
        </div>
      </div>
    </section>
  );
}

function EducationSection() {
  const paths = [
    { who: 'Schools', what: 'Assemblies, lessons and a policy checklist for appearance-based bullying.', to: '/education#schools' },
    { who: 'Teachers', what: 'Lesson plans and conversation guides you can use next week.', to: '/education#teachers' },
    { who: 'Parents and carers', what: 'What to say when she comes home upset about how she looks.', to: '/education#parents' },
    { who: 'Young people', what: 'Activities about identity, confidence and treating others well.', to: '/education#young-people' },
    { who: 'Youth organisations', what: 'Workshop outlines for clubs, faith groups and community programmes.', to: '/education#youth-organisations' },
  ];
  return (
    <section className="edu section" aria-labelledby="edu-title">
      <div className="wrap edu__grid">
        <div className="edu__photo"><Photo slot="classroom" sizes="(min-width: 1024px) 50vw, 100vw" /></div>
        <div className="edu__text">
          <h2 id="edu-title" className="major">The Day We Stop Saying “<Strike variant="b">Ugly</Strike>”</h2>
          <p className="lead">The words children hear today can influence how they see themselves tomorrow.</p>
          <p>Our educational programme aims to help young people develop self-esteem, empathy, positive identity and respect for difference.</p>
          <ul className="ledger" role="list">
            {paths.map((p) => (
              <li key={p.who}>
                <Link to={p.to} className="ledger__row">
                  <span className="ledger__term">{p.who}</span>
                  <span className="ledger__desc">{p.what}</span>
                  <span className="ledger__arrow" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="small muted">Teaching guides and classroom activities are in development. Schools that partner with us early help shape them.</p>
          <div className="actions">
            <Link to="/education" className="btn btn--quiet">Explore the Education Programme</Link>
            <Link to="/education/school-partnerships" className="text-link">Request a School Partnership <span className="arrow" aria-hidden="true">→</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StopStereotype({ asPage = false }: { asPage?: boolean }) {
  const H = asPage ? 'h2' : 'h3';
  return (
    <section className="stereo section band-surface" aria-labelledby="stereo-title">
      <div className="wrap stereo__grid">
        <h2 id="stereo-title" className="stereo__title major">Appearance should never determine a woman’s worth.</h2>
        <div className="stereo__photo"><Photo slot="stereotype" sizes="(min-width: 1024px) 34vw, 100vw" /></div>
        <div className="stereo__aims">
          <div className="stereo__aim stereo__aim--challenge">
            <H className="stereo__word">Challenge</H>
            <p>Speak out against appearance-based bullying, discrimination and stereotypes.</p>
          </div>
          <div className="stereo__aim stereo__aim--educate">
            <H className="stereo__word">Educate</H>
            <p>Encourage constructive conversations in schools, families, workplaces and communities.</p>
          </div>
          <div className="stereo__aim stereo__aim--celebrate">
            <H className="stereo__word">Celebrate</H>
            <p>Recognise women for their ideas, achievements, character, courage and contributions.</p>
          </div>
          {!asPage && <Link to="/campaigns" className="btn btn--quiet stereo__btn">Explore Our Campaigns</Link>}
        </div>
      </div>
    </section>
  );
}

function ConvenerSection() {
  const { data: s } = useAsync(() => data.settings());
  if (!s?.convenerPublished) return null; // unpublished until approved content is provided
  return (
    <section className="convener section" aria-labelledby="conv-title">
      <div className="wrap convener__grid">
        <div className="convener__photo"><Photo slot="convener" sizes="(min-width: 1024px) 34vw, 100vw" /></div>
        <div className="convener__text">
          <h2 id="conv-title" className="major">Meet the Convener</h2>
          <p className="convener__name secondary">{site.convener.name}</p>
          <p className="muted">{site.convener.role}</p>
          {s.convenerMessage && <blockquote className="convener__quote"><p>{s.convenerMessage}</p></blockquote>}
          <Link to="/our-movement/convener" className="text-link">Read his message <span className="arrow" aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  );
}

export function InvolvedList() {
  return (
    <ul className="involve" role="list">
      {involvement.map((x) => (
        <li key={x.to}>
          <Link to={x.to} className="involve__row">
            <span className="involve__title">{x.title}</span>
            <span className="involve__text">{x.text}</span>
            <svg className="involve__arrow" width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M5 14h17M15 7l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Involved() {
  return (
    <section className="involved section" aria-labelledby="inv-title">
      <div className="wrap involved__grid">
        <h2 id="inv-title" className="major involved__title">There is a place for you in this movement.</h2>
        <InvolvedList />
      </div>
    </section>
  );
}

function MusicSection() {
  const { data: releases } = useAsync(() => data.releases());
  const { data: counts } = useAsync(() => data.publicStats());
  if (!releases?.length) return null; // appears once a release is published
  return (
    <section className="music-home section band-surface" aria-labelledby="music-title">
      <div className="wrap">
        <div className="music-home__head">
          <h2 id="music-title" className="major">The Sound of the Movement</h2>
          <Link to="/music" className="text-link">All music <span className="arrow" aria-hidden="true">→</span></Link>
        </div>
        <ul className="releases" role="list" style={{ marginTop: 24 }}><Release r={releases[0]} counts={counts?.music[releases[0].id]} /></ul>
      </div>
    </section>
  );
}

function SupportSection() {
  return (
    <section className="support-home" aria-labelledby="support-title">
      <div className="support-home__photo support-home__photo--banner"><Photo slot="supportUs" tone="dark" sizes="(min-width: 1024px) 50vw, 100vw" /></div>
      <div className="wrap">
        <div className="support-home__panel on-dark">
          <h2 id="support-title" className="secondary support-home__title">Help change how the world sees women and girls.</h2>
          <p>Your support can help develop educational resources, community programmes, storytelling initiatives and campaigns that challenge appearance-based stereotypes.</p>
          <div className="support-home__amounts" role="list" aria-label="Choose an amount">
            {[5, 10, 25, 50].map((a) => (
              <Link role="listitem" key={a} to={`/support-us?amount=${a}`} className="support-home__amount tnum">£{a}</Link>
            ))}
            <Link role="listitem" to="/support-us" className="support-home__amount">Other amount</Link>
          </div>
          <p className="small support-home__note">Online giving opens once our payment account is confirmed. Choosing an amount takes you to the details.</p>
        </div>
      </div>
    </section>
  );
}

function NewsSection() {
  const { data: articles, loading } = useAsync(() => data.publishedArticles());
  return (
    <section className="news-home section" aria-labelledby="news-title">
      <div className="wrap">
        <div className="news-home__head">
          <h2 id="news-title" className="major">News and Stories</h2>
          <Link to="/news" className="text-link">All articles <span className="arrow" aria-hidden="true">→</span></Link>
        </div>
        {loading ? <Loading label="Loading articles" /> : articles && articles.length ? (
          <div className="news-home__grid">
            <article className="news-feature">
              <p className="news-meta tnum">{formatDate(articles[0].publishedAt)}, {readingTime(articles[0].body)} min read</p>
              <h3 className="secondary"><Link to={`/news/${articles[0].slug}`}>{articles[0].title}</Link></h3>
              <p className="lead">{articles[0].standfirst}</p>
              <p className="small muted">By {articles[0].author}</p>
            </article>
            <ul className="news-list" role="list">
              {articles.slice(1, 4).map((a) => (
                <li key={a.id}>
                  <p className="news-meta tnum">{formatDate(a.publishedAt)}</p>
                  <h3 className="news-list__title"><Link to={`/news/${a.slug}`}>{a.title}</Link></h3>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="news-home__planned">
            <p className="lead">Our first articles are being written and checked. These are the subjects we are starting with.</p>
            <ul className="planned" role="list">
              {plannedTopics.map((t) => <li key={t}><span className="planned__title">{t}</span><span className="planned__state small muted">In preparation</span></li>)}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Seo title={site.name} />
      <Hero />
      <MoreThan />
      <MissionBand />
      <Numbers />
      <Faces />
      <FacesHomeBand />
      <Compare />
      <FitnessTeaser />
      <EducationSection />
      <StopStereotype />
      <ConvenerSection />
      <Involved />
      <MusicSection />
      <SupportSection />
      <NewsSection />
      <Newsletter />
    </>
  );
}

/** Homepage invitation to the Global Declaration. All pledges go through the one full form on /stand-with-us. */
function PledgeInvite() {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => { data.pledgeCount().then(setCount).catch(() => setCount(null)); }, []);
  return (
    <div className="pledge-invite">
      <p className="pledge-invite__text">{pledgeText}</p>
      {count !== null && count > 0 && (
        <p className="pledge-invite__count"><span className="tnum">{count.toLocaleString('en-GB')}</span> {count === 1 ? 'person has' : 'people have'} made the declaration</p>
      )}
      <Link to="/stand-with-us#declare" className="btn btn--light">Make your declaration</Link>
      <p className="small pledge-invite__note">It takes about a minute.</p>
    </div>
  );
}
