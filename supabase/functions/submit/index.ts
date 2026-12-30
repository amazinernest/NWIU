// Supabase Edge Function: the only way public visitors can write data.
// Validates every field on the server, checks the honeypot, form timing and
// Cloudflare Turnstile (when configured), rate-limits by hashed IP, stores story
// photos in a private bucket, and sends confirmation emails through Resend.
//
// Secrets (supabase secrets set ...):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY   provided by Supabase
//   TURNSTILE_SECRET_KEY                      optional until configured
//   RESEND_API_KEY, MAIL_FROM                 optional until configured
//   SITE_URL                                  e.g. https://www.nowomanisugly.org
//   IP_SALT                                   optional; defaults to a secret Supabase already holds

import { createClient } from 'npm:@supabase/supabase-js@2';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const SITE = Deno.env.get('SITE_URL') ?? 'https://www.nowomanisugly.org';
const ADMIN_EMAIL = Deno.env.get('ADMIN_NOTIFY_EMAIL') ?? 'info@nowomanisugly.org';
const KIND_LABEL: Record<string, string> = { volunteer: 'Volunteer application', ambassador: 'Ambassador application', partner: 'Partnership enquiry', school: 'School enquiry', contact: 'Contact message', removal: 'Removal request', fitness: 'Fit & Wellness registration', support: 'Rise, Recover & Thrive support request', mentor: 'Mentor application' };
// Browsers may call this function from the live site, any origin listed in
// ALLOWED_ORIGINS (comma-separated), Vercel preview URLs and local development.
const allowed = new Set([SITE.replace(/\/$/, ''), ...(Deno.env.get('ALLOWED_ORIGINS') ?? '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean)]);
const allowVercel = (Deno.env.get('ALLOW_VERCEL_PREVIEWS') ?? 'true') === 'true';
function originOk(o: string | null) {
  if (!o) return false;
  if (allowed.has(o)) return true;
  if (allowVercel && /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(o)) return true;
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
}
function corsFor(origin: string | null): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': originOk(origin) ? origin! : SITE,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const bad = (error: string, fieldErrors?: Record<string, string>) => json({ error, fieldErrors }, 400);

const THEMES = ['Confidence', 'Identity', 'Overcoming bullying', 'Disability and inclusion', 'Culture', 'Achievement', 'Ageing', 'Body image', 'Resilience'];
const KINDS = ['volunteer', 'ambassador', 'partner', 'school', 'contact', 'removal', 'fitness', 'support', 'mentor'];
const emailOk = (v: unknown) => typeof v === 'string' && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max + 1) : '');
const truthy = (v: unknown) => v === true || v === 'true';

async function hashIp(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip + (Deno.env.get('IP_SALT') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '')));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function rateLimited(ipHash: string, kind: string, max = 5) {
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await db.from('submit_log').select('*', { count: 'exact', head: true }).eq('ip_hash', ipHash).eq('kind', kind).gte('at', since);
  if ((count ?? 0) >= max) return true;
  await db.from('submit_log').insert({ ip_hash: ipHash, kind });
  return false;
}

async function turnstileOk(token: unknown, req: Request) {
  const secret = Deno.env.get('TURNSTILE_SECRET_KEY');
  if (!secret) return true; // not configured yet
  if (typeof token !== 'string' || !token) return false;
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token, remoteip: req.headers.get('x-forwarded-for') ?? '' }),
  });
  return (await r.json()).success === true;
}

async function sendMail(to: string, subject: string, text: string) {
  const key = Deno.env.get('RESEND_API_KEY');
  if (!key) return;
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: Deno.env.get('MAIL_FROM') ?? 'No Woman Is Ugly Movement <info@nowomanisugly.org>', to, subject, text }),
  });
}

Deno.serve(async (req) => {
  const cors = corsFor(req.headers.get('origin'));
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  let res: Response;
  try { res = await handle(req); } catch (e) { console.error(e); res = json({ error: 'Something went wrong on our side. Please try again.' }, 500); }
  for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
  return res;
});

