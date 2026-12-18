import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { PageHeader } from '../components/Bits';
import { Photo } from '../components/Photo';
import { Strike } from '../components/Strike';
import { data } from '../lib/data';
import { useAsync } from '../lib/hooks';
import { site } from '../content/site';
import { values } from './Home';

export function About() {
  return (
    <>
      <Seo title="Our Movement" description="Why the No Woman Is Ugly Movement exists, who it is for and what it is building." />
      <PageHeader
        title="A woman’s appearance should never decide her worth."
        standfirst="No Woman Is Ugly is a social-impact movement challenging appearance-based stereotypes, bullying, body shaming and the narrow beauty standards that follow women and girls from the playground to the workplace."
      />
      <section className="section--tight" aria-label="Opening">
        <div className="wrap split">
          <Photo slot="why" sizes="(min-width: 1024px) 40vw, 100vw" />
          <div className="prose">
            <p className="lead">The movement began with a simple refusal: to accept that any woman should be called ugly, and that the word should ever be used to decide who belongs.</p>
            <p>Appearance-based remarks are often made in passing and forgotten by the person who made them. The woman who heard them often remembers for decades. They shape whether a girl puts her hand up in class, whether a young woman applies for the job, whether an older woman feels she still has a place in the room.</p>
            <p>We work on the everyday language that carries those judgements. We celebrate women of every age, ethnicity, culture, skin colour, body shape, physical ability, background and life experience, for who they are and what they contribute.</p>
          </div>
        </div>
      </section>
      <section className="section band-surface" aria-labelledby="who-title">
        <div className="wrap split split--even">
          <h2 id="who-title" className="statement statement--xl">Who this movement is for</h2>
          <dl className="def-list">
            <div><dt>Women and girls</dt><dd>Anyone who has been measured by her looks and found wanting by someone else’s standard.</dd></div>
            <div><dt>Families</dt><dd>Parents, carers, aunts, uncles and grandparents whose words shape how children see themselves.</dd></div>
            <div><dt>Schools and youth groups</dt><dd>Teachers and leaders who want practical ways to deal with appearance-based bullying.</dd></div>
            <div><dt>Workplaces and media</dt><dd>Employers, editors and creators who decide whose faces are seen and how they are described.</dd></div>
          </dl>
        </div>
      </section>
      <section className="section" aria-labelledby="next-title">
        <div className="wrap">
          <h2 id="next-title" className="major">What we are building</h2>
          <p className="lead muted" style={{ maxWidth: '58ch', marginTop: 16 }}>The movement is at its beginning. These are the areas we are setting up first, and the ones we will grow into.</p>
          <ul className="planned" role="list">
            {[
              ['Campaigns', 'Compliment, Don’t Compare and Stop the Stereotype', '/campaigns'],
              ['Women’s storytelling', 'Beautiful Faces, a moderated collection of first-person stories', '/beautiful-faces'],
              ['Education', 'Programmes and resources for schools, teachers, parents and young people', '/education'],
              ['Community', 'Volunteers, ambassadors and partners in cities and online', '/get-involved'],
              ['Music and creative work', 'An anthem and creative projects that carry the message', '/music'],
              ['Events, research and publications', 'Talks, conferences and writing on appearance-based discrimination', '/events'],
            ].map(([t, d, to]) => (
              <li key={t}><Link to={to} className="planned__title">{t}</Link><span className="small muted">{d}</span></li>
            ))}
          </ul>
          <div className="actions">
            <Link to="/our-movement/vision-and-mission" className="btn btn--quiet">Read our vision and mission</Link>
            <Link to="/our-movement/convener" className="text-link">Meet the Convener <span className="arrow" aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}

export function VisionMission() {
  return (
    <>
      <Seo title="Vision and Mission" description="The vision, mission and principles of the No Woman Is Ugly Movement." />
      <PageHeader back={{ to: '/our-movement', label: 'Our Movement' }} title="Vision and Mission" tone="dark"
        standfirst={<>Three commitments, written so that anyone can hold us to them.</>} />
      <section className="section" aria-label="Vision, mission and principles">
        <div className="wrap">
          <dl className="def-list">
            {values.map((v) => <div key={v.term}><dt>{v.term}</dt><dd className="lead">{v.text}</dd></div>)}
          </dl>
        </div>
      </section>
      <section className="section band-surface" aria-labelledby="principles-title">
        <div className="wrap split">
          <h2 id="principles-title" className="statement statement--xl">How we work</h2>
          <div className="prose">
            <h3>We do not rank women</h3>
            <p>Not in our language, our photography or our campaigns. There are no before-and-after pictures here and there never will be.</p>
            <h3>We tell the truth about where we are</h3>
            <p>We publish only stories that have been approved by the women who wrote them, and figures we can stand behind. Where something is still being built, we say so.</p>
            <h3>We protect the people who trust us</h3>
            <p>Contributors’ email addresses stay private. Stories can be withdrawn. Work with young people follows our <Link to="/safeguarding">safeguarding approach</Link>.</p>
            <h3>We change words, not just minds</h3>
            <p>Most of the harm we work against is spoken. So most of our work is about what people say: in homes, classrooms, offices and online.</p>
          </div>
        </div>
      </section>
      <section className="section" aria-labelledby="vm-strike">
        <div className="wrap">
          <h2 id="vm-strike" className="display" style={{ color: 'var(--plum)' }}>No woman is <Strike>ugly</Strike>.</h2>
          <div className="actions"><Link to="/campaigns/pledge" className="btn btn--primary">Join the Movement</Link></div>
        </div>
      </section>
    </>
  );
}

export function Convener() {
  const { data: s } = useAsync(() => data.settings());
  const published = !!s?.convenerPublished;
  return (
    <>
      <Seo title="Meet the Convener" description={`${site.convener.name}, ${site.convener.role}.`} />
      <PageHeader back={{ to: '/our-movement', label: 'Our Movement' }} title="Meet the Convener" />
      <section className="section--tight" aria-label={site.convener.name}>
        <div className="wrap convener__grid">
          <div className="convener__photo"><Photo slot="convener" sizes="(min-width: 1024px) 34vw, 100vw" /></div>
          <div className="convener__text">
            <p className="secondary" style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>{site.convener.name}</p>
            <p className="muted">{site.convener.role}</p>
            {published ? (
              <>
                {s?.convenerMessage && <blockquote className="convener__quote"><p>{s.convenerMessage}</p></blockquote>}
                <div className="prose">{(s?.convenerBio ?? '').split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)}</div>
              </>
            ) : (
              <div className="prose" style={{ marginTop: 24 }}>
                <p>Olusola Esan convenes the No Woman Is Ugly Movement. Her biography and a personal message about why she started the movement will appear here once she has approved them.</p>
                <p>To contact the Convener about the movement, speaking or partnerships, write to <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
