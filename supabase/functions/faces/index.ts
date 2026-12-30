// Supabase Edge Function: FACES OF THE MOVEMENT
//
// Public (no sign-in):
//   type 'face'      adult application, multipart with a photo
//   type 'youth'     Young Voices contribution (only while site_settings.youth_open)
//   type 'withdraw'  request to remove a profile or contribution
// Staff (signed in, permission checked by the database itself):
//   type 'admin'     { action, kind: 'adult' | 'youth', id, note?, fields? }
//
// Staff actions run with the caller's own token, so row-level security decides what
// they may do and every change lands in the activity record under their name. Only the
// photo copy (private bucket -> public gallery) uses the server key.
//
// Secrets: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (provided);
//          RESEND_API_KEY, MAIL_FROM, ADMIN_NOTIFY_EMAIL, SITE_URL, TURNSTILE_SECRET_KEY (optional)

import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const db = createClient(URL_, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const SITE = (Deno.env.get('SITE_URL') ?? 'https://www.nowomanisugly.org').replace(/\/$/, '');
const ADMIN_EMAIL = Deno.env.get('ADMIN_NOTIFY_EMAIL') ?? 'info@nowomanisugly.org';

const allowed = new Set([SITE, ...(Deno.env.get('ALLOWED_ORIGINS') ?? '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean)]);
function originOk(o: string | null) {
  if (!o) return false;
  if (allowed.has(o) || o === SITE.replace('://www.', '://')) return true;
  if (/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(o)) return true;
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
}
const corsFor = (origin: string | null): Record<string, string> => ({
  'Access-Control-Allow-Origin': originOk(origin) ? origin! : SITE,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  Vary: 'Origin',
});
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const bad = (error: string, fieldErrors?: Record<string, string>) => json({ error, fieldErrors }, 400);

const emailOk = (v: unknown) => typeof v === 'string' && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const truthy = (v: unknown) => v === true || v === 'true' || v === 'on';
export const VALUES = ['Respect', 'Dignity', 'Confidence', 'Inclusion', 'Kindness', 'Self-worth', 'Equality', 'Empathy', 'Courage', 'Diversity'];

async function hashIp(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip + (Deno.env.get('IP_SALT') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '')));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function rateLimited(ipHash: string, kind: string, max: number) {
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await db.from('submit_log').select('*', { count: 'exact', head: true }).eq('ip_hash', ipHash).eq('kind', kind).gte('at', since);
  if ((count ?? 0) >= max) return true;
  await db.from('submit_log').insert({ ip_hash: ipHash, kind });
  return false;
}
async function turnstileOk(token: unknown, req: Request) {
  const secret = Deno.env.get('TURNSTILE_SECRET_KEY');
  if (!secret) return true;
  if (typeof token !== 'string' || !token) return false;
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret, response: token, remoteip: req.headers.get('x-forwarded-for') ?? '' }) });
  return (await r.json()).success === true;
}
async function sendMail(to: string, subject: string, text: string) {
  const key = Deno.env.get('RESEND_API_KEY');
  if (!key) return false;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: Deno.env.get('MAIL_FROM') ?? 'No Woman Is Ugly Movement <info@nowomanisugly.org>', to, subject, text }),
    });
    return r.ok;
  } catch { return false; }
}
const sign = '\n\nNo Woman Is Ugly Movement\nCompliment, Don\'t Compare.\n' + SITE;

/** Checks the magic bytes, so a renamed file of another kind is refused. */
async function imageKind(file: File): Promise<'jpg' | 'png' | 'webp' | null> {
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'png';
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'webp';
  return null;
}

Deno.serve(async (req) => {
  const cors = corsFor(req.headers.get('origin'));
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  let res: Response;
  try { res = await handle(req); } catch (e) { console.error(e); res = json({ error: 'Something went wrong on our side. Please try again.' }, 500); }
  for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
  return res;
});

