import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'

// A search that found nothing hands its term to the post form via router
// state (see SearchOverlay), so the form can start with that as the title.
export function usePrefillTitle() {
  const { state } = useLocation()
  const title = typeof state?.prefillTitle === 'string' ? state.prefillTitle.trim() : ''
  return title || undefined
}

/**
 * Navigates to a post form, handing over the list's current search (the
 * TopBar's ?search= term) as the form's starting title, the same way the
 * global search does when it finds nothing. For "Didn't find…? Post a
 * requirement" buttons on browse pages.
 */
export function useNavigateToPost() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const term = (searchParams.get('search') || '').trim()
  return path => navigate(path, term ? { state: { prefillTitle: term } } : undefined)
}
