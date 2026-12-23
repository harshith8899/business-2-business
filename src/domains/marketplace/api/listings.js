import { supabase } from '../../../lib/supabase'
import { createRequirementApi } from '../../../lib/api/createRequirementApi'
import { getMachineCategories, categoryAndDescendantIds } from '../../../lib/api/categories'
import { deleteListingImageFiles } from './listingImages'

export const LISTING_SUMMARY_SELECT = `
  id,
  profile_id,
  machine_category_id,
  intent,
  section,
  title,
  description,
  condition,
  price,
  quantity,
  city,
  state,
  status,
  material_type,
  shape,
  weight,
  weight_unit,
  deal_type,
  property_type,
  area_sqft,
  is_advertised,
  advertised_at,
  created_at,
  updated_at,
  machine_categories:machine_category_id ( id, name ),
  listing_images ( id, storage_path, is_primary, display_order )
`

const LISTING_DETAIL_SELECT = `
  ${LISTING_SUMMARY_SELECT},
  profiles:profile_id ( id, company_name, city, state, about, website )
`

/**
 * Marketplace listings — same shape/filter pattern as serviceRequirements.js/
 * jobworkRequirements.js/jobPosts.js, plus intent/section/price/city filters
 * and Storage cleanup on delete, which those tables have no equivalent of.
 */
const api = createRequirementApi({
  table: 'marketplace_listings',
  summarySelect: LISTING_SUMMARY_SELECT,
  detailSelect: LISTING_DETAIL_SELECT,
  applyFilters(query, { intent, section, city, minPrice, maxPrice, dealType, propertyType }) {
    if (intent) {
      query = query.eq('intent', intent)
    }

    if (section) {
      query = query.eq('section', section)
    }

    if (dealType) {
      query = query.eq('deal_type', dealType)
    }

    if (propertyType) {
      query = query.eq('property_type', propertyType)
    }

    if (city) {
      query = query.ilike('city', `%${city}%`)
    }

    if (minPrice !== undefined && minPrice !== null && minPrice !== '') {
      query = query.gte('price', minPrice)
    }

    if (maxPrice !== undefined && maxPrice !== null && maxPrice !== '') {
      query = query.lte('price', maxPrice)
    }

    return query
  },
  // `images` should be the listing's already-loaded listing_images rows
  // (e.g. from getListing) — passing them in avoids an extra SELECT just to
  // find what to remove from Storage. The listing_images DB rows themselves
  // aren't deleted explicitly: listing_images.listing_id cascades on
  // delete, so removing the listing row clears them for free.
  beforeDelete: (id, images) => deleteListingImageFiles(images)
})

/**
 * Get active marketplace listings with optional filters.
 * `categoryIds` matches against a set of category ids (a top-level category plus its children).
 */
export const getListings = api.getMany
export const getListing = api.getOne
export const getMyListings = api.getMine
export const createListing = api.create
export const updateListing = api.update
export const deleteListing = api.remove

/** Owner-only toggle for the Dashboard "Boost this post" / "Un-boost" action. */
export async function toggleListingAdvertise(id, isAdvertised) {
  return updateListing(id, {
    is_advertised: isAdvertised,
    advertised_at: isAdvertised ? new Date().toISOString() : null
  })
}

const SIMILAR_LIMIT = 8

// Active listings of the same intent and section as `listing`, minus the
// listing itself (and optionally the viewer's own posts).
function sameSectionQuery(listing, { excludeProfileId, limit }) {
  let query = supabase
    .from('marketplace_listings')
    .select(LISTING_SUMMARY_SELECT)
    .eq('status', 'ACTIVE')
    .eq('intent', listing.intent)
    .eq('section', listing.section)
    .neq('id', listing.id)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (excludeProfileId) query = query.neq('profile_id', excludeProfileId)
  return query
}

// What makes a listing "similar" within its section: the same category
// family (its top-level category and every sub-category under it) for
// machinery/tools, the same property type for property, the same material
// for scrap. Returns a filter to apply to a query, or null when there is
// nothing to narrow by. (It returns a function, not the narrowed query: a
// Supabase query is thenable, so returning one from an async function would
// run it here.)
async function similarityFilter(listing) {
  if (listing.machine_category_id) {
    const categories = await getMachineCategories()
    const own = categories.find(c => c.id === listing.machine_category_id)
    const familyRoot = own?.parent_id || listing.machine_category_id
    const familyIds = categoryAndDescendantIds(familyRoot, categories)
    return query => query.in('machine_category_id', familyIds)
  }
  if (listing.section === 'PROPERTY' && listing.property_type) return query => query.eq('property_type', listing.property_type)
  if (listing.section === 'SCRAP' && listing.material_type) return query => query.eq('material_type', listing.material_type)
  return null
}

/**
 * Listings to show under "Similar listings" on a listing's detail page.
 * Closest matches first: the same sub-category, then the rest of its
 * category family; topped up from the same section when the family is thin
 * so the strip isn't empty on a young marketplace.
 */
export async function getSimilarListings(listing, { excludeProfileId, limit = SIMILAR_LIMIT } = {}) {
  let results = []

  const narrow = await similarityFilter(listing)
  if (narrow) {
    const { data, error } = await narrow(sameSectionQuery(listing, { excludeProfileId, limit }))
    if (error) throw error
    // Stable sort: exact sub-category matches ahead of the wider family.
    results = [...data].sort((a, b) =>
      (a.machine_category_id === listing.machine_category_id ? 0 : 1) -
      (b.machine_category_id === listing.machine_category_id ? 0 : 1))
  }

  if (results.length < limit) {
    const { data, error } = await sameSectionQuery(listing, { excludeProfileId, limit })
    if (error) throw error
    const seen = new Set(results.map(item => item.id))
    results = [...results, ...data.filter(item => !seen.has(item.id))].slice(0, limit)
  }

  return results
}

/**
 * Boosted SELL listings for the Home page's mandatory Sponsored section,
 * most-recently-boosted first. Separate from getListings/getMany's
 * category-filterable browse shape since this is a small, unfiltered strip.
 */
export async function getSponsoredListings({ limit = 10 } = {}) {
  const { data, error } = await supabase
    .from('marketplace_listings')
    .select(LISTING_SUMMARY_SELECT)
    .eq('status', 'ACTIVE')
    .eq('intent', 'SELL')
    .eq('is_advertised', true)
    .order('advertised_at', { ascending: false })
    .limit(limit)

  if (error) throw error

  return data
}
