import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMachineCategories, buildCategoryTree } from '../../../lib/api/categories'
import { usePageSearch } from '../../../context/PageSearchContext'
import './Categories.css'

function Categories() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search] = usePageSearch('Search categories')

  useEffect(() => {
    getMachineCategories()
      .then(data => setCategories(buildCategoryTree(data)))
      .catch(err => console.error('Error loading categories:', err))
      .finally(() => setLoading(false))
  }, [])

  const filtered = categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="categories">
      <div className="top">
        <div className="categories__title">Categories</div>
      </div>

      <div className="categories__body">
        {!loading && filtered.length === 0 && (
          <p className="categories__empty">No categories match "{search}".</p>
        )}

        <div className="categories__grid">
          {filtered.map(category => (
            <button
              key={category.id}
              type="button"
              className="card categories__item"
              onClick={() => navigate(`/marketplace/categories/${category.id}`)}
            >
              <span className="ico">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="4" y="4" width="16" height="16" rx="3" /></svg>
              </span>
              <span className="t">{category.name}</span>
              {category.children.length > 0 && (
                <span className="cap">{category.children.length} sub-categories</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Categories
