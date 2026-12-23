import { useCallback, useEffect, useState } from 'react'
import { getPublicItems } from '../../lib/api/publicBrowse'

// Loads one kind of public preview with loading / error / retry state.
export function usePublicItems(kind, limit = 3) {
  const [state, setState] = useState({ items: [], loading: true, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    setState(prev => ({ ...prev, loading: true, error: null }))
    getPublicItems({ kind, limit })
      .then(items => { if (!cancelled) setState({ items, loading: false, error: null }) })
      .catch(error => {
        console.error(`Error loading public ${kind} previews:`, error)
        if (!cancelled) setState({ items: [], loading: false, error })
      })
    return () => { cancelled = true }
  }, [kind, limit, attempt])

  const retry = useCallback(() => setAttempt(n => n + 1), [])
  return { ...state, retry }
}
