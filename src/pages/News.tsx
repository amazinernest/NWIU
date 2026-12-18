import { Link, useParams } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Loading, LoadError, PageHeader, ShareLinks } from '../components/Bits';
import { data } from '../lib/data';
import { formatDate, readingTime, useAsync } from '../lib/hooks';
import { plannedTopics } from './Home';
import { NotFound } from './NotFound';

export function News() {
  const { data: articles, loading, error, reload } = useAsync(() => data.publishedArticles());
  const [first, ...rest] = articles ?? [];
  return (
    <>
      <Seo title="News and Articles" description="Writing on appearance-based stereotypes, bullying, language and positive identity from the No Woman Is Ugly Movement." />
      <PageHeader title="News and Articles" standfirst="Writing on appearance, language and identity, and news from the movement." />
      <section className="section--tight">
        <div className="wrap">
          {loading ? <Loading label="Loading articles" /> : error ? <LoadError onRetry={reload} /> : first ? (
            <div className="news-home__grid">
              <article className="news-feature">
                {first.imageUrl && <img src={first.imageUrl} alt={first.imageAlt ?? ''} width={1200} height={800} style={{ width: '100%', aspectRatio: '3 / 2', objectFit: 'cover', marginBottom: 24 }} />}
                <p className="news-meta tnum">{formatDate(first.publishedAt)}, {readingTime(first.body)} min read</p>
                <h2 className="secondary"><Link to={`/news/${first.slug}`}>{first.title}</Link></h2>
                <p className="lead">{first.standfirst}</p>
                <p className="small muted" style={{ marginTop: 12 }}>By {first.author}</p>
              </article>
              <ul className="news-list" role="list">
                {rest.map((a) => (
                  <li key={a.id}>
                    <p className="news-meta tnum">{formatDate(a.publishedAt)}, {readingTime(a.body)} min read</p>
                    <h2 className="news-list__title"><Link to={`/news/${a.slug}`}>{a.title}</Link></h2>
                    <p className="small muted">{a.standfirst}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="news-home__planned">
              <h2 className="secondary">Our first articles are on their way.</h2>
              <p className="lead muted" style={{ marginTop: 12 }}>Each one is checked before it is published. These are the subjects we are starting with.</p>
              <ul className="planned" role="list">{plannedTopics.map((t) => <li key={t}><span className="planned__title">{t}</span><span className="small muted">In preparation</span></li>)}</ul>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function ArticlePage() {
  const { slug = '' } = useParams();
  const { data: a, loading } = useAsync(() => data.article(slug), [slug]);
  if (loading) return <div className="wrap section"><Loading label="Loading article" /></div>;
  if (!a) return <NotFound />;
  const blocks = a.body.split(/\n\n+/);
  const jsonLd = { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.standfirst, datePublished: a.publishedAt, author: { '@type': 'Organization', name: a.author }, publisher: { '@type': 'Organization', name: 'No Woman Is Ugly Movement' } };
  return (
    <>
      <Seo title={a.title} description={a.standfirst} type="article" image={a.imageUrl} jsonLd={jsonLd} />
      <article>
        <header className="page-header">
          <div className="wrap article-head">
            <nav aria-label="Breadcrumb" className="crumb"><Link to="/news" className="crumb__link"><span aria-hidden="true">←</span> News and Articles</Link></nav>
            <h1 id="page-title" tabIndex={-1} className="major">{a.title}</h1>
            <p className="lead muted" style={{ marginTop: 16 }}>{a.standfirst}</p>
            <p className="small muted tnum" style={{ marginTop: 16 }}>By {a.author}. {formatDate(a.publishedAt)}. {readingTime(a.body)} min read.</p>
          </div>
        </header>
        {a.imageUrl && <div className="wrap"><img src={a.imageUrl} alt={a.imageAlt ?? ''} width={1600} height={900} style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover' }} /></div>}
        <div className="wrap section--tight">
          <div className="article-body">
            {blocks.map((b, i) => b.startsWith('## ') ? <h2 key={i}>{b.slice(3)}</h2> : <p key={i} className={i === 0 ? 'dropcap' : undefined}>{b}</p>)}
            <ShareLinks title={a.title} path={`/news/${a.slug}`} />
          </div>
        </div>
      </article>
    </>
  );
}
