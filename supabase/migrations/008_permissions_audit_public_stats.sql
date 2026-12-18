-- 008: per-person access control, an audit trail with restore, team status,
-- invitation-accepted notices and public figures for the website.

-- ============ Per-person access ============
alter table admin_profiles add column if not exists permissions jsonb;  -- {"articles":"edit","pledges":"view",...}; null = role defaults
alter table site_settings add column if not exists show_public_stats boolean not null default true;

-- Role defaults, the same matrix the dashboard shows. Levels: none | view | edit.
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
    when area = 'statistics' then 'view'
    else 'none'
  end
$$;

create or replace function perm(area text) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((
    select case when p.role = 'owner' then 'edit'
                when p.permissions ? area then p.permissions ->> area
                else default_perm(p.role, area) end
    from admin_profiles p where p.id = auth.uid()), 'none')
$$;
create or replace function can_view(area text) returns boolean language sql stable security definer set search_path = public as $$ select perm(area) in ('view', 'edit') $$;
create or replace function can_edit(area text) returns boolean language sql stable security definer set search_path = public as $$ select perm(area) = 'edit' $$;
grant execute on function perm(text), can_view(text), can_edit(text) to anon, authenticated;

-- Rebuild staff policies on top of can_view / can_edit.
drop policy if exists "staff read stories" on stories;
drop policy if exists "moderators write stories" on stories;
drop policy if exists "moderators delete stories" on stories;
create policy "staff read stories" on stories for select using (can_view('stories'));
create policy "staff write stories" on stories for update using (can_edit('stories')) with check (can_edit('stories'));
create policy "staff delete stories" on stories for delete using (can_edit('stories'));

drop policy if exists "staff read articles" on articles;
drop policy if exists "editors write articles" on articles;
create policy "staff read articles" on articles for select using (can_view('articles'));
create policy "staff write articles" on articles for all using (can_edit('articles')) with check (can_edit('articles'));

drop policy if exists "staff read events" on events;
drop policy if exists "editors write events" on events;
create policy "staff read events" on events for select using (can_view('events'));
create policy "staff write events" on events for all using (can_edit('events')) with check (can_edit('events'));

drop policy if exists "staff read resources" on resources;
drop policy if exists "editors write resources" on resources;
create policy "staff read resources" on resources for select using (can_view('resources'));
create policy "staff write resources" on resources for all using (can_edit('resources')) with check (can_edit('resources'));

drop policy if exists "staff read music" on music_releases;
drop policy if exists "editors write music" on music_releases;
create policy "staff read music" on music_releases for select using (can_view('releases'));
create policy "staff write music" on music_releases for all using (can_edit('releases')) with check (can_edit('releases'));

drop policy if exists "editors write settings" on site_settings;
create policy "staff write settings" on site_settings for update using (can_edit('settings')) with check (can_edit('settings'));

drop policy if exists "moderators read submissions" on story_submissions;
drop policy if exists "moderators update submissions" on story_submissions;
drop policy if exists "owner deletes submissions" on story_submissions;
create policy "staff read submissions" on story_submissions for select using (can_view('storySubmissions'));
create policy "staff update submissions" on story_submissions for update using (can_edit('storySubmissions')) with check (can_edit('storySubmissions'));
create policy "staff delete submissions" on story_submissions for delete using (can_edit('storySubmissions'));

drop policy if exists "staff read enquiries" on enquiries;
drop policy if exists "staff update enquiries" on enquiries;
drop policy if exists "staff delete enquiries" on enquiries;
create policy "staff read enquiries" on enquiries for select using (can_view('enquiries'));
create policy "staff update enquiries" on enquiries for update using (can_edit('enquiries')) with check (can_edit('enquiries'));
create policy "staff delete enquiries" on enquiries for delete using (can_edit('enquiries'));

drop policy if exists "read pledges" on pledges;
drop policy if exists "owner deletes pledges" on pledges;
create policy "staff read pledges" on pledges for select using (can_view('pledges'));
create policy "staff delete pledges" on pledges for delete using (can_edit('pledges'));

drop policy if exists "owner reads subscribers" on subscribers;
drop policy if exists "owner updates subscribers" on subscribers;
drop policy if exists "owner deletes subscribers" on subscribers;
create policy "staff read subscribers" on subscribers for select using (can_view('subscribers'));
create policy "staff update subscribers" on subscribers for update using (can_edit('subscribers')) with check (can_edit('subscribers'));
create policy "staff delete subscribers" on subscribers for delete using (can_edit('subscribers'));

drop policy if exists "owner reads donations" on donations;
create policy "staff read donations" on donations for select using (can_view('donations'));

