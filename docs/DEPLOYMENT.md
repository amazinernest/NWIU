# Deployment guide

Nothing in this guide publishes the site on its own. Each step is a decision for the movement's owner.

## 1. Supabase (database, sign-in, storage, server functions)

1. Create a project at supabase.com (choose the region closest to most visitors; London `eu-west-2` suits the UK and West Africa).
2. Install the CLI and link it: `npx supabase login`, then `npx supabase link --project-ref <ref>`.
3. Create the tables, rules and buckets: `npx supabase db push` (runs `supabase/migrations/001_schema.sql`).
4. Optional starting content: run `supabase/seed.sql` in the SQL editor.
5. Set the function secrets:
   ```bash
   npx supabase secrets set SITE_URL=https://www.nowomanisugly.org IP_SALT=<long random string>
   # when ready (see INTEGRATIONS.md):
   npx supabase secrets set TURNSTILE_SECRET_KEY=... RESEND_API_KEY=... MAIL_FROM="No Woman Is Ugly Movement <hello@nowomanisugly.org>"
   ```
6. Deploy the form handler: `npx supabase functions deploy submit --no-verify-jwt`.
7. Authentication settings: turn off public sign-ups (Authentication, Providers, Email, "Allow new users to sign up": off). Administrators are invited, never self-registered. Set the Site URL to the live domain.
8. Create the first owner: invite yourself (Authentication, Users, Invite), accept the email, then in the SQL editor:
   ```sql
   insert into admin_profiles (id, email, name, role)
   select id, email, 'Your name', 'owner' from auth.users where email = 'you@example.com';
   ```

## 2. Vercel (hosting)

1. Push this folder to a private GitHub repository.
2. Import it in Vercel. Framework preset: Vite. `vercel.json` already sets the build, the page rewrites and security headers.
3. Environment variables (Production and Preview):
   - `VITE_SITE_URL` = `https://www.nowomanisugly.org`
   - `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Supabase, Project settings, API). The anon key is designed to be public; row-level security protects the data. Never add the service-role key here.
   - `VITE_TURNSTILE_SITE_KEY` when Turnstile is set up.
4. Deploy to a Vercel preview URL first. Add that URL to the function's CORS by setting `SITE_URL` to it while testing, then back to the live domain.
5. Domain: add `www.nowomanisugly.org` and `nowomanisugly.org` in Vercel, then point the DNS records at Vercel as it instructs. Redirect the bare domain to `www`.

## 3. After the first deploy

- Run Lighthouse and an accessibility checker on the live URL (see QA_REPORT.md for what has and has not been measured).
- Submit `https://www.nowomanisugly.org/sitemap.xml` in Google Search Console.
- Send yourself a test story, pledge, newsletter sign-up and each enquiry form, and process them in the dashboard.

## Wix Studio instead?

The brief allows Wix Studio. The same structure maps across: pages to Wix pages, `src/content` and the Supabase tables to Wix CMS collections with the same fields, public forms to Wix Forms writing into those collections with "Submissions are private" set, moderation to a CMS "status" field filtered on the public pages, and roles to Wix site roles. The design tokens in `src/styles/tokens.css` become the Wix site theme.
