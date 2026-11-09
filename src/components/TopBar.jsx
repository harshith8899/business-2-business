import { useLocation, useNavigate } from 'react-router-dom'
import { canGoBack, getBackPath } from '../lib/backNav'
import './TopBar.css'

// The 4 screens reachable directly from BottomNav never need a back button —
// there's always a nav tab to get to them from anywhere else in the app.
const PRIMARY_PATHS = new Set(['/', '/browse', '/enquiries', '/profile'])

/**
 * Every other page gets the same back button here, instead of each page
 * rolling its own — see lib/backNav.js for how it picks between real
 * history and a declared parent path.
 */
function TopBar() {
  const navigate = useNavigate()
  const location = useLocation()

  const handleBack = () => {
    if (canGoBack()) {
      navigate(-1)
    } else {
      navigate(getBackPath(location.pathname))
    }
  }

  // Home renders its own full header (logo/location/notifications/avatar +
  // greeting) in place of this bar — see Home.jsx. The other 3 primary
  // screens just don't need a back button, so no header at all here.
  if (PRIMARY_PATHS.has(location.pathname)) return null

  return (
    <header className="topbar">
      <button
        className="topbar__back"
        onClick={handleBack}
        aria-label="Back"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
      </button>
    </header>
  )
}

export default TopBar
