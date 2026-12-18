-- No Woman Is Ugly Movement: database schema, access rules and helpers.
-- Run with the Supabase CLI (`supabase db push`) or paste into the SQL editor.
--
-- Principles
--  * Public visitors can READ only published content. They can never read private
--    submissions, emails, pledges, subscribers or donations.
--  * Public visitors cannot WRITE to any table directly. Every public form goes through
--    the `submit` Edge Function, which validates on the server and writes with the
--    service-role key (never shipped to the browser).
--  * Administrators are authenticated users with a row in admin_profiles. Their role
--    decides what they can read and change; the same matrix is shown in the dashboard.

create extension if not exists citext;

-- ---------- Roles ----------
create type admin_role as enum ('owner', 'editor', 'moderator', 'viewer');

create table admin_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email citext not null unique,
  name text not null check (char_length(name) between 1 and 120),
  role admin_role not null default 'viewer',
  created_at timestamptz not null default now()
);

create or replace function current_admin_role() returns admin_role
language sql stable security definer set search_path = public as $$
  select role from admin_profiles where id = auth.uid()
$$;

create or replace function has_role(variadic roles admin_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(current_admin_role() = any (roles), false)
$$;

-- ---------- Public content ----------
create type publish_status as enum ('draft', 'published');
create type review_status as enum ('pending', 'approved', 'rejected', 'removed');

create table stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,100}$'),
  display_name text not null check (char_length(display_name) between 1 and 80),
  country text check (char_length(country) <= 60),
  title text not null check (char_length(title) between 1 and 140),
  intro text not null check (char_length(intro) <= 400),
  body text not null check (char_length(body) <= 8000),
  themes text[] not null default '{}',
  photo_url text,
  photo_alt text,
  publish_photo boolean not null default false,
  status review_status not null default 'approved',
  submission_id uuid,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,100}$'),
  title text not null check (char_length(title) between 1 and 200),
  standfirst text not null check (char_length(standfirst) <= 400),
  body text not null,
  author text not null,
  image_url text,
  image_alt text,
  status publish_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  check (image_url is null or image_alt is not null)
);

create table events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,100}$'),
  title text not null,
  summary text not null,
  body text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  venue text not null default '',
  city text not null default '',
  online boolean not null default false,
  registration_url text check (registration_url is null or registration_url ~ '^https://'),
  status publish_status not null default 'draft',
  created_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);

create table resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  audience text[] not null default '{}',
  format text not null default '',
  file_url text,
  in_development boolean not null default true,
  status publish_status not null default 'draft',
  created_at timestamptz not null default now()
);

create table music_releases (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null check (kind in ('Anthem', 'Single', 'Album', 'Music video')),
  released_on date,
  description text not null default '',
  artwork_url text,
  spotify_url text check (spotify_url is null or spotify_url ~ '^https://open\.spotify\.com/'),
  apple_music_url text check (apple_music_url is null or apple_music_url ~ '^https://music\.apple\.com/'),
  youtube_url text check (youtube_url is null or youtube_url ~ '^https://(www\.)?(youtube\.com|youtu\.be)/'),
  status publish_status not null default 'draft',
  created_at timestamptz not null default now()
);

create table site_settings (
  id int primary key default 1 check (id = 1),
  convener_published boolean not null default false,
  convener_bio text not null default '',
  convener_message text not null default '',
  convener_photo_url text,
  music_published boolean not null default false,
  donations_live boolean not null default false,
  check (not convener_published or (char_length(convener_bio) > 0 and char_length(convener_message) > 0))
);
insert into site_settings (id) values (1);

-- ---------- Private submissions ----------
create table story_submissions (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (char_length(display_name) between 1 and 80),
  email citext not null check (char_length(email) <= 254),
  country text check (char_length(country) <= 60),
  title text not null check (char_length(title) between 1 and 140),
  story text not null check (char_length(story) between 150 and 6000),
  themes text[] not null default '{}',
  photo_path text,               -- path inside the private 'story-photos' bucket
  photo_name text,
  consent_story boolean not null,
  consent_photo boolean not null default false,
  privacy_ack boolean not null check (privacy_ack),
  age_confirmed boolean not null check (age_confirmed),
  status review_status not null default 'pending',
  moderator_note text,
  ip_hash text,
  created_at timestamptz not null default now()
);

