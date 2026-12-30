-- FACES OF THE MOVEMENT
-- Adult supporters (faces), Young Voices aged 13-17 (youth_voices) and withdrawal
-- requests. Nothing is public until a member of staff publishes it. Photos sit in a
-- private bucket; on publication the server copies the approved photo to site-media.
-- Young Voices are kept apart, under their own permission area ('youth'), which only
-- owners have unless the super admin grants it.

create type face_status as enum ('pending', 'under_review', 'approved', 'rejected', 'amendment_required', 'published', 'withdrawn');

create table faces (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 1 and 120),
  display_name text not null check (char_length(display_name) between 1 and 80),
  email citext not null check (char_length(email) <= 254),
  country text not null check (char_length(country) <= 60),
  city text check (char_length(city) <= 80),
  profession text not null check (char_length(profession) <= 100),
  photo_path text,                          -- private: face-photos bucket
  photo_url text,                           -- public copy, set only while published
  why_support text not null check (char_length(why_support) between 1 and 2000),
  statement text not null check (char_length(statement) between 1 and 300),
  values_represented text[] not null default '{}',
  social_handle text check (char_length(social_handle) <= 100),
  website_url text check (char_length(website_url) <= 300),
  consent_website boolean not null default false,
  consent_social boolean not null default false,
  consent_print boolean not null default false,
  consent_video boolean not null default false,
  privacy_ack boolean not null default false,
  age_confirmed boolean not null default false,
  consent_at timestamptz not null default now(),
  status face_status not null default 'pending',
  featured boolean not null default false,
  admin_note text check (char_length(admin_note) <= 2000),   -- reason or amendment request shown to staff
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  published_at timestamptz,
  review_due_at timestamptz,                -- six months after publication; renewed permission needed
  ip_hash text
);
create index faces_status_idx on faces (status, created_at desc);

create table youth_voices (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  chosen_name text not null check (char_length(chosen_name) between 1 and 60),
  age_band text not null check (age_band in ('13-15', '16-17')),
  country text check (char_length(country) <= 60),
  contribution text not null check (char_length(contribution) between 1 and 1500),
  public_contribution text check (char_length(public_contribution) <= 1500),  -- edited by safeguarding staff to remove identifying details
  guardian_name text not null check (char_length(guardian_name) between 1 and 120),
  guardian_email citext not null check (char_length(guardian_email) <= 254),
  guardian_relationship text not null check (char_length(guardian_relationship) <= 60),
  guardian_permission boolean not null default false,
  young_agreement boolean not null default false,
  consent_at timestamptz not null default now(),
  status face_status not null default 'pending',
  admin_note text check (char_length(admin_note) <= 2000),
  safeguarding_approved_by uuid references auth.users(id) on delete set null,
  safeguarding_approved_at timestamptz,
  published_at timestamptz,
  ip_hash text,
  check (guardian_permission and young_agreement)
);
create index youth_voices_status_idx on youth_voices (status, created_at desc);

create table face_withdrawals (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('adult', 'youth')),
  name text not null check (char_length(name) <= 120),
  email citext not null check (char_length(email) <= 254),
  details text check (char_length(details) <= 2000),
  status text not null default 'new' check (status in ('new', 'done')),
  handled_by uuid references auth.users(id) on delete set null,
  handled_at timestamptz,
  ip_hash text
);

-- A switch for the safeguarding lead: Young Voices submissions stay closed until it is turned on.
alter table site_settings add column if not exists youth_open boolean not null default false;

-- updated_at
create or replace function touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;
create trigger faces_touch before update on faces for each row execute function touch_updated_at();
create trigger youth_voices_touch before update on youth_voices for each row execute function touch_updated_at();

-- Permission areas: faces (adults) and youth (Young Voices, restricted).
create or replace function default_perm(r admin_role, area text) returns text
language sql immutable set search_path = public as $$
  select case
    when r = 'owner' then 'edit'
    when area in ('articles', 'events', 'resources', 'releases', 'settings', 'media') then
      case r when 'editor' then 'edit' when 'moderator' then (case when area = 'media' then 'edit' else 'view' end) else 'view' end
    when area = 'stories' then case r when 'moderator' then 'edit' else 'view' end
    when area = 'storySubmissions' then case r when 'moderator' then 'edit' else 'none' end
    when area = 'enquiries' then case r when 'editor' then 'edit' else 'none' end
    when area = 'pledges' then case r when 'moderator' then 'view' else 'none' end
    when area = 'faces' then case r when 'moderator' then 'edit' when 'editor' then 'view' else 'none' end
    when area = 'youth' then 'none'
    when area = 'statistics' then 'view'
    else 'none'
  end
