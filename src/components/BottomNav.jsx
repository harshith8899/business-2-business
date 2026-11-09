import { NavLink } from 'react-router-dom'
import './BottomNav.css'

const LEFT_TABS = [
  {
    to: '/',
    label: 'Home',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    )
  },
  {
    to: '/browse',
    label: 'Explore',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M15.5 8.5l-2 5-5 2 2-5z" />
      </svg>
    )
  }
]

const RIGHT_TABS = [
  {
    to: '/enquiries',
    label: 'Enquiries',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    )
  },
  {
    to: '/profile',
    label: 'Profile',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    )
  }
]

function NavTab({ tab }) {
  return (
    <NavLink
      to={tab.to}
      end={tab.to === '/'}
      className={({ isActive }) => `bottomnav__item${isActive ? ' bottomnav__item--active' : ''}`}
    >
      <span className="bottomnav__icon">{tab.icon}</span>
      <span className="bottomnav__label">{tab.label}</span>
    </NavLink>
  )
}

function BottomNav() {
  return (
    <nav className="bottomnav">
      {LEFT_TABS.map(tab => <NavTab key={tab.to} tab={tab} />)}
      <NavLink to="/marketplace/sell/new" className="bottomnav__fab-wrap" aria-label="Sell something">
        <span className="bottomnav__fab">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
      </NavLink>
      {RIGHT_TABS.map(tab => <NavTab key={tab.to} tab={tab} />)}
    </nav>
  )
}

export default BottomNav
