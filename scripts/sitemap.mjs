// Writes dist/sitemap.xml from the static routes. Published stories, articles and
// events are added by the scheduled job described in docs/DEPLOYMENT.md, or list
// them here if you prefer a rebuild on publish.
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
const fromEnvFile = existsSync('.env.production') ? (readFileSync('.env.production', 'utf8').match(/^VITE_SITE_URL=(.+)$/m) || [])[1] : undefined;
const site = (process.env.VITE_SITE_URL || fromEnvFile || 'https://www.nowomanisugly.org').trim().replace(/\/$/, '');
const routes = ['/', '/our-movement', '/our-movement/vision-and-mission', '/our-movement/convener', '/campaigns', '/campaigns/pledge', '/faces-of-the-movement', '/faces-of-the-movement/wall', '/young-voices',
  '/beautiful-faces', '/share-your-story', '/share-your-story/guidelines', '/education', '/education/school-partnerships', '/resources', '/fit-and-wellness',
  '/get-involved', '/get-involved/volunteer', '/get-involved/ambassador', '/get-involved/partner', '/music', '/events', '/news',
  '/support-us', '/contact', '/newsletter', '/privacy', '/terms', '/safeguarding', '/accessibility'];
const today = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((r) => `  <url><loc>${site}${r}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`;
const out = existsSync('dist') ? 'dist/sitemap.xml' : 'public/sitemap.xml';
writeFileSync(out, xml);
console.log('sitemap written to', out);
