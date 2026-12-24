# No Woman Is Ugly Movement

Website, story platform and admin dashboard for a movement that wants every woman valued for who she is. Designed and developed by [E65web Studio](https://www.e65web.com.ng/).

**[Visit the live site](https://www.nowomanisugly.org/)** | **[Read the case study](https://www.e65web.com.ng/work/no-woman-is-ugly/)**

[![No Woman Is Ugly Movement](https://raw.githubusercontent.com/amazinernest/e65web-studio/main/assets/work/nwiu-1.webp)](https://www.nowomanisugly.org/)

React 18 + TypeScript + Vite, with Supabase (PostgreSQL, Auth, Storage, Edge Functions) for content, submissions and the admin dashboard. Deploys to Vercel.

## Quick start

```bash
npm install
npm run dev            # http://localhost:5173, runs on browser-only demo data
npm run build          # production build in dist/ (needs .env.local for Supabase)
npm run build:preview  # self-contained demo build in dist-preview/ (in-memory routes, demo data)
```

Without Supabase keys the site runs on a browser-only demo adapter (`src/lib/data/local.ts`): every form, the moderation flow and the dashboard work, and nothing leaves the browser. With keys, the same screens use Supabase (`src/lib/data/supabase.ts`).

## Where things live

| Path | What it holds |
| --- | --- |
| `src/styles/tokens.css` | Colour, type, spacing and motion tokens, with contrast ratios |
| `src/content/site.ts` | Navigation, social links, story themes, campaign examples, pledge text |
| `src/content/media.ts` | Every photograph slot: art direction, crop, alt text, file |
| `src/components/` | Reusable components (see docs/DESIGN_SYSTEM.md) |
| `src/pages/` | Public pages; `src/pages/admin/` is the dashboard |
| `src/lib/data/` | Data types, the two adapters, role permissions |
| `supabase/migrations/` | Tables, row-level security, storage buckets, helper functions |
| `supabase/functions/submit/` | Server-side validation for every public form |
| `supabase/functions/admin-invite/` | Owner adds or removes administrators from the dashboard |
| `docs/` | Deployment, administrator guide, integrations, content approval, design system, QA report |

## Going live

The Supabase backend is already provisioned and connected. Follow **GO-LIVE.md** (push, deploy on Vercel, three Supabase settings, create the owner).

## Before launch

Read `docs/CONTENT_APPROVAL.md` and `docs/INTEGRATIONS.md`. Do not publish the website or switch on donations without explicit approval.
