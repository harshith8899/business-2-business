import { useNavigate } from 'react-router-dom'
import ListingCard from './ListingCard'
import SkeletonCard from '../../../components/SkeletonCard'
import './ListingStrip.css'

const SKELETON_COUNT = 4

/**
 * Horizontally scrolling row of listing cards (Home's Sponsored section, a
 * listing's Similar listings). Callers own fetching plus error and empty
 * states; this renders the skeleton row while `loading`, then the cards.
 */
function ListingStrip({ listings, loading }) {
  const navigate = useNavigate()

  if (loading) {
    return (
      <div className="listing-strip" aria-hidden="true">
        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
          <div key={i} className="listing-strip__item">
            <SkeletonCard hasImage />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="listing-strip">
      {listings.map(listing => (
        <article
          key={listing.id}
          className="listing-strip__item"
          role="link"
          tabIndex={0}
          onClick={() => navigate(`/marketplace/${listing.id}`)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') navigate(`/marketplace/${listing.id}`)
          }}
        >
          <ListingCard listing={listing} />
        </article>
      ))}
    </div>
  )
}

export default ListingStrip
