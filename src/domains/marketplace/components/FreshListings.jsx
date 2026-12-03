import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getListings } from '../api/listings'
import ListingCard from './ListingCard'
import SkeletonCard from '../../../components/SkeletonCard'
import './FreshListings.css'

const LIMIT = 8

/**
 * Latest SELL listings as a card grid — the desktop/tablet Home's
 * "Fresh listings" section. Uses the same getListings query as Browse.
 */
function FreshListings() {
  const navigate = useNavigate()
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getListings({ intent: 'SELL', limit: LIMIT })
      setListings(data || [])
    } catch (err) {
      console.error('Error loading fresh listings:', err)
      setError('Failed to load listings')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  let body
  if (error) {
    body = (
      <div className="banner fresh__error">
        <p>{error}</p>
        <button className="btn btn--sm" onClick={load}>Retry</button>
      </div>
    )
  } else if (loading) {
    body = (
      <div className="fresh__grid" aria-hidden="true">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="fresh__item"><SkeletonCard hasImage /></div>
        ))}
      </div>
    )
  } else if (listings.length === 0) {
    body = <div className="fresh__empty">No listings yet. New machines, tools and scrap will show up here.</div>
  } else {
    body = (
      <div className="fresh__grid">
        {listings.map(listing => (
          <article
            key={listing.id}
            className="fresh__item"
            onClick={() => navigate(`/marketplace/${listing.id}`)}
          >
            <ListingCard listing={listing} />
          </article>
        ))}
      </div>
    )
  }

  return <div className="fresh">{body}</div>
}

export default FreshListings
