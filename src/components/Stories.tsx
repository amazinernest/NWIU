import { Link } from 'react-router-dom';
import type { Story } from '../lib/data';
import { Photo } from './Photo';
import { media } from '../content/media';

export function StoryCard({ story, size = 'm' }: { story: Story; size?: 'l' | 'm' | 's' }) {
  const showPhoto = story.publishPhoto && story.photoUrl;
  return (
    <article className={`story-card story-card--${size}`}>
      <div className="story-card__media">
        {showPhoto ? (
          <img src={story.photoUrl} alt={story.photoAlt ?? ''} width={800} height={1000} loading="lazy" decoding="async" />
        ) : (
          <div className="story-card__initial" aria-hidden="true">{story.displayName.slice(0, 1)}</div>
        )}
      </div>
      <div className="story-card__body">
        <h3 className="story-card__title">
          <Link to={`/beautiful-faces/${story.slug}`} className="story-card__link">{story.title}</Link>
        </h3>
        <p className="story-card__who">{story.displayName}{story.country ? `, ${story.country}` : ''}</p>
        <p className="story-card__intro">{story.intro}</p>
        <span className="story-card__more" aria-hidden="true">Read Her Story →</span>
      </div>
    </article>
  );
}

const sizes: ('l' | 'm' | 's')[] = ['l', 'm', 's', 'm', 's', 'l', 's', 'm'];

export function StoryMosaic({ stories }: { stories: Story[] }) {
  return (
    <ul className="mosaic" role="list">
      {stories.map((s, i) => (
        <li key={s.id} className={`mosaic__item mosaic__item--${sizes[i % sizes.length]}`}>
          <StoryCard story={s} size={sizes[i % sizes.length]} />
        </li>
      ))}
    </ul>
  );
}

/** What the collection shows before any story has been approved. */
export function FirstFaces({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <div className="first-faces">
      <div className="first-faces__photos">
        <Photo slot="facesA" hideCredit className="first-faces__a" sizes="(min-width: 1024px) 30vw, 50vw" />
        <Photo slot="facesB" hideCredit className="first-faces__b" sizes="(min-width: 1024px) 22vw, 50vw" />
        <Photo slot="facesC" hideCredit className="first-faces__c" sizes="(min-width: 1024px) 26vw, 50vw" />
        <Photo slot="facesD" hideCredit className="first-faces__d" sizes="(min-width: 1024px) 30vw, 50vw" />
      </div>
      <div className="first-faces__invite">
        <H className="secondary">The first faces in this collection have not been chosen yet. One of them could be yours.</H>
        <p>
          We are gathering the first stories now. Every story is read by a person before anything is published,
          and nothing goes online without your permission. Your email address always stays private.
        </p>
        <div className="actions">
          <Link to="/share-your-story" className="btn btn--primary">Share Your Story</Link>
          <Link to="/share-your-story/guidelines" className="text-link">How we look after your story <span className="arrow" aria-hidden="true">→</span></Link>
        </div>
        <p className="small muted first-faces__note">
          These are illustrative photographs; the women in them are not contributors. As stories are approved, their authors’ own portraits take their place.
          {' '}{[media.facesA, media.facesB, media.facesC, media.facesD].map((m) => m.credit?.replace(/^Photo:? ?/, '').replace(/^via /, '')).join('; ')}.
        </p>
      </div>
    </div>
  );
}
