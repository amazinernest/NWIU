/**
 * Browser-only adapter used by the preview build and local development without
 * Supabase. Data lives in this browser's localStorage, so it is a working demo of
 * every flow, not a store of record. Nothing here is sent anywhere.
 */
import type { DataService } from './service';
import type { AdminUser, Collections, CollectionName, Result, Role, SiteSettings, SpamGuard } from './types';
import { isEmail, limits, slugify } from '../validation';
import { seed } from './seed';

const KEY = 'nwiu-demo-v1';
type Store = { [K in CollectionName]: Collections[K][] } & { settings: SiteSettings; session: AdminUser | null };

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...seed(), ...JSON.parse(raw) } as Store;
  } catch { /* storage unavailable: run in memory */ }
  return seed();
}
let db: Store = load();
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* ignore */ }
}
const id = () => (crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)) as string;
const now = () => new Date().toISOString();
const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));

function guardCheck(g: SpamGuard): { ok: false; error: string } | 'drop' | null {
  if (g.website) return 'drop';
  if (Date.now() - g.startedAt < limits.minFormMs) return { ok: false, error: 'That was very quick. Please check your answers and send again.' };
  return null;
}
const ok = <T,>(data: T): Result<T> => ({ ok: true, data });

const isLive = (x: { status: string; publishAt?: string | null }) => x.status === 'published' && (!x.publishAt || x.publishAt <= new Date().toISOString());

const noFaces = { ok: false as const, error: 'This preview has no server. Faces of the Movement works on the live website.' };

