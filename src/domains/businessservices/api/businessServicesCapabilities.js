import { supabase } from '../../../lib/supabase'
import { runSearch } from '../../../lib/api/searchSource'
import { fetchSimilar } from '../../../lib/api/similar'

const CAPABILITY_FIELDS = `
  profile_id,
  title,
  description,
  service_types,
  city,
  state,
  is_active,
  created_at,
  updated_at
`

/**
 * Business Services provider profiles. Not built on createCapabilityApi:
 * that factory tags profiles with machine categories through a join table,
 * while a provider here lists plain service types in one service_types
 * array column, so there is no join table to filter or re-tag.
 */

/** Active providers, optionally narrowed to ones offering `serviceType`. */
export async function getBusinessServiceProviders({ serviceType, search, city, excludeProfileId, limit = 50, offset = 0 } = {}) {
  // A search starts from search_business_service_capabilities() and comes back best match
  // first; otherwise newest first.
  const { data, error } = await runSearch({ table: 'business_service_capabilities', select: CAPABILITY_FIELDS, search }, (base, ranked) => {
    let query = base.eq('is_active', true)
    if (!ranked) query = query.order('created_at', { ascending: false })

    if (serviceType) {
      query = query.contains('service_types', [serviceType])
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

export async function getBusinessServiceProvider(profileId) {
  const { data, error } = await supabase
    .from('business_service_capabilities')
    .select(`
      ${CAPABILITY_FIELDS},
      profiles:profiles!business_service_capabilities_profile_id_fkey ( id, company_name, city, state, about, website )
    `)
    .eq('profile_id', profileId)
    .single()

  if (error) throw error

  return data
}

/** The caller's own row regardless of is_active; null (not an error) when none exists yet. */
export async function getMyBusinessServiceCapability(profileId) {
  const { data, error } = await supabase
    .from('business_service_capabilities')
    .select(CAPABILITY_FIELDS)
    .eq('profile_id', profileId)
    .maybeSingle()

  if (error) throw error

  return data
}

export async function saveBusinessServiceCapability({ profileId, title, description, serviceTypes, city, state, isActive }) {
  const { data, error } = await supabase
    .from('business_service_capabilities')
    .upsert({
      profile_id: profileId,
      title,
      description,
      service_types: serviceTypes,
      city,
      state,
      is_active: isActive
    })
    .select(CAPABILITY_FIELDS)
    .single()

  if (error) throw error

  return data
}

export async function deleteBusinessServiceCapability(profileId) {
  const { error } = await supabase
    .from('business_service_capabilities')
    .delete()
    .eq('profile_id', profileId)

  if (error) throw error

  return true
}

/**
 * Other active providers like `item` for its detail page: sharing at least one
 * of its service_types first, then the newest others. Never the profile itself or
 * the viewer's own.
 */
export async function getSimilarBusinessServiceProviders(item, { excludeProfileId, limit = 3 } = {}) {
  const others = () => {
    let query = supabase
      .from('business_service_capabilities')
      .select(CAPABILITY_FIELDS)
      .eq('is_active', true)
      .neq('profile_id', item.profile_id)
      .order('created_at', { ascending: false })
      .limit(limit)
    if (excludeProfileId) query = query.neq('profile_id', excludeProfileId)
    return query
  }

  const own = item.service_types || []
  return fetchSimilar({
    narrowed: own.length > 0 ? () => others().overlaps('service_types', own) : null,
    fallback: others,
    limit,
    getKey: row => row.profile_id
  })
}