async function handle(req: Request): Promise<Response> {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  const isForm = (req.headers.get('content-type') ?? '').includes('multipart/form-data');
  let body: Record<string, unknown> = {};
  let photo: File | null = null;
  if (isForm) {
    const fd = await req.formData();
    for (const [k, v] of fd.entries()) { if (v instanceof File) photo = v.size ? v : null; else body[k] = v; }
  } else body = await req.json().catch(() => ({}));

  const type = String(body.type ?? '');
  if (type === 'admin') return admin(req, body);

  if (body.website) return json({ ok: true });                       // honeypot
  if (Date.now() - Number(body.startedAt ?? 0) < 3000) return bad('That was very quick. Please check your answers and send again.');
  if (!(await turnstileOk(body.turnstileToken, req))) return bad('Please complete the spam check and try again.');
  const ipHash = await hashIp(req);
  if (await rateLimited(ipHash, 'faces_' + type, type === 'withdraw' ? 10 : 5)) return json({ error: 'Too many submissions from this connection. Please try again in an hour.' }, 429);

  if (type === 'face') return adultApplication(body, photo, ipHash);
  if (type === 'youth') return youthContribution(body, ipHash);
  if (type === 'withdraw') return withdrawal(body, ipHash);
  return bad('Unknown request.');
}

async function adultApplication(body: Record<string, unknown>, photo: File | null, ipHash: string) {
  const fe: Record<string, string> = {};
  const fullName = str(body.fullName, 120); if (!fullName) fe.fullName = 'Enter your full name.';
  const displayName = str(body.displayName, 80); if (!displayName) fe.displayName = 'Enter the name to show on the website.';
  const email = str(body.email, 254).toLowerCase(); if (!emailOk(email)) fe.email = 'Enter a valid email address.';
  const country = str(body.country, 60); if (!country) fe.country = 'Choose your country.';
  const profession = str(body.profession, 100); if (!profession) fe.profession = 'Enter your profession.';
  const whySupport = str(body.whySupport, 2000); if (whySupport.length < 20) fe.whySupport = 'Tell us a little more (at least 20 characters).';
  const statement = str(body.statement, 300); if (statement.length < 10) fe.statement = 'Write a short personal statement (at least 10 characters).';
  let values: string[] = [];
  try { values = (JSON.parse(String(body.values ?? '[]')) as string[]).filter((v) => VALUES.includes(v)).slice(0, 5); } catch { /* ignore */ }
  if (!values.length) fe.values = 'Choose at least one value you stand for.';
  const website = str(body.websiteUrl, 300);
  if (website && !/^https:\/\/\S+$/.test(website)) fe.websiteUrl = 'Use a full link starting with https://';
  if (!truthy(body.ageConfirmed)) fe.ageConfirmed = 'Faces of the Movement is for adults aged 18 and over.';
  if (!truthy(body.privacyAck)) fe.privacyAck = 'Please confirm you have read the privacy notice.';
  if (!truthy(body.consentWebsite)) fe.consentWebsite = 'Your profile can only appear in the gallery with this permission.';
  if (!photo) fe.photo = 'Add a photograph of yourself.';
  else if (photo.size > 5 * 1024 * 1024) fe.photo = 'The photograph must be under 5 MB.';
  const kind = photo && !fe.photo ? await imageKind(photo) : null;
  if (photo && !fe.photo && !kind) fe.photo = 'The photograph must be a JPG, PNG or WebP image.';
  if (Object.keys(fe).length) return bad('Please check the form.', fe);

  const { count } = await db.from('faces').select('id', { count: 'exact', head: true }).eq('email', email).in('status', ['pending', 'under_review', 'approved', 'amendment_required', 'published']);
  if ((count ?? 0) > 0) return json({ error: 'An application with this email address is already with us. We will be in touch about it.' }, 409);

  const path = `${crypto.randomUUID()}.${kind}`;
  const { error: upErr } = await db.storage.from('face-photos').upload(path, photo!, { contentType: kind === 'jpg' ? 'image/jpeg' : `image/${kind}` });
  if (upErr) return json({ error: 'Your photograph could not be stored. Please try a smaller image.' }, 500);

  const { error } = await db.from('faces').insert({
    full_name: fullName, display_name: displayName, email, country, city: str(body.city, 80) || null, profession,
    photo_path: path, why_support: whySupport, statement, values_represented: values,
    social_handle: str(body.socialHandle, 100) || null, website_url: website || null,
    consent_website: true, consent_social: truthy(body.consentSocial), consent_print: truthy(body.consentPrint),
    consent_video: truthy(body.consentVideo), privacy_ack: true, age_confirmed: true, ip_hash: ipHash,
  });
  if (error) { await db.storage.from('face-photos').remove([path]); return json({ error: 'We could not save your application. Please try again.' }, 500); }

  const sent = await sendMail(email, 'We have received your Faces of the Movement application',
    `Dear ${displayName},\n\nThank you for offering to be a Face of the Movement. We have received your application and photograph.\n\nA member of our team will review it. Nothing is published until it has been approved, and only in the ways you gave permission for. You can withdraw at any time by replying to this email or using the form at ${SITE}/faces-of-the-movement#withdraw.${sign}`);
  await sendMail(ADMIN_EMAIL, `New Faces of the Movement application: ${displayName}`,
    `${fullName} (${country}, ${profession}) has applied to be a Face of the Movement.\n\nReview it in the dashboard: ${SITE}/admin/faces`);
  return json({ ok: true, confirmEmailSent: sent });
}

