import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Loading, LoadError, PageHeader } from '../components/Bits';
import { Photo } from '../components/Photo';
import { Strike } from '../components/Strike';
import { SmartForm } from '../components/SmartForm';
import { data, type ResourceAudience } from '../lib/data';
import { useAsync } from '../lib/hooks';
import { useState } from 'react';

const audiences: { id: string; who: ResourceAudience; lead: string; offer: string[] }[] = [
  { id: 'schools', who: 'Schools', lead: 'For heads, pastoral leads and governors who want appearance-based bullying taken as seriously as any other kind.', offer: ['Assemblies and classroom sessions delivered with your staff', 'A policy checklist covering remarks about appearance, skin colour, size and disability', 'Support to involve parents'] },
  { id: 'teachers', who: 'Teachers', lead: 'For anyone who has heard a pupil called ugly and wanted a better answer than “that’s not kind”.', offer: ['Lesson plans for ages 9 to 13', 'Conversation guides for when it happens in your classroom', 'Activities that build empathy rather than lecture'] },
  { id: 'parents', who: 'Parents and carers', lead: 'For the evening she comes home quiet, or asks whether she is pretty enough.', offer: ['What to say, and what not to say, in that moment', 'How to notice comparison in family conversation', 'When and how to raise it with a school'] },
  { id: 'young-people', who: 'Young people', lead: 'For anyone who has been judged by how they look, or has done the judging and wants to stop.', offer: ['Activities about identity and confidence', 'Ways to respond when friends compare or criticise', 'A route to share experiences safely, with guardian consent'] },
  { id: 'youth-organisations', who: 'Youth organisations', lead: 'For clubs, faith groups, scouting and guiding, and community programmes.', offer: ['A 90-minute workshop outline for leaders', 'Compliment, Don’t Compare activity cards', 'Training for volunteers who run sessions'] },
];

