import { supabase } from '../supabase'

// Escapes PostgREST LIKE wildcards (`%`, `_`, and `*`, which PostgREST also
// treats as a wildcard) so admin search text is matched literally.
export function escapeLikePattern(text) {
  return text.replace(/[\\%_*]/g, char => `\\${char}`)
}

/**
 * Moderation CRUD shape shared by every table the admin panel reviews: a
 * searchable, status-filterable list (RLS-bypassed-for-admins) ordered
 * newest first, and a single status/is_active toggle. Relies on the admin
 * SELECT/UPDATE RLS policies added in 021_admin_role.sql — a non-admin
 * caller gets the normal owner/active-only rows back, never an error.
 */
function createModerationApi({ table, idField, select, searchField, statusField, activeValue, inactiveValue }) {
  async function getAll({ limit = 100, search = '', status = 'all' } = {}) {
    let query = supabase
      .from(table)
      .select(select)
      .order('created_at', { ascending: false })
      .limit(limit)

    const term = search.trim()
    if (term && searchField) query = query.ilike(searchField, `%${escapeLikePattern(term)}%`)
    if (status === 'active') query = query.eq(statusField, activeValue)
    if (status === 'inactive') query = query.eq(statusField, inactiveValue)

    const { data, error } = await query

    if (error) throw error

    return data
  }

  async function setActive(id, isActive) {
    const { data, error } = await supabase
      .from(table)
      .update({ [statusField]: isActive ? activeValue : inactiveValue })
      .eq(idField, id)
      .select()
      .single()

    if (error) throw error

    return data
  }

  return { getAll, setActive }
}

const users = createModerationApi({
  table: 'profiles',
  idField: 'id',
  select: 'id, company_name, city, state, status, created_at',
  searchField: 'company_name',
  statusField: 'status',
  activeValue: 'ACTIVE',
  inactiveValue: 'SUSPENDED'
})

export const setUserActive = users.setActive

const listings = createModerationApi({
  table: 'marketplace_listings',
  idField: 'id',
  select: 'id, title, intent, section, status, city, state, created_at, profiles:profile_id ( company_name )',
  searchField: 'title',
  statusField: 'status',
  activeValue: 'ACTIVE',
  inactiveValue: 'INACTIVE'
})

export const getAllListings = listings.getAll
export const setListingActive = listings.setActive

const serviceProviders = createModerationApi({
  table: 'service_capabilities',
  idField: 'profile_id',
  select: 'profile_id, title, city, state, is_active, created_at, profiles:profiles!service_capabilities_profile_id_fkey ( company_name )',
  searchField: 'title',
  statusField: 'is_active',
  activeValue: true,
  inactiveValue: false
})

export const getAllServiceProviders = serviceProviders.getAll
export const setServiceProviderActive = serviceProviders.setActive

const serviceRequirements = createModerationApi({
  table: 'service_requirements',
  idField: 'id',
  select: 'id, title, city, state, status, created_at, profiles:profile_id ( company_name )',
  searchField: 'title',
  statusField: 'status',
  activeValue: 'ACTIVE',
  inactiveValue: 'INACTIVE'
})

export const getAllServiceRequirements = serviceRequirements.getAll
export const setServiceRequirementActive = serviceRequirements.setActive

const jobPosts = createModerationApi({
  table: 'job_posts',
  idField: 'id',
  select: 'id, title, city, state, status, created_at, profiles:profile_id ( company_name )',
  searchField: 'title',
  statusField: 'status',
  activeValue: 'ACTIVE',
  inactiveValue: 'INACTIVE'
})

export const getAllJobPosts = jobPosts.getAll
export const setJobPostActive = jobPosts.setActive

const jobSeekers = createModerationApi({
  table: 'job_seeker_profiles',
  idField: 'profile_id',
  select: 'profile_id, headline, city, state, is_active, created_at, profiles:profiles!job_seeker_profiles_profile_id_fkey ( company_name )',
  searchField: 'headline',
  statusField: 'is_active',
  activeValue: true,
  inactiveValue: false
})

export const getAllJobSeekers = jobSeekers.getAll
export const setJobSeekerActive = jobSeekers.setActive

const jobWorkVendors = createModerationApi({
  table: 'jobwork_capabilities',
  idField: 'profile_id',
  select: 'profile_id, title, city, state, is_active, created_at, profiles:profiles!jobwork_capabilities_profile_id_fkey ( company_name )',
  searchField: 'title',
  statusField: 'is_active',
  activeValue: true,
  inactiveValue: false
})

export const getAllJobWorkVendors = jobWorkVendors.getAll
export const setJobWorkVendorActive = jobWorkVendors.setActive

const jobWorkRequirements = createModerationApi({
  table: 'jobwork_requirements',
  idField: 'id',
  select: 'id, title, city, state, status, created_at, profiles:profile_id ( company_name )',
  searchField: 'title',
  statusField: 'status',
  activeValue: 'ACTIVE',
  inactiveValue: 'INACTIVE'
})

export const getAllJobWorkRequirements = jobWorkRequirements.getAll
export const setJobWorkRequirementActive = jobWorkRequirements.setActive

// =============================================================================
// Boosted listings — reads/writes through the admin SELECT/UPDATE policies on
// marketplace_listings from 021_admin_role.sql.
// =============================================================================

export async function getBoostedListings({ limit = 100 } = {}) {
  const { data, error } = await supabase
    .from('marketplace_listings')
    .select('id, title, section, intent, status, city, state, advertised_at, profiles:profile_id ( company_name )')
    .eq('is_advertised', true)
    .order('advertised_at', { ascending: false, nullsFirst: false })
    .limit(limit)

  if (error) throw error

  return data
}

export async function removeListingBoost(id) {
  const { data, error } = await supabase
    .from('marketplace_listings')
    .update({ is_advertised: false, advertised_at: null })
    .eq('id', id)
    .select('id')
    .single()

  if (error) throw error

  return data
}

// =============================================================================
// User lookup — admin-only RPCs from 037_admin_dashboard.sql (they need
// auth.users for email / last sign-in, which the client can't read).
// =============================================================================

export async function searchUsers({ search = '', status = null, limit = 50, offset = 0 } = {}) {
  const { data, error } = await supabase.rpc('admin_search_users', {
    p_query: search.trim(),
    p_status: status,
    p_limit: limit,
    p_offset: offset
  })

  if (error) throw error

  return {
    users: data || [],
    total: data?.[0]?.total_count ?? 0
  }
}

export async function getUserDetail(userId) {
  const { data, error } = await supabase.rpc('admin_user_detail', { p_user_id: userId })

  if (error) throw error

  return data
}
