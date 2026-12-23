import { useCallback, useEffect, useState } from 'react'
import { getPublicItems } from '../../lib/api/publicBrowse'

// The RPC returns at most 20 rows; when filtering by marketplace section we
// fetch that many and keep the first `limit` that match.
const SECTION_FETCH_LIMIT = 20

// Loads one kind of public preview with loading / error / retry state.
// `section` (e.g. 'MACHINERY') keeps only marketplace posts from that section.
export function usePublicItems(kind, limit = 3, section = null) {
  const [state, setState] = useState({ items: [], loading: true, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    setState(prev => ({ ...prev, loading: true, error: null }))
    getPublicItems({ kind, limit: section ? SECTION_FETCH_LIMIT : limit })
      .then(rows => {
        const items = section ? rows.filter(r => r.section === section).slice(0, limit) : rows
        if (!cancelled) setState({ items, loading: false, error: null })
      })
      .catch(error => {
        console.error(`Error loading public ${kind} previews:`, error)
        if (!cancelled) setState({ items: [], loading: false, error })
      })
    return () => { cancelled = true }
  }, [kind, limit, section, attempt])

  const retry = useCallback(() => setAttempt(n => n + 1), [])
  return { ...state, retry }
}
