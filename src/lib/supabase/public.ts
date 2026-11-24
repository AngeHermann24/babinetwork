import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabaseEnv } from '@/lib/env';

/**
 * Client anonyme sans cookies : utilisé par les pages publiques pour rester
 * statiques (ISR). Renvoie null si Supabase n'est pas configuré.
 */
export function createPublicClient() {
  if (!hasSupabaseEnv()) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
