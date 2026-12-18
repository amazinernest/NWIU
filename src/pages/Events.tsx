import { Link, useParams } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Loading, LoadError, PageHeader, ShareLinks } from '../components/Bits';
import { data } from '../lib/data';
import { formatDate, useAsync } from '../lib/hooks';
import { NotFound } from './NotFound';

const when = (iso: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

export function Events() {
  const { data: events, loading, error, reload } = useAsync(() => data.upcomingEvents());
  return (
    <>
      <Seo title="Events" description="Talks, workshops, school sessions and conferences from the No Woman Is Ugly Movement." />
      <PageHeader title="Events" standfirst="Talks, workshops, campaign days and conferences, in person and online." />
      <section className="section--tight">
        <div className="wrap">
          {loading ? <Loading label="Loading events" /> : error ? <LoadError onRetry={reload} /> : events && events.length ? (
            <ul role="list">
              {events.map((e) => (
                <li key={e.id} className="row-item">
                  <p className="big-num tnum" style={{ fontSize: 'var(--fs-secondary)' }}>
                    {formatDate(e.startsAt, { day: 'numeric', month: 'short' })}
                    <span className="small muted" style={{ display: 'block', fontFamily: 'var(--font-body)' }}>{formatDate(e.startsAt, { year: 'numeric' })}</span>
                  </p>
                  <div>
                    <h2 style={{ fontSize: 'var(--fs-h3)', fontFamily: 'var(--font-display)' }}><Link to={`/events/${e.slug}`}>{e.title}</Link></h2>
                    <p style={{ marginTop: 8 }}>{e.summary}</p>
                    <p className="small muted" style={{ marginTop: 8 }}>{e.online ? 'Online' : `${e.venue}, ${e.city}`}</p>
                  </div>
                  <Link to={`/events/${e.slug}`} className="text-link">Details <span className="arrow" aria-hidden="true">→</span></Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty">
              <h2>No events are scheduled yet.</h2>
              <p>The first talks and campaign days are being planned. If you would like us to speak at your school, organisation or conference, ask us.</p>
              <div className="actions"><Link to="/contact?topic=Speaking or events" className="btn btn--quiet">Invite us to speak</Link><Link to="/get-involved/volunteer" className="text-link">Volunteer at future events <span className="arrow" aria-hidden="true">→</span></Link></div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function EventPage() {
  const { slug = '' } = useParams();
  const { data: e, loading } = useAsync(() => data.event(slug), [slug]);
  if (loading) return <div className="wrap section"><Loading label="Loading event" /></div>;
  if (!e) return <NotFound />;
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Event', name: e.title, description: e.summary, startDate: e.startsAt, endDate: e.endsAt,
    eventAttendanceMode: e.online ? 'https://schema.org/OnlineEventAttendanceMode' : 'https://schema.org/OfflineEventAttendanceMode',
    location: e.online ? { '@type': 'VirtualLocation', url: e.registrationUrl } : { '@type': 'Place', name: e.venue, address: e.city },
    organizer: { '@type': 'Organization', name: 'No Woman Is Ugly Movement' },
  };
  return (
    <>
      <Seo title={e.title} description={e.summary} jsonLd={jsonLd} />
      <PageHeader back={{ to: '/events', label: 'Events' }} title={e.title} standfirst={e.summary} />
      <section className="section--tight">
        <div className="wrap split">
          <dl className="def-list">
            <div><dt>When</dt><dd>{when(e.startsAt)}{e.endsAt ? ` to ${when(e.endsAt)}` : ''}</dd></div>
            <div><dt>Where</dt><dd>{e.online ? 'Online' : `${e.venue}, ${e.city}`}</dd></div>
          </dl>
          <div className="prose">
            {e.body.split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)}
            {e.registrationUrl && <div className="actions"><a href={e.registrationUrl} className="btn btn--primary" target="_blank" rel="noopener noreferrer">Register for this event<span className="visually-hidden"> (opens in a new tab)</span></a></div>}
            <ShareLinks title={e.title} path={`/events/${e.slug}`} />
          </div>
        </div>
      </section>
    </>
  );
}
