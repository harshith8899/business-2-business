import ListingCard from '../domains/marketplace/components/ListingCard'
import RequirementCard from './RequirementCard'
import ProviderCard from './ProviderCard'
import SeekerCard from '../domains/jobs/components/SeekerCard'

const LISTING_SURFACES = new Set(['marketplace-listings', 'marketplace-requirements'])
const REQUIREMENT_SURFACES = new Set(['service-requirements', 'jobwork-requirements', 'job-posts', 'packers-movers-requirements', 'business-service-requirements', 'funding-requirements'])
const PROVIDER_SURFACES = new Set(['service-providers', 'jobwork-vendors', 'packers-movers-vendors', 'business-service-providers', 'investor-profiles'])

/** Card body for one universal-search hit, picked by its surface. */
function SearchResultPreview({ surfaceKey, item }) {
  if (LISTING_SURFACES.has(surfaceKey)) return <ListingCard listing={item} showFavorite={false} />
  if (REQUIREMENT_SURFACES.has(surfaceKey)) return <RequirementCard item={item} />
  if (PROVIDER_SURFACES.has(surfaceKey)) return <ProviderCard provider={item} />
  return <SeekerCard seeker={item} />
}

export default SearchResultPreview
