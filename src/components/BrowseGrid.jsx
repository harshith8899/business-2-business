import { useState, useEffect } from 'react'
import { getMachineCategories, buildCategoryTree, categoryAndDescendantIds } from '../lib/api/categories'
import CategoryFilterSheet from './CategoryFilterSheet'
import SkeletonCard from './SkeletonCard'
import './BrowseGrid.css'

const SKELETON_COUNT = 6
const SKELETON_COUNT_LIST = 4

/**
 * Generic category-filterable, searchable browse grid. Caller owns the data
 * fetch (`fetchItems`), navigation (`onItemClick`), and card content
 * (`renderItem`) — this component owns category drill-down, debounced
 * search, and loading/error/empty states only.
 *
 * `layout="grid"` (default) is for photo-forward cards (marketplace
 * listings). `layout="list"` is for no-photo "entity" cards (providers,
 * requirements, seekers) — a single column of wide rows instead of a
 * multi-column grid.
 */
function BrowseGrid({ fetchItems, excludeProfileId, searchPlaceholder, emptyMessage, getItemKey = item => item.id, onItemClick, renderItem, initialSearch = '', showCategoryFilter = true, extraFilters, renderExtraFilter, onClearFilters, hasImage = false, layout = 'grid' }) {
  const [categories, setCategories] = useState([])
  const [categoryTree, setCategoryTree] = useState([])
  const [activeTopId, setActiveTopId] = useState(null)
  const [activeSubId, setActiveSubId] = useState(null)

  const [searchInput, setSearchInput] = useState(initialSearch)
  const [search, setSearch] = useState(initialSearch)

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!showCategoryFilter) return
    getMachineCategories()
      .then(data => {
        setCategories(data)
        setCategoryTree(buildCategoryTree(data))
      })
      .catch(err => {
        console.error('Error loading categories:', err)
        setError('Failed to load categories')
      })
  }, [showCategoryFilter])

  useEffect(() => {
    const timeout = setTimeout(() => setSearch(searchInput.trim()), 400)
    return () => clearTimeout(timeout)
  }, [searchInput])

  useEffect(() => {
    loadItems()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTopId, activeSubId, search, extraFilters])

  const loadItems = async () => {
    setLoading(true)
    setError('')
    try {
      let categoryIds
      if (activeSubId) {
        categoryIds = [activeSubId]
      } else if (activeTopId) {
        categoryIds = categoryAndDescendantIds(activeTopId, categories)
      }

      const data = await fetchItems({ categoryIds, search: search || undefined, excludeProfileId, ...extraFilters })
      setItems(data || [])
    } catch (err) {
      console.error('Error loading items:', err)
      setError('Failed to load results')
    } finally {
      setLoading(false)
    }
  }

  const handleCategorySelect = (topId, subId) => {
    setActiveTopId(topId)
    setActiveSubId(subId)
  }

  const hasActiveFilter = !!search || !!activeTopId || !!activeSubId || !!onClearFilters
  const handleClearFilters = () => {
    setSearchInput('')
    setSearch('')
    setActiveTopId(null)
    setActiveSubId(null)
    onClearFilters?.()
  }

  return (
    <div className="browse-grid">
      <input
        type="search"
        className="browse-grid__search"
        placeholder={searchPlaceholder}
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
      />

      {renderExtraFilter}

      {showCategoryFilter && (
        <>
          <CategoryFilterSheet
            categoryTree={categoryTree}
            activeTopId={activeTopId}
            activeSubId={activeSubId}
            onSelect={handleCategorySelect}
          />

          {categoryTree.length > 0 && (
            <div className="browse-grid__chips">
              <button
                type="button"
                className={`chip${!activeTopId ? ' chip--active' : ''}`}
                onClick={() => handleCategorySelect(null, null)}
              >
                All
              </button>
              {categoryTree.map(top => (
                <button
                  key={top.id}
                  type="button"
                  className={`chip${activeTopId === top.id ? ' chip--active' : ''}`}
                  onClick={() => handleCategorySelect(top.id, null)}
                >
                  {top.name}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      <div className="browse-grid__content">
        {error && (
          <div className="banner browse-grid__error">
            <p>{error}</p>
            <button className="btn btn--sm" onClick={loadItems}>Retry</button>
          </div>
        )}

        {!loading && items.length > 0 && (
          <p className="browse-grid__count">{items.length} result{items.length === 1 ? '' : 's'}</p>
        )}

        {loading ? (
          <div className={`browse-grid__grid${layout === 'list' ? ' browse-grid__grid--list' : ''}`} aria-hidden="true">
            {Array.from({ length: layout === 'list' ? SKELETON_COUNT_LIST : SKELETON_COUNT }, (_, i) => (
              <div key={i} className={`browse-grid__item browse-grid__item--skeleton${layout === 'list' ? ' browse-grid__item--list' : ''}`}>
                <SkeletonCard hasImage={hasImage} />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="browse-grid__empty">
            <p>{emptyMessage}</p>
            {hasActiveFilter && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={handleClearFilters}>
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className={`browse-grid__grid${layout === 'list' ? ' browse-grid__grid--list' : ''}`}>
            {items.map(item => (
              <article
                key={getItemKey(item)}
                className={`browse-grid__item${layout === 'list' ? ' browse-grid__item--list' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => onItemClick(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onItemClick(item)
                  }
                }}
              >
                {renderItem(item)}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default BrowseGrid