drop policy if exists "moderators view story photos" on storage.objects;
drop policy if exists "editors upload site media" on storage.objects;
drop policy if exists "editors change site media" on storage.objects;
drop policy if exists "editors delete site media" on storage.objects;
drop policy if exists "staff list site media" on storage.objects;
create policy "staff view story photos" on storage.objects for select using (bucket_id = 'story-photos' and can_view('storySubmissions'));
create policy "staff upload site media" on storage.objects for insert with check (bucket_id = 'site-media' and (can_edit('media') or can_edit('releases') or can_edit('articles') or can_edit('resources') or can_edit('storySubmissions')));
create policy "staff change site media" on storage.objects for update using (bucket_id = 'site-media' and can_edit('media'));
create policy "staff delete site media" on storage.objects for delete using (bucket_id = 'site-media' and can_edit('media'));
create policy "staff list site media" on storage.objects for select using (bucket_id = 'site-media' and can_view('media'));

-- Publishing a story follows the submissions permission.
create or replace function publish_story_submission(submission_id uuid, story jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare s story_submissions; new_id uuid; base_slug text; final_slug text;
begin
  if not can_edit('storySubmissions') then raise exception 'Not allowed'; end if;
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

-- ============ Audit trail ============
create table if not exists audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor_id uuid,
  actor_name text,
  actor_email text,
  action text not null,            -- created | edited | deleted | accepted | signed_in | invited | removed | restored
  area text,                       -- dashboard area, e.g. articles
  table_name text,
  record_id text,
  label text,                      -- human name of the thing changed
  changes jsonb,                   -- {"title": ["old", "new"]}
  old_row jsonb,
  new_row jsonb,
  restored_at timestamptz
);
create index if not exists audit_log_at on audit_log (at desc);
create index if not exists audit_log_actor on audit_log (actor_id, at desc);
alter table audit_log enable row level security;
revoke all on audit_log from anon, authenticated;
grant all on audit_log to service_role;
create policy "owner reads audit" on audit_log for select using (has_role('owner'));
grant select on audit_log to authenticated;

create or replace function area_for(t text) returns text language sql immutable as $$
  select case t when 'music_releases' then 'releases' when 'story_submissions' then 'storySubmissions'
    when 'site_settings' then 'settings' when 'admin_profiles' then 'admins' else t end
$$;

create or replace function audit_row() returns trigger
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); o jsonb; n jsonb; diff jsonb; who admin_profiles; k text; lbl text;
begin
  if uid is null then return coalesce(new, old); end if;          -- public forms and the server are not staff actions
  if current_setting('audit.skip', true) = '1' then return coalesce(new, old); end if;  -- a restore records itself once
  select * into who from admin_profiles where id = uid;
  if tg_op <> 'INSERT' then o := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then n := to_jsonb(new); end if;
  if tg_op = 'UPDATE' then
    diff := '{}'::jsonb;
    for k in select jsonb_object_keys(n) loop
      if (o -> k) is distinct from (n -> k) then
        diff := diff || jsonb_build_object(k, jsonb_build_array(left(o ->> k, 300), left(n ->> k, 300)));
      end if;
    end loop;
    if diff = '{}'::jsonb then return new; end if;
  end if;
  lbl := coalesce(n ->> 'title', o ->> 'title', n ->> 'name', o ->> 'name', n ->> 'display_name', o ->> 'display_name',
                  n ->> 'first_name', o ->> 'first_name', n ->> 'email', o ->> 'email',
                  case when tg_table_name = 'site_settings' then 'Site content' end);
  insert into audit_log (actor_id, actor_name, actor_email, action, area, table_name, record_id, label, changes, old_row, new_row)
  values (uid, who.name, who.email,
          case tg_op when 'INSERT' then 'created' when 'UPDATE' then 'edited' else 'deleted' end,
          area_for(tg_table_name), tg_table_name, coalesce(n ->> 'id', o ->> 'id'), lbl, diff, o, n);
  return coalesce(new, old);
end $$;

do $$ declare t text; begin
  foreach t in array array['stories','articles','events','resources','music_releases','site_settings','story_submissions','enquiries','pledges','subscribers','admin_profiles'] loop
    execute format('drop trigger if exists %I on %I', t || '_audit', t);
    execute format('create trigger %I after insert or update or delete on %I for each row execute function audit_row()', t || '_audit', t);
  end loop;
end $$;

-- Sign-ins and accepted invitations, from the auth system.
create or replace function audit_signin() returns trigger
language plpgsql security definer set search_path = public as $$
declare who admin_profiles;
begin
  if new.last_sign_in_at is not distinct from old.last_sign_in_at then return new; end if;
  select * into who from admin_profiles where id = new.id;
  if not found then return new; end if;
  insert into audit_log (actor_id, actor_name, actor_email, action, area, label)
  values (new.id, who.name, who.email, case when old.last_sign_in_at is null then 'accepted' else 'signed_in' end, 'admins', who.name);
  return new;
