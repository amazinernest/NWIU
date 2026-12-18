-- Music: an uploaded audio file per release, with an optional download.
alter table music_releases add column if not exists audio_url text check (audio_url is null or audio_url ~ '^https://');
alter table music_releases add column if not exists allow_download boolean not null default true;

-- Media library: larger audio files and more audio formats (50 MB is the free-plan ceiling).
update storage.buckets set file_size_limit = 52428800,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'application/pdf',
    'audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/wav', 'audio/x-wav', 'audio/ogg']
  where id = 'site-media';

-- Counters: page views, music plays and downloads. No cookies; the visitor value is a
-- one-way hash of the connection and browser that changes every day, so it counts
-- unique visitors per day without identifying anyone.
create table if not exists site_events (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('view', 'play', 'download')),
  path text not null check (char_length(path) <= 200),
  release_id uuid references music_releases (id) on delete set null,
  visitor text not null,
  country text,
  created_at timestamptz not null default now()
);
create index if not exists site_events_created on site_events (created_at);
create index if not exists site_events_kind on site_events (kind, created_at);
alter table site_events enable row level security;
revoke all on site_events from anon, authenticated;
grant all on site_events to service_role;

-- Dashboard figures. Any administrator may read them; nobody else.
create or replace function site_stats(days int default 30) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 3650)));
  result jsonb;
begin
  if not has_role('owner', 'editor', 'moderator', 'viewer') then raise exception 'Not allowed'; end if;
  select jsonb_build_object(
    'since', since,
    'views', (select count(*) from site_events where kind = 'view' and created_at >= since),
    'visitors', (select count(distinct visitor) from site_events where kind = 'view' and created_at >= since),
    'viewsAllTime', (select count(*) from site_events where kind = 'view'),
    'visitorsToday', (select count(distinct visitor) from site_events where kind = 'view' and created_at >= date_trunc('day', now())),
    'viewsToday', (select count(*) from site_events where kind = 'view' and created_at >= date_trunc('day', now())),
    'plays', (select count(*) from site_events where kind = 'play' and created_at >= since),
    'downloads', (select count(*) from site_events where kind = 'download' and created_at >= since),
    'daily', coalesce((select jsonb_agg(d order by d->>'day') from (
        select jsonb_build_object('day', to_char(date_trunc('day', created_at), 'YYYY-MM-DD'), 'views', count(*), 'visitors', count(distinct visitor)) d
        from site_events where kind = 'view' and created_at >= since group by date_trunc('day', created_at)) x), '[]'::jsonb),
    'pages', coalesce((select jsonb_agg(p) from (
        select jsonb_build_object('path', path, 'views', count(*)) p from site_events
        where kind = 'view' and created_at >= since group by path order by count(*) desc limit 15) y), '[]'::jsonb),
    'countries', coalesce((select jsonb_agg(c) from (
        select jsonb_build_object('country', country, 'visitors', count(distinct visitor)) c from site_events
        where kind = 'view' and created_at >= since and country is not null group by country order by count(distinct visitor) desc limit 10) z), '[]'::jsonb),
    'music', coalesce((select jsonb_agg(m) from (
        select jsonb_build_object('id', r.id, 'title', r.title,
          'plays', count(*) filter (where e.kind = 'play' and e.created_at >= since),
          'downloads', count(*) filter (where e.kind = 'download' and e.created_at >= since),
          'playsAllTime', count(*) filter (where e.kind = 'play'),
          'downloadsAllTime', count(*) filter (where e.kind = 'download')) m
        from music_releases r left join site_events e on e.release_id = r.id
        group by r.id, r.title order by r.title) w), '[]'::jsonb)
  ) into result;
  return result;
end $$;
revoke execute on function site_stats(int) from public, anon;
grant execute on function site_stats(int) to authenticated;