export const localService: DataService = {
  faces: {
    async gallery() { return []; },
    async youthVoices() { return []; },
    async submit(_i, g) { const c = guardCheck(g); if (c === 'drop') return ok({}); return c ?? noFaces; },
    async submitYouth(_i, g) { const c = guardCheck(g); if (c === 'drop') return ok(undefined); return c ?? noFaces; },
    async withdraw(_i, g) { const c = guardCheck(g); if (c === 'drop') return ok(undefined); return c ?? noFaces; },
    async list() { return []; },
    async listYouth() { return []; },
    async withdrawals() { return []; },
    async photoUrl() { return null; },
    async act() { return noFaces; },
    async history() { return []; },
    async setSpotlight() { return noFaces; },
    async setVideo() { return noFaces; },
  },
  async publishedStories() { await wait(150); return db.stories.filter((s) => s.status === 'approved').sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')); },
  async story(slug) { await wait(100); return db.stories.find((s) => s.slug === slug && s.status === 'approved') ?? null; },
  async publishedArticles() { await wait(150); return db.articles.filter((a) => isLive(a)).sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')); },
  async article(slug) { await wait(100); return db.articles.find((a) => a.slug === slug && isLive(a)) ?? null; },
  async upcomingEvents() {
    await wait(150);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return db.events.filter((e) => isLive(e) && new Date(e.endsAt ?? e.startsAt) >= today).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  },
  async event(slug) { await wait(100); return db.events.find((e) => e.slug === slug && isLive(e)) ?? null; },
  async resources() { await wait(120); return db.resources.filter((r) => isLive(r)); },
  track() { /* the preview does not count visits */ },
  async publicStats() { return null; },
  async releases() { await wait(120); return db.releases.filter((r) => isLive(r)); },
  async settings() { return db.settings; },
  async pledgeCount() { return db.pledges.length; },
  async pledgeStats() {
    const countries = new Set(db.pledges.map((p) => p.country?.trim().toLowerCase()).filter(Boolean)).size;
    const organisations = db.pledges.filter((p) => p.participation && p.participation !== 'individual').length;
    return { total: db.pledges.length, countries, organisations };
  },
  async publicSupporters(limit = 60) {
    return db.pledges.filter((p) => p.showName && !p.hidden && p.firstName).slice(0, limit)
      .map((p) => ({ name: p.firstName!, country: p.country, participation: p.participation ?? 'individual', orgName: p.participation !== 'individual' ? p.orgName : undefined, createdAt: p.createdAt }));
  },

  async submitStory(input, guard) {
    const g = guardCheck(guard); if (g === 'drop') return ok(undefined); if (g) return g;
    await wait();
    db.storySubmissions.unshift({
      id: id(), displayName: input.displayName.trim(), email: input.email.trim(), country: input.country?.trim() || undefined,
      title: input.title.trim(), story: input.story.trim(), themes: input.themes, photoName: input.photo?.name,
      consentStory: input.consentStory, consentPhoto: input.consentPhoto && !!input.photo, privacyAck: input.privacyAck,
      ageConfirmed: input.ageConfirmed, status: 'pending', createdAt: now(),
    });
    persist(); return ok(undefined);
  },
  async submitEnquiry(kind, data, guard) {
    const g = guardCheck(guard); if (g === 'drop') return ok(undefined); if (g) return g;
    if (!isEmail(data.email)) return { ok: false, error: 'Check the email address.', fieldErrors: { email: 'Enter an email address in the format name@example.com.' } };
    await wait();
    db.enquiries.unshift({ id: id(), kind, name: data.name.trim(), email: data.email.trim(), fields: data.fields, status: 'new', createdAt: now() });
    persist(); return ok(undefined);
  },
  async submitPledge(data, guard) {
    const g = guardCheck(guard); if (g === 'drop') return ok({ count: db.pledges.length }); if (g) return g;
    await wait();
    if (!data.declare) return { ok: false, error: 'Please check the form.', fieldErrors: { declare: 'Tick the box to confirm your declaration of support.' } };
    const email = data.email?.trim().toLowerCase() || undefined;
    if (email && db.pledges.some((p) => p.email === email)) return { ok: false, error: 'This email address has already been used to make the declaration. Thank you for standing with us.' };
    const name = data.name?.trim() || undefined;
    db.pledges.unshift({ id: id(), firstName: name, country: data.country?.trim() || undefined, emailOptIn: data.newsOptIn && !!email, email,
      participation: data.participation, orgName: data.participation !== 'individual' ? data.orgName?.trim() || undefined : undefined, showName: data.showName && !!name, hidden: false, createdAt: now() });
    if (data.newsOptIn && data.email && isEmail(data.email) && !db.subscribers.some((s) => s.email === data.email)) {
      db.subscribers.unshift({ id: id(), email: data.email.trim(), consentText: 'Opted in when taking the pledge', status: 'subscribed', createdAt: now() });
    }
    persist(); return ok({ count: db.pledges.length });
  },
  async subscribe(email, consentText, guard) {
    const g = guardCheck(guard); if (g === 'drop') return ok({ confirmEmailSent: false }); if (g) return g;
    await wait();
    const e = email.trim().toLowerCase();
    const existing = db.subscribers.find((s) => s.email === e);
    if (existing) existing.status = 'subscribed';
    else db.subscribers.unshift({ id: id(), email: e, consentText, status: 'subscribed', createdAt: now() });
    persist(); return ok({ confirmEmailSent: false });
  },
  async unsubscribe(email) {
    await wait();
    const s = db.subscribers.find((x) => x.email === email.trim().toLowerCase());
    if (s) { s.status = 'unsubscribed'; persist(); }
    return ok(undefined); // same answer either way, so the form does not reveal who is subscribed
  },

  async confirmSubscription() {
    await wait();
    const s = db.subscribers.find((x) => x.status === 'pending');
    if (s) { s.status = 'subscribed'; persist(); }
    return ok(undefined);
  },

  admin: {
    mode: 'demo',
    async currentUser() { return db.session; },
    async signIn() { return { ok: false, error: 'This preview has no sign-in server. Choose a demo role below to look around.' }; },
    async signInDemo(role: Role) {
      const user = db.admins.find((a) => a.role === role) ?? { id: id(), email: `${role}@demo.invalid`, name: `Demo ${role}`, role };
      db.session = { ...user, isSuper: role === 'owner' }; persist(); return ok(db.session);
    },
    async signOut() { db.session = null; persist(); },
    async list(name) { await wait(120); return [...db[name]] as never; },
    async create(name, item) {
      const rec = { ...item, id: id(), createdAt: now() } as never;
      (db[name] as unknown[]).unshift(rec); persist(); return ok(rec);
    },
    async update(name, recId, patch) {
      const list = db[name] as { id: string }[];
      const i = list.findIndex((x) => x.id === recId);
      if (i < 0) return { ok: false, error: 'That record no longer exists.' };
      list[i] = { ...list[i], ...patch }; persist(); return ok(undefined);
    },
    async remove(name, recId) {
      (db as unknown as Record<string, { id: string }[]>)[name] = (db[name] as { id: string }[]).filter((x) => x.id !== recId);
      persist(); return ok(undefined);
    },
    async saveSettings(patch) { db.settings = { ...db.settings, ...patch }; persist(); return ok(undefined); },
    async publishSubmission(submissionId, story) {
      const sub = db.storySubmissions.find((s) => s.id === submissionId);
      if (!sub) return { ok: false, error: 'Submission not found.' };
      if (!sub.consentStory) return { ok: false, error: 'This contributor did not give permission to publish. It cannot be published.' };
      let slug = slugify(story.slug || story.title); if (db.stories.some((s) => s.slug === slug)) slug += '-' + id().slice(0, 4);
      db.stories.unshift({ ...story, slug, publishPhoto: story.publishPhoto && sub.consentPhoto, id: id(), status: 'approved', createdAt: now(), publishedAt: now() });
      sub.status = 'approved'; persist(); return ok(undefined);
    },
    async submissionPhotoUrl() { return null; },
    async stats() { return null; },
    async team() { return db.admins.map((a) => ({ ...a, addedAt: now(), acceptedAt: now(), lastSignInAt: now() })); },
    async activity() { return []; },
    async restore() { return { ok: false, error: 'The preview does not keep a history.' }; },
    async listMedia() { return []; },
    async uploadMedia() { return { ok: false, error: 'The preview cannot store files. Uploads work on the live site.' }; },
    async removeMedia() { return ok(undefined); },
    async inviteAdmin(input) {
      if (db.admins.some((a) => a.email === input.email)) return { ok: false, error: 'That person is already an administrator.' };
      db.admins.push({ id: id(), ...input }); persist(); return ok({ invited: false });
    },
    async removeAdmin(recId) {
      const target = db.admins.find((a) => a.id === recId);
      if (target?.role === 'owner' && db.admins.filter((a) => a.role === 'owner').length === 1) return { ok: false, error: 'There must always be at least one owner.' };
      db.admins = db.admins.filter((a) => a.id !== recId); persist(); return ok(undefined);
    },
    async requestPasswordReset() { return ok(undefined); },
    pendingPasswordStep: () => null,
    async setPassword() { return ok(undefined); },
  },
};

export function resetDemoData() { db = seed(); persist(); }