const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|headless|lighthouse|pingdom|monitor|curl|wget|python|node-fetch/i;

/** Counts a page view, a music play or a download. No cookies: the visitor value is a
 *  one-way hash of connection, browser and today's date, so it cannot follow anyone. */
async function track(req: Request, body: Record<string, unknown>): Promise<Response> {
  const ua = req.headers.get('user-agent') ?? '';
  if (BOTS.test(ua)) return new Response(null, { status: 204 });
  const kind = String(body.kind ?? '');
  if (!['view', 'play', 'download'].includes(kind)) return new Response(null, { status: 204 });
  const path = String(body.path ?? '/').slice(0, 200);
  if (!path.startsWith('/') || path.startsWith('/admin')) return new Response(null, { status: 204 });
  const rid = String(body.releaseId ?? '');
  const releaseId = /^[0-9a-f-]{36}$/.test(rid) ? rid : null;
  if (kind !== 'view' && !releaseId) return new Response(null, { status: 204 });
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const day = new Date().toISOString().slice(0, 10);
  const salt = Deno.env.get('IP_SALT') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode([ip, ua, day, salt].join('|')));
  const visitor = Array.from(new Uint8Array(buf)).slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
  const country = (req.headers.get('cf-ipcountry') || req.headers.get('x-country') || '').slice(0, 2).toUpperCase() || null;
  const tz = String(body.tz ?? '');
  const area = /^[A-Za-z_]+\/[A-Za-z_\/-]{2,50}$/.test(tz) ? tz : null;
  await db.from('site_events').insert({ kind, path, release_id: releaseId, visitor, country: country === 'XX' ? null : country, area });
  return new Response(null, { status: 204 });
}

