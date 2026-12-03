import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { canGoBack, getBackPath } from '../lib/backNav'
import { showsSearch, globalSearchHint } from '../lib/searchHints'
import { useScopedSearchPlaceholder, useSearchTerm } from '../context/PageSearchContext'
import SearchOverlay from './SearchOverlay'
import './TopBar.css'

// The 4 screens reachable directly from BottomNav never need a back button —
// there's always a nav tab to get to them from anywhere else in the app.
// /search is the desktop search page, which carries its own input.
export const PRIMARY_PATHS = new Set(['/', '/browse', '/enquiries', '/profile', '/search'])

const SEARCH_DEBOUNCE_MS = 350

export function SearchIcon() {
  return (
    <svg className="topbar__search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16.5" y2="16.5" />
    </svg>
  )
}

/**
 * Live filter for the current page's list. Holds its own input state and
 * pushes the term to `?search=` after a short debounce; re-syncs when the
 * URL term changes from elsewhere (e.g. the list's "Clear filters").
 * Keyed by pathname in TopBar so a pending debounce never leaks onto the
 * next screen.
 */
export function ScopedSearchInput({ placeholder, className = '' }) {
  const [term, setTerm] = useSearchTerm()
  const [value, setValue] = useState(term)

  useEffect(() => {
    setValue(current => (current.trim() === term ? current : term))
  }, [term])

  useEffect(() => {
    if (value.trim() === term) return
    const timeout = setTimeout(() => setTerm(value.trim()), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const clear = () => {
    setValue('')
    setTerm('')
  }

  return (
    <div className={`topbar__search ${className}`}>
      <SearchIcon />
      <input
        type="search"
        className="topbar__search-input"
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        enterKeyHint="search"
      />
      {value && (
        <button type="button" className="topbar__search-clear" onClick={clear} aria-label="Clear search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </div>
  )
}

/**
 * Every non-primary page gets the same header: a back button (see
 * lib/backNav.js for how it picks between real history and a declared
 * parent path) and, where it makes sense, a search bar — either scoped to
 * the page's list or opening universal search. See lib/searchHints.js for
 * which screens get which.
 */
function TopBar() {
  const navigate = useNavigate()
  const location = useLocation()
  const scopedPlaceholder = useScopedSearchPlaceholder()
  const [overlayOpen, setOverlayOpen] = useState(false)

  const handleBack = () => {
    if (canGoBack()) {
      navigate(-1)
    } else {
      navigate(getBackPath(location.pathname))
    }
  }

  // Home renders its own full header (logo/location/notifications/avatar +
  // greeting + search) in place of this bar — see Home.jsx; Browse hub has
  // its own search too. Enquiries/Profile just don't need a back button.
  if (PRIMARY_PATHS.has(location.pathname)) return null

  const globalHint = globalSearchHint(location.pathname)

  let search = null
  if (scopedPlaceholder) {
    search = <ScopedSearchInput key={location.pathname} placeholder={scopedPlaceholder} />
  } else if (showsSearch(location.pathname)) {
    search = (
      <button type="button" className="topbar__search topbar__search--trigger" onClick={() => setOverlayOpen(true)}>
        <SearchIcon />
        <span className="topbar__search-placeholder">{globalHint}</span>
      </button>
    )
  }

  return (
    <header className="topbar">
      <button
        className="topbar__back"
        onClick={handleBack}
        aria-label="Back"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
      {search}
      {overlayOpen && <SearchOverlay placeholder={globalHint} onClose={() => setOverlayOpen(false)} />}
    </header>
  )
}

export default TopBar
