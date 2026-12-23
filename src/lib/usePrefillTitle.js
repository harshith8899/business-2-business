import { useLocation } from 'react-router-dom'

// A search that found nothing hands its term to the post form via router
// state (see SearchOverlay), so the form can start with that as the title.
export function usePrefillTitle() {
  const { state } = useLocation()
  const title = typeof state?.prefillTitle === 'string' ? state.prefillTitle.trim() : ''
  return title || undefined
}