export function Education() {
  return (
    <>
      <Seo title="Education" description="The No Woman Is Ugly education programme for schools, teachers, parents and carers, young people and youth organisations." />
      <PageHeader title={<>The Day We Stop Saying “<Strike variant="b">Ugly</Strike>”</>}
        standfirst="The words children hear today can influence how they see themselves tomorrow. Our educational programme aims to help young people develop self-esteem, empathy, positive identity and respect for difference.">
        <nav className="anchor-nav" aria-label="Jump to">
          {audiences.map((a) => <a key={a.id} href={`#${a.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(a.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{a.who}</a>)}
        </nav>
      </PageHeader>
      <section aria-label="Classroom"><div className="wrap"><Photo slot="classroom" sizes="100vw" /></div></section>
      <section className="section--tight" aria-labelledby="feature-h" style={{ paddingTop: 'clamp(2rem, 1rem + 3vw, 4rem)' }}>
        <div className="wrap">
          <Link to="/education/hidden-impact" className="hi-feature">
            <span className="hi-feature__tag">Featured research</span>
            <span id="feature-h" className="hi-feature__title">The Hidden Impact of Appearance-Based Stereotypes and Body Shaming</span>
            <span className="hi-feature__text">What the research says about women and girls, the consequences we do not always see, and what everyone can do about it.</span>
            <span className="hi-feature__go">Read the feature <span aria-hidden="true">→</span></span>
          </Link>
        </div>
      </section>
      <section className="section" aria-labelledby="status-title">
        <div className="wrap split">
          <h2 id="status-title" className="statement statement--xl">Where the programme is now</h2>
          <div className="prose">
            <p className="lead">We are writing the first teaching guides and classroom activities, and looking for schools to shape them with us.</p>
            <p>Anything marked <span className="tag-dev">In development</span> is not ready to download yet. Partner schools receive drafts first and tell us what works with their pupils.</p>
            <div className="actions">
              <Link to="/education/school-partnerships" className="btn btn--primary">Request a School Partnership</Link>
              <Link to="/resources" className="text-link">See all resources <span className="arrow" aria-hidden="true">→</span></Link>
            </div>
          </div>
        </div>
      </section>
      {audiences.map((a, i) => (
        <section key={a.id} id={a.id} className={`audience section--tight ${i % 2 === 0 ? 'band-surface' : ''}`} aria-labelledby={`${a.id}-h`} style={{ paddingBlock: 'clamp(3rem, 2rem + 4vw, 6rem)' }}>
          <div className="wrap split">
            <div>
              <h2 id={`${a.id}-h`} className="secondary">{a.who}</h2>
              <p className="lead muted" style={{ marginTop: 12 }}>{a.lead}</p>
            </div>
            <div>
              <ul className="planned" role="list" style={{ marginTop: 0 }}>
                {a.offer.map((o) => <li key={o}><span>{o}</span></li>)}
              </ul>
              <p className="small" style={{ marginTop: 12 }}><span className="tag-dev">In development</span> Partner schools and groups receive drafts first.</p>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}

export function SchoolPartnerships() {
  return (
    <>
      <Seo title="School Partnerships" description="Request a school partnership with the No Woman Is Ugly Movement: sessions, materials and support for pupils and staff." />
      <PageHeader back={{ to: '/education', label: 'Education' }} title="Bring the programme to your school" standfirst="Tell us about your school and what your pupils need. We will reply to talk it through. Early partner schools help shape the materials before they are published." />
      <section className="section--tight">
        <div className="wrap split">
          <div className="prose small">
            <h2 className="secondary" style={{ marginTop: 0 }}>What a partnership can include</h2>
            <ul>
              <li>An assembly or classroom sessions, delivered with your staff</li>
              <li>Draft lesson plans and activities to trial</li>
              <li>A review of how your anti-bullying policy covers appearance</li>
              <li>A session for parents and carers</li>
            </ul>
            <p>All work with pupils follows our <Link to="/safeguarding">safeguarding approach</Link>. We will never publish pupils’ names, photographs or your school’s details without written consent.</p>
          </div>
          <SmartForm
            kind="school"
            submitLabel="Request a partnership"
            fields={[
              { name: 'role', label: 'Your role', hint: 'For example head teacher, PSHE lead or school counsellor.', half: true },
              { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel', inputMode: 'tel', optional: true, half: true },
              { name: 'school', label: 'School name', autoComplete: 'organization', half: true },
              { name: 'location', label: 'Town or city, and country', half: true },
              { name: 'ages', label: 'Age range of pupils', type: 'select', options: ['Primary (5 to 11)', 'Secondary (11 to 16)', 'Sixth form or college (16 to 19)', 'All-through', 'Other'], half: true },
              { name: 'size', label: 'Approximate number of pupils', optional: true, inputMode: 'numeric', half: true },
              { name: 'needs', label: 'What would help your pupils?', type: 'textarea', maxLength: 3000, hint: 'Tell us what you are seeing and what you would like to happen. Please do not name pupils.' },
            ]}
            success={{ title: 'Thank you. Your request has reached us.', body: <p>We aim to reply within ten working days to arrange a conversation. If it is urgent, write to us at nowomanisugly@gmail.com.</p> }}
          />
        </div>
      </section>
    </>
  );
}

export function Resources() {
  const { data: list, loading, error, reload } = useAsync(() => data.resources());
  const [aud, setAud] = useState<ResourceAudience | 'All'>('All');
  const all: (ResourceAudience | 'All')[] = ['All', 'Schools', 'Teachers', 'Parents and carers', 'Young people', 'Youth organisations'];
  const shown = (list ?? []).filter((r) => aud === 'All' || r.audience.includes(aud));
  return (
    <>
      <Seo title="Resources" description="Teaching guides, classroom activities and guides for parents from the No Woman Is Ugly Movement, including resources still in development." />
      <PageHeader title="Resources" standfirst="Guides, lesson plans and activities. Most are still being written; each one says plainly whether you can use it yet." />
      <section className="section--tight">
        <div className="wrap">
          <div className="filter" role="group" aria-label="Filter by audience">
            {all.map((a) => <button key={a} type="button" className="filter__btn" aria-pressed={aud === a} onClick={() => setAud(a)}>{a === 'All' ? 'Everyone' : a}</button>)}
          </div>
          {loading ? <Loading label="Loading resources" /> : error ? <LoadError onRetry={reload} /> : shown.length === 0 ? (
            <div className="empty"><h2>Nothing for this group yet.</h2><p>We are writing resources for every audience. <Link to="/education/school-partnerships">Partner with us</Link> to help shape them.</p></div>
          ) : (
            <div role="list" aria-live="polite">
              {shown.map((r) => (
                <article key={r.id} className="row-item" role="listitem">
                  <h3>{r.title}</h3>
                  <div>
                    <p>{r.description}</p>
                    <p className="small muted" style={{ marginTop: 8 }}>{r.format}. For {r.audience.join(', ').toLowerCase()}.</p>
                  </div>
                  <div>
                    {r.inDevelopment || !r.fileUrl ? <span className="tag-dev">In development</span> : <a className="btn btn--quiet btn--small" href={r.fileUrl} download>Download<span className="visually-hidden"> {r.title}</span></a>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
