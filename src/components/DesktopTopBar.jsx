import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useScopedSearchPlaceholder } from '../context/PageSearchContext'
import { getEnquiryCounts } from '../lib/api/enquiries'
import { getInitials } from '../lib/format'
import { ScopedSearchInput, SearchIcon } from './TopBar'
import { LEFT_TABS, RIGHT_TABS } from './BottomNav'
import { isSectionPage } from './SectionPanel'
import './DesktopTopBar.css'

const SELL_TO = '/marketplace/sell/new'
const SEARCH_PLACEHOLDER = 'Search machines, services, jobs…'

// Explore's "Become a Partner" panel lists every capability setup
// (repair, job work, job seeker, movers, business services, investor).
const PROVIDER_RAIL_KEY = 'provider'

const ACTIVITY_ICON = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
    <path d="M3 12h4l3 8 4-16 3 8h4" />
  </svg>
)

const PROVIDER_ICON = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
    <circle cx="12" cy="9" r="6" />
    <path d="M12 15l3.4 5.9 1.6-3.2 3.6.2-3.4-5.9M6.8 12l-3.4 5.9 3.6-.2 1.6 3.2 3.4-5.9" />
  </svg>
)

const HELP_ICON = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 17v.01M12 13.5a2 2 0 1 0-2-2" />
  </svg>
)

/**
 * Universal search: typing opens /search and the term lives in its ?q= param.
 */
function UniversalSearchInput() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const onSearchPage = pathname === '/search'
  const value = onSearchPage ? (params.get('q') || '') : ''

  const update = (next) => {
    navigate(next ? `/search?q=${encodeURIComponent(next)}` : '/search', { replace: onSearchPage })
  }

  return (
    <div className="topbar__search gtop__search">
      <SearchIcon />
      <input
        type="search"
        className="topbar__search-input"
        placeholder={SEARCH_PLACEHOLDER}
        aria-label="Search"
        value={value}
        onChange={(e) => update(e.target.value)}
        onFocus={() => { if (!onSearchPage) navigate('/search') }}
        enterKeyHint="search"
      />
      {value && (
        <button type="button" className="topbar__search-clear" onClick={() => update('')} aria-label="Clear search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </div>
  )
}

function NavItem({ to, state, label, icon, active, badge, end }) {
  return (
    <NavLink
      to={to}
      state={state}
      end={end}
      title={label}
      className={({ isActive }) => `gtop__link${(active ?? isActive) ? ' gtop__link--active' : ''}`}
    >
      <span className="gtop__link-icon">{icon}</span>
      <span className="gtop__link-label">{label}</span>
      {badge > 0 && <i className="gtop__badge" aria-label={`${badge} unread`}>{badge > 99 ? '99+' : badge}</i>}
    </NavLink>
  )
}

/**
 * Desktop/tablet (768px+) global navigation, one bar across the top as in
 * the design: brand, main links, the one search box, Post, Help and the
 * profile. Hidden on phones, which keep TopBar + BottomNav.
 */
function DesktopTopBar() {
  const navigate = useNavigate()
  const { pathname, state } = useLocation()
  const { user, profile } = useAuth()
  const scopedPlaceholder = useScopedSearchPlaceholder()
  const [unread, setUnread] = useState(0)
  const onEnquiries = pathname.startsWith('/enquiries')
  const onProviderPanel = pathname === '/browse' && state?.railKey === PROVIDER_RAIL_KEY
  const displayName = profile?.company_name || user?.user_metadata?.full_name || 'Your business'

  // Unread enquiry count for the Enquiries badge; refreshed when the user
  // enters or leaves Enquiries (where reading changes it).
  useEffect(() => {
    if (!user) return
    let cancelled = false
    getEnquiryCounts(user.id)
      .then(counts => { if (!cancelled) setUnread(counts.unread || 0) })
      .catch(err => console.error('Error loading enquiry count:', err))
    return () => { cancelled = true }
  }, [user, onEnquiries])

  const [home, explore] = LEFT_TABS
  const enquiriesIcon = RIGHT_TABS.find(t => t.to === '/enquiries').icon

  return (
    <header className="gtop" aria-label="Main">
      <NavLink to="/" className="gtop__brand" aria-label="DID home">
        <span className="logo">D</span>
        <span className="gtop__brand-name">DID</span>
      </NavLink>

      <nav className="gtop__nav">
        <NavItem to={home.to} label={home.label} icon={home.icon} end />
        <NavItem to={explore.to} label={explore.label} icon={explore.icon} active={isSectionPage(pathname) && !onProviderPanel} />
        <NavItem to="/dashboard" label="My activity" icon={ACTIVITY_ICON} />
        <NavItem to="/enquiries" label="Enquiries" icon={enquiriesIcon} badge={unread} />
        <NavItem to="/browse" state={{ railKey: PROVIDER_RAIL_KEY }} label="Become a provider" icon={PROVIDER_ICON} active={onProviderPanel} />
      </nav>

      {scopedPlaceholder
        ? <ScopedSearchInput key={pathname} placeholder={scopedPlaceholder} className="gtop__search" />
        : <UniversalSearchInput />}

      <span className="gtop__spacer" />

      {pathname !== SELL_TO && (
        <button type="button" className="btn btn--primary btn--sm gtop__post" onClick={() => navigate(SELL_TO)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          Post
        </button>
      )}
      <NavLink to="/help" title="Help & support" aria-label="Help & support" className={({ isActive }) => `gtop__icon${isActive ? ' gtop__icon--active' : ''}`}>
        {HELP_ICON}
      </NavLink>
      <NavLink to="/profile" title={displayName} aria-label="Your profile" className={({ isActive }) => `gtop__avatar${isActive ? ' gtop__avatar--active' : ''}`}>
        {getInitials(displayName)}
      </NavLink>
    </header>
  )
}

export default DesktopTopBar
