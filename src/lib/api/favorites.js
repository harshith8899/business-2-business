import { supabase } from '../supabase'
import { LISTING_SUMMARY_SELECT } from '../../domains/marketplace/api/listings'

// Postgres unique_violation: the favorite already exists, e.g. from a double
// tap or a second tab. For a "save this" action that counts as success.
const UNIQUE_VIOLATION = '23505'

/**
 * IDs of every marketplace listing the user has saved. FavoritesContext loads
 * this once, so each card's heart can tell whether it's saved without its own query.
 */
export async function getFavoriteListingIds(profileId) {
  const { data, error } = await supabase
    .from('favorites')
    .select('marketplace_listing_id')
    .eq('profile_id', profileId)
    .not('marketplace_listing_id', 'is', null)

  if (error) throw error

  return data.map(row => row.marketplace_listing_id)
}

/**
 * Saved listings for the Dashboard "Saved" section, most recently saved
 * first, in the same shape as getListings() so ListingCard renders them
 * unchanged. A listing that has since been deactivated is hidden by
 * marketplace_listings RLS and comes back as null, so it's dropped here.
 */
export async function getFavoriteListings(profileId) {
  const { data, error } = await supabase
    .from('favorites')
    .select(`
      id,
      created_at,
      marketplace_listing:marketplace_listing_id ( ${LISTING_SUMMARY_SELECT} )
    `)
    .eq('profile_id', profileId)
    .not('marketplace_listing_id', 'is', null)
    .order('created_at', { ascending: false })

  if (error) throw error

  return data
    .map(row => row.marketplace_listing)
    .filter(listing => listing && listing.status === 'ACTIVE')
}

export async function addFavoriteListing(profileId, listingId) {
  const { error } = await supabase
    .from('favorites')
    .insert({ profile_id: profileId, marketplace_listing_id: listingId })

  if (error && error.code !== UNIQUE_VIOLATION) throw error
}

export async function removeFavoriteListing(profileId, listingId) {
  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('profile_id', profileId)
    .eq('marketplace_listing_id', listingId)

  if (error) throw error
}
