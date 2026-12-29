// Supabase Edge Function: submit-feedback
// Verifies a Cloudflare Turnstile token server-side, then inserts a bug report / quiz suggestion
// using the service role (which never leaves Supabase). Table CHECK constraints still validate the data.
//
// Secrets (Supabase Dashboard -> Edge Functions -> Secrets):
//   TURNSTILE_SECRET_KEY   Cloudflare Turnstile secret key
//   ALLOWED_ORIGIN         e.g. https://quizzes.example.com  (optional; defaults to "*")
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are injected automatically by Supabase.
import { createClient } from 'npm:@supabase/supabase-js@2';

const ALLOWED_ORIGIN = Deno.env.get('ALLOWED_ORIGIN') ?? '*';

const cors = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  Vary: 'Origin',
};

const FIELDS: Record<string, string[]> = {
  bug_reports: [
    'category', 'description', 'reply_email', 'page_url', 'test_id', 'lang', 'theme', 'viewport', 'user_agent',
  ],
  quiz_suggestions: ['category', 'title', 'details', 'reply_email', 'lang', 'page_url'],
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const secret = Deno.env.get('TURNSTILE_SECRET_KEY');
  if (!secret) return json({ error: 'not_configured' }, 500);

  let body: { table?: string; payload?: Record<string, unknown>; token?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_json' }, 400);
  }

  const { table, payload, token } = body;
  if (!table || !(table in FIELDS) || !payload || typeof payload !== 'object' || typeof token !== 'string') {
    return json({ error: 'bad_request' }, 400);
  }

  // 1. Verify the Turnstile token
  const form = new URLSearchParams({ secret, response: token });
  const ip = req.headers.get('cf-connecting-ip');
  if (ip) form.set('remoteip', ip);
  const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: form,
  });
  const result = (await verify.json()) as { success?: boolean };
  if (!result.success) return json({ error: 'captcha_failed' }, 403);

  // 2. Whitelist fields and insert with the service role
  const row: Record<string, unknown> = {};
  for (const key of FIELDS[table]) {
    if (key in payload) row[key] = payload[key];
  }

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });
  const { error } = await admin.from(table).insert(row);
  if (error) return json({ error: 'invalid_payload' }, 422);

  return json({ ok: true });
});
