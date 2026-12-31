import { useNavigate } from 'react-router-dom'
import { postRequirementTarget } from '../lib/searchHints'
import './SearchOverlay.css'

/**
 * What a universal search with no matches offers instead: related categories
 * and posting a requirement. Shared by the phone SearchOverlay and the
 * desktop Search page. `fromPath` is the page the search started on, which
 * decides which post form is offered.
 */
function SearchEmptyState({ term, suggestions, fromPath, onNavigate }) {
  const navigate = useNavigate()
  const postTarget = postRequirementTarget(fromPath)

  // The search term rides along in router state (not the URL) so the post
  // form can pre-fill its title with what the user was looking for.
  const goToPost = (to) => {
    navigate(to, { state: { prefillTitle: term } })
    onNavigate?.()
  }

  const goToCategory = (category) => {
    navigate(`/marketplace/categories/${category.id}`)
    onNavigate?.()
  }

  return (
    <div className="search-overlay__empty" aria-live="polite">
      <p className="search-overlay__empty-title">Nothing found for "{term}"</p>
      {suggestions.length > 0 && (
        <div className="search-overlay__suggest">
          <p>Try browsing a related category:</p>
          <div className="search-overlay__suggest-chips">
            {suggestions.map(category => (
              <button key={category.id} type="button" className="chip" onClick={() => goToCategory(category)}>
                {category.name}
              </button>
            ))}
          </div>
        </div>
      )}
      <p>{suggestions.length > 0 ? 'Or tell us what you need.' : 'Tell us what you need.'} {postTarget.note}</p>
      <button type="button" className="btn btn--primary btn--block" onClick={() => goToPost(postTarget.to)}>
        {postTarget.label}
      </button>
      {postTarget.secondary && (
        <button type="button" className="btn btn--ghost btn--block" onClick={() => goToPost(postTarget.secondary.to)}>
          {postTarget.secondary.label}
        </button>
      )}
    </div>
  )
}

export default SearchEmptyState
