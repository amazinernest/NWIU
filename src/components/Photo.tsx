import type { CSSProperties } from 'react';
import { media, type MediaKey } from '../content/media';

type Props = { slot: MediaKey; className?: string; eager?: boolean; tone?: 'light' | 'dark'; sizes?: string; hideCredit?: boolean };

/**
 * Art-directed photograph. Width and aspect-ratio are always set, so nothing
 * shifts while images load. Until an approved image is supplied, the slot shows
 * its brief as a captioned frame rather than a stand-in stock picture.
 */
export function Photo({ slot, className = '', eager = false, tone = 'light', sizes = '100vw', hideCredit = false }: Props) {
  const m = media[slot];
  const style = { '--ratio': m.ratio, '--ratio-m': m.mobileRatio ?? m.ratio } as CSSProperties;

  if (m.src) {
    return (
      <figure className={`photo ${className}`} style={style}>
        <img
          src={m.src}
          srcSet={srcSetFor(m.src)}
          alt={m.alt}
          width={m.width}
          height={Math.round(m.width / ratioNumber(m.ratio))}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={eager ? 'high' : 'auto'}
          sizes={sizes}
          style={{ objectPosition: m.focal }}
        />
        {!hideCredit && (m.credit || m.concept || m.illustrative) && (
          <figcaption className="photo__credit">
            {m.concept ? 'Concept image, not a movement member. ' : m.illustrative ? 'Illustrative photograph. ' : ''}
            {m.credit}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <div className={`photo photo--slot photo--${tone} ${className}`} style={style} role="img" aria-label={m.alt}>
      <p className="photo__brief" aria-hidden="true">
        <span className="photo__brief-label">Photograph to come</span>
        <span>{m.brief}</span>
      </p>
    </div>
  );
}

function ratioNumber(r: string) {
  const [a, b] = r.split('/').map((x) => parseFloat(x));
  return a && b ? a / b : 1;
}

/** Pexels images can be requested at any width: offer the browser a few sizes. */
export function srcSetFor(src: string) {
  if (!src.startsWith('https://images.pexels.com/')) return undefined;
  return [480, 800, 1200, 1800].map((w) => `${src.replace(/([?&])w=\d+/, `$1w=${w}`)} ${w}w`).join(', ');
}