async function handle(req: Request): Promise<Response> {
  if (Math.random() < 0.02) db.rpc('prune_submit_log').then(() => undefined, () => undefined);
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const isForm = (req.headers.get('content-type') ?? '').includes('multipart/form-data');
  let body: Record<string, unknown> = {};
  let photo: File | null = null;
  if (isForm) {
    const fd = await req.formData();
    for (const [k, v] of fd.entries()) { if (v instanceof File) photo = v.size ? v : null; else body[k] = v; }
  } else body = await req.json().catch(() => ({}));

  const type = String(body.type ?? '');
  // Bots: honeypot filled or impossibly fast. Answer "ok" without storing anything.
  if (body.website) return json({ ok: true });
  if (type === 'track') return track(req, body);
  if (type === 'confirm') {
    const token = String(body.token ?? '');
    if (!/^[0-9a-f-]{36}$/.test(token)) return bad('This confirmation link is not valid.');
    const { data } = await db.from('subscribers').update({ status: 'subscribed', confirmed_at: new Date().toISOString() }).eq('confirm_token', token).neq('status', 'unsubscribed').select('id');
    return data?.length ? json({ ok: true }) : bad('This confirmation link has expired or was already used.');
  }
  if (type !== 'unsubscribe' && Date.now() - Number(body.startedAt ?? 0) < 2500) return bad('That was very quick. Please check your answers and send again.');
  if (type !== 'unsubscribe' && !(await turnstileOk(body.turnstileToken, req))) return bad('Please complete the spam check and try again.');
  const ipHash = await hashIp(req);
  if (await rateLimited(ipHash, type, type === 'pledge' ? 60 : 5)) return json({ error: 'Too many submissions from this connection. Please try again in an hour.' }, 429);

  if (type === 'story') {
    const fe: Record<string, string> = {};
    const displayName = str(body.displayName, 80); if (!displayName || displayName.length > 80) fe.displayName = 'Enter a display name of 80 characters or fewer.';
    if (!emailOk(body.email)) fe.email = 'Enter a valid email address.';
    const country = str(body.country, 60); if (country.length > 60) fe.country = 'Country must be 60 characters or fewer.';
    const title = str(body.title, 140); if (!title || title.length > 140) fe.title = 'Enter a title of 140 characters or fewer.';
    const story = str(body.story, 6000); if (story.length < 150 || story.length > 6000) fe.story = 'Your story must be between 150 and 6,000 characters.';
    if (!truthy(body.ageConfirmed)) fe.ageConfirmed = 'Story submission is open to adults aged 18 and over.';
    if (!truthy(body.consentStory)) fe.consentStory = 'Permission to publish is required.';
    if (!truthy(body.privacyAck)) fe.privacyAck = 'Please confirm you have read the privacy notice.';
    let themes: string[] = [];
    try { themes = (JSON.parse(String(body.themes ?? '[]')) as string[]).filter((t) => THEMES.includes(t)); } catch { /* ignore */ }
    if (photo && (!/^image\/(jpeg|png|webp)$/.test(photo.type) || photo.size > 8 * 1024 * 1024)) fe.photo = 'Photos must be JPG, PNG or WebP and under 8 MB.';
    if (Object.keys(fe).length) return bad('Please check the form.', fe);

    let photoPath: string | null = null;
    if (photo) {
      photoPath = `${crypto.randomUUID()}.${photo.type.split('/')[1]}`;
      const { error } = await db.storage.from('story-photos').upload(photoPath, photo, { contentType: photo.type });
      if (error) return json({ error: 'Your photo could not be stored. Try again without it, or with a smaller one.' }, 500);
    }
    const { error } = await db.from('story_submissions').insert({
      display_name: displayName, email: String(body.email).trim(), country: country || null, title, story, themes,
      photo_path: photoPath, photo_name: photo?.name?.slice(0, 120) ?? null,
      consent_story: true, consent_photo: !!photo && truthy(body.consentPhoto), privacy_ack: true, age_confirmed: true, ip_hash: ipHash,
    });
    if (error) return json({ error: 'We could not save your story. Please try again.' }, 500);
    await sendMail(ADMIN_EMAIL, `New story to review: ${title}`, `${displayName} has shared a story for Beautiful Faces.\n\nRead it in the dashboard: ${SITE}/admin/stories`);
    await sendMail(String(body.email), 'We have received your story', `Thank you for sharing "${title}" with the No Woman Is Ugly Movement.\n\nA moderator will read it, usually within two weeks. Nothing will be published without your agreement.\n\nTo withdraw it at any time, reply to this email.`);
    return json({ ok: true });
  }

  if (type === 'enquiry') {
    const kind = String(body.kind);
    if (!KINDS.includes(kind)) return bad('Unknown form.');
    const name = str(body.name, 80);
    if (!name) return bad('Please check the form.', { name: 'Enter your name.' });
    if (!emailOk(body.email)) return bad('Please check the form.', { email: 'Enter a valid email address.' });
    const raw = (body.fields ?? {}) as Record<string, unknown>;
    const fields = Object.fromEntries(Object.entries(raw).slice(0, 20).map(([k, v]) => [k.slice(0, 120), str(v, 3000)]));
    const { error } = await db.from('enquiries').insert({ kind, name, email: String(body.email).trim(), fields, ip_hash: ipHash });
    if (error) return json({ error: 'We could not send that. Please try again.' }, 500);
    // Support requests can be sensitive: the alert says only that one arrived, never its content.
    await sendMail(ADMIN_EMAIL, `New ${KIND_LABEL[kind] ?? 'form'} on the website`, `A new ${(KIND_LABEL[kind] ?? 'form').toLowerCase()} has arrived from the website.\n\nOpen it in the dashboard: ${SITE}/admin/enquiries`);
    return json({ ok: true });
  }

  if (type === 'pledge') {
    if (!truthy(body.declare)) return bad('Please check the form.', { declare: 'Tick the box to confirm your declaration of support.' });
    const name = str(body.name ?? body.firstName, 120).slice(0, 120);
    const email = str(body.email, 254).toLowerCase();
    if (email && !emailOk(email)) return bad('Please check the form.', { email: 'Enter a valid email address, or leave it blank.' });
    const newsOptIn = truthy(body.newsOptIn ?? body.emailOptIn) && !!email;
    const participation = ['individual', 'organisation', 'school', 'community'].includes(String(body.participation)) ? String(body.participation) : 'individual';
    const orgName = participation === 'individual' ? null : (str(body.orgName, 150).slice(0, 150) || null);
    const showName = truthy(body.showName) && !!name;
    const { error } = await db.from('pledges').insert({
      first_name: name || null, country: str(body.country, 60).slice(0, 60) || null, email: email || null, email_opt_in: newsOptIn,
      participation, org_name: orgName, show_name: showName, ip_hash: ipHash,
    });
    if (error?.code === '23505') return json({ error: 'This email address has already been used to make the declaration. Thank you for standing with us.' }, 409);
    if (error) return json({ error: 'Your pledge could not be recorded. Please try again.' }, 500);
    let confirmEmailSent = false;
    if (email && Deno.env.get('RESEND_API_KEY')) {
      await sendMail(email, 'Thank you for standing with No Woman Is Ugly',
        `Thank you${name ? ', ' + name : ''}, for standing with us.\n\nYour declaration of support has been recorded. You have joined people across different countries, cultures and backgrounds who believe that women and girls deserve dignity, respect and acceptance.\n\nStop calling women ugly. Start showing respect.\n\nInvite others to stand with us: ${SITE}/stand-with-us\n\nOne voice. One commitment. One movement.\nNo Woman Is Ugly Movement\nCompliment, Don't Compare.`);
      confirmEmailSent = true;
    }
    if (newsOptIn) await subscribe(email, 'Asked for news when making the Global Declaration of Support');
    const { data: count } = await db.rpc('pledge_count');
    return json({ count, confirmEmailSent });
  }

  if (type === 'subscribe') {
    if (!emailOk(body.email)) return bad('Please check the form.', { email: 'Enter a valid email address.' });
    const confirmEmailSent = await subscribe(String(body.email), str(body.consentText, 400));
    return json({ ok: true, confirmEmailSent });
  }

  if (type === 'unsubscribe') {
    if (emailOk(body.email)) await db.from('subscribers').update({ status: 'unsubscribed', unsubscribed_at: new Date().toISOString() }).eq('email', String(body.email).trim().toLowerCase());
    return json({ ok: true }); // same answer either way
  }

  return bad('Unknown request.');
}

