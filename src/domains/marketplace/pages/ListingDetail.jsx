import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { getListing, deleteListing } from '../api/listings'
import { createEnquiry } from '../../../lib/api/enquiries'
import { getOrderedImages } from '../api/listingImages'
import { formatListingPrice, formatLocation } from '../../../lib/format'
import { INTENT_LABELS, CONDITION_LABELS, SECTION_LABELS, WEIGHT_UNIT_LABELS, PROPERTY_DEAL_LABELS } from '../../../lib/constants'
import EnquiryComposer from '../../../components/EnquiryComposer'
import ListingGallery from '../components/ListingGallery'
import FavoriteButton from '../components/FavoriteButton'
import SimilarListings from '../components/SimilarListings'
import ListingDetailSkeleton from './ListingDetailSkeleton'
import './ListingDetail.css'

function ListingDetailContent({ id }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const [listing, setListing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sendingEnquiry, setSendingEnquiry] = useState(false)
  const [enquirySent, setEnquirySent] = useState(false)
  const [enquiryError, setEnquiryError] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)
  const [notice] = useState(location.state?.notice || '')

  useEffect(() => {
    loadListing()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const loadListing = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getListing(id)
      setListing(data)
    } catch (err) {
      console.error('Error loading listing:', err)
      setError('Failed to load listing')
    } finally {
      setLoading(false)
    }
  }

  const handleSendEnquiry = async (message) => {
    setSendingEnquiry(true)
    setEnquiryError('')

    try {
      await createEnquiry({
        fromProfileId: user.id,
        toProfileId: listing.profile_id,
        marketplaceListingId: id,
        message
      })
      setEnquirySent(true)
    } catch (err) {
      console.error('Error sending enquiry:', err)
      setEnquiryError('Failed to send enquiry. Please try again.')
    } finally {
      setSendingEnquiry(false)
    }
  }

  const handleDelete = async () => {
    const confirmed = window.confirm(`Delete "${listing.title}"? This cannot be undone.`)
    if (!confirmed) return

    setDeleteError('')
    setDeleting(true)
    try {
      await deleteListing(id, listing.listing_images)
      navigate('/dashboard')
    } catch (err) {
      console.error('Error deleting listing:', err)
      setDeleteError('Failed to delete listing. Please try again.')
      setDeleting(false)
    }
  }

  if (loading) {
    return <ListingDetailSkeleton />
  }

  if (error || !listing) {
    return (
      <div className="listing-detail__state">
        <p className="banner">{error || 'Listing not found'}</p>
        <button className="btn btn--primary" onClick={() => navigate('/marketplace')}>Back to Marketplace</button>
      </div>
    )
  }

  const isOwner = user?.id === listing.profile_id
  const isRequirement = listing.intent === 'REQUIREMENT'
  const images = getOrderedImages(listing.listing_images)

  const handleShare = () => {
    const shareData = { title: listing.title, url: window.location.href }
    if (navigator.share) {
      navigator.share(shareData).catch(() => {})
    } else {
      navigator.clipboard.writeText(window.location.href)
      setLinkCopied(true)
      setTimeout(() => setLinkCopied(false), 2000)
    }
  }

  return (
    <div className="listing-detail">
      <div className="listing-detail__layout">
        <div className="listing-detail__gallery">
          <ListingGallery images={images} alt={listing.title} />
          {!isOwner && (
            <FavoriteButton listingId={listing.id} className="favorite-button-wrap--lg listing-detail__favorite" />
          )}
          <button type="button" className="listing-detail__share" onClick={handleShare} aria-label={linkCopied ? 'Link copied' : 'Share listing'}>
            {linkCopied ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" />
                <path d="M8.2 10.8l7.6-4.6M8.2 13.2l7.6 4.6" />
              </svg>
            )}
          </button>
        </div>

        <div className="listing-detail__content">
          {notice && <div className="banner">{notice}</div>}

          <div className="listing-detail__header">
            <span className="stamp stamp--solid stamp--ink">{INTENT_LABELS[listing.intent]}</span>
            {listing.condition && <span className="stamp stamp--muted">{CONDITION_LABELS[listing.condition]}</span>}
            {listing.deal_type && <span className="stamp stamp--muted">{PROPERTY_DEAL_LABELS[listing.deal_type]}</span>}

            {(listing.property_type || listing.machine_categories?.name || listing.section) && (
              <span className="listing-detail__category mono">
                {listing.property_type || listing.machine_categories?.name || SECTION_LABELS[listing.section]}
              </span>
            )}
            <h1 className="listing-detail__title">{listing.title}</h1>
            <p className="listing-detail__location">{formatLocation(listing)}</p>
            <p className="listing-detail__price mono">{formatListingPrice(listing)}</p>
          </div>

          {listing.description && (
            <div className="listing-detail__section">
              <h2 className="listing-detail__section-title">Description</h2>
              <p className="listing-detail__description">{listing.description}</p>
            </div>
          )}

          <div className="listing-detail__section">
            <h2 className="listing-detail__section-title">Details</h2>
            <dl className="listing-detail__specs">
              {listing.section === 'SCRAP' && listing.material_type && (
                <div className="listing-detail__spec">
                  <dt>Material</dt>
                  <dd className="mono">{listing.material_type}</dd>
                </div>
              )}
              {listing.section === 'SCRAP' && listing.shape && (
                <div className="listing-detail__spec">
                  <dt>Shape</dt>
                  <dd className="mono">{listing.shape}</dd>
                </div>
              )}
              {listing.section === 'SCRAP' && listing.weight != null && (
                <div className="listing-detail__spec">
                  <dt>Weight</dt>
                  <dd className="mono">{listing.weight} {WEIGHT_UNIT_LABELS[listing.weight_unit]}</dd>
                </div>
              )}
              {listing.section === 'PROPERTY' && listing.property_type && (
                <div className="listing-detail__spec">
                  <dt>Property type</dt>
                  <dd className="mono">{listing.property_type}</dd>
                </div>
              )}
              {listing.section === 'PROPERTY' && listing.area_sqft != null && (
                <div className="listing-detail__spec">
                  <dt>{isRequirement ? 'Area needed' : 'Area'}</dt>
                  <dd className="mono">{Number(listing.area_sqft).toLocaleString('en-IN')} sq ft</dd>
                </div>
              )}
              {listing.section !== 'PROPERTY' && (
                <div className="listing-detail__spec">
                  <dt>{isRequirement ? 'Quantity needed' : 'Quantity'}</dt>
                  <dd className="mono">{listing.quantity}</dd>
                </div>
              )}
              <div className="listing-detail__spec">
                <dt>Posted</dt>
                <dd className="mono">{new Date(listing.created_at).toLocaleDateString()}</dd>
              </div>
            </dl>
          </div>

          <div className="listing-detail__section">
            <h2 className="listing-detail__section-title">{isRequirement ? 'Posted by' : (listing.section === 'PROPERTY' ? 'Listed by' : 'Sold by')}</h2>
            <div className="listing-detail__seller">
              <p className="listing-detail__seller-name">{listing.profiles?.company_name || 'Business account'}</p>
              <p className="listing-detail__seller-meta">{formatLocation(listing.profiles || {})}</p>
              {listing.profiles?.website && (
                <a href={listing.profiles.website} target="_blank" rel="noreferrer">{listing.profiles.website}</a>
              )}
            </div>
          </div>

          {!isOwner && (
            <EnquiryComposer
              placeholder={isRequirement
                ? 'Hi, I have this available. Here\'s what I can offer…'
                : 'Hi, I\'m interested in this listing. Please share more details…'}
              ctaLabel={isRequirement ? 'I can help' : 'Send enquiry'}
              sendLabel={isRequirement ? 'Send offer' : 'Send enquiry'}
              onSubmit={handleSendEnquiry}
              sending={sendingEnquiry}
              sent={enquirySent}
              sentMessage={isRequirement ? 'Response sent — the buyer will get in touch.' : 'Enquiry sent — the seller will get in touch.'}
              error={enquiryError}
              autoOpen={!!location.state?.openEnquiry}
            />
          )}

          {isOwner && (
            <div className="listing-detail__owner-actions">
              {deleteError && <div className="banner">{deleteError}</div>}
              <button className="btn btn--ghost btn--block" onClick={() => navigate(`/marketplace/post/edit/${id}`)} disabled={deleting}>
                {isRequirement ? 'Edit requirement' : 'Edit listing'}
              </button>
              <button className="btn btn--danger btn--block" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          )}
        </div>
      </div>

      {!isOwner && <SimilarListings listing={listing} excludeProfileId={user?.id} />}
    </div>
  )
}

// Keyed by id so moving to another listing (e.g. from Similar listings)
// starts from fresh state — no carried-over "enquiry sent", notice or open
// composer — and scrolls back to the top instead of staying at the foot of
// the page where the similar listing was tapped.
function ListingDetail() {
  const { id } = useParams()
  const firstId = useRef(id)

  useEffect(() => {
    if (id !== firstId.current) window.scrollTo(0, 0)
  }, [id])

  return <ListingDetailContent key={id} id={id} />
}

export default ListingDetail
