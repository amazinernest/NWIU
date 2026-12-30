import type { StoryTheme } from '../../content/site';

export type ReviewStatus = 'pending' | 'approved' | 'rejected' | 'removed';
export type PublishStatus = 'draft' | 'published';

export interface Story {
  id: string;
  slug: string;
  displayName: string;
  country?: string;
  title: string;
  intro: string;
  body: string;
  themes: StoryTheme[];
  photoUrl?: string;
  photoAlt?: string;
  publishPhoto: boolean;
  status: ReviewStatus;
  publishedAt?: string;
  createdAt: string;
}

/** Private submission. Email never leaves the admin area. */
export interface StorySubmission {
  id: string;
  displayName: string;
  email: string;
  country?: string;
  title: string;
  story: string;
  themes: StoryTheme[];
  photoName?: string;
  /** Path inside the private story-photos bucket (live site only). */
  photoPath?: string;
  consentStory: boolean;
  consentPhoto: boolean;
  privacyAck: boolean;
  ageConfirmed: boolean;
  status: ReviewStatus;
  moderatorNote?: string;
  createdAt: string;
}

export interface Article {
  /** Scheduled go-live time; null means as soon as it is published. */
  publishAt?: string | null;
  id: string;
  slug: string;
  title: string;
  standfirst: string;
  body: string; // paragraphs separated by blank lines; lines starting "## " are subheadings
  author: string;
  imageUrl?: string;
  imageAlt?: string;
  status: PublishStatus;
  publishedAt?: string;
  createdAt: string;
}

export interface EventItem {
  /** Scheduled go-live time; null means as soon as it is published. */
  publishAt?: string | null;
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  startsAt: string;
  endsAt?: string;
  venue: string;
  city: string;
  online: boolean;
  registrationUrl?: string;
  status: PublishStatus;
  createdAt: string;
}

export type ResourceAudience = 'Schools' | 'Teachers' | 'Parents and carers' | 'Young people' | 'Youth organisations';
export interface Resource {
  /** Scheduled go-live time; null means as soon as it is published. */
  publishAt?: string | null;
  id: string;
  title: string;
  description: string;
  audience: ResourceAudience[];
  format: string;
  fileUrl?: string;
  inDevelopment: boolean;
  status: PublishStatus;
  createdAt: string;
}

export interface MusicRelease {
  /** Scheduled go-live time; null means as soon as it is published. */
  publishAt?: string | null;
  id: string;
  title: string;
  kind: 'Anthem' | 'Single' | 'Album' | 'Music video';
  releasedOn?: string;
  description: string;
  artworkUrl?: string;
  spotifyUrl?: string;
  appleMusicUrl?: string;
  youtubeUrl?: string;
  /** Uploaded audio file in the media library. */
  audioUrl?: string;
  allowDownload?: boolean;
  status: PublishStatus;
  createdAt: string;
}

export interface SiteSettings {
  convenerPublished: boolean;
  convenerBio: string;
  convenerMessage: string;
  convenerPhotoUrl?: string;
  musicPublished: boolean;
  donationsLive: boolean;
  showPublicStats?: boolean;
  /** Young Voices form accepts contributions. Off until the safeguarding lead turns it on. */
  youthOpen?: boolean;
}

export type EnquiryKind = 'volunteer' | 'ambassador' | 'partner' | 'school' | 'contact' | 'removal' | 'fitness' | 'support' | 'mentor';
export interface Enquiry {
  id: string;
  kind: EnquiryKind;
  name: string;
  email: string;
  fields: Record<string, string>;
  status: 'new' | 'in-progress' | 'closed';
  createdAt: string;
}

export type Participation = 'individual' | 'organisation' | 'school' | 'community';

export interface Pledge {
  id: string;
  /** Full name (the column kept its old name). */
  firstName?: string;
  country?: string;
  /** Asked for NWIU news. */
  emailOptIn: boolean;
  email?: string;
  participation?: Participation;
  orgName?: string;
  showName?: boolean;
  hidden?: boolean;
  createdAt: string;
}

export interface PledgeInput {
  name?: string;
  country?: string;
  email?: string;
  newsOptIn: boolean;
  participation: Participation;
  orgName?: string;
  showName: boolean;
  declare: boolean;
}

export interface PledgeStats { total: number; countries: number; organisations: number }
export interface PublicSupporter { name: string; country?: string; participation: Participation; orgName?: string; createdAt: string }

export interface Subscriber {
  id: string;
  email: string;
  consentText: string;
  status: 'pending' | 'subscribed' | 'unsubscribed';
  createdAt: string;
}

export interface Donation {
  id: string;
  amountPence: number;
  currency: 'GBP' | 'USD' | 'EUR' | 'NGN';
  frequency: 'one-off' | 'monthly';
  status: 'intent' | 'paid' | 'failed' | 'refunded';
  providerRef?: string;
  receiptSent: boolean;
  createdAt: string;
}

export type Role = 'owner' | 'editor' | 'moderator' | 'viewer';
export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  /** Per-area overrides set by the super admin: { articles: 'view', ... }. */
  permissions?: Record<string, 'none' | 'view' | 'edit'> | null;
  isSuper?: boolean;
}

export interface TeamMember extends AdminUser {
  addedAt: string;
  invitedAt?: string | null;
  acceptedAt?: string | null;
  lastSignInAt?: string | null;
}

export interface AuditEntry {
  id: number;
  at: string;
  actorId?: string | null;
  actorName?: string | null;
  actorEmail?: string | null;
  action: 'created' | 'edited' | 'deleted' | 'accepted' | 'signed_in' | 'invited' | 'removed' | 'restored';
  area?: string | null;
  tableName?: string | null;
  recordId?: string | null;
  label?: string | null;
  changes?: Record<string, unknown> | null;
  restoredAt?: string | null;
}