/**
 * Adds or re-adds a subscriber. With an email service configured, the address must
 * be confirmed from a link (double opt-in) and this returns true. Without one, no
 * email can be sent, so the address is subscribed on the consent given in the form
 * and this returns false.
 */
async function subscribe(email: string, consentText: string): Promise<boolean> {
  const e = email.trim().toLowerCase();
  const { data: existing } = await db.from('subscribers').select('status').eq('email', e).maybeSingle();
  if (existing?.status === 'subscribed') return false;
  const canEmail = !!Deno.env.get('RESEND_API_KEY');
  const row: Record<string, string | null> = canEmail
    ? { email: e, consent_text: consentText, status: 'pending', unsubscribed_at: null }
    : { email: e, consent_text: consentText, status: 'subscribed', confirmed_at: new Date().toISOString(), unsubscribed_at: null };
  const { data, error } = await db.from('subscribers').upsert(row, { onConflict: 'email' }).select('confirm_token').single();
  if (error) throw error;
  if (!canEmail || !data) return false;
  await sendMail(e, 'Please confirm your subscription', `Confirm that you would like news from the No Woman Is Ugly Movement:\n${SITE}/newsletter/confirm?token=${data.confirm_token}\n\nIf you did not ask for this, ignore this email and you will not be subscribed.`);
  return true;
}
