import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFavorites } from '../../context/FavoritesContext'
import { getFavoriteListings } from '../../lib/api/favorites'
import ListingCard from '../../domains/marketplace/components/ListingCard'
import SkeletonCard from '../../components/SkeletonCard'
import '../../components/BrowseGrid.css'

const SKELETON_COUNT = 2

/**
 * Dashboard "Saved" section: the listings the user has hearted. Has its own
 * loading/error/empty states so a failure here doesn't block the rest of
 * Dashboard. Un-hearting a card here removes it straight away, since the
 * list is filtered by FavoritesContext.
 */
function SavedListingsSection() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { loaded: favoritesLoaded, isFavoriteListing } = useFavorites()
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadSaved = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setListings(await getFavoriteListings(user.id))
    } catch (err) {
      console.error('Error loading saved listings:', err)
      setError('Failed to load saved listings')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    loadSaved()
  }, [loadSaved])

  // Until the context's ID set has loaded, trust the fetched list as is.
  const visible = favoritesLoaded ? listings.filter(l => isFavoriteListing(l.id)) : listings

  const open = listing => navigate(`/marketplace/${listing.id}`)

  return (
    <div className="dashboard__section">
      <div className="dashboard__section-header">
        <h2 className="dashboard__section-title">Saved</h2>
      </div>

      {error ? (
        <div className="banner browse-grid__error">
          <p>{error}</p>
          <button className="btn btn--sm" onClick={loadSaved}>Retry</button>
        </div>
      ) : loading ? (
        <div className="browse-grid__grid" aria-hidden="true">
          {Array.from({ length: SKELETON_COUNT }, (_, i) => (
            <div key={i} className="browse-grid__item browse-grid__item--skeleton">
              <SkeletonCard hasImage />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="dashboard__empty">
          <p>No saved listings yet. Tap the heart on any listing to save it here.</p>
          <button className="btn btn--ghost" onClick={() => navigate('/marketplace')}>
            Browse Marketplace
          </button>
        </div>
      ) : (
        <div className="browse-grid__grid">
          {visible.map(listing => (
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
      )}
    </div>
  )
}

export default SavedListingsSection
