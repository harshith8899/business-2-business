import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getUniversalSearchResults } from './api/search'
import { DOMAIN_LIST } from './domains'

const DEBOUNCE_MS = 350

/**
 * Debounced universal search (lib/api/search.js) shared by the phone
 * SearchOverlay and the desktop Search page. Results come back ordered by
 * domain, the same order as DOMAIN_LIST.
 */
export function useUniversalSearch(query) {
  const { user } = useAuth()
  const [term, setTerm] = useState(query.trim())
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const timeout = setTimeout(() => setTerm(query.trim()), DEBOUNCE_MS)
    return () => clearTimeout(timeout)
  }, [query])

  useEffect(() => {
    if (term.length < 2) {
      setResults([])
      setLoading(false)
      setError('')
      return
    }

    let cancelled = false
    setLoading(true)
    setError('')

    getUniversalSearchResults(term, { excludeProfileId: user?.id })
      .then(data => { if (!cancelled) setResults(data) })
      .catch(err => {
        if (cancelled) return
        console.error('Error running universal search:', err)
        setError('Search failed. Please try again.')
      })
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [term, user])

  const orderedResults = DOMAIN_LIST.flatMap(domain => results.filter(r => r.group === domain.key))

  return { term, results: orderedResults, loading, error }
}
