import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSponsoredListings } from '../api/listings'
import ListingCard from '../components/ListingCard'
import SkeletonCard from '../../../components/SkeletonCard'
import '../../../components/BrowseGrid.css'
import '../../../pages/Browse.css'

// Every boosted listing; the cap is only a safety net.
const FEATURED_LIMIT = 50
const SKELETON_COUNT = 6

/**
 * Standalone page for boosted (is_advertised) SELL listings, reached from
 * Explore → Top Picks. Unfiltered and unsearchable — it's a small curated set.
 */
function Featured() {
  const navigate = useNavigate()
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadListings = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getSponsoredListings({ limit: FEATURED_LIMIT })
      setListings(data || [])
    } catch (err) {
      console.error('Error loading featured listings:', err)
      setError('Failed to load featured listings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadListings()
  }, [])

  const open = (listing) => navigate(`/marketplace/${listing.id}`)

  return (
    <div className="browse">
      <div className="browse__header">
        <div className="browse__title-row">
          <div>
            <span className="eyebrow">MP · Marketplace</span>
            <h1 className="browse__title">Featured listings</h1>
          </div>
        </div>
      </div>

      <div className="browse-grid">
        <div className="browse-grid__content">
          {error ? (
            <div className="banner browse-grid__error">
              <p>{error}</p>
              <button className="btn btn--sm" onClick={loadListings}>Retry</button>
            </div>
          ) : loading ? (
            <div className="browse-grid__grid" aria-hidden="true">
              {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                <div key={i} className="browse-grid__item browse-grid__item--skeleton">
                  <SkeletonCard hasImage />
                </div>
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="browse-grid__empty">
              <p>No featured listings yet — boost your listing from Dashboard to feature it here.</p>
            </div>
          ) : (
            <>
              <p className="browse-grid__count">{listings.length} listing{listings.length === 1 ? '' : 's'}</p>
              <div className="browse-grid__grid">
                {listings.map(listing => (
                  <article
                    key={listing.id}
                    className="browse-grid__item"
                    role="button"
                    tabIndex={0}
                    onClick={() => open(listing)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        open(listing)
                      }
                    }}
                  >
                    <ListingCard listing={listing} />
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Featured
