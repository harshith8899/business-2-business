import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getUniversalSearchResults, getCategorySuggestions } from './api/search'
import { DOMAIN_LIST } from './domains'

const DEBOUNCE_MS = 350

/**
 * Debounced universal search (lib/api/search.js) shared by the phone
 * SearchOverlay and the desktop Search page. Results come back ordered by
 * domain, the same order as DOMAIN_LIST. When nothing matches, `suggestions`
 * holds related marketplace categories to offer instead.
 */
export function useUniversalSearch(query) {
  const { user } = useAuth()
  const [term, setTerm] = useState(query.trim())
  const [results, setResults] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const timeout = setTimeout(() => setTerm(query.trim()), DEBOUNCE_MS)
    return () => clearTimeout(timeout)
  }, [query])

  useEffect(() => {
    if (term.length < 2) {
      setResults([])
      setSuggestions([])
      setLoading(false)
      setError('')
      return
    }

    let cancelled = false
    setLoading(true)
    setError('')

    getUniversalSearchResults(term, { excludeProfileId: user?.id })
      .then(async data => {
        if (cancelled) return
        // Nothing matched: look for related categories to offer instead.
        // A failure here only costs the suggestions, not the search.
        const related = data.length > 0
          ? []
          : await getCategorySuggestions(term).catch(err => {
            console.error('Error loading category suggestions:', err)
            return []
          })
        if (cancelled) return
        setSuggestions(related)
        setResults(data)
      })
      .catch(err => {
        if (cancelled) return
        console.error('Error running universal search:', err)
        setError('Search failed. Please try again.')
      })
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [term, user])

  const orderedResults = DOMAIN_LIST.flatMap(domain => results.filter(r => r.group === domain.key))

  return { term, results: orderedResults, suggestions, loading, error }
}
