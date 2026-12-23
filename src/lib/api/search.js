import { getMachineCategories, categoryAndDescendantIds } from './categories'
import { sanitizeTerm, suggestCategories, searchTokens } from './searchUtil'
import { runSearch } from './searchSource'

const PREVIEW_LIMIT = 3

// Categories whose name contains every search word ("cnc lathe" →
// "CNC Lathe"; "used lathes" → "Lathe Machines"), plus their sub-categories.
async function matchedCategoryIds(term) {
  const categories = await getMachineCategories()
  const tokens = searchTokens(term)
  if (tokens.length === 0) return []
  const matches = categories.filter(c => {
    const name = c.name.toLowerCase()
    return tokens.every(token => name.includes(token))
  })
  if (matches.length === 0) return []

  const ids = new Set()
  matches.forEach(m => categoryAndDescendantIds(m.id, categories).forEach(id => ids.add(id)))
  return [...ids]
}

// Surfaces backed by a direct machine_category_id column on the table
// itself — their search_<table>() function also takes matched category ids,
// so rows in a category the term names come back in the same round trip.
const DIRECT_CATEGORY_SURFACES = [
  {
    key: 'marketplace-listings',
    table: 'marketplace_listings',
    select: 'id, title, city, state, condition, price, intent, section, deal_type, property_type, machine_categories:machine_category_id ( name )',
    statusFilter: q => q.eq('status', 'ACTIVE').eq('intent', 'SELL'),
    group: 'marketplace',
    label: 'Marketplace · Listings',
    path: '/marketplace',
    itemKey: item => item.id,
    detailPath: item => `/marketplace/${item.id}`
  },
  {
    key: 'marketplace-requirements',
    table: 'marketplace_listings',
    select: 'id, title, city, state, condition, price, intent, section, deal_type, property_type, machine_categories:machine_category_id ( name )',
    statusFilter: q => q.eq('status', 'ACTIVE').eq('intent', 'REQUIREMENT'),
    group: 'marketplace',
    label: 'Marketplace · Requirements',
    path: '/marketplace/requirements',
    itemKey: item => item.id,
    detailPath: item => `/marketplace/${item.id}`
  },
  {
    key: 'service-requirements',
    table: 'service_requirements',
    select: 'id, title, description, city, state, created_at, machine_categories:machine_category_id ( name )',
    statusFilter: q => q.eq('status', 'ACTIVE'),
    group: 'services',
    label: 'Services · Requirements',
    path: '/services/requirements',
    itemKey: item => item.id,
    detailPath: item => `/services/requirements/${item.id}`
  },
  {
    key: 'jobwork-requirements',
    table: 'jobwork_requirements',
    select: 'id, title, description, city, state, created_at, machine_categories:machine_category_id ( name )',
    statusFilter: q => q.eq('status', 'ACTIVE'),
    group: 'jobwork',
    label: 'Job Work · Requirements',
    path: '/job-work/requirements',
    itemKey: item => item.id,
    detailPath: item => `/job-work/requirements/${item.id}`
  },
  {
    key: 'job-posts',
    table: 'job_posts',
    select: 'id, title, description, city, state, created_at, machine_categories:machine_category_id ( name )',
    statusFilter: q => q.eq('status', 'ACTIVE'),
    group: 'jobs',
    label: 'Jobs · Job Posts',
    path: '/jobs',
    itemKey: item => item.id,
    detailPath: item => `/jobs/${item.id}`
  }
]

