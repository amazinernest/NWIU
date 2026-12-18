# Integrations awaiting accounts or credentials

None of these are active yet. Each needs an account owned by the movement, not by a developer.

| Service | What it is for | What to create | Where the keys go | Status |
| --- | --- | --- | --- | --- |
| Supabase | Database, admin sign-in, file storage, form handler | Project (free tier is enough to start) | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` in Vercel; service-role key stays inside Supabase | Required before launch |
| Vercel | Hosting | Team or personal account, connected to GitHub | n/a | Required before launch |
| Domain registrar | `nowomanisugly.org` | Register the domain if not already held | DNS records from Vercel | Required before launch |
| Resend (or Postmark, SendGrid) | Story receipts, newsletter confirmation emails | Account, verified sending domain (SPF, DKIM) | `RESEND_API_KEY`, `MAIL_FROM` as Supabase function secrets | Needed for double opt-in |
| Newsletter sending (Buttondown, Mailchimp, Brevo) | Sending the monthly newsletter | Account; import "subscribed" rows | n/a | When the first newsletter is ready |
| Cloudflare Turnstile | Spam protection on public forms | Free site in Cloudflare dashboard | `VITE_TURNSTILE_SITE_KEY` in Vercel and `TURNSTILE_SECRET_KEY` as a function secret, set together | Recommended before launch |
| Stripe (or Paystack for NGN) | Donations, monthly giving, receipts | Account in the organisation's legal name, verified bank account | Secret key and webhook secret as function secrets only | Off until fundraising arrangements are confirmed |
| Streaming links | Spotify, Apple Music, YouTube | Real release URLs | Entered in the dashboard | When music is released |

## Donations: what is built and what is not

Built: the donation page (one-off and monthly, £5/£10/£25/£50 or a custom amount, other currencies prepared), the `donations` table, the owner-only switch, and the dashboard list. Not built: the payment server function and webhook, because they depend on the provider and account chosen. When ready, add a `create-checkout` Edge Function that creates a Stripe Checkout Session (mode `payment` or `subscription`), and a `stripe-webhook` function that records `checkout.session.completed` and `invoice.paid` into `donations`. Stripe sends receipts itself when "Successful payments" emails are on. Do not describe donations as tax-deductible or Gift Aid eligible unless that status has been confirmed.

## Analytics

None is installed. If you add one, choose a cookie-free option (Plausible, Fathom, Vercel Web Analytics) or load it only when the visitor turns on "Anonymous statistics" in Cookie Preferences.
