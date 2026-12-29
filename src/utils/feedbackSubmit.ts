import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type FeedbackKind = 'bug_reports' | 'quiz_suggestions';

export const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || '';

/**
 * Stores an anonymous feedback row.
 *  - If Turnstile is configured, the row goes through the `submit-feedback` Edge Function
 *    (verifies the Turnstile token server-side, then inserts with the service role).
 *  - Otherwise it is a direct anonymous INSERT (RLS: INSERT-only + CHECK constraints).
 * Returns true on success.
 */
export async function submitFeedback(
  table: FeedbackKind,
  payload: Record<string, unknown>,
  turnstileToken?: string
): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;

  if (TURNSTILE_SITE_KEY) {
    if (!turnstileToken) return false;
    const { error } = await supabase.functions.invoke('submit-feedback', {
      body: { table, payload, token: turnstileToken },
    });
    return !error;
  }

  const { error } = await supabase.from(table).insert(payload);
  return !error;
}

export const clip = (value: string | null | undefined, max: number): string | null =>
  value ? value.slice(0, max) : null;
