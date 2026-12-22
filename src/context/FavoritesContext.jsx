import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import { useAuth } from './AuthContext'
import { getFavoriteListingIds, addFavoriteListing, removeFavoriteListing } from '../lib/api/favorites'

const FavoritesContext = createContext(null)

export function useFavorites() {
  const context = useContext(FavoritesContext)
  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider')
  }
  return context
}

/**
 * The signed-in user's saved listing IDs, loaded once per user so every
 * ListingCard heart can read its state without a query per card. Toggles
 * update the heart immediately and revert if the request fails. The caller
 * gets the rejection so it can show an error.
 */
export function FavoritesProvider({ children }) {
  const { user } = useAuth()
  const [listingIds, setListingIds] = useState(() => new Set())
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setListingIds(new Set())
    setLoaded(false)
    if (!user) return

    let cancelled = false
    getFavoriteListingIds(user.id)
      .then(ids => {
        if (!cancelled) setListingIds(new Set(ids))
      })
      .catch(err => {
        // Non-fatal: hearts just start unfilled, and saving still works.
        console.error('Error loading favorites:', err)
      })
      .finally(() => {
        if (!cancelled) setLoaded(true)
      })

    return () => { cancelled = true }
  }, [user])

  const setSaved = (listingId, saved) => {
    setListingIds(prev => {
      const next = new Set(prev)
      if (saved) next.add(listingId)
      else next.delete(listingId)
      return next
    })
  }

  const isFavoriteListing = useCallback(listingId => listingIds.has(listingId), [listingIds])

  const toggleFavoriteListing = useCallback(async listingId => {
    const wasSaved = listingIds.has(listingId)
    setSaved(listingId, !wasSaved)
    try {
      if (wasSaved) {
        await removeFavoriteListing(user.id, listingId)
      } else {
        await addFavoriteListing(user.id, listingId)
      }
    } catch (err) {
      setSaved(listingId, wasSaved)
      throw err
    }
  }, [listingIds, user])

  const value = useMemo(
    () => ({ loaded, isFavoriteListing, toggleFavoriteListing }),
    [loaded, isFavoriteListing, toggleFavoriteListing]
  )

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  )
}
