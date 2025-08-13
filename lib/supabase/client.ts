import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        // Enable session persistence
        persistSession: true,
        // Detect session from URL on mount
        detectSessionInUrl: true,
        // Auto refresh tokens
        autoRefreshToken: true,
      }
    }
  )
}