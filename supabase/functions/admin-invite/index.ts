// Supabase Edge Function: lets the owner add or remove administrators from the dashboard.
// Called with the signed-in owner's session. Uses the service-role key (kept in
// Supabase secrets) to send the invitation email and create the admin profile.
//
// POST { action: 'invite', email, name, role }  -> sends an invite, adds the profile
// POST { action: 'remove', id }                  -> removes access (never the last owner)

import { createClient } from 'npm:@supabase/supabase-js@2';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const SITE = (Deno.env.get('SITE_URL') ?? 'https://www.nowomanisugly.org').replace(/\/$/, '');
const admin = createClient(URL_, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
const ROLES = ['owner', 'editor', 'moderator', 'viewer'];

const headers = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin ?? '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  Vary: 'Origin',
  'Content-Type': 'application/json',
});

Deno.serve(async (req) => {
  const h = headers(req.headers.get('origin'));
  const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: h });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  if (req.method !== 'POST') return out({ error: 'Method not allowed' }, 405);

  // Who is calling? Must be a signed-in owner.
  const jwt = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: { user } } = await admin.auth.getUser(jwt);
  if (!user) return out({ error: 'Please sign in again.' }, 401);
  const { data: me } = await admin.from('admin_profiles').select('role, is_super, name, email').eq('id', user.id).maybeSingle();
  if (!me?.is_super) return out({ error: 'Only the super admin can manage administrators.' }, 403);
  const log = (action: string, label: string, extra: Record<string, unknown> = {}) =>
    admin.from('audit_log').insert({ actor_id: user.id, actor_name: me.name, actor_email: me.email, action, area: 'admins', table_name: 'admin_profiles', label, changes: extra });

  const body = await req.json().catch(() => ({})) as Record<string, unknown>;

  if (body.action === 'invite') {
    const email = String(body.email ?? '').trim().toLowerCase();
    const name = String(body.name ?? '').trim().slice(0, 120);
    const role = String(body.role ?? 'viewer');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return out({ error: 'Enter a valid email address.' }, 400);
    if (!name) return out({ error: 'Enter their name.' }, 400);
    if (!ROLES.includes(role)) return out({ error: 'Choose a role.' }, 400);

    const { data: existing } = await admin.from('admin_profiles').select('id').eq('email', email).maybeSingle();
    if (existing) return out({ error: 'That person is already an administrator.' }, 400);

    let userId: string | undefined;
    // Send the invite link back to the site the owner is using (live domain or Vercel address).
    const origin = req.headers.get('origin');
    const base = origin && /^https:\/\//.test(origin) ? origin : SITE;
    const inv = await admin.auth.admin.inviteUserByEmail(email, { redirectTo: `${base}/admin`, data: { name } });
    if (inv.data?.user) userId = inv.data.user.id;
    else {
      // Already has an account (for example, invited before): find it.
      const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      userId = list?.users.find((u) => u.email?.toLowerCase() === email)?.id;
      if (!userId) return out({ error: inv.error?.message ?? 'The invitation could not be sent.' }, 400);
    }
    const { error } = await admin.from('admin_profiles').insert({ id: userId, email, name, role });
    if (error) return out({ error: error.message }, 400);
    await log('invited', name, { email, role });
    return out({ ok: true, invited: !!inv.data?.user });
  }

  if (body.action === 'remove') {
    const id = String(body.id ?? '');
    if (id === user.id) return out({ error: 'You cannot remove yourself.' }, 400);
    const { data: gone } = await admin.from('admin_profiles').select('name, email, role').eq('id', id).maybeSingle();
    const { error } = await admin.from('admin_profiles').delete().eq('id', id);
    if (error) return out({ error: error.message }, 400);
    await log('removed', gone?.name ?? 'an administrator', { email: gone?.email, role: gone?.role });
    return out({ ok: true });
  }

  return out({ error: 'Unknown request.' }, 400);
});
