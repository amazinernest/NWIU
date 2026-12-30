-- Faces of the Movement, phase 3: Supporter of the Week and video testimonials.
alter table faces add column if not exists spotlight_at timestamptz;
alter table faces add column if not exists video_url text;
alter table faces drop constraint if exists faces_video_url_check;
alter table faces add constraint faces_video_url_check check (
  video_url is null or (consent_video and video_url ~ '^https://(www\.)?(youtube\.com/(watch\?v=|shorts/)|youtu\.be/)[A-Za-z0-9_-]{6,}'));

drop function if exists public_faces();
create function public_faces()
returns table (id uuid, display_name text, profession text, country text, city text, statement text,
               values_represented text[], photo_url text, featured boolean, published_at timestamptz,
               spotlight boolean, spotlight_at timestamptz, video_url text)
language sql stable security definer set search_path = public as $$
  with live as (
    select * from faces
    where status = 'published' and consent_website and photo_url is not null
      and (review_due_at is null or review_due_at > now())
  ), week as (
    select id from live where spotlight_at > now() - interval '7 days' order by spotlight_at desc limit 1
  )
  select l.id, l.display_name, l.profession, l.country, l.city, l.statement, l.values_represented, l.photo_url,
         l.featured, l.published_at, l.id in (select id from week), l.spotlight_at,
         case when l.consent_video then l.video_url end
  from live l
  order by l.featured desc, l.published_at desc
$$;
grant execute on function public_faces() to anon, authenticated;
