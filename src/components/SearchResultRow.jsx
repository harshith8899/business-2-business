import { CONDITION_LABELS } from '../lib/constants'
import { formatListingPrice, formatLocation, getInitials } from '../lib/format'

const LISTING_SURFACES = new Set(['marketplace-listings', 'marketplace-requirements'])
const PROVIDER_SURFACES = new Set(['service-providers', 'jobwork-vendors', 'packers-movers-vendors', 'business-service-providers', 'investor-profiles', 'job-seekers'])

const LISTING_ICON = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="8.5" cy="9.5" r="1.5" />
    <path d="M21 16l-5.5-5.5a1.5 1.5 0 0 0-2.12 0L5 19" />
  </svg>
)

const REQUIREMENT_ICON = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
    <path d="M14 3v4a1 1 0 0 0 1 1h4" />
    <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z" />
    <path d="M9 13h6M9 17h6" />
  </svg>
)

function firstTag(item) {
  const names = item.service_types || item.sectors || (
    item.service_capability_categories || item.jobwork_capability_categories || item.job_seeker_categories || []
  ).map(c => c.machine_categories?.name)
  return names.find(Boolean) || item.machine_categories?.name || item.service_type || null
}

/**
 * Compact row for one universal-search hit (desktop Search page, as in the
 * design): icon or initials, title, one line of context, and price or tag.
 */
function SearchResultRow({ surfaceKey, item }) {
  if (LISTING_SURFACES.has(surfaceKey)) {
    const meta = [formatLocation(item), CONDITION_LABELS[item.condition]].filter(Boolean).join(' · ')
    const price = formatListingPrice(item)
    return (
      <>
        <span className="search-row__icon">{LISTING_ICON}</span>
        <span className="search-row__text">
          <b>{item.title}</b>
          <span>{meta}</span>
        </span>
        {price && <b className="search-row__price">{price}</b>}
      </>
    )
  }

  if (PROVIDER_SURFACES.has(surfaceKey)) {
    const title = item.title || item.headline
    const tag = firstTag(item)
    const meta = [formatLocation(item), item.experience_years > 0 && `${item.experience_years} yr${item.experience_years === 1 ? '' : 's'} experience`].filter(Boolean).join(' · ')
    return (
      <>
        <span className="search-row__avatar">{getInitials(title)}</span>
        <span className="search-row__text">
          <b>{title}</b>
          <span>{meta}</span>
        </span>
        {tag && <span className="search-row__tag">{tag}</span>}
      </>
    )
  }

  const tag = firstTag(item)
  return (
    <>
      <span className="search-row__icon">{REQUIREMENT_ICON}</span>
      <span className="search-row__text">
        <b>{item.title}</b>
        <span>{formatLocation(item)}</span>
      </span>
      {tag && <span className="search-row__tag">{tag}</span>}
    </>
  )
}

export default SearchResultRow
