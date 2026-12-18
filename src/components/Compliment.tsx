import { useRef, useState, type KeyboardEvent } from 'react';
import { compliments } from '../content/site';

/** Instead-of / try-saying pairs. Moved through by hand only: no autoplay. */
export function ComplimentSwitch() {
  const [i, setI] = useState(0);
  const region = useRef<HTMLDivElement>(null);
  const n = compliments.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  };
  const c = compliments[i];
  return (
    <div className="cswitch" role="group" aria-roledescription="carousel" aria-label="Comparisons and better things to say" onKeyDown={onKey}>
      <div className="cswitch__pair" ref={region} aria-live="polite" aria-atomic="true" key={i}>
        <p className="cswitch__label">Instead of saying</p>
        <p className="cswitch__instead">“{c.instead}”</p>
        <p className="cswitch__label">Try saying</p>
        <p className="cswitch__try">“{c.try}”</p>
        <p className="cswitch__why">{c.why}</p>
      </div>
      <div className="cswitch__controls">
        <button type="button" className="cswitch__btn" onClick={() => go(-1)} aria-label="Previous example">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </button>
        <p className="cswitch__count tnum" aria-hidden="true">{i + 1} of {n}</p>
        <button type="button" className="cswitch__btn" onClick={() => go(1)} aria-label="Next example">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </button>
        <span className="visually-hidden">Example {i + 1} of {n}. Use the left and right arrow keys to move between examples.</span>
      </div>
    </div>
  );
}
