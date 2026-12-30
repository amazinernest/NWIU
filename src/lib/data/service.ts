import type {
  AdminUser, Article, PledgeInput, PledgeStats, PublicSupporter, MediaFile, CollectionName, Collections, EnquiryKind, EventItem, MusicRelease, Resource,
  Result, Role, SiteSettings, PublicFace, FaceInput, FaceRecord, PublicYouthVoice, YouthInput, YouthRecord, FaceWithdrawal, WithdrawalInput, FacesHistoryEntry, FaceAction, SpamGuard, Story, StoryInput, SiteStats, TrackKind, TeamMember, AuditEntry, PublicStats } from './types';

export interface PublicApi {
  publishedStories(): Promise<Story[]>;
  story(slug: string): Promise<Story | null>;
  publishedArticles(): Promise<Article[]>;
  article(slug: string): Promise<Article | null>;
  upcomingEvents(): Promise<EventItem[]>;
  event(slug: string): Promise<EventItem | null>;
  resources(): Promise<Resource[]>;
  releases(): Promise<MusicRelease[]>;
  /** Figures shown on the website (null when the owner has turned them off). */
  publicStats(): Promise<PublicStats | null>;
  /** Counts a page view, music play or download. Never throws, never waits. */
  track(kind: TrackKind, path: string, releaseId?: string): void;
  settings(): Promise<SiteSettings>;
  /** Count of stored, validated pledges. Null when the backend cannot say. */
  pledgeCount(): Promise<number | null>;
  /** Total declarations, countries and organisations. Null when the backend cannot say. */
  pledgeStats(): Promise<PledgeStats | null>;
  /** Names of supporters who agreed to be shown publicly, newest first. */
  publicSupporters(limit?: number): Promise<PublicSupporter[]>;

  submitStory(input: StoryInput, guard: SpamGuard): Promise<Result>;
  submitEnquiry(kind: EnquiryKind, data: { name: string; email: string; fields: Record<string, string> }, guard: SpamGuard): Promise<Result>;
  submitPledge(data: PledgeInput, guard: SpamGuard): Promise<Result<{ count: number | null; confirmEmailSent?: boolean }>>;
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
  /** Super admin: the team with invitation status, the audit trail, and undo. */
  team(): Promise<TeamMember[]>;
  activity(opts?: { actorId?: string; area?: string; limit?: number }): Promise<AuditEntry[]>;
  restore(entryId: number): Promise<Result>;
  /** Visitor and music figures for the dashboard. */
  stats(days: number): Promise<SiteStats | null>;

  inviteAdmin(input: { email: string; name: string; role: Role }): Promise<Result<{ invited: boolean }>>;
  removeAdmin(id: string): Promise<Result>;

  /** Password help: reset email, and the "choose a password" step after an invite or reset link. */
  requestPasswordReset(email: string): Promise<Result>;
  pendingPasswordStep(): 'invite' | 'recovery' | null;
  setPassword(password: string): Promise<Result>;
}

/** Faces of the Movement and Young Voices. */
export interface FacesApi {
  gallery(): Promise<PublicFace[]>;
  youthVoices(): Promise<PublicYouthVoice[]>;
  submit(input: FaceInput, guard: SpamGuard): Promise<Result<{ confirmEmailSent?: boolean }>>;
  submitYouth(input: YouthInput, guard: SpamGuard): Promise<Result>;
  withdraw(input: WithdrawalInput, guard: SpamGuard): Promise<Result>;
  // staff
  list(): Promise<FaceRecord[]>;
  listYouth(): Promise<YouthRecord[]>;
  withdrawals(): Promise<FaceWithdrawal[]>;
  photoUrl(path: string): Promise<string | null>;
  act(kind: 'adult' | 'youth', action: FaceAction, id: string, extra?: { note?: string; fields?: Record<string, unknown> }): Promise<Result<{ emailed?: boolean }>>;
  history(): Promise<FacesHistoryEntry[]>;
  /** Make a published profile this week's Supporter of the Week (null ends it). */
  setSpotlight(id: string, on: boolean): Promise<Result>;
  /** Attach or remove a YouTube video testimonial (needs the person's video permission). */
  setVideo(id: string, url: string | null): Promise<Result>;
}

export type DataService = PublicApi & { admin: AdminApi; faces: FacesApi };

export type Area = CollectionName | 'settings' | 'media' | 'statistics' | 'faces' | 'youth';
export type Level = 'none' | 'view' | 'edit';

/** The areas the super admin can grant, in the order the dashboard lists them. */
export const areas: { key: Area; label: string }[] = [
  { key: 'statistics', label: 'Statistics' },
  { key: 'storySubmissions', label: 'Story submissions (private)' },
  { key: 'stories', label: 'Published stories' },
  { key: 'enquiries', label: 'Applications and enquiries' },
  { key: 'articles', label: 'News articles' },
  { key: 'events', label: 'Events' },
  { key: 'resources', label: 'Education resources' },
  { key: 'releases', label: 'Music releases' },
  { key: 'media', label: 'Media library' },
  { key: 'faces', label: 'Faces of the Movement (adults)' },
  { key: 'youth', label: 'Young Voices (safeguarding staff only)' },
  { key: 'pledges', label: 'Pledges' },
  { key: 'subscribers', label: 'Newsletter subscribers' },
  { key: 'donations', label: 'Donations' },
  { key: 'settings', label: 'Site content' },
];

/** Role defaults. Mirrors default_perm() in supabase/migrations/008, which the database enforces. */
export function defaultLevel(role: Role, area: Area): Level {
  if (role === 'owner') return 'edit';
  switch (area) {
    case 'articles': case 'events': case 'resources': case 'releases': case 'settings': case 'media':
      return role === 'editor' ? 'edit' : role === 'moderator' ? (area === 'media' ? 'edit' : 'view') : 'view';
    case 'stories': return role === 'moderator' ? 'edit' : 'view';
    case 'storySubmissions': return role === 'moderator' ? 'edit' : 'none';
    case 'enquiries': return role === 'editor' ? 'edit' : 'none';
    case 'pledges': return role === 'moderator' ? 'view' : 'none';
    case 'faces': return role === 'moderator' ? 'edit' : role === 'editor' ? 'view' : 'none';
    case 'youth': return 'none';
    case 'statistics': return 'view';
    default: return 'none';
  }
}

export function levelFor(user: Pick<AdminUser, 'role' | 'permissions' | 'isSuper'> | undefined, area: Area): Level {
  if (!user) return 'none';
  if (area === 'admins') return user.isSuper ? 'edit' : 'none';
  if (user.role === 'owner') return 'edit';
  return (user.permissions?.[area] as Level | undefined) ?? defaultLevel(user.role, area);
}

export const can = (user: AdminUser | undefined, area: Area, op: 'read' | 'write') => {
  const l = levelFor(user, area);
  return op === 'read' ? l !== 'none' : l === 'edit';
};
