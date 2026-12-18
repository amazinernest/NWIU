import type {
  AdminUser, Article, MediaFile, CollectionName, Collections, EnquiryKind, EventItem, MusicRelease, Resource,
  Result, Role, SiteSettings, SpamGuard, Story, StoryInput, SiteStats, TrackKind } from './types';

export interface PublicApi {
  publishedStories(): Promise<Story[]>;
  story(slug: string): Promise<Story | null>;
  publishedArticles(): Promise<Article[]>;
  article(slug: string): Promise<Article | null>;
  upcomingEvents(): Promise<EventItem[]>;
  event(slug: string): Promise<EventItem | null>;
  resources(): Promise<Resource[]>;
  releases(): Promise<MusicRelease[]>;
  /** Counts a page view, music play or download. Never throws, never waits. */
  track(kind: TrackKind, path: string, releaseId?: string): void;
  settings(): Promise<SiteSettings>;
  /** Count of stored, validated pledges. Null when the backend cannot say. */
  pledgeCount(): Promise<number | null>;

  submitStory(input: StoryInput, guard: SpamGuard): Promise<Result>;
  submitEnquiry(kind: EnquiryKind, data: { name: string; email: string; fields: Record<string, string> }, guard: SpamGuard): Promise<Result>;
  submitPledge(data: { firstName?: string; country?: string; email?: string; emailOptIn: boolean }, guard: SpamGuard): Promise<Result<{ count: number | null; confirmEmailSent?: boolean }>>;
  /** confirmEmailSent: false means the address was subscribed straight away (no email service yet). */
  subscribe(email: string, consentText: string, guard: SpamGuard): Promise<Result<{ confirmEmailSent?: boolean }>>;
  unsubscribe(email: string): Promise<Result>;
  confirmSubscription(token: string): Promise<Result>;
}

export interface AdminApi {
  mode: 'demo' | 'live';
  currentUser(): Promise<AdminUser | null>;
  signIn(email: string, password: string): Promise<Result<AdminUser>>;
  signInDemo?(role: Role): Promise<Result<AdminUser>>;
  signOut(): Promise<void>;
  list<K extends CollectionName>(name: K): Promise<Collections[K][]>;
  create<K extends CollectionName>(name: K, item: Omit<Collections[K], 'id' | 'createdAt'>): Promise<Result<Collections[K]>>;
  update<K extends CollectionName>(name: K, id: string, patch: Partial<Collections[K]>): Promise<Result>;
  remove(name: CollectionName, id: string): Promise<Result>;
  saveSettings(patch: Partial<SiteSettings>): Promise<Result>;
  /** Moderation: turns an approved private submission into a public story. */
  publishSubmission(submissionId: string, story: Omit<Story, 'id' | 'createdAt' | 'status' | 'publishedAt'>, photoPath?: string): Promise<Result>;

  /** Short-lived link to a contributor's private photo, for moderators. */
  submissionPhotoUrl(path: string): Promise<string | null>;

  /** Media library: public files used in articles, resources and music. */
  listMedia(): Promise<MediaFile[]>;
  uploadMedia(file: File): Promise<Result<MediaFile>>;
  removeMedia(name: string): Promise<Result>;

  /** Owner only: invite a new administrator by email, or remove one. */
  /** Visitor and music figures for the dashboard. */
  stats(days: number): Promise<SiteStats | null>;

  inviteAdmin(input: { email: string; name: string; role: Role }): Promise<Result<{ invited: boolean }>>;
  removeAdmin(id: string): Promise<Result>;

  /** Password help: reset email, and the "choose a password" step after an invite or reset link. */
  requestPasswordReset(email: string): Promise<Result>;
  pendingPasswordStep(): 'invite' | 'recovery' | null;
  setPassword(password: string): Promise<Result>;
}

export type DataService = PublicApi & { admin: AdminApi };

/** Who may read and change each collection. Mirrored by row-level security in supabase/migrations. */
export const access: Record<CollectionName | 'settings', { read: Role[]; write: Role[] }> = {
  stories: { read: ['owner', 'editor', 'moderator', 'viewer'], write: ['owner', 'moderator'] },
  storySubmissions: { read: ['owner', 'moderator'], write: ['owner', 'moderator'] },
  articles: { read: ['owner', 'editor', 'moderator', 'viewer'], write: ['owner', 'editor'] },
  events: { read: ['owner', 'editor', 'moderator', 'viewer'], write: ['owner', 'editor'] },
  resources: { read: ['owner', 'editor', 'moderator', 'viewer'], write: ['owner', 'editor'] },
  releases: { read: ['owner', 'editor', 'moderator', 'viewer'], write: ['owner', 'editor'] },
  settings: { read: ['owner', 'editor', 'moderator', 'viewer'], write: ['owner', 'editor'] },
  enquiries: { read: ['owner', 'editor'], write: ['owner', 'editor'] },
  pledges: { read: ['owner', 'moderator'], write: ['owner'] },
  subscribers: { read: ['owner'], write: ['owner'] },
  donations: { read: ['owner'], write: ['owner'] },
  admins: { read: ['owner'], write: ['owner'] },
};

export const can = (role: Role | undefined, name: CollectionName | 'settings', op: 'read' | 'write') =>
  !!role && access[name][op].includes(role);