async function youthContribution(body: Record<string, unknown>, ipHash: string) {
  const { data: s } = await db.from('site_settings').select('youth_open').eq('id', 1).maybeSingle();
  if (!s?.youth_open) return json({ error: 'Young Voices is not open for contributions yet.' }, 403);
  const fe: Record<string, string> = {};
  const chosenName = str(body.chosenName, 60); if (!chosenName) fe.chosenName = 'Enter a first name or a made-up name.';
  const ageBand = String(body.ageBand ?? ''); if (!['13-15', '16-17'].includes(ageBand)) fe.ageBand = 'Choose your age group.';
  const contribution = str(body.contribution, 1500); if (contribution.length < 20) fe.contribution = 'Share a little more (at least 20 characters).';
  const guardianName = str(body.guardianName, 120); if (!guardianName) fe.guardianName = 'Enter your parent or guardian’s name.';
  const guardianEmail = str(body.guardianEmail, 254).toLowerCase(); if (!emailOk(guardianEmail)) fe.guardianEmail = 'Enter your parent or guardian’s email address.';
  const relationship = str(body.guardianRelationship, 60); if (!relationship) fe.guardianRelationship = 'Say how they are related to you.';
  if (!truthy(body.guardianPermission)) fe.guardianPermission = 'Your parent or guardian must give permission.';
  if (!truthy(body.youngAgreement)) fe.youngAgreement = 'Please confirm that you agree too.';
  if (Object.keys(fe).length) return bad('Please check the form.', fe);

  const { error } = await db.from('youth_voices').insert({
    chosen_name: chosenName, age_band: ageBand, country: str(body.country, 60) || null, contribution,
    guardian_name: guardianName, guardian_email: guardianEmail, guardian_relationship: relationship,
    guardian_permission: true, young_agreement: true, ip_hash: ipHash,
  });
  if (error) return json({ error: 'We could not save this. Please try again.' }, 500);

  await sendMail(guardianEmail, 'Young Voices of the Movement: contribution received',
    `Dear ${guardianName},\n\nThank you for giving permission for ${chosenName} to share their voice with the No Woman Is Ugly Movement.\n\nOur safeguarding lead reviews every contribution before anything is published. We only publish the written words with the chosen name, never contact details, school names or photographs. You can ask us to remove it at any time at ${SITE}/faces-of-the-movement#withdraw or by replying to this email.${sign}`);
  await sendMail(ADMIN_EMAIL, 'Young Voices: a contribution needs safeguarding review',
    `A new Young Voices contribution (age ${ageBand}) is waiting for safeguarding review.\n\n${SITE}/admin/faces`);
  return json({ ok: true });
}

