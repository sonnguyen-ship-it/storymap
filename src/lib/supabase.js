import { createClient } from '@supabase/supabase-js'

// TODO: Set these in `.env.local` (recommended) or `.env`:
// VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
// VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? 'https://YOUR_PROJECT.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'YOUR_SUPABASE_ANON_KEY'

function looksLikePlaceholder(value) {
  if (!value) return true
  return (
    value.includes('YOUR_PROJECT') ||
    value.includes('YOUR_SUPABASE') ||
    value.includes('your_project') ||
    value.includes('your_anon') ||
    value === 'YOUR_SUPABASE_ANON_KEY'
  )
}

function isValidHttpUrl(value) {
  try {
    const u = new URL(value)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

export const supabaseConfigOk =
  isValidHttpUrl(SUPABASE_URL) && !looksLikePlaceholder(SUPABASE_ANON_KEY)

export const supabaseInitError = !supabaseConfigOk
  ? 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env/.env.local, then restart the dev server.'
  : null

export const supabase = supabaseConfigOk ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null