end $$;
drop trigger if exists admin_signin_audit on auth.users;
create trigger admin_signin_audit after update of last_sign_in_at on auth.users for each row execute function audit_signin();

-- Undo one change: owner only. Updates go back to the old values, deletions come back,
-- creations are removed. The restore is itself recorded.
create or replace function restore_audit(entry_id bigint) returns text
language plpgsql security definer set search_path = public as $$
declare e audit_log; cols text;
begin
  if not has_role('owner') then raise exception 'Only the owner can restore changes'; end if;
  select * into e from audit_log where id = entry_id;
  if not found then raise exception 'Entry not found'; end if;
  if e.table_name is null or e.table_name not in ('stories','articles','events','resources','music_releases','site_settings','story_submissions','enquiries','pledges','subscribers')
    then raise exception 'This kind of change cannot be restored here'; end if;
  if e.restored_at is not null then raise exception 'This change was already restored'; end if;
  select string_agg(quote_ident(column_name), ', ' order by ordinal_position) into cols
    from information_schema.columns where table_schema = 'public' and table_name = e.table_name and is_generated = 'NEVER' and column_name <> 'id';
  perform set_config('audit.skip', '1', true);
  if e.action = 'edited' then
    execute format('update %I t set (%s) = (select %s from jsonb_populate_record(null::%I, $1)) where t.id = (select r.id from jsonb_populate_record(null::%I, $1) r)',
      e.table_name, cols, cols, e.table_name, e.table_name) using e.old_row;
  elsif e.action = 'deleted' then
    execute format('insert into %I select * from jsonb_populate_record(null::%I, $1)', e.table_name, e.table_name) using e.old_row;
  elsif e.action = 'created' then
    execute format('delete from %I t where t.id = (select r.id from jsonb_populate_record(null::%I, $1) r)', e.table_name, e.table_name) using e.new_row;
  else raise exception 'This kind of change cannot be restored';
  end if;
  perform set_config('audit.skip', '0', true);
  update audit_log set restored_at = now() where id = entry_id;
  insert into audit_log (actor_id, actor_name, actor_email, action, area, table_name, record_id, label, changes)
  select p.id, p.name, p.email, 'restored', e.area, e.table_name, e.record_id, e.label, jsonb_build_object('undid', e.action, 'entry', e.id)
  from admin_profiles p where p.id = auth.uid();
  return 'ok';
end $$;
revoke execute on function restore_audit(bigint) from public, anon;
grant execute on function restore_audit(bigint) to authenticated;

-- ============ Team status (owner) ============
create or replace function admin_team() returns table (
  id uuid, email text, name text, role admin_role, permissions jsonb, added_at timestamptz,
  invited_at timestamptz, accepted_at timestamptz, last_sign_in_at timestamptz)
language sql stable security definer set search_path = public as $$
  select p.id, p.email::text, p.name, p.role, p.permissions, p.created_at,
         u.invited_at, coalesce(u.email_confirmed_at, u.confirmed_at), u.last_sign_in_at
  from admin_profiles p join auth.users u on u.id = p.id
  where has_role('owner')
  order by p.created_at
$$;
revoke execute on function admin_team() from public, anon;
grant execute on function admin_team() to authenticated;

-- Statistics page follows the statistics permission (patch the check inside site_stats).
do $$ begin
  execute replace(pg_get_functiondef('public.site_stats(int)'::regprocedure),
    'has_role(''owner'', ''editor'', ''moderator'', ''viewer'')', 'can_view(''statistics'')');
end $$;

-- ============ Public figures for the website ============
create or replace function public_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when (select show_public_stats from site_settings where id = 1) then jsonb_build_object(
    'visitors', (select count(distinct visitor) from site_events where kind = 'view'),
    'views', (select count(*) from site_events where kind = 'view'),
    'places', (select count(distinct coalesce(country, area)) from site_events where kind = 'view' and coalesce(country, area) is not null),
    'pledges', (select count(*) from pledges),
    'stories', (select count(*) from stories where status = 'approved'),
    'plays', (select count(*) from site_events where kind = 'play'),
    'downloads', (select count(*) from site_events where kind = 'download'),
    'music', coalesce((select jsonb_object_agg(r.id, jsonb_build_object(
        'plays', (select count(*) from site_events e where e.release_id = r.id and e.kind = 'play'),
        'downloads', (select count(*) from site_events e where e.release_id = r.id and e.kind = 'download')))
      from music_releases r where r.status = 'published'), '{}'::jsonb)
  ) else null end
$$;
grant execute on function public_stats() to anon, authenticated;
