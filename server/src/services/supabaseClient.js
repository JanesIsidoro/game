import { createClient } from '@supabase/supabase-js'

let client
let warned = false

// Returns null (instead of throwing) when Supabase isn't configured, so local
// dev without a Supabase project still works — callers fall back to disk.
export function getSupabaseClient() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_KEY

  if (!url || !key) {
    if (!warned) {
      console.warn('[supabase] SUPABASE_URL/SUPABASE_SERVICE_KEY not set — falling back to local JSON history')
      warned = true
    }
    return null
  }

  if (!client) {
    client = createClient(url, key, { auth: { persistSession: false } })
  }
  return client
}
