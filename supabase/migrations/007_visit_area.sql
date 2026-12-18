-- Approximate visitor area from the browser's time zone (e.g. Africa/Lagos); the
-- platform does not pass on a country. site_stats groups by country, else area.
alter table site_events add column if not exists area text check (area is null or char_length(area) <= 60);
-- site_stats(): same as 006, with countries = coalesce(country, area). See 006 for the body.
