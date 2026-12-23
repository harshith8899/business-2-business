import { useEffect, useState } from 'react'
import { getSimilarListings } from '../api/listings'
import ListingStrip from './ListingStrip'
import './SimilarListings.css'

/**
 * "Similar listings" strip at the foot of a listing's detail page, so a
 * buyer who isn't sold on this one has somewhere to go next. A secondary
 * block: it shows skeletons while loading and hides itself when there is
 * nothing to show or the fetch fails, rather than putting an error banner
 * under the listing the user actually opened.
 */
function SimilarListings({ listing, excludeProfileId }) {
  const [state, setState] = useState({ items: [], loading: true })

  useEffect(() => {
    let cancelled = false
    setState({ items: [], loading: true })
    getSimilarListings(listing, { excludeProfileId })
      .then(items => { if (!cancelled) setState({ items, loading: false }) })
      .catch(err => {
        console.error('Error loading similar listings:', err)
        if (!cancelled) setState({ items: [], loading: false })
      })
    return () => { cancelled = true }
  }, [listing, excludeProfileId])

  if (!state.loading && state.items.length === 0) return null

  return (
    <section className="similar-listings" aria-label={listing.intent === 'REQUIREMENT' ? 'Similar requirements' : 'Similar listings'}>
      <h2 className="similar-listings__title">
        {listing.intent === 'REQUIREMENT' ? 'Similar requirements' : 'Similar listings'}
      </h2>
      <ListingStrip listings={state.items} loading={state.loading} />
    </section>
  )
}

export default SimilarListings