export interface PublicStats {
  visitors: number; views: number; places: number; pledges: number; stories: number; plays: number; downloads: number;
  music: Record<string, { plays: number; downloads: number }>;
}

export interface Collections {
  stories: Story;
  storySubmissions: StorySubmission;
  articles: Article;
  events: EventItem;
  resources: Resource;
  releases: MusicRelease;
  enquiries: Enquiry;
  pledges: Pledge;
  subscribers: Subscriber;
  donations: Donation;
  admins: AdminUser;
}
export type CollectionName = keyof Collections;

export interface StoryInput {
  displayName: string;
  email: string;
  country?: string;
  title: string;
  story: string;
  themes: StoryTheme[];
  photo?: File | null;
  consentStory: boolean;
  consentPhoto: boolean;
  privacyAck: boolean;
  ageConfirmed: boolean;
}

/** Everything a public form sends also carries these anti-spam fields. */
export interface SpamGuard {
  website?: string; // honeypot, must be empty
  startedAt: number; // ms timestamp when the form was first shown
  turnstileToken?: string;
}

export type Result<T = void> = { ok: true; data: T } | { ok: false; error: string; fieldErrors?: Record<string, string> };

/** A file in the public media library (images, PDFs, audio for the site). */
export interface MediaFile {
  name: string;
  url: string;
  size: number;
  type: string;
  createdAt: string;
}

export type TrackKind = 'view' | 'play' | 'download';

export interface SiteStats {
  since: string;
  views: number; visitors: number; viewsAllTime: number; viewsToday: number; visitorsToday: number;
  plays: number; downloads: number;
  daily: { day: string; views: number; visitors: number }[];
  pages: { path: string; views: number }[];
  countries: { country: string; visitors: number }[];
  music: { id: string; title: string; plays: number; downloads: number; playsAllTime: number; downloadsAllTime: number }[];
}

// ---------- Faces of the Movement ----------

export const FACE_VALUES = ['Respect', 'Dignity', 'Confidence', 'Inclusion', 'Kindness', 'Self-worth', 'Equality', 'Empathy', 'Courage', 'Diversity'] as const;
export type FaceStatus = 'pending' | 'under_review' | 'approved' | 'rejected' | 'amendment_required' | 'published' | 'withdrawn';

/** What the public gallery shows. Never contains email, full name or private notes. */
export interface PublicFace {
  id: string; displayName: string; profession: string; country: string; city?: string | null;
  statement: string; valuesRepresented: string[]; photoUrl: string; featured: boolean; publishedAt: string;
  /** This week's Supporter of the Week. */
  spotlight?: boolean; spotlightAt?: string | null;
  /** YouTube video testimonial, only when the person agreed to video. */
  videoUrl?: string | null;
}
export interface FaceInput {
  fullName: string; displayName: string; email: string; country: string; city?: string; profession: string;
  photo: File | null; whySupport: string; statement: string; values: string[]; socialHandle?: string; websiteUrl?: string;
  consentWebsite: boolean; consentSocial: boolean; consentPrint: boolean; consentVideo: boolean; privacyAck: boolean; ageConfirmed: boolean;
}
/** Full record, staff only. */
export interface FaceRecord {
  id: string; fullName: string; displayName: string; email: string; country: string; city?: string | null; profession: string;
  photoPath?: string | null; photoUrl?: string | null; whySupport: string; statement: string; valuesRepresented: string[];
  socialHandle?: string | null; websiteUrl?: string | null;
  consentWebsite: boolean; consentSocial: boolean; consentPrint: boolean; consentVideo: boolean; privacyAck: boolean; ageConfirmed: boolean; consentAt: string;
  status: FaceStatus; featured: boolean; adminNote?: string | null; reviewedAt?: string | null; publishedAt?: string | null; reviewDueAt?: string | null;
  spotlightAt?: string | null; videoUrl?: string | null;
  createdAt: string; updatedAt?: string;
}

export interface PublicYouthVoice { id: string; chosenName: string; ageBand: '13-15' | '16-17'; country?: string | null; contribution: string; publishedAt: string; }
export interface YouthInput {
  chosenName: string; ageBand: '13-15' | '16-17' | ''; country?: string; contribution: string;
  guardianName: string; guardianEmail: string; guardianRelationship: string; guardianPermission: boolean; youngAgreement: boolean;
}
export interface YouthRecord {
  id: string; chosenName: string; ageBand: '13-15' | '16-17'; country?: string | null; contribution: string; publicContribution?: string | null;
  guardianName: string; guardianEmail: string; guardianRelationship: string; guardianPermission: boolean; youngAgreement: boolean; consentAt: string;
  status: FaceStatus; adminNote?: string | null; safeguardingApprovedAt?: string | null; publishedAt?: string | null; createdAt: string;
}
export interface FaceWithdrawal { id: string; kind: 'adult' | 'youth'; name: string; email: string; details?: string | null; status: 'new' | 'done'; handledAt?: string | null; createdAt: string; }
export interface WithdrawalInput { kind: 'adult' | 'youth'; name: string; email: string; details?: string }
export interface FacesHistoryEntry { id: number; at: string; actorName?: string | null; action: string; area: 'faces' | 'youth'; label?: string | null; changes?: Record<string, unknown> | null }
export type FaceAction = 'review' | 'approve' | 'reject' | 'amend' | 'edit' | 'publish' | 'unpublish' | 'withdraw' | 'erase' | 'renew' | 'withdrawal_done';
