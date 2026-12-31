import { supabase } from '../supabase'

// Signed-out data access. Tables stay authenticated-only (020); signed-out
// visitors read through the public_browse() RPC (040), which returns only
// non-identifying fields: no owner, names, phone numbers, descriptions or
// images.

export const PUBLIC_KINDS = {
  SALE: 'SALE',
  WANTED: 'WANTED',
  JOB_WORK: 'JOB_WORK',
  JOB: 'JOB',
  REPAIR: 'REPAIR',
  MOVERS: 'MOVERS'
}

// Where the signed-in app shows each kind's detail page.
export function publicItemPath(item) {
  switch (item.kind) {
    case 'SALE':
    case 'WANTED':
      return `/marketplace/${item.id}`
    case 'JOB_WORK':
      return `/job-work/requirements/${item.id}`
    case 'JOB':
      return `/jobs/${item.id}`
    case 'REPAIR':
      return `/services/requirements/${item.id}`
    case 'MOVERS':
      return `/packers-movers/requirements/${item.id}`
    default:
      return '/'
  }
}

export async function getPublicItems({ kind = null, term = null, limit = 6 } = {}) {
  const { data, error } = await supabase.rpc('public_browse', {
    p_kind: kind,
    p_term: term && term.trim() ? term.trim() : null,
    p_limit: limit
  })
  if (error) throw error
  return data || []
}
