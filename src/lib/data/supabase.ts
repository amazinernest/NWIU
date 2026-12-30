/**
 * Production adapter. Reads public content through row-level security, sends every
 * public form to the `submit` Edge Function (server-side validation, Turnstile check,
 * rate limiting) and uses Supabase Auth for the admin area. Only the public anon key
 * is ever in the browser; the service-role key lives in the Edge Function's secrets.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { DataService } from './service';
import type { AdminUser, AuditEntry, FaceRecord, FacesHistoryEntry, FaceWithdrawal, PublicFace, PublicYouthVoice, YouthRecord, CollectionName, MediaFile, PledgeStats, PublicStats, PublicSupporter, Result, SiteSettings, SiteStats, TeamMember } from './types';

// Invite and password-reset links arrive as /admin#access_token=...&type=invite|recovery.
// Read the type before the Supabase client consumes and clears the hash.
const linkType = (() => {
  try { const t = new URLSearchParams(window.location.hash.slice(1)).get('type'); return t === 'invite' || t === 'recovery' ? t : null; }
  catch { return null; }
})();
let passwordStep: 'invite' | 'recovery' | null = linkType;

const tables: Record<CollectionName, string> = {
  stories: 'stories',
  storySubmissions: 'story_submissions',
  articles: 'articles',
  events: 'events',
  resources: 'resources',
  releases: 'music_releases',
  enquiries: 'enquiries',
  pledges: 'pledges',
  subscribers: 'subscribers',
  donations: 'donations',
  admins: 'admin_profiles',
};

const toCamel = (s: string) => s.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
const toSnake = (s: string) => s.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase());
function mapKeys<T>(obj: Record<string, unknown>, f: (k: string) => string): T {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [f(k), v])) as T;
}
const camel = <T,>(rows: Record<string, unknown>[] | null): T[] => (rows ?? []).map((r) => mapKeys<T>(r, toCamel));
/** Database messages, in words a non-technical editor can act on. */
function friendly(raw: string): string {
  const m = raw.toLowerCase();
  if (m.includes('row-level security') || m.includes('permission denied') || m.includes('not allowed')) return 'You do not have permission to change this. Ask the super admin for access.';
  if (m.includes('spotify_url')) return 'The Spotify link must start with https://open.spotify.com/ (in Spotify: Share → Copy link).';
  if (m.includes('apple_music_url')) return 'The Apple Music link must start with https://music.apple.com/';
  if (m.includes('youtube_url')) return 'The YouTube link must start with https://www.youtube.com/ or https://youtu.be/';
  if (m.includes('registration_url') || m.includes('audio_url')) return 'Links must start with https://';
  if (m.includes('invalid input syntax for type date') || m.includes('invalid input syntax for type timestamp')) return 'A date is not filled in correctly. Pick it again from the calendar, or leave it empty.';
  if (m.includes('duplicate key') && m.includes('slug')) return 'Another item already has this title. Change the title slightly.';
  if (m.includes('duplicate key')) return 'This already exists.';
  if (m.includes('articles_check')) return 'Add a description of the picture (alt text).';
  if (m.includes('events_check')) return 'The event must end after it starts.';
  if (m.includes('site_settings_check')) return 'Add the Convener’s message and biography before publishing them.';
  if (m.includes('check constraint')) return 'One of the fields is not in the right format. Please check it and try again.';
  if (m.includes('failed to fetch') || m.includes('network')) return 'The connection dropped. Check your internet and try again.';
  if (m.includes('jwt') || m.includes('session')) return 'Your sign-in has expired. Refresh the page and sign in again.';
  return raw;
}
const fail = (error: unknown): Result<never> => ({ ok: false, error: friendly(error instanceof Error ? error.message : String((error as { message?: string })?.message ?? error)) });

/** Published items whose scheduled time (if any) has passed. */
const liveNow = () => `publish_at.is.null,publish_at.lte.${new Date().toISOString()}`;

