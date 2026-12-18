-- Launch hardening: explicit Data API grants, admin management, media library,
-- story-photo publishing, storage limits and housekeeping.

-- ---------- Explicit grants (RLS still decides which rows) ----------
grant usage on schema public to anon, authenticated;
grant select on stories, articles, events, resources, music_releases, site_settings to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on submit_log from anon, authenticated;

-- ---------- Functions: fixed search_path ----------
create or replace function guard_last_owner() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    if old.role = 'owner' and (select count(*) from admin_profiles where role = 'owner') = 1 then
      raise exception 'There must always be at least one owner';
    end if;
    return old;
  end if;
  if old.role = 'owner' and new.role <> 'owner' and (select count(*) from admin_profiles where role = 'owner') = 1 then
    raise exception 'There must always be at least one owner';
  end if;
  return new;
end $$;
drop trigger if exists admin_profiles_last_owner on admin_profiles;
create trigger admin_profiles_last_owner before update or delete on admin_profiles
  for each row execute function guard_last_owner();

-- Owner can remove administrators (never the last owner, see trigger).
create policy "owner removes admins" on admin_profiles for delete using (has_role('owner') and id <> auth.uid());
create policy "owner adds admins" on admin_profiles for insert with check (has_role('owner'));

-- Owner housekeeping on private records.
create policy "owner deletes pledges" on pledges for delete using (has_role('owner'));
create policy "owner deletes subscribers" on subscribers for delete using (has_role('owner'));

-- ---------- Storage ----------
update storage.buckets set file_size_limit = 8388608, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
  where id = 'story-photos';
update storage.buckets set file_size_limit = 26214400,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'application/pdf', 'audio/mpeg']
  where id = 'site-media';
-- Staff may list the media library (files themselves are public by URL).
create policy "staff list site media" on storage.objects for select
  using (bucket_id = 'site-media' and has_role('owner', 'editor', 'moderator', 'viewer'));

-- ---------- Rate-limit log: keep it small ----------
create or replace function prune_submit_log() returns void
language sql security definer set search_path = public as $$
  delete from submit_log where at < now() - interval '2 days'
$$;
revoke execute on function prune_submit_log() from public, anon, authenticated;

-- Moderation needs the stored photo path to show and publish photographs.
-- (photo_path already exists on story_submissions; nothing to add.)
