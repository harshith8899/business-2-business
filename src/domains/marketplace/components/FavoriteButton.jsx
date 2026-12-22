import { useState, useEffect } from 'react'
import { useFavorites } from '../../../context/FavoritesContext'
import './FavoriteButton.css'

const ERROR_VISIBLE_MS = 2500

/**
 * Heart toggle that saves/unsaves a marketplace listing. Used on top of
 * ListingCard (inside a clickable card, so events are stopped from reaching
 * the card) and on the ListingDetail gallery.
 */
function FavoriteButton({ listingId, className = '' }) {
  const { isFavoriteListing, toggleFavoriteListing } = useFavorites()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)
  const saved = isFavoriteListing(listingId)

  useEffect(() => {
    if (!error) return
    const timer = setTimeout(() => setError(false), ERROR_VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [error])

  const handleClick = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (pending) return

    setPending(true)
    setError(false)
    try {
      await toggleFavoriteListing(listingId)
    } catch (err) {
      console.error('Error updating favorite:', err)
      setError(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <span className={`favorite-button-wrap ${className}`}>
      <button
        type="button"
        className={`favorite-button${saved ? ' favorite-button--saved' : ''}`}
        onClick={handleClick}
        // The card wrapper opens the listing on Enter/Space, so keep those
        // presses on the button.
        onKeyDown={e => e.stopPropagation()}
        aria-pressed={saved}
        aria-label={saved ? 'Remove from saved' : 'Save listing'}
        aria-busy={pending}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.7 3.8 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.9 1.3-1.8 2.9-2.9 4.9-2.9 3.3 0 5.5 3.2 4.3 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" />
        </svg>
      </button>
      <span className="favorite-button__error" role="status">
        {error ? "Couldn't save. Try again." : ''}
      </span>
    </span>
  )
}

export default FavoriteButton