$$;

create or replace function area_for(t text) returns text language sql immutable set search_path = public as $$
  select case t when 'music_releases' then 'releases' when 'story_submissions' then 'storySubmissions'
    when 'site_settings' then 'settings' when 'admin_profiles' then 'admins'
    when 'faces' then 'faces' when 'face_withdrawals' then 'faces' when 'youth_voices' then 'youth' else t end
$$;

-- Row level security
alter table faces enable row level security;
alter table youth_voices enable row level security;
alter table face_withdrawals enable row level security;

create policy "staff read faces" on faces for select using (can_view('faces'));
create policy "staff update faces" on faces for update using (can_edit('faces')) with check (can_edit('faces'));
create policy "staff delete faces" on faces for delete using (can_edit('faces'));

create policy "safeguarding read youth" on youth_voices for select using (can_view('youth'));
create policy "safeguarding update youth" on youth_voices for update using (can_edit('youth')) with check (can_edit('youth'));
create policy "safeguarding delete youth" on youth_voices for delete using (can_edit('youth'));

create policy "staff read withdrawals" on face_withdrawals for select using (can_view('faces') and (kind = 'adult' or can_view('youth')));
create policy "staff update withdrawals" on face_withdrawals for update using (can_edit('faces') and (kind = 'adult' or can_edit('youth'))) with check (can_edit('faces'));
create policy "staff delete withdrawals" on face_withdrawals for delete using (can_edit('faces') and (kind = 'adult' or can_edit('youth')));

grant select, update, delete on faces, youth_voices, face_withdrawals to authenticated;
grant all on faces, youth_voices, face_withdrawals to service_role;

-- Staff changes go into the activity record like everything else.
create trigger faces_audit after insert or update or delete on faces for each row execute function audit_row();
create trigger youth_voices_audit after insert or update or delete on youth_voices for each row execute function audit_row();
create trigger face_withdrawals_audit after insert or update or delete on face_withdrawals for each row execute function audit_row();

-- Private photo bucket: only staff who can view Faces can see the files.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('face-photos', 'face-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];
create policy "staff view face photos" on storage.objects for select using (bucket_id = 'face-photos' and can_view('faces'));

-- Public gallery: published, consented, not past their six-month review.
create or replace function public_faces()
returns table (id uuid, display_name text, profession text, country text, city text, statement text,
               values_represented text[], photo_url text, featured boolean, published_at timestamptz)
language sql stable security definer set search_path = public as $$
  select id, display_name, profession, country, city, statement, values_represented, photo_url, featured, published_at
  from faces
  where status = 'published' and consent_website and photo_url is not null
    and (review_due_at is null or review_due_at > now())
  order by featured desc, published_at desc
$$;
grant execute on function public_faces() to anon, authenticated;

create or replace function public_youth_voices()
returns table (id uuid, chosen_name text, age_band text, country text, contribution text, published_at timestamptz)
language sql stable security definer set search_path = public as $$
  select id, chosen_name, age_band, country, coalesce(public_contribution, contribution), published_at
  from youth_voices
  where status = 'published' and safeguarding_approved_at is not null
  order by published_at desc
$$;
grant execute on function public_youth_voices() to anon, authenticated;

-- Moderation history for staff who are not super admins (the full activity log stays super-only).
create or replace function faces_history(n int default 200)
returns table (id bigint, at timestamptz, actor_name text, action text, area text, label text, changes jsonb)
language sql stable security definer set search_path = public as $$
  select a.id, a.at, a.actor_name, a.action, a.area, a.label,
         case when a.area = 'youth' then a.changes - 'guardian_name' - 'guardian_email' else a.changes end
  from audit_log a
  where (a.area = 'faces' and can_view('faces')) or (a.area = 'youth' and can_view('youth'))
  order by a.at desc limit least(greatest(n, 1), 500)
$$;
grant execute on function faces_history(int) to authenticated;