create type enquiry_kind as enum ('volunteer', 'ambassador', 'partner', 'school', 'contact', 'removal');
create table enquiries (
  id uuid primary key default gen_random_uuid(),
  kind enquiry_kind not null,
  name text not null check (char_length(name) between 1 and 80),
  email citext not null check (char_length(email) <= 254),
  fields jsonb not null default '{}',
  status text not null default 'new' check (status in ('new', 'in-progress', 'closed')),
  ip_hash text,
  created_at timestamptz not null default now()
);

create table pledges (
  id uuid primary key default gen_random_uuid(),
  first_name text check (char_length(first_name) <= 80),
  country text check (char_length(country) <= 60),
  email_opt_in boolean not null default false,
  email citext,
  ip_hash text,
  created_at timestamptz not null default now(),
  check (email_opt_in or email is null)
);

create table subscribers (
  id uuid primary key default gen_random_uuid(),
  email citext not null unique,
  consent_text text not null,
  status text not null default 'pending' check (status in ('pending', 'subscribed', 'unsubscribed')),
  confirm_token uuid not null default gen_random_uuid(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

create table donations (
  id uuid primary key default gen_random_uuid(),
  amount_pence int not null check (amount_pence > 0),
  currency text not null check (currency in ('GBP', 'USD', 'EUR', 'NGN')),
  frequency text not null check (frequency in ('one-off', 'monthly')),
  status text not null default 'intent' check (status in ('intent', 'paid', 'failed', 'refunded')),
  provider_ref text unique,
  receipt_sent boolean not null default false,
  created_at timestamptz not null default now()
);

-- Simple per-IP rate limit store used by the submit function.
create table submit_log (ip_hash text not null, kind text not null, at timestamptz not null default now());
create index on submit_log (ip_hash, at);

-- ---------- Row-level security ----------
alter table admin_profiles enable row level security;
alter table stories enable row level security;
alter table articles enable row level security;
alter table events enable row level security;
alter table resources enable row level security;
alter table music_releases enable row level security;
alter table site_settings enable row level security;
alter table story_submissions enable row level security;
alter table enquiries enable row level security;
alter table pledges enable row level security;
alter table subscribers enable row level security;
alter table donations enable row level security;
alter table submit_log enable row level security; -- no policies: service role only

-- Public reads: published content only.
create policy "public reads approved stories" on stories for select using (status = 'approved');
create policy "public reads published articles" on articles for select using (status = 'published');
create policy "public reads published events" on events for select using (status = 'published');
create policy "public reads published resources" on resources for select using (status = 'published');
create policy "public reads published music" on music_releases for select using (status = 'published');
create policy "public reads settings" on site_settings for select using (true);

-- Staff reads of everything in content tables.
create policy "staff read stories" on stories for select using (has_role('owner', 'editor', 'moderator', 'viewer'));
create policy "staff read articles" on articles for select using (has_role('owner', 'editor', 'moderator', 'viewer'));
create policy "staff read events" on events for select using (has_role('owner', 'editor', 'moderator', 'viewer'));
create policy "staff read resources" on resources for select using (has_role('owner', 'editor', 'moderator', 'viewer'));
create policy "staff read music" on music_releases for select using (has_role('owner', 'editor', 'moderator', 'viewer'));

-- Content writes.
create policy "editors write articles" on articles for all using (has_role('owner', 'editor')) with check (has_role('owner', 'editor'));
create policy "editors write events" on events for all using (has_role('owner', 'editor')) with check (has_role('owner', 'editor'));
create policy "editors write resources" on resources for all using (has_role('owner', 'editor')) with check (has_role('owner', 'editor'));
create policy "editors write music" on music_releases for all using (has_role('owner', 'editor')) with check (has_role('owner', 'editor'));
create policy "editors write settings" on site_settings for update using (has_role('owner', 'editor')) with check (has_role('owner', 'editor'));
create policy "moderators write stories" on stories for update using (has_role('owner', 'moderator')) with check (has_role('owner', 'moderator'));
create policy "moderators delete stories" on stories for delete using (has_role('owner', 'moderator'));

-- Private records.
create policy "moderators read submissions" on story_submissions for select using (has_role('owner', 'moderator'));
create policy "moderators update submissions" on story_submissions for update using (has_role('owner', 'moderator')) with check (has_role('owner', 'moderator'));
create policy "owner deletes submissions" on story_submissions for delete using (has_role('owner'));
create policy "staff read enquiries" on enquiries for select using (has_role('owner', 'editor'));
create policy "staff update enquiries" on enquiries for update using (has_role('owner', 'editor')) with check (has_role('owner', 'editor'));
create policy "staff delete enquiries" on enquiries for delete using (has_role('owner', 'editor'));
create policy "read pledges" on pledges for select using (has_role('owner', 'moderator'));
create policy "owner reads subscribers" on subscribers for select using (has_role('owner'));
create policy "owner updates subscribers" on subscribers for update using (has_role('owner')) with check (has_role('owner'));
create policy "owner reads donations" on donations for select using (has_role('owner'));
create policy "admins read own profile" on admin_profiles for select using (id = auth.uid() or has_role('owner'));
create policy "owner manages admins" on admin_profiles for update using (has_role('owner')) with check (has_role('owner'));

-- Donations live may only be switched by the owner.
create or replace function guard_donations_live() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.donations_live is distinct from old.donations_live and not has_role('owner') then
    raise exception 'Only the owner can change online donations';
  end if;
  return new;
end $$;
create trigger site_settings_donations before update on site_settings for each row execute function guard_donations_live();

-- Keep at least one owner.
create or replace function guard_last_owner() returns trigger language plpgsql as $$
begin
  if old.role = 'owner' and new.role <> 'owner' and (select count(*) from admin_profiles where role = 'owner') = 1 then
    raise exception 'There must always be at least one owner';
  end if;
  return new;
end $$;
create trigger admin_profiles_last_owner before update on admin_profiles for each row execute function guard_last_owner();

-- ---------- Functions used by the site ----------
-- Public pledge count, derived only from stored rows.
create or replace function pledge_count() returns int
language sql stable security definer set search_path = public as $$ select count(*)::int from pledges $$;
grant execute on function pledge_count() to anon, authenticated;

-- Moderation: publish an approved submission. Refuses without the contributor's consent.
create or replace function publish_story_submission(submission_id uuid, story jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare s story_submissions; new_id uuid; base_slug text; final_slug text;
begin
  if not has_role('owner', 'moderator') then raise exception 'Not allowed'; end if;
  select * into s from story_submissions where id = submission_id for update;
  if not found then raise exception 'Submission not found'; end if;
  if not s.consent_story then raise exception 'The contributor did not give permission to publish'; end if;
  base_slug := coalesce(nullif(story->>'slug', ''), regexp_replace(lower(s.title), '[^a-z0-9]+', '-', 'g'));
  final_slug := base_slug;
  if exists (select 1 from stories where slug = final_slug) then final_slug := base_slug || '-' || substr(gen_random_uuid()::text, 1, 4); end if;
  insert into stories (slug, display_name, country, title, intro, body, themes, photo_url, photo_alt, publish_photo, status, submission_id, published_at)
  values (final_slug, s.display_name, story->>'country', story->>'title', story->>'intro', story->>'body',
          coalesce(array(select jsonb_array_elements_text(story->'themes')), '{}'),
          story->>'photo_url', story->>'photo_alt', coalesce((story->>'publish_photo')::boolean, false) and s.consent_photo,
          'approved', s.id, now())
  returning id into new_id;
  update story_submissions set status = 'approved' where id = s.id;
  return new_id;
end $$;
grant execute on function publish_story_submission(uuid, jsonb) to authenticated;

-- ---------- Storage ----------
-- story-photos: private. Contributors upload through the Edge Function only.
-- site-media: public. Editors upload article images, artwork and resource PDFs.
insert into storage.buckets (id, name, public) values ('story-photos', 'story-photos', false) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('site-media', 'site-media', true) on conflict do nothing;
create policy "moderators view story photos" on storage.objects for select using (bucket_id = 'story-photos' and has_role('owner', 'moderator'));
create policy "editors upload site media" on storage.objects for insert with check (bucket_id = 'site-media' and has_role('owner', 'editor', 'moderator'));
create policy "editors change site media" on storage.objects for update using (bucket_id = 'site-media' and has_role('owner', 'editor', 'moderator'));
create policy "editors delete site media" on storage.objects for delete using (bucket_id = 'site-media' and has_role('owner', 'editor'));
