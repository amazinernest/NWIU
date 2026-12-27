-- Scheduled publishing. An item is public when it is published and its publish_at
-- (if any) has passed. Nothing has to run at the scheduled time: the check is made
-- on every read, so an item appears at that exact minute.
alter table articles add column if not exists publish_at timestamptz;
alter table events add column if not exists publish_at timestamptz;
alter table resources add column if not exists publish_at timestamptz;
alter table music_releases add column if not exists publish_at timestamptz;

drop policy if exists "public reads published articles" on articles;
create policy "public reads published articles" on articles for select using (status = 'published' and (publish_at is null or publish_at <= now()));
drop policy if exists "public reads published events" on events;
create policy "public reads published events" on events for select using (status = 'published' and (publish_at is null or publish_at <= now()));
drop policy if exists "public reads published resources" on resources;
create policy "public reads published resources" on resources for select using (status = 'published' and (publish_at is null or publish_at <= now()));
drop policy if exists "public reads published music" on music_releases;
create policy "public reads published music" on music_releases for select using (status = 'published' and (publish_at is null or publish_at <= now()));
