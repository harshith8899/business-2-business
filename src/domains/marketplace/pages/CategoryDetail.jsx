import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getMachineCategories, categoryAndDescendantIds } from '../../../lib/api/categories'
import { getListings } from '../api/listings'
import { useAuth } from '../../../context/AuthContext'
import ListingCard from '../components/ListingCard'
import SkeletonCard from '../../../components/SkeletonCard'
import '../../../components/BrowseGrid.css'
import './CategoryDetail.css'

const SKELETON_COUNT = 4

function CategoryDetail() {
  const { categoryId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [allCategories, setAllCategories] = useState([])
  const [intent, setIntent] = useState('SELL')
  const [activeSubId, setActiveSubId] = useState(null)
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getMachineCategories()
      .then(setAllCategories)
      .catch(err => console.error('Error loading categories:', err))
  }, [])

  useEffect(() => {
    if (allCategories.length === 0) return

    let cancelled = false
    setLoading(true)
    setError('')

    const categoryIds = categoryAndDescendantIds(activeSubId || categoryId, allCategories)

    getListings({ categoryIds, intent, excludeProfileId: user?.id, limit: 20 })
      .then(data => { if (!cancelled) setListings(data) })
      .catch(err => {
        console.error('Error loading category listings:', err)
        if (!cancelled) setError('Failed to load listings')
      })
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [allCategories, categoryId, activeSubId, intent, user])

  const category = allCategories.find(c => c.id === categoryId)
  const children = allCategories.filter(c => c.parent_id === categoryId)

  return (
    <div className="category-detail">
      <div className="top">
        <button type="button" className="ib" aria-label="Back" onClick={() => navigate('/marketplace/categories')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <div className="category-detail__title">{category?.name || 'Category'}</div>
        <span style={{ width: 44 }} />
      </div>

      <div className="category-detail__body">
        {children.length > 0 && (
          <div className="category-detail__chips">
            <button
              type="button"
              className={`chip ${!activeSubId ? 'chip--active' : ''}`}
              onClick={() => setActiveSubId(null)}
            >
              All
            </button>
            {children.map(child => (
              <button
                key={child.id}
                type="button"
                className={`chip ${activeSubId === child.id ? 'chip--active' : ''}`}
                onClick={() => setActiveSubId(child.id)}
              >
                {child.name}
              </button>
            ))}
          </div>
        )}

        <div className="seg category-detail__seg">
          <button type="button" className={`seg__item ${intent === 'SELL' ? 'seg__item--on' : ''}`} onClick={() => setIntent('SELL')}>
            For sale
          </button>
          <button type="button" className={`seg__item ${intent === 'REQUIREMENT' ? 'seg__item--on' : ''}`} onClick={() => setIntent('REQUIREMENT')}>
            Buyer requirements
          </button>
        </div>

        {error && <div className="banner">{error}</div>}

        {loading ? (
          <div className="browse-grid__grid" aria-hidden="true">
            {Array.from({ length: SKELETON_COUNT }, (_, i) => (
              <div key={i} className="browse-grid__item browse-grid__item--skeleton">
                <SkeletonCard hasImage />
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <p className="browse-grid__empty">No {intent === 'SELL' ? 'listings' : 'requirements'} in this category yet.</p>
        ) : (
          <div className="browse-grid__grid">
            {listings.map(listing => (
              <article key={listing.id} className="browse-grid__item" onClick={() => navigate(`/marketplace/${listing.id}`)}>
                <ListingCard listing={listing} />
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default CategoryDetail
