import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useUniversalSearch } from '../lib/useUniversalSearch'
import { DOMAINS } from '../lib/domains'
import SearchEmptyState from './SearchEmptyState'
import SearchResultPreview from './SearchResultPreview'
import './SearchOverlay.css'

/**
 * Full-screen search takeover triggered from Home's search bar. Live,
 * debounced results grouped by surface (see lib/api/search.js — 14 surfaces
 * across 7 domains), each with its own colored stamp header so a term
 * that hits Marketplace, Services and Jobs at once reads clearly at a
 * glance. Tapping a preview card jumps straight to that item; "See all"
 * hands the term off to that surface's real browse page via ?search=.
 */
function SearchOverlay({ onClose, placeholder = 'Search machinery, services, jobs…' }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const inputRef = useRef(null)
  const [query, setQuery] = useState('')
  const { term, results: orderedResults, suggestions, loading, error } = useUniversalSearch(query)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const goToSurface = (result) => {
    navigate(`${result.path}?search=${encodeURIComponent(term)}`)
    onClose()
  }

  const goToItem = (result, item) => {
    navigate(result.detailPath(item))
    onClose()
  }

  return (
    <div className="search-overlay">
      <div className="search-overlay__header">
        <button type="button" className="search-overlay__close" onClick={onClose} aria-label="Close search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>
        <input
          ref={inputRef}
          type="search"
          className="search-overlay__input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
        />
      </div>

      <div className="search-overlay__body">
        {term.length < 2 && (
          <p className="search-overlay__hint">
            Keep typing — matches from Marketplace, Repair & Services, Job Work, Jobs, Packers & Movers, Business Services and Investors all show up here as you go.
          </p>
        )}

        {error && <div className="banner">{error}</div>}

        {loading && <div className="search-overlay__loading">Searching…</div>}

        {!loading && !error && term.length >= 2 && orderedResults.length === 0 && (
          <SearchEmptyState term={term} suggestions={suggestions} fromPath={pathname} onNavigate={onClose} />
        )}

        {orderedResults.map(result => {
          const domain = DOMAINS[result.group]
          return (
            <div key={result.key} className="search-overlay__group">
              <span className={`stamp stamp--solid stamp--${domain.accent} search-overlay__group-label`}>
                {result.label}
              </span>
              <div className="search-overlay__items">
                {result.items.map(item => (
                  <button
                    key={result.itemKey(item)}
                    type="button"
                    className="search-overlay__card"
                    onClick={() => goToItem(result, item)}
                  >
                    <SearchResultPreview surfaceKey={result.key} item={item} />
                  </button>
                ))}
              </div>
              <button type="button" className="search-overlay__see-all" onClick={() => goToSurface(result)}>
                {result.count > result.items.length
                  ? `See all ${result.count} in ${result.label} ›`
                  : `Open ${result.label} ›`}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default SearchOverlay
