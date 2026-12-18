import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Strike } from '../components/Strike';
import { Photo } from '../components/Photo';
import { ComplimentSwitch } from '../components/Compliment';
import { PledgeForm } from '../components/PledgeForm';
import { Newsletter } from '../components/Newsletter';
import { FirstFaces, StoryMosaic } from '../components/Stories';
import { Loading, LoadError } from '../components/Bits';
import { data } from '../lib/data';
import { useAsync, formatDate, readingTime } from '../lib/hooks';
import { site, storyThemes } from '../content/site';
import { heroFaces } from '../content/media';
import { Fragment, type CSSProperties } from 'react';

export const values = [
  { term: 'Our vision', text: 'A world in which no woman or girl is judged, excluded or ranked by how she looks.' },
  { term: 'Our mission', text: 'To challenge appearance-based stereotypes and bullying through campaigns, education, storytelling and community action, starting with the words people use every day.' },
  { term: 'What we hold to', text: 'Dignity for every woman. Respect for difference. Kindness in speech. Honesty in everything we publish, including what we have not done yet.' },
];

export const involvement = [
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

/** A small rounded photo set inside the headline, between words. Decorative: the faces appear again, described, below. */
function Inline({ src, tilt }: { src: string; tilt: number }) {
  return <span className="inline-pic" style={{ '--tilt': `${tilt}deg` } as CSSProperties} aria-hidden="true"><img src={src} alt="" width={160} height={200} /></span>;
}

function Hero() {
  const [f0, , f2, , f4] = heroFaces;
  return (
    <section className="hero" aria-labelledby="page-title">
      <div className="hero__block">
        <div className="wrap hero__inner">
          <h1 id="page-title" className="hero__title" tabIndex={-1}>
            <span className="hero__line">No <Inline src={f0.src} tilt={-6} /> Woman</span>{' '}
            <span className="hero__line">Is <Inline src={f2.src} tilt={5} /> <Strike>Ugly</Strike> <Inline src={f4.src} tilt={-4} /></span>
          </h1>
          <p className="hero__script">Every woman is beautiful.</p>
          <ul className="hero__fan" role="list">
            {heroFaces.map((f, i) => (
              <li key={f.word} className="hero__card" style={{ '--i': i } as CSSProperties}>
                <div className="hero__frame">
                  <img src={f.src} alt={f.alt} width={560} height={700} fetchPriority={i < 3 ? 'high' : 'auto'} decoding="async" />
                </div>
                <p className="hero__word">{f.word}</p>
              </li>
            ))}
          </ul>
          <div className="hero__copy">
            <p className="hero__campaign">Compliment, Don’t Compare.</p>
            <p className="hero__para">A movement challenging appearance-based stereotypes and creating a world where every woman and girl is valued for who she is.</p>
            <div className="actions hero__actions">
              <Link to="/campaigns/pledge" className="btn btn--primary">Join the Movement</Link>
              <Link to="/share-your-story" className="btn btn--quiet">Share Your Story</Link>
            </div>
          </div>
          <p className="hero__credit">Illustrative photographs via Pexels: {heroFaces.map((f) => f.credit).join(', ')}.</p>
        </div>
      </div>
    </section>
  );
}

function Why() {
  return (
    <section className="why section" aria-labelledby="why-title">
      <div className="wrap why__grid">
        <h2 id="why-title" className="why__q major">When did appearance become a measure of human worth?</h2>
        <div className="why__photo"><Photo slot="why" sizes="(min-width: 1024px) 28vw, 80vw" /></div>
        <div className="why__copy prose">
          <p className="lead">A word spoken casually can stay with someone for years. A comparison made in childhood can shape how a girl sees herself. A narrow definition of beauty can leave millions of women questioning whether they belong.</p>
          <p>The No Woman Is Ugly Movement exists to challenge these attitudes and encourage a culture in which every woman and girl is treated with dignity.</p>
          <Link to="/our-movement" className="text-link">Discover Our Movement <span className="arrow" aria-hidden="true">→</span></Link>
        </div>
        <dl className="why__values">
          {values.map((v) => (
            <div key={v.term} className="why__value">
              <dt className="italic-serif">{v.term}</dt>
              <dd>{v.text}</dd>
            </div>
          ))}
        </dl>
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
          <h3 className="compare__pledge-h">Make the pledge</h3>
          <PledgeForm tone="dark" />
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
  const { data: s } = useAsync(() => data.settings());
  const { data: releases } = useAsync(() => data.releases());
  if (!s?.musicPublished || !releases?.length) return null; // hidden until genuine media exists
  const r = releases[0];
  return (
    <section className="music-home section band-surface" aria-labelledby="music-title">
      <div className="wrap music-home__grid">
        <div>
          <h2 id="music-title" className="major">The Sound of the Movement</h2>
          <p className="lead">Music gives the message another voice.</p>
        </div>
        <div>
          <h3 className="secondary">{r.title}</h3>
          <p className="muted">{r.kind}{r.releasedOn ? `, released ${formatDate(r.releasedOn)}` : ''}</p>
          <Link to="/music" className="text-link">Listen <span className="arrow" aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  );
}

function SupportSection() {
  return (
    <section className="support-home" aria-labelledby="support-title">
      <div className="support-home__photo"><Photo slot="support" tone="dark" sizes="100vw" /></div>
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
      <Why />
      <Faces />
      <Compare />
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