export function createSupabaseService(url: string, anonKey: string): DataService {
  const sb: SupabaseClient = createClient(url, anonKey, { auth: { persistSession: true, detectSessionInUrl: true } });
  sb.auth.onAuthStateChange((event) => { if (event === 'PASSWORD_RECOVERY') passwordStep = 'recovery'; });

  async function callFn<T>(name: string, body: Record<string, unknown>): Promise<Result<T>> {
    const { data, error } = await sb.functions.invoke(name, { body });
    if (error) {
      try { const ctx = await (error as { context?: Response }).context?.json(); if (ctx?.error) return { ok: false, error: ctx.error }; } catch { /* ignore */ }
      return { ok: false, error: 'That did not work just now. Please try again.' };
    }
    return { ok: true, data: data as T };
  }
  const media = () => sb.storage.from('site-media');
  const toMedia = (o: { name: string; created_at?: string | null; metadata?: { [k: string]: unknown } | null }): MediaFile => ({
    name: o.name,
    url: media().getPublicUrl(o.name).data.publicUrl,
    size: Number(o.metadata?.size ?? 0),
    type: String(o.metadata?.mimetype ?? ''),
    createdAt: o.created_at ?? '',
  });

  async function submit<T = undefined>(body: Record<string, unknown> | FormData, fn = 'submit'): Promise<Result<T>> {
    const { data, error } = await sb.functions.invoke(fn, { body });
    if (error) {
      try {
        const ctx = await (error as { context?: Response }).context?.json();
        if (ctx?.error) return { ok: false, error: ctx.error, fieldErrors: ctx.fieldErrors };
      } catch { /* fall through */ }
      return { ok: false, error: 'We could not send that just now. Please try again in a minute.' };
    }
    return { ok: true, data: data as T };
  }

  const guardFields = (fd: FormData, guard: { website?: string; startedAt: number; turnstileToken?: string }) => {
    fd.set('website', guard.website ?? ''); fd.set('startedAt', String(guard.startedAt)); fd.set('turnstileToken', guard.turnstileToken ?? '');
  };

  return {
    faces: {
      async gallery() {
        const { data, error } = await sb.rpc('public_faces');
        return error || !data ? [] : camel<PublicFace>(data as Record<string, unknown>[]);
      },
      async youthVoices() {
        const { data, error } = await sb.rpc('public_youth_voices');
        return error || !data ? [] : camel<PublicYouthVoice>(data as Record<string, unknown>[]);
      },
      submit(input, guard) {
        const fd = new FormData();
        fd.set('type', 'face');
        const { photo, values, ...rest } = input;
        for (const [k, v] of Object.entries(rest)) fd.set(k, String(v ?? ''));
        fd.set('values', JSON.stringify(values));
        if (photo) fd.set('photo', photo);
        guardFields(fd, guard);
        return submit<{ confirmEmailSent?: boolean }>(fd, 'faces');
      },
      submitYouth: (input, guard) => submit({ type: 'youth', ...input, ...guard }, 'faces'),
      withdraw: (input, guard) => submit({ type: 'withdraw', ...input, ...guard }, 'faces'),
      async list() {
        const { data, error } = await sb.from('faces').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        return camel<FaceRecord>(data);
      },
      async listYouth() {
        const { data, error } = await sb.from('youth_voices').select('*').order('created_at', { ascending: false });
        return error || !data ? [] : camel<YouthRecord>(data);
      },
      async withdrawals() {
        const { data, error } = await sb.from('face_withdrawals').select('*').order('created_at', { ascending: false });
        return error || !data ? [] : camel<FaceWithdrawal>(data);
      },
      async photoUrl(path) {
        const { data } = await sb.storage.from('face-photos').createSignedUrl(path, 600);
        return data?.signedUrl ?? null;
      },
      act: (kind, action, id, extra = {}) => submit<{ emailed?: boolean }>({ type: 'admin', kind, action, id, ...extra }, 'faces'),
      async setSpotlight(id, on) {
        const { error } = await sb.from('faces').update({ spotlight_at: on ? new Date().toISOString() : null }).eq('id', id);
        return error ? fail(error) : { ok: true, data: undefined };
      },
      async setVideo(id, url) {
        const { error } = await sb.from('faces').update({ video_url: url }).eq('id', id);
        if (error && /video_url/i.test(error.message)) return { ok: false, error: 'Use a YouTube link (youtube.com/watch?v=…, youtu.be/… or youtube.com/shorts/…), and only for someone who gave video permission.' };
        return error ? fail(error) : { ok: true, data: undefined };
      },
      async history() {
        const { data, error } = await sb.rpc('faces_history', { n: 300 });
        return error || !data ? [] : camel<FacesHistoryEntry>(data as Record<string, unknown>[]);
      },
    },
    async publishedStories() {
      const { data } = await sb.from('stories').select('*').eq('status', 'approved').order('published_at', { ascending: false });
      return camel(data);
    },
    async story(slug) {
      const { data } = await sb.from('stories').select('*').eq('slug', slug).eq('status', 'approved').maybeSingle();
      return data ? camel<never>([data])[0] : null;
    },
    async publishedArticles() {
      const { data } = await sb.from('articles').select('*').eq('status', 'published').or(liveNow()).order('published_at', { ascending: false });
      return camel(data);
    },
    async article(slug) {
      const { data } = await sb.from('articles').select('*').eq('slug', slug).eq('status', 'published').or(liveNow()).maybeSingle();
      return data ? camel<never>([data])[0] : null;
    },
    async upcomingEvents() {
      const { data } = await sb.from('events').select('*').eq('status', 'published').or(liveNow()).gte('starts_at', new Date(Date.now() - 86400000).toISOString()).order('starts_at');
      return camel(data);
    },
    async event(slug) {
      const { data } = await sb.from('events').select('*').eq('slug', slug).eq('status', 'published').or(liveNow()).maybeSingle();
      return data ? camel<never>([data])[0] : null;
    },
    async resources() {
      const { data } = await sb.from('resources').select('*').eq('status', 'published').or(liveNow()).order('created_at');
      return camel(data);
    },
    async publicStats() {
      const { data, error } = await sb.rpc('public_stats');
      return error || !data ? null : (data as PublicStats);
    },
    track(kind, path, releaseId) {
      try {
        fetch(`${url}/functions/v1/submit`, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ type: 'track', kind, path, releaseId, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }) }).catch(() => undefined);
      } catch { /* counting must never break the page */ }
    },
    async releases() {
      const { data } = await sb.from('music_releases').select('*').eq('status', 'published').or(liveNow()).order('released_on', { ascending: false });
      return camel(data);
    },
    async settings() {
      const { data } = await sb.from('site_settings').select('*').eq('id', 1).maybeSingle();
      const fallback: SiteSettings = { convenerPublished: false, convenerBio: '', convenerMessage: '', musicPublished: false, donationsLive: false };
      return data ? { ...fallback, ...mapKeys<SiteSettings>(data, toCamel) } : fallback;
    },
    async pledgeStats() {
      const { data, error } = await sb.rpc('pledge_stats');
      return error || !data ? null : (data as PledgeStats);
    },
    async publicSupporters(limit = 60) {
      const { data, error } = await sb.rpc('public_supporters', { n: limit });
      return error || !data ? [] : camel<PublicSupporter>(data as Record<string, unknown>[]);
    },
    async pledgeCount() {
      const { data, error } = await sb.rpc('pledge_count');
      return error ? null : (data as number);
    },

    async submitStory(input, guard) {
      const fd = new FormData();
      fd.set('type', 'story');
      const { photo, themes, ...rest } = input;
      for (const [k, v] of Object.entries(rest)) fd.set(k, String(v ?? ''));
      fd.set('themes', JSON.stringify(themes));
      if (photo) fd.set('photo', photo);
      fd.set('website', guard.website ?? '');
      fd.set('startedAt', String(guard.startedAt));
      fd.set('turnstileToken', guard.turnstileToken ?? '');
      return submit(fd);
    },
    submitEnquiry: (kind, data, guard) => submit({ type: 'enquiry', kind, ...data, ...guard }),
    submitPledge: (data, guard) => submit<{ count: number | null; confirmEmailSent?: boolean }>({ type: 'pledge', ...data, ...guard }),
    subscribe: (email, consentText, guard) => submit<{ confirmEmailSent?: boolean }>({ type: 'subscribe', email, consentText, ...guard }),
    unsubscribe: (email) => submit({ type: 'unsubscribe', email }),
    confirmSubscription: (token) => submit({ type: 'confirm', token }),

    admin: {
      mode: 'live',
      async currentUser() {
        const { data: { user } } = await sb.auth.getUser();
        if (!user) return null;
        const { data } = await sb.from('admin_profiles').select('*').eq('id', user.id).maybeSingle();
        return data ? mapKeys<AdminUser>(data, toCamel) : null;
      },
      async signIn(email, password) {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) return { ok: false, error: 'Email or password not recognised.' };
        const user = await this.currentUser();
        if (!user) { await sb.auth.signOut(); return { ok: false, error: 'This account does not have administrator access.' }; }
        return { ok: true, data: user };
      },
      async signOut() { await sb.auth.signOut(); },
      async list(name) {
        const { data, error } = await sb.from(tables[name]).select('*').order('created_at', { ascending: false });
        if (error) throw error;
        return camel(data);
      },
      async create(name, item) {
        const { data, error } = await sb.from(tables[name]).insert(mapKeys<Record<string, unknown>>(item as Record<string, unknown>, toSnake)).select().single();
        return error ? fail(error) : { ok: true, data: camel<never>([data])[0] };
      },
      async update(name, id, patch) {
        const { error } = await sb.from(tables[name]).update(mapKeys<Record<string, unknown>>(patch as Record<string, unknown>, toSnake)).eq('id', id);
        return error ? fail(error) : { ok: true, data: undefined };
      },
      async remove(name, id) {
        const { error } = await sb.from(tables[name]).delete().eq('id', id);
        return error ? fail(error) : { ok: true, data: undefined };
      },
      async saveSettings(patch) {
        const { error } = await sb.from('site_settings').update(mapKeys<Record<string, unknown>>(patch as Record<string, unknown>, toSnake)).eq('id', 1);
        return error ? fail(error) : { ok: true, data: undefined };
      },
      async publishSubmission(submissionId, story, photoPath) {
        const payload = { ...story } as Record<string, unknown>;
        // With the contributor's permission, copy the private photo into the public media bucket.
        if (story.publishPhoto && photoPath) {
          const dest = `stories/${photoPath}`;
          const { error: copyErr } = await sb.storage.from('story-photos').copy(photoPath, dest, { destinationBucket: 'site-media' });
          if (copyErr && !/exists/i.test(copyErr.message)) return { ok: false, error: `The photograph could not be published: ${copyErr.message}` };
          payload.photoUrl = media().getPublicUrl(dest).data.publicUrl;
        } else payload.publishPhoto = false;
        const { error } = await sb.rpc('publish_story_submission', { submission_id: submissionId, story: mapKeys(payload, toSnake) });
        return error ? fail(error) : { ok: true, data: undefined };
      },
      async team() {
        const { data, error } = await sb.rpc('admin_team');
        if (error || !data) return [];
        return camel<TeamMember>(data as Record<string, unknown>[]);
      },
      async activity(opts = {}) {
        let q = sb.from('audit_log').select('id, at, actor_id, actor_name, actor_email, action, area, table_name, record_id, label, changes, restored_at')
          .order('at', { ascending: false }).limit(opts.limit ?? 200);
        if (opts.actorId) q = q.eq('actor_id', opts.actorId);
        if (opts.area) q = q.eq('area', opts.area);
        const { data, error } = await q;
        return error || !data ? [] : camel<AuditEntry>(data as Record<string, unknown>[]);
      },
      async restore(entryId) {
        const { error } = await sb.rpc('restore_audit', { entry_id: entryId });
        return error ? fail(error) : { ok: true, data: undefined };
      },
      async stats(days) {
        const { data, error } = await sb.rpc('site_stats', { days });
        return error ? null : (data as SiteStats);
      },
      async submissionPhotoUrl(path) {
        const { data } = await sb.storage.from('story-photos').createSignedUrl(path, 600);
        return data?.signedUrl ?? null;
      },
      async listMedia() {
        const [top, stories] = await Promise.all([
          media().list('', { limit: 500, sortBy: { column: 'created_at', order: 'desc' } }),
          media().list('stories', { limit: 500, sortBy: { column: 'created_at', order: 'desc' } }),
        ]);
        const files = (top.data ?? []).filter((o) => o.id).map(toMedia);
        const storyFiles = (stories.data ?? []).filter((o) => o.id).map((o) => toMedia({ ...o, name: `stories/${o.name}` }));
        return [...files, ...storyFiles];
      },
      async uploadMedia(file) {
        const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '') || 'file';
        const name = `${Date.now().toString(36)}-${safe}`;
        const byExt: Record<string, string> = { mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', pdf: 'application/pdf' };
        const ext = (file.name.split('.').pop() ?? '').toLowerCase();
        const contentType = byExt[ext] ?? (file.type || 'application/octet-stream');
        if (file.size > 50 * 1024 * 1024) return { ok: false, error: `That file is ${(file.size / 1048576).toFixed(0)} MB. The limit is 50 MB: export a smaller MP3 (192 kbps is plenty).` };
        const { error } = await media().upload(name, file, { contentType, cacheControl: '31536000' });
        if (error) return { ok: false, error: /mime|type/i.test(error.message) ? 'That kind of file is not allowed. Use JPG, PNG, WebP, SVG, PDF, or audio (MP3, M4A, WAV).' : /size|large/i.test(error.message) ? 'That file is too large (50 MB maximum).' : error.message };
        return { ok: true, data: { name, url: media().getPublicUrl(name).data.publicUrl, size: file.size, type: file.type, createdAt: new Date().toISOString() } };
      },
      async removeMedia(name) {
        const { error } = await media().remove([name]);
        return error ? fail(error) : { ok: true, data: undefined };
      },
      inviteAdmin: (input) => callFn<{ invited: boolean }>('admin-invite', { action: 'invite', ...input }),
      async removeAdmin(id) { const r = await callFn('admin-invite', { action: 'remove', id }); return r.ok ? { ok: true, data: undefined } : r; },
      async requestPasswordReset(email) {
        const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/admin` });
        return error ? fail(error) : { ok: true, data: undefined };
      },
      pendingPasswordStep: () => passwordStep,
      async setPassword(password) {
        const { error } = await sb.auth.updateUser({ password });
        if (error) return fail(error);
        passwordStep = null;
        return { ok: true, data: undefined };
      },
    },
  };
}