async function withdrawal(body: Record<string, unknown>, ipHash: string) {
  const fe: Record<string, string> = {};
  const name = str(body.name, 120); if (!name) fe.name = 'Enter the name on the profile or contribution.';
  const email = str(body.email, 254).toLowerCase(); if (!emailOk(email)) fe.email = 'Enter the email address you used.';
  const kind = body.kind === 'youth' ? 'youth' : 'adult';
  if (Object.keys(fe).length) return bad('Please check the form.', fe);
  const { error } = await db.from('face_withdrawals').insert({ kind, name, email, details: str(body.details, 2000) || null, ip_hash: ipHash });
  if (error) return json({ error: 'We could not send this. Please try again.' }, 500);
  await sendMail(ADMIN_EMAIL, 'Faces of the Movement: removal request', `${name} has asked for a ${kind === 'youth' ? 'Young Voices contribution' : 'profile'} to be removed.\n\n${SITE}/admin/faces`);
  return json({ ok: true });
}

// ---------- staff actions ----------

type Kind = 'adult' | 'youth';
const ADULT_EDITABLE = ['display_name', 'profession', 'country', 'city', 'statement', 'values_represented', 'featured'];

async function admin(req: Request, body: Record<string, unknown>) {
  const auth = req.headers.get('authorization') ?? '';
  const as: SupabaseClient = createClient(URL_, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: u } = await as.auth.getUser();
  if (!u?.user) return json({ error: 'Please sign in again.' }, 401);
  const kind: Kind = body.kind === 'youth' ? 'youth' : 'adult';
  const area = kind === 'youth' ? 'youth' : 'faces';
  const { data: allowedEdit } = await as.rpc('can_edit', { area });
  if (!allowedEdit) return json({ error: kind === 'youth' ? 'Only safeguarding staff can do this.' : 'You do not have permission to change Faces of the Movement.' }, 403);

  const action = String(body.action ?? '');
  const id = String(body.id ?? '');
  if (action === 'withdrawal_done') {
    const { error } = await as.from('face_withdrawals').update({ status: 'done', handled_by: u.user.id, handled_at: new Date().toISOString() }).eq('id', id);
    return error ? json({ error: error.message }, 400) : json({ ok: true });
  }
  const table = kind === 'youth' ? 'youth_voices' : 'faces';
  const { data: row, error: readErr } = await as.from(table).select('*').eq('id', id).maybeSingle();
  if (readErr || !row) return json({ error: 'That record could not be found.' }, 404);
  const note = str(body.note, 2000) || null;
  const now = new Date().toISOString();
  const update = (patch: Record<string, unknown>) => as.from(table).update(patch).eq('id', id);
  const who = kind === 'youth' ? null : row.email as string;
  let patch: Record<string, unknown> | null = null;
  let mail: [string, string] | null = null;

  switch (action) {
    case 'review': patch = { status: 'under_review', reviewed_by: kind === 'adult' ? u.user.id : undefined }; break;
    case 'approve':
      patch = kind === 'youth'
        ? { status: 'approved', safeguarding_approved_by: u.user.id, safeguarding_approved_at: now, admin_note: note }
        : { status: 'approved', reviewed_by: u.user.id, reviewed_at: now, admin_note: note };
      if (who) mail = ['Your Faces of the Movement application has been approved', `Dear ${row.display_name},\n\nGood news: your application to be a Face of the Movement has been approved. We will let you know when your profile appears on the website.${sign}`];
      break;
    case 'reject':
      patch = { status: 'rejected', admin_note: note, ...(kind === 'adult' ? { reviewed_by: u.user.id, reviewed_at: now } : {}) };
      if (who) mail = ['Your Faces of the Movement application', `Dear ${row.display_name},\n\nThank you for offering to be a Face of the Movement. We are not able to feature your profile at this time.${note ? `\n\n${note}` : ''}\n\nThank you for standing with us.${sign}`];
      break;
    case 'amend':
      if (!note) return bad('Write what needs to change, so the applicant knows.');
      patch = { status: 'amendment_required', admin_note: note };
      if (who) mail = ['Faces of the Movement: a small change is needed', `Dear ${row.display_name},\n\nThank you for your application. Before we can approve it, we need a small change:\n\n${note}\n\nPlease reply to this email with the update.${sign}`];
      break;
    case 'edit': {
      const fields = (body.fields ?? {}) as Record<string, unknown>;
      patch = {};
      if (kind === 'adult') { for (const k of ADULT_EDITABLE) if (k in fields) patch[k] = k === 'featured' ? !!fields[k] : k === 'values_represented' ? (fields[k] as string[]).filter((v) => VALUES.includes(v)) : str(fields[k], k === 'statement' ? 300 : 100) || null; }
      else if ('public_contribution' in fields) patch.public_contribution = str(fields.public_contribution, 1500) || null;
      break;
    }
    case 'renew':
      if (kind !== 'adult') return bad('Only adult profiles have a review date.');
      patch = { review_due_at: new Date(Date.now() + 182 * 86400000).toISOString() };
      break;
    case 'publish': {
      if (kind === 'youth') {
        if (!row.safeguarding_approved_at) return bad('Safeguarding approval is needed before a Young Voices contribution can be published.');
        patch = { status: 'published', published_at: now };
        break;
      }
      if (!['approved', 'published'].includes(String(row.status))) return bad('Approve the application before publishing it.');
      if (!row.consent_website) return bad('This person has not given permission for a website profile.');
      if (!row.photo_path) return bad('There is no photograph to publish.');
      const ext = String(row.photo_path).split('.').pop();
      const dest = `faces/${row.id}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
      const { data: file, error: dlErr } = await db.storage.from('face-photos').download(String(row.photo_path));
      if (dlErr || !file) return json({ error: 'The photograph could not be read.' }, 500);
      const { error: upErr } = await db.storage.from('site-media').upload(dest, file, { contentType: file.type || 'image/jpeg' });
      if (upErr) return json({ error: 'The photograph could not be published.' }, 500);
      const { data: pub } = db.storage.from('site-media').getPublicUrl(dest);
      await removePublicCopy(row.photo_url as string | null);
      patch = { status: 'published', photo_url: pub.publicUrl, published_at: row.published_at ?? now, review_due_at: new Date(Date.now() + 182 * 86400000).toISOString() };
      mail = ['You are now a Face of the Movement', `Dear ${row.display_name},\n\nYour profile is now live in the Faces of the Movement gallery: ${SITE}/faces-of-the-movement\n\nThank you for lending your face and your voice. You can ask us to remove it at any time.${sign}`];
      break;
    }
    case 'unpublish':
      if (kind === 'adult') await removePublicCopy(row.photo_url as string | null);
      patch = { status: 'approved', ...(kind === 'adult' ? { photo_url: null } : {}) };
      break;
    case 'withdraw':
      if (kind === 'adult') await removePublicCopy(row.photo_url as string | null);
      patch = { status: 'withdrawn', admin_note: note, ...(kind === 'adult' ? { photo_url: null } : {}) };
      break;
    case 'erase': {
      if (kind === 'adult') {
        await removePublicCopy(row.photo_url as string | null);
        if (row.photo_path) await db.storage.from('face-photos').remove([String(row.photo_path)]);
      }
      const { error } = await as.from(table).delete().eq('id', id);
      return error ? json({ error: error.message }, 400) : json({ ok: true });
    }
    default: return bad('Unknown action.');
  }
  for (const k of Object.keys(patch)) if (patch[k] === undefined) delete patch[k];
  const { error } = await update(patch);
  if (error) return json({ error: error.message }, 400);
  let emailed = false;
  if (mail && who) emailed = await sendMail(who, mail[0], mail[1]);
  return json({ ok: true, emailed });
}

async function removePublicCopy(url: string | null) {
  if (!url) return;
  const marker = '/object/public/site-media/';
  const i = url.indexOf(marker);
  if (i >= 0) await db.storage.from('site-media').remove([decodeURIComponent(url.slice(i + marker.length))]);
}
