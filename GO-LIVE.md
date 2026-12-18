# Going live: No Woman Is Ugly website

The backend is already set up. The Supabase project **NWIU** (`kgfwkkslvywmovclmvxo`, region eu-west-1) has:

- every table, access rule and storage bucket (`supabase/migrations/001` to `003`), checked role by role
- the five starting education resources (`supabase/seed.sql`)
- the `submit` function (all public forms) and the `admin-invite` function (adding administrators from the dashboard), both deployed
- the site's public connection details in `.env.production`, so the build connects to Supabase with no extra setup

**Status (18 December 2026): done.** Live at https://www.nowomanisugly.org (also https://nwiu.vercel.app). Sign-ups are off, the Site URL is www.nowomanisugly.org, redirect URLs allow both addresses, and e65web@gmail.com is the owner (invited by email). The function secrets below are now optional. The steps are kept for reference, for example when the domain is connected.

## 1. Push the code and deploy (about 5 minutes)

1. Push this folder to a GitHub repository (private is best). Do **not** push `node_modules` or `dist`; `.gitignore` already leaves them out.
2. In Vercel: **Add New → Project → Import** that repository. Framework preset: **Vite**. Leave everything else as it is and press **Deploy**.
3. Vercel gives you a live address such as `https://nwiu.vercel.app`. Forms already work from any `*.vercel.app` address.

If you are using a different address, change `VITE_SITE_URL` in `.env.production` to it (no slash at the end) and push again. This sets the address used in search results and social-media previews.

## 2. Supabase sign-in settings (about 3 minutes)

In the Supabase dashboard for the **NWIU** project:

1. **Authentication → Sign In / Providers → Email**: turn **off** "Allow new users to sign up". Administrators are invited, never self-registered.
2. **Authentication → URL Configuration**:
   - **Site URL**: your live address, for example `https://nwiu.vercel.app`
   - **Redirect URLs**: add `https://nwiu.vercel.app/admin` (and later `https://www.nowomanisugly.org/admin`)

   Invitation and password-reset emails send people to these addresses, so they must match.
3. **Edge Functions → Secrets**: add
   - `SITE_URL` = your live address (for example `https://nwiu.vercel.app`)
   - `IP_SALT` = any long random text (used to anonymise visitors' IP addresses for spam limits)

## 3. Make yourself the owner (2 minutes)

1. **Authentication → Users → Add user → Create new user**: your email and a strong password, tick "Auto Confirm User".
2. **SQL Editor**, run (with your own name and email):

   ```sql
   insert into admin_profiles (id, email, name, role)
   select id, email, 'Your Name', 'owner' from auth.users where email = 'you@example.com';
   ```

3. Open `https://<your-site>/admin` and sign in. From now on, add other administrators from **Administrators → Add an administrator** in the dashboard; they get an email and choose their own password.

## 4. Test before announcing

On the live site, send yourself one of each: a story (with a photo), a pledge, a newsletter sign-up, a volunteer form and a contact message. Then in the dashboard: publish the story (with its photo), check the enquiry, upload a file in **Media library**.

## Optional, when ready

| What | Why | Where |
| --- | --- | --- |
| **Email sending (Resend)** | Story receipts and newsletter confirmation emails. Without it, newsletter sign-ups stay "pending". | Function secrets `RESEND_API_KEY`, `MAIL_FROM` |
| **Custom email for Supabase sign-in** | Supabase's built-in sender only allows a few emails an hour, enough for invites but not much more. | Authentication → Emails → SMTP settings (Resend works here too) |
| **Spam check (Cloudflare Turnstile)** | Stops form spam bots | `VITE_TURNSTILE_SITE_KEY` in `.env.production` **and** `TURNSTILE_SECRET_KEY` function secret, set together |
| **Domain** | `nowomanisugly.org` | Vercel → Project → Domains; then update `VITE_SITE_URL`, the Supabase Site URL and `SITE_URL` secret |
| **Donations** | Off until a payment account is approved | See `docs/INTEGRATIONS.md` |

## Developing locally

```bash
npm install
npm run dev        # demo data in your browser only
# to use the real database locally:
cp .env.development.local.example .env.development.local
npm run dev
```
