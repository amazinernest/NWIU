-- Fixes from the Supabase security and performance advisors.
-- Trigger functions need no EXECUTE grant; publishing is for signed-in staff only
-- (the function also checks the role itself).
revoke execute on function guard_donations_live() from public, anon, authenticated;
revoke execute on function publish_story_submission(uuid, jsonb) from public, anon;
grant execute on function publish_story_submission(uuid, jsonb) to authenticated;

-- Evaluate auth.uid() once per query rather than once per row.
drop policy "admins read own profile" on admin_profiles;
create policy "admins read own profile" on admin_profiles for select using (id = (select auth.uid()) or has_role('owner'));
drop policy "owner removes admins" on admin_profiles;
create policy "owner removes admins" on admin_profiles for delete using (has_role('owner') and id <> (select auth.uid()));
