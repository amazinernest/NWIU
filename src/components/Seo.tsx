import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '../content/site';

type Props = { title: string; description?: string; image?: string; type?: 'website' | 'article'; noindex?: boolean; jsonLd?: object };

const DEFAULT_DESC =
  'No Woman Is Ugly Movement challenges appearance-based stereotypes and promotes dignity, self-esteem, inclusion and positive identity for women and girls.';

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.content = value;
}

/** Page title, description, canonical URL, Open Graph and optional structured data. */
export function Seo({ title, description = DEFAULT_DESC, image, type = 'website', noindex, jsonLd }: Props) {
  const { pathname } = useLocation();
  useEffect(() => {
    const full = title === site.name ? `${site.name} | Every Woman Is Beautiful` : `${title} | ${site.name}`;
    document.title = full;
    const url = site.url.replace(/\/$/, '') + pathname;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', full);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:image', image ?? site.url.replace(/\/$/, '') + '/social-share.png');
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
    link.href = url;
    let script = document.getElementById('page-jsonld');
    if (jsonLd) {
      if (!script) { script = document.createElement('script'); script.id = 'page-jsonld'; script.setAttribute('type', 'application/ld+json'); document.head.appendChild(script); }
      script.textContent = JSON.stringify(jsonLd);
    } else script?.remove();
  }, [title, description, image, type, noindex, jsonLd, pathname]);
  return null;
}
