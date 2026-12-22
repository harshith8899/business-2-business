import { CONDITION_LABELS, SECTION_LABELS, PROPERTY_DEAL_LABELS } from '../../../lib/constants'
import { formatListingPrice, formatLocation } from '../../../lib/format'
import { getPrimaryImage, getListingImageUrl } from '../api/listingImages'
import { useAuth } from '../../../context/AuthContext'
import FavoriteButton from './FavoriteButton'
import './ListingCard.css'

/**
 * Inner card content for a marketplace listing (image + condition stamp +
 * save heart + category/title/location/price). The wrapping clickable card
 * container is rendered by BrowseGrid. Pass `showFavorite={false}` when the
 * wrapper is itself a <button>, since a heart button can't nest inside it.
 */
function ListingCard({ listing, showFavorite = true }) {
  const { user } = useAuth()
  const primaryImage = getPrimaryImage(listing.listing_images)
  const isOwner = user?.id === listing.profile_id

  return (
    <>
      <div className="listing-card__image">
        {primaryImage ? (
          <img src={getListingImageUrl(primaryImage.storage_path)} alt="" />
        ) : (
          <span className="listing-card__placeholder">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="1.5" />
              <circle cx="8.5" cy="9.5" r="1.5" />
              <path d="M21 16l-5.5-5.5a1.5 1.5 0 0 0-2.12 0L5 19" />
            </svg>
          </span>
        )}
        {listing.deal_type && (
          <span className="stamp stamp--muted listing-card__condition">
            {PROPERTY_DEAL_LABELS[listing.deal_type]}
          </span>
        )}
        {listing.condition && (
          <span className="stamp stamp--muted listing-card__condition">
            {CONDITION_LABELS[listing.condition]}
          </span>
        )}
        {showFavorite && !isOwner && <FavoriteButton listingId={listing.id} className="listing-card__favorite" />}
      </div>

      <div className="listing-card__content">
        <span className="listing-card__category mono">{listing.property_type || listing.machine_categories?.name || SECTION_LABELS[listing.section]}</span>
        <h3 className="listing-card__title">{listing.title}</h3>
        <p className="listing-card__location">
          {formatLocation(listing)}{listing.area_sqft ? ` · ${Number(listing.area_sqft).toLocaleString('en-IN')} sq ft` : ''}
        </p>
        <div className="listing-card__price mono">{formatListingPrice(listing)}</div>
      </div>
    </>
  )
}

export default ListingCard
