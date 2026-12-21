-- Pre-handover hardening (Supabase security advisor).
-- Trigger functions only ever run from their triggers; nobody needs to call them over the API.
revoke execute on function public.audit_row() from public, anon, authenticated;
revoke execute on function public.audit_signin() from public, anon, authenticated;
revoke execute on function public.guard_super() from public, anon, authenticated;
revoke execute on function public.guard_last_owner() from public, anon, authenticated;
alter function public.area_for(text) set search_path = public;
create index if not exists site_events_release_id_idx on public.site_events (release_id);
