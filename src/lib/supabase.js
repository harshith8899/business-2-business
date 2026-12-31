import { createClient } from '@supabase/supabase-js'

// Get these from your Supabase project settings
// Project Settings -> API -> Project URL and anon/public key
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

// PKCE flow: OAuth redirects come back as `/?code=...` (query string), which
// doesn't collide with the HashRouter's `#/...` routes the way the implicit
// flow's `#access_token=...` fragment would.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { flowType: 'pkce' }
})
