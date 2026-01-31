'use client';

import { createBrowserClient } from '@supabase/ssr';
import { env } from '@/config/env';

// ============================================================================
// Browser Supabase Client (for client components)
// ============================================================================

export function createClient() {
  return createBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

// Singleton instance for use in client components
let supabaseInstance: ReturnType<typeof createClient> | null = null;

export function getSupabase() {
  if (!supabaseInstance) {
    supabaseInstance = createClient();
  }
  return supabaseInstance;
}