// Surfaces where category coverage lives in a many-to-many join table
// (capability profiles can cover several categories), or that have no
// category column at all. These stay text-only for this preview search —
// the category boost is a nice-to-have, not worth doubling the query count
// for 7 of 12 surfaces. Full category filtering is still
// available on each surface's own browse page via CategoryFilterSheet.
// Business Services and Investors have no machine-category join table at
// all (service_types/sectors are plain TEXT[] columns), so they land here
// too rather than in DIRECT_CATEGORY_SURFACES.
const TEXT_ONLY_SURFACES = [
  {
    key: 'service-providers',
    table: 'service_capabilities',
    select: 'profile_id, title, city, state, service_capability_categories ( machine_categories ( name ) )',
    statusFilter: q => q.eq('is_active', true),
    group: 'services',
    label: 'Services · Providers',
    path: '/services',
    itemKey: item => item.profile_id,
    detailPath: item => `/services/providers/${item.profile_id}`
  },
  {
    key: 'jobwork-vendors',
    table: 'jobwork_capabilities',
    select: 'profile_id, title, city, state, jobwork_capability_categories ( machine_categories ( name ) )',
    statusFilter: q => q.eq('is_active', true),
    group: 'jobwork',
    label: 'Job Work · Vendors',
    path: '/job-work',
    itemKey: item => item.profile_id,
    detailPath: item => `/job-work/vendors/${item.profile_id}`
  },
  {
    key: 'job-seekers',
    table: 'job_seeker_profiles',
    select: 'profile_id, headline, city, state, experience_years, job_seeker_categories ( machine_categories ( name ) )',
    statusFilter: q => q.eq('is_active', true),
    group: 'jobs',
    label: 'Jobs · Job Seekers',
    path: '/jobs/seekers',
    itemKey: item => item.profile_id,
    detailPath: item => `/jobs/seekers/${item.profile_id}`
  },
  {
    key: 'business-service-providers',
    table: 'business_service_capabilities',
    select: 'profile_id, title, description, city, state, service_types',
    statusFilter: q => q.eq('is_active', true),
    group: 'businessservices',
    label: 'Business Services · Providers',
    path: '/business-services',
    itemKey: item => item.profile_id,
    detailPath: item => `/business-services/providers/${item.profile_id}`
  },
  {
    key: 'business-service-requirements',
    table: 'business_service_requirements',
    select: 'id, title, description, city, state, created_at, service_type',
    statusFilter: q => q.eq('status', 'ACTIVE'),
    group: 'businessservices',
    label: 'Business Services · Requirements',
    path: '/business-services/requirements',
    itemKey: item => item.id,
    detailPath: item => `/business-services/requirements/${item.id}`
  },
  {
    key: 'investor-profiles',
    table: 'investor_capabilities',
    select: 'profile_id, title, description, city, state, sectors',
    statusFilter: q => q.eq('is_active', true),
    group: 'investors',
    label: 'Investors · Profiles',
    path: '/investors',
    itemKey: item => item.profile_id,
    detailPath: item => `/investors/profiles/${item.profile_id}`
  },
  {
    key: 'funding-requirements',
    table: 'funding_requirements',
    select: 'id, title, description, city, state, created_at',
    statusFilter: q => q.eq('status', 'ACTIVE'),
    group: 'investors',
    label: 'Investors · Funding Requests',
    path: '/investors/requirements',
    itemKey: item => item.id,
    detailPath: item => `/investors/requirements/${item.id}`
  }
]

function toGroupResult(surface, data, count) {
  return {
    key: surface.key,
    group: surface.group,
    label: surface.label,
    path: surface.path,
    itemKey: surface.itemKey,
    detailPath: surface.detailPath,
    items: data,
    count: count ?? data.length
  }
}

// Starts from the table's search_<table>() function (see searchSource.js),
// so rows come back best match first: every search word must match (typo-
// tolerant), or — for direct-category surfaces — the row is in a category
// the term named.
async function runSurface(surface, term, categoryIds, excludeProfileId) {
  const { data, error, count } = await runSearch(
    { table: surface.table, select: surface.select, search: term, count: 'exact', categoryIds },
    (base, ranked) => {
      let query = surface.statusFilter(base)
      if (excludeProfileId) query = query.neq('profile_id', excludeProfileId)
      // Ranked rows are already best match first; the plain fallback
      // shows newest first, as search did before migration 041.
      if (!ranked) query = query.order('created_at', { ascending: false })
      return query.limit(PREVIEW_LIMIT)
    }
  )
  if (error) throw error
  return toGroupResult(surface, data, count)
}

/**
 * Universal search across all 12 browse surfaces (see DATABASE_SCHEMA.md's
 * conceptual model — the original 4 domains each with a demand and a supply
 * side, plus Business Services and Investors). Returns one entry per
 * surface that has at least one match, each capped at PREVIEW_LIMIT items
 * plus a total count for "See all N". A term that also matches a
 * machine_categories name additionally pulls in rows tagged
 * under that category (and its sub-categories) for the 5 surfaces with a
 * direct category column — see TEXT_ONLY_SURFACES for the 3 that don't.
 */
export async function getUniversalSearchResults(rawTerm, { excludeProfileId } = {}) {
  const term = sanitizeTerm(rawTerm)
  // No usable words (e.g. "a b") would mean no text filter at all, i.e.
  // "match everything" — treat it as too short instead.
  if (term.length < 2 || searchTokens(term).length === 0) return []

  const categoryIds = await matchedCategoryIds(term)

  const results = await Promise.all([
    ...DIRECT_CATEGORY_SURFACES.map(s => runSurface(s, term, categoryIds, excludeProfileId)),
    ...TEXT_ONLY_SURFACES.map(s => runSurface(s, term, undefined, excludeProfileId))
  ])

  return results.filter(r => r.items.length > 0)
}

/**
 * Machine categories to suggest when a universal search comes back empty,
 * so the user still has somewhere relevant to browse.
 */
export async function getCategorySuggestions(rawTerm) {
  const term = sanitizeTerm(rawTerm)
  if (term.length < 2) return []
  return suggestCategories(term, await getMachineCategories())
}
