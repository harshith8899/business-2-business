import { createContext, useContext, useLayoutEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Lets a page "claim" the global TopBar search bar for its own list.
 *
 * By default the TopBar search opens the universal SearchOverlay. A page
 * that calls `usePageSearch(placeholder)` (e.g. every BrowseGrid list) turns
 * it into that list's own filter instead: the bar shows the page's
 * placeholder and writes what's typed to the `?search=` URL param, which is
 * the single source of truth both sides read. Keeping the term in the URL
 * also means SearchOverlay's "See all" hand-off (`?search=term`) and the
 * back button both just work.
 */
const PageSearchContext = createContext(null)

export function PageSearchProvider({ children }) {
  const [placeholder, setPlaceholder] = useState(null)
  const value = useMemo(() => ({ placeholder, setPlaceholder }), [placeholder])
  return <PageSearchContext.Provider value={value}>{children}</PageSearchContext.Provider>
}

/** For TopBar: the placeholder of the page currently claiming the bar, or null. */
export function useScopedSearchPlaceholder() {
  return useContext(PageSearchContext)?.placeholder ?? null
}

/** The `?search=` term plus a setter that preserves any other params. */
export function useSearchTerm() {
  const [searchParams, setSearchParams] = useSearchParams()
  const term = searchParams.get('search') || ''
  const setTerm = (next) => {
    setSearchParams(prev => {
      const params = new URLSearchParams(prev)
      if (next) params.set('search', next)
      else params.delete('search')
      return params
    }, { replace: true })
  }
  return [term, setTerm]
}

/**
 * Claims the TopBar search for this page while mounted. Returns
 * `[term, setTerm]` — the current trimmed search term and a setter (used to
 * clear it from "Clear filters"). Layout effect so the bar switches mode
 * before first paint, without flashing the universal-search trigger.
 */
export function usePageSearch(placeholder) {
  const setPlaceholder = useContext(PageSearchContext)?.setPlaceholder
  const [term, setTerm] = useSearchTerm()

  useLayoutEffect(() => {
    if (!setPlaceholder) return
    setPlaceholder(placeholder)
    return () => setPlaceholder(null)
  }, [placeholder, setPlaceholder])

  return [term.trim(), setTerm]
}
