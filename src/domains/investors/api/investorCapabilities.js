import { supabase } from '../../../lib/supabase'
import { runSearch } from '../../../lib/api/searchSource'
import { fetchSimilar } from '../../../lib/api/similar'

const CAPABILITY_FIELDS = `
  profile_id,
  title,
  description,
  sectors,
  city,
  state,
  is_active,
  created_at,
  updated_at
`

/**
 * Investor profiles. Same shape as businessServicesCapabilities.js (a plain
 * sectors array column instead of machine-category join tables, so not built
 * on createCapabilityApi).
 */

/** Active investors, optionally narrowed to ones covering `sector`. */
export async function getInvestors({ sector, search, city, excludeProfileId, limit = 50, offset = 0 } = {}) {
  // A search starts from search_investor_capabilities() and comes back best match
  // first; otherwise newest first.
  const { data, error } = await runSearch({ table: 'investor_capabilities', select: CAPABILITY_FIELDS, search }, (base, ranked) => {
    let query = base.eq('is_active', true)
    if (!ranked) query = query.order('created_at', { ascending: false })

    if (sector) {
      query = query.contains('sectors', [sector])
    }

    if (city) {
      query = query.ilike('city', `%${city}%`)
    }

    if (excludeProfileId) {
      query = query.neq('profile_id', excludeProfileId)
    }

    return query.range(offset, offset + limit - 1)
  })

  if (error) throw error

  return data
}

export async function getInvestor(profileId) {
  const { data, error } = await supabase
    .from('investor_capabilities')
    .select(`
      ${CAPABILITY_FIELDS},
      profiles:profiles!investor_capabilities_profile_id_fkey ( id, company_name, city, state, about, website )
    `)
    .eq('profile_id', profileId)
    .single()

  if (error) throw error

  return data
}

/** The caller's own row regardless of is_active; null (not an error) when none exists yet. */
export async function getMyInvestorCapability(profileId) {
  const { data, error } = await supabase
    .from('investor_capabilities')
    .select(CAPABILITY_FIELDS)
    .eq('profile_id', profileId)
    .maybeSingle()

  if (error) throw error

  return data
}

export async function saveInvestorCapability({ profileId, title, description, sectors, city, state, isActive }) {
  const { data, error } = await supabase
    .from('investor_capabilities')
    .upsert({
      profile_id: profileId,
      title,
      description,
      sectors,
      city,
      state,
      is_active: isActive
    })
    .select(CAPABILITY_FIELDS)
    .single()

  if (error) throw error

  return data
}

export async function deleteInvestorCapability(profileId) {
  const { error } = await supabase
    .from('investor_capabilities')
    .delete()
    .eq('profile_id', profileId)

  if (error) throw error

  return true
}

/**
 * Other active investors like `item` for its detail page: sharing at least one
 * of its sectors first, then the newest others. Never the profile itself or
 * the viewer's own.
 */
export async function getSimilarInvestors(item, { excludeProfileId, limit = 3 } = {}) {
  const others = () => {
    let query = supabase
      .from('investor_capabilities')
      .select(CAPABILITY_FIELDS)
      .eq('is_active', true)
      .neq('profile_id', item.profile_id)
      .order('created_at', { ascending: false })
      .limit(limit)
    if (excludeProfileId) query = query.neq('profile_id', excludeProfileId)
    return query
  }

  const own = item.sectors || []
  return fetchSimilar({
    narrowed: own.length > 0 ? () => others().overlaps('sectors', own) : null,
    fallback: others,
    limit,
    getKey: row => row.profile_id
  })
}
