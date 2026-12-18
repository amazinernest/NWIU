import { useEffect, useRef, useState } from 'react';

/**
 * Cloudflare Turnstile spam check. Renders nothing until VITE_TURNSTILE_SITE_KEY is set,
 * so forms work during development and in the preview. Set the site key here and the
 * secret key on the submit function at the same time (docs/INTEGRATIONS.md).
 */
const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
type TS = { render: (el: HTMLElement, o: Record<string, unknown>) => string; remove: (id: string) => void };
declare global { interface Window { turnstile?: TS } }

let loading: Promise<void> | null = null;
function load() {
  if (window.turnstile) return Promise.resolve();
  loading ??= new Promise<void>((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true; s.onload = () => res(); s.onerror = () => rej();
    document.head.appendChild(s);
  });
  return loading;
}

export function useTurnstile(): [JSX.Element | null, string | undefined] {
  const [token, setToken] = useState<string>();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!siteKey || !ref.current) return;
    let id: string | undefined;
    load().then(() => {
      if (ref.current && window.turnstile) id = window.turnstile.render(ref.current, { sitekey: siteKey, callback: setToken, 'expired-callback': () => setToken(undefined), theme: 'light' });
    }).catch(() => undefined);
    return () => { if (id) window.turnstile?.remove(id); };
  }, []);
  return [siteKey ? <div ref={ref} className="turnstile" /> : null, token];
}
