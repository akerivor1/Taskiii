import { createClient } from '@supabase/supabase-js'

// Both values are meant to be public: they ship to every visitor's browser.
// Data is protected by Row Level Security. Never put a secret key here.
const url = import.meta.env.VITE_SUPABASE_URL ?? 'https://asjylqdszslnyoxeypno.supabase.co'
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_3jpg0xGPkp7CbxRi7-9oZw_tgIPFjPd'

// Read before the client consumes the hash: an expired email link reports its error there.
export const linkError = new URLSearchParams(window.location.hash.slice(1)).has('error_code')

export const supabase = createClient(url, key)

// Subscribed at load time so the event from a reset link cannot be missed.
export let recovering = false
supabase.auth.onAuthStateChange((event) => {
  if (event === 'PASSWORD_RECOVERY') recovering = true
  if (event === 'SIGNED_OUT' || event === 'USER_UPDATED') recovering = false
})
