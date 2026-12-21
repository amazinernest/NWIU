-- Global Declaration of Support (/stand-with-us).
-- A pledge can now carry a full name, how the person is taking part, an organisation
-- name, and separate permission to show the name publicly. Email can be given for a
-- confirmation without joining the newsletter (email_opt_in now means "send me news").

alter table pledges drop constraint if exists pledges_check;
alter table pledges drop constraint if exists pledges_first_name_check;
alter table pledges add constraint pledges_first_name_check check (char_length(first_name) <= 120);

alter table pledges add column if not exists participation text not null default 'individual'
  check (participation in ('individual', 'organisation', 'school', 'community'));
alter table pledges add column if not exists org_name text check (char_length(org_name) <= 150);
alter table pledges add column if not exists show_name boolean not null default false;
alter table pledges add column if not exists hidden boolean not null default false;

-- One declaration per email address, so the figures are not inflated.
create unique index if not exists pledges_email_once on pledges (email) where email is not null;

-- Staff with edit access to pledges can hide a name from the public list.
drop policy if exists "staff update pledges" on pledges;
create policy "staff update pledges" on pledges for update using (can_edit('pledges')) with check (can_edit('pledges'));

-- Public figures, calculated from stored declarations only.
create or replace function pledge_stats() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'total', count(*),
    'countries', count(distinct lower(trim(country))) filter (where coalesce(trim(country), '') <> ''),
    'organisations', count(distinct coalesce(lower(trim(nullif(org_name, ''))), id::text)) filter (where participation <> 'individual')
  ) from pledges
$$;
grant execute on function pledge_stats() to anon, authenticated;

-- Names shown publicly: only where the person gave permission and staff have not hidden it.
create or replace function public_supporters(n int default 60)
returns table (name text, country text, participation text, org_name text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select first_name, country, participation, case when participation <> 'individual' then org_name end, created_at
  from pledges
  where show_name and not hidden and coalesce(trim(first_name), '') <> ''
  order by created_at desc
  limit least(greatest(n, 1), 200)
$$;
grant execute on function public_supporters(int) to anon, authenticated;
