import { useEffect, useRef, useState } from 'react';

/**
 * BEYOND THE LABEL: the movement's one signature device.
 * A single hand-drawn rose stroke through a word (only ever "ugly"), drawn once
 * when it first comes into view. The word stays real, selectable text; the stroke
 * is decorative and hidden from assistive technology.
 */
export function Strike({ children, variant = 'a' }: { children: string; variant?: 'a' | 'b' }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setDrawn(true); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { setDrawn(true); io.disconnect(); } }),
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Two slightly different gestures so repeated uses never look stamped.
  const d =
    variant === 'a'
      ? 'M3 63 C 38 57, 70 54, 104 50 S 170 42, 205 37 C 222 35, 240 32, 257 27'
      : 'M5 58 C 44 55, 82 49, 118 47 S 186 40, 214 35 C 230 33, 246 30, 256 31';

  return (
    <span ref={ref} className={`strike${drawn ? ' is-drawn' : ''}`}>
      <span className="strike__word">{children}</span>
      <svg className="strike__mark" viewBox="0 0 260 90" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d={d} pathLength={1} />
      </svg>
    </span>
  );
}
