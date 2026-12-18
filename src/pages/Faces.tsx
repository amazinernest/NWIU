import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Loading, LoadError, PageHeader, ShareLinks } from '../components/Bits';
import { FirstFaces, StoryCard, StoryMosaic } from '../components/Stories';
import { data } from '../lib/data';
import { formatDate, useAsync } from '../lib/hooks';
import { storyThemes, type StoryTheme } from '../content/site';
import { NotFound } from './NotFound';

export function BeautifulFaces() {
  const [params, setParams] = useSearchParams();
  const theme = params.get('theme') as StoryTheme | null;
  const { data: stories, loading, error, reload } = useAsync(() => data.publishedStories());
  const filtered = stories?.filter((s) => !theme || s.themes.includes(theme)) ?? [];
  return (
    <>
      <Seo title="Beautiful Faces" description="First-person stories from women about appearance, identity, confidence and belonging. Every story is approved by its author before it is published." />
      <PageHeader title="Beautiful Faces" standfirst={<span className="italic-serif" style={{ fontSize: 'var(--fs-secondary)', color: 'var(--ink)', lineHeight: 1.15, display: 'block' }}>Every face has a story. Every woman has a journey.</span>}>
        <div className="actions"><Link to="/share-your-story" className="btn btn--primary">Share Your Story</Link></div>
      </PageHeader>
      <section className="section--tight" aria-label="Stories">
        <div className="wrap">
          {stories && stories.length > 0 && (
            <div className="filter" role="group" aria-label="Filter stories by theme">
              <button type="button" className="filter__btn" aria-pressed={!theme} onClick={() => setParams({})}>All stories</button>
              {storyThemes.map((t) => (
                <button key={t} type="button" className="filter__btn" aria-pressed={theme === t} onClick={() => setParams({ theme: t })}>{t}</button>
              ))}
            </div>
          )}
          {loading ? <Loading label="Loading stories" /> : error ? <LoadError onRetry={reload} /> : !stories?.length ? (
            <FirstFaces headingLevel={2} />
          ) : filtered.length ? (
            <>
              <p className="visually-hidden" role="status">{filtered.length} {filtered.length === 1 ? 'story' : 'stories'}{theme ? ` about ${theme.toLowerCase()}` : ''}</p>
              <StoryMosaic stories={filtered} />
            </>
          ) : (
            <div className="empty">
              <h2>No stories about {theme?.toLowerCase()} yet.</h2>
              <p>If this theme is part of your story, you could be the first to write about it.</p>
              <div className="actions"><Link to="/share-your-story" className="btn btn--primary">Share Your Story</Link><button className="text-link" style={{ background: 'none', border: 0 }} onClick={() => setParams({})}>Show all stories</button></div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function StoryPage() {
  const { slug = '' } = useParams();
  const { data: story, loading } = useAsync(() => data.story(slug), [slug]);
  const { data: all } = useAsync(() => data.publishedStories());
  if (loading) return <div className="wrap section"><Loading label="Loading her story" /></div>;
  if (!story) return <NotFound />;
  const related = (all ?? []).filter((s) => s.id !== story.id && s.themes.some((t) => story.themes.includes(t))).slice(0, 3);
  const paras = story.body.split(/\n\n+/);
  return (
    <>
      <Seo title={`${story.title}, ${story.displayName}`} description={story.intro} type="article" />
      <article>
        <header className="page-header band-surface">
          <div className="wrap split">
            <div>
              <nav aria-label="Breadcrumb" className="crumb"><Link to="/beautiful-faces" className="crumb__link"><span aria-hidden="true">←</span> Beautiful Faces</Link></nav>
              <h1 id="page-title" tabIndex={-1} className="major">{story.title}</h1>
              <p className="lead" style={{ marginTop: 16 }}>{story.displayName}{story.country ? `, ${story.country}` : ''}</p>
              <p className="small muted">Published {formatDate(story.publishedAt)}. {story.themes.join(', ')}.</p>
            </div>
            {story.publishPhoto && story.photoUrl ? (
              <img src={story.photoUrl} alt={story.photoAlt ?? `${story.displayName}`} width={900} height={1125} style={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'cover' }} />
            ) : <p className="pull" style={{ alignSelf: 'end' }}>{story.intro}</p>}
          </div>
        </header>
        <div className="wrap section--tight">
          <div className="article-body">
            {paras.map((p, i) => <p key={i} className={i === 0 ? 'dropcap' : undefined}>{p}</p>)}
            <p className="small muted" style={{ marginTop: 40 }}>This story is published with the author’s permission. If you wrote it and want it changed or removed, <Link to="/contact?topic=removal">tell us here</Link>.</p>
            <ShareLinks title={story.title} path={`/beautiful-faces/${story.slug}`} />
          </div>
        </div>
      </article>
      {related.length > 0 && (
        <section className="section band-surface" aria-labelledby="related">
          <div className="wrap">
            <h2 id="related" className="secondary" style={{ marginBottom: 32 }}>More stories like this</h2>
            <div className="related-grid">{related.map((s) => <StoryCard key={s.id} story={s} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
