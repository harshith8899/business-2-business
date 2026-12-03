import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { DOMAINS, MARKETPLACE_SECTION_ICONS } from '../lib/domains'
import { SECTIONS, SECTION_LABELS, SECTION_PATH } from '../lib/constants'
import SearchOverlay from '../components/SearchOverlay'
import SponsoredListings from '../domains/marketplace/components/SponsoredListings'
import { useMediaQuery } from '../lib/useMediaQuery'
import './BrowseHub.css'

const ICONS = {
  browse: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  ),
  post: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  ),
  list: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M8 6h13M8 12h13M8 18h13" />
      <path d="M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  ),
  inbox: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  star: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true">
      <path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" />
    </svg>
  ),
  badge: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <circle cx="12" cy="8" r="5" />
      <path d="M8.5 12.5 7 22l5-3 5 3-1.5-9.5" />
    </svg>
  ),
  profile: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  signout: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5M21 12H9" />
    </svg>
  ),
  placeholder: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="2" strokeDasharray="3 3" />
    </svg>
  ),
  help: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 0 1 4.9.8c0 1.6-2.4 2-2.4 3.4" />
      <path d="M12 17h.01" />
    </svg>
  )
}

const RAIL_ICONS = {
  top: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
    </svg>
  ),
  activity: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  ),
  provider: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <circle cx="12" cy="8" r="5" />
      <path d="M8.5 12.5 7 22l5-3 5 3-1.5-9.5" />
    </svg>
  ),
  account: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

function RAIL(logout, navigate) {
  const marketplaceRailItems = SECTIONS.map(section => {
    const base = `/marketplace${SECTION_PATH[section]}`

    return {
      key: `marketplace-${section}`,
      code: DOMAINS.marketplace.code,
      label: SECTION_LABELS[section],
      accent: DOMAINS.marketplace.accent,
      icon: MARKETPLACE_SECTION_ICONS[section],
      groups: [
        {
          question: 'Looking to buy?',
          tiles: [
            { label: 'Browse Listings', icon: ICONS.browse, to: base },
            { label: 'Post a Requirement', icon: ICONS.post, to: `${base}/requirements/new` }
          ]
        },
        {
          question: 'Looking to sell?',
          tiles: [
            { label: 'Sell Something', icon: ICONS.post, to: `${base}/sell/new` },
            { label: 'Browse Requirements', icon: ICONS.browse, to: `${base}/requirements` }
          ]
        }
      ]
    }
  })

  return [
    {
      key: 'top',
      code: 'TP',
      label: 'Top Picks',
      accent: 'ink',
      icon: RAIL_ICONS.top,
      tiles: [
        { label: 'Browse listings', cap: 'Machines, tools & scrap', icon: ICONS.browse, to: '/marketplace' },
        { label: 'Post a requirement', cap: 'Tell sellers what you need', icon: ICONS.post, to: '/marketplace/requirements/new' },
        { label: 'Find a provider', cap: 'Verified repair experts', icon: ICONS.browse, to: '/services' },
        { label: 'Browse jobs', cap: 'Openings near you', icon: ICONS.browse, to: '/jobs' },
        { label: 'Find a vendor', cap: 'Outsource job work', icon: ICONS.browse, to: '/job-work' },
        { label: 'Find a mover', cap: 'Machine shifting', icon: ICONS.browse, to: '/packers-movers' },
        { label: 'Featured listings', icon: ICONS.star, to: '/marketplace/featured', featured: true }
      ]
    },
    ...marketplaceRailItems,
    {
      key: 'services',
      code: DOMAINS.services.code,
      label: DOMAINS.services.label,
      accent: DOMAINS.services.accent,
      icon: DOMAINS.services.icon,
      groups: [
        {
          question: 'Need a service?',
          tiles: [
            { label: 'Find a Provider', icon: ICONS.browse, to: '/services' },
            { label: 'Post a Repair Requirement', icon: ICONS.post, to: '/services/requirements/new' }
          ]
        },
        {
          question: 'Offer a service?',
          tiles: [
            { label: 'Offer Repair Services', icon: ICONS.badge, to: '/services/provider/setup' },
            { label: 'Browse Requirements', icon: ICONS.browse, to: '/services/requirements' }
          ]
        }
      ]
    },
    {
      key: 'packersmovers',
      code: DOMAINS.packersmovers.code,
      label: DOMAINS.packersmovers.label,
      accent: DOMAINS.packersmovers.accent,
      icon: DOMAINS.packersmovers.icon,
      groups: [
        {
          question: 'Need something moved?',
          tiles: [
            { label: 'Find a Mover', icon: ICONS.browse, to: '/packers-movers' },
            { label: 'Request Machine Lifting', icon: ICONS.post, to: '/packers-movers/requirements/machine-lifting/new' },
            { label: 'Request Shop Shifting', icon: ICONS.post, to: '/packers-movers/requirements/shop-lifting/new' }
          ]
        },
        {
          question: 'Can you move things?',
          tiles: [
            { label: 'Offer Lifting Services', icon: ICONS.badge, to: '/packers-movers/vendor/setup' },
            { label: 'Browse Requirements', icon: ICONS.browse, to: '/packers-movers/requirements' }
          ]
        }
      ]
    },
    {
      key: 'businessservices',
      code: DOMAINS.businessservices.code,
      label: DOMAINS.businessservices.label,
      accent: DOMAINS.businessservices.accent,
      icon: DOMAINS.businessservices.icon,
      groups: [
        {
          question: 'Need expert help?',
          tiles: [
            { label: 'Find a Provider', icon: ICONS.browse, to: '/business-services' },
            { label: 'Post a Requirement', icon: ICONS.post, to: '/business-services/requirements/new' }
          ]
        },
        {
          question: 'Offer import-export, audit or tax services?',
          tiles: [
            { label: 'Offer Business Services', icon: ICONS.badge, to: '/business-services/provider/setup' },
            { label: 'Browse Requirements', icon: ICONS.browse, to: '/business-services/requirements' }
          ]
        }
      ]
    },
    {
      key: 'investors',
      code: DOMAINS.investors.code,
      label: DOMAINS.investors.label,
      accent: DOMAINS.investors.accent,
      icon: DOMAINS.investors.icon,
      groups: [
        {
          question: 'Need funding for a project?',
          tiles: [
            { label: 'Find an Investor', icon: ICONS.browse, to: '/investors' },
            { label: 'Post a Project for Funding', icon: ICONS.post, to: '/investors/requirements/new' }
          ]
        },
        {
          question: 'Looking to invest?',
          tiles: [
            { label: 'Become an Investor', icon: ICONS.badge, to: '/investors/profile/setup' },
            { label: 'Browse Projects', icon: ICONS.browse, to: '/investors/requirements' }
          ]
        }
      ]
    },
    {
      key: 'jobwork',
      code: DOMAINS.jobwork.code,
      label: DOMAINS.jobwork.label,
      accent: DOMAINS.jobwork.accent,
      icon: DOMAINS.jobwork.icon,
      groups: [
        {
          question: 'Need work done?',
          tiles: [
            { label: 'Find a Vendor', icon: ICONS.browse, to: '/job-work' },
            { label: 'Post Job Work', icon: ICONS.post, to: '/job-work/requirements/new' }
          ]
        },
        {
          question: 'Can you take on work?',
          tiles: [
            { label: 'Offer Job Work Capacity', icon: ICONS.badge, to: '/job-work/vendor/setup' },
            { label: 'Browse Requirements', icon: ICONS.browse, to: '/job-work/requirements' }
          ]
        }
      ]
    },
    {
      key: 'jobs',
      code: DOMAINS.jobs.code,
      label: DOMAINS.jobs.label,
      accent: DOMAINS.jobs.accent,
      icon: DOMAINS.jobs.icon,
      groups: [
        {
          question: 'Looking for work?',
          tiles: [
            { label: 'Browse Job Posts', icon: ICONS.browse, to: '/jobs' },
            { label: 'Build a Job Seeker Profile', icon: ICONS.badge, to: '/jobs/seeker/setup' }
          ]
        },
        {
          question: 'Hiring?',
          tiles: [
            { label: 'Post a Job', icon: ICONS.post, to: '/jobs/new' },
            { label: 'Browse Job Seekers', icon: ICONS.browse, to: '/jobs/seekers' }
          ]
        }
      ]
    },
    {
      key: 'activity',
      code: 'MA',
      label: 'My Activity',
      accent: 'ink',
      icon: RAIL_ICONS.activity,
      tiles: [
        { label: 'My Listings', icon: ICONS.list, to: '/dashboard' },
        { label: 'Enquiries', icon: ICONS.inbox, to: '/enquiries' }
      ]
    },
    {
      key: 'provider',
      code: 'BP',
      label: 'Become a Partner',
      accent: 'ink',
      icon: RAIL_ICONS.provider,
      tiles: [
        { label: 'Offer Repair Services', icon: ICONS.badge, to: '/services/provider/setup' },
        { label: 'Offer Job Work Capacity', icon: ICONS.badge, to: '/job-work/vendor/setup' },
        { label: 'Become a Job Seeker', icon: ICONS.badge, to: '/jobs/seeker/setup' },
        { label: 'Offer Lifting Services', icon: ICONS.badge, to: '/packers-movers/vendor/setup' },
        { label: 'Offer Business Services', icon: ICONS.badge, to: '/business-services/provider/setup' },
        { label: 'Become an Investor', icon: ICONS.badge, to: '/investors/profile/setup' }
      ]
    },
    {
      key: 'account',
      code: 'AH',
      label: 'Account & Help',
      accent: 'ink',
      icon: RAIL_ICONS.account,
      tiles: [
        { label: 'Profile', icon: ICONS.profile, to: '/profile' },
        { label: 'Help', icon: ICONS.help, to: '/help' },
        { label: 'Sign Out', icon: ICONS.signout, action: async () => { await logout(); navigate('/login') } }
      ]
    }
  ]
}

function BrowseHub() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const location = useLocation()
  const [searchOpen, setSearchOpen] = useState(false)
  const isWide = useMediaQuery('(min-width: 768px)')

  const rail = RAIL(logout, navigate)

  // Home's "Explore domains" strip links here with { state: { domain, section } }
  // to open that panel directly. Marketplace without a section opens its first one.
  // `railKey` is written back into this history entry on every rail tap, so
  // returning here with Back reopens the panel the user left from.
  const [active, setActive] = useState(() => {
    const { domain, section, railKey } = location.state || {}
    const key = railKey || (domain === 'marketplace' ? `marketplace-${section || SECTIONS[0]}` : domain)
    const idx = rail.findIndex(section => section.key === key)
    return idx >= 0
      ? { key, idx, dy: 1, flow: 'fa' }
      : { key: 'top', idx: 0, dy: 1, flow: 'fa' }
  })
  const activeSection = rail.find(section => section.key === active.key)
  const railRef = useRef(null)

  // When arriving pre-selected (from Home or via Back), make sure that rail item is visible.
  useEffect(() => {
    if (active.key === 'top') return
    railRef.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'center' })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Desktop/tablet: the global SectionPanel and the top bar's "Become a
  // provider" switch sections through { railKey } — follow it while already
  // on Explore (the initial state above only runs on mount), and write the
  // opening section back so the panel highlights it.
  const stateRailKey = location.state?.railKey
  useEffect(() => {
    if (!stateRailKey) navigate(location.pathname, { replace: true, state: { railKey: active.key } })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!stateRailKey) return
    setActive(prev => {
      if (prev.key === stateRailKey) return prev
      const idx = rail.findIndex(section => section.key === stateRailKey)
      if (idx < 0) return prev
      return { key: stateRailKey, idx, dy: idx >= prev.idx ? 1 : -1, flow: prev.flow === 'fa' ? 'fb' : 'fa' }
    })
  }, [stateRailKey]) // eslint-disable-line react-hooks/exhaustive-deps

  // Desktop tile caption: what the tile does, from its group (demand/supply).
  const tileCap = (tile, groupIndex) => {
    if (tile.cap) return tile.cap
    if (tile.icon === ICONS.badge) return 'Offer yours'
    if (tile.icon === ICONS.post) return groupIndex === 0 ? 'Post a need' : 'Offer yours'
    return groupIndex === 0 ? 'Browse' : 'See needs'
  }

  const handleRailClick = (key) => {
    const idx = rail.findIndex(section => section.key === key)
    setActive(prev => ({
      key,
      idx,
      dy: idx >= prev.idx ? 1 : -1,
      flow: prev.flow === 'fa' ? 'fb' : 'fa'
    }))
    navigate(location.pathname, { replace: true, state: { railKey: key } })
  }

  // Desktop tile columns: whole rows for the panel's tile count (6 -> 3, 4 -> 4).
  const tileCount = activeSection.groups
    ? activeSection.groups.reduce((n, g) => n + g.tiles.length, 0)
    : activeSection.tiles.filter(t => !t.featured).length
  const panelCols = tileCount % 4 === 0 ? 4 : 3

  const handleTile = (tile) => {
    if (tile.placeholder) return
    if (tile.action) {
      tile.action()
    } else if (tile.to) {
      navigate(tile.to)
    }
  }

  // Matches the handoff's tile-fill logic: the first tile of the first
  // ("demand") group gets a solid accent fill, every tile in the second
  // ("supply") group gets an outline (stronger on its first tile), and the
  // rest cycle through three tint intensities for visual variety. The last
  // tile of an odd-length group spans the full row.
  const tileClassName = (groupIndex, tileIndexInGroup, globalIndex, groupLength) => {
    const classes = ['browse-hub__tile']
    const isFirstInGroup = tileIndexInGroup === 0
    if (groupIndex === 0 && isFirstInGroup) {
      classes.push('browse-hub__tile--solid')
    } else if (groupIndex > 0) {
      classes.push('browse-hub__tile--outline')
      if (isFirstInGroup) classes.push('browse-hub__tile--outline-strong')
    } else {
      classes.push(`browse-hub__tile--tint${globalIndex % 3}`)
    }
    if (groupLength % 2 === 1 && tileIndexInGroup === groupLength - 1) {
      classes.push('browse-hub__tile--wide')
    }
    return classes.join(' ')
  }

  return (
    <div className="explore">
      <header className="explore__header">
        {/* One compact row (title + icon actions) so the rail and tiles get
            the screen — search is an icon here, not a full-width bar. */}
        <div className="explore__intro">
          <nav className="explore__crumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            <span>Explore</span>
          </nav>
          <h1 className="explore__title">Explore</h1>
          <p className="explore__sub">Pick a section on the left. Each one lets you browse, post what you need, offer yours or see what others need.</p>
        </div>
        <div className="explore__actions">
          <button type="button" className="ib" onClick={() => setSearchOpen(true)} aria-label="Search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
          </button>
          <span className="ib" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>
          </span>
        </div>
      </header>

      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}

      <div className="browse-hub">
      {/* Phone rail; on desktop/tablet the global SectionPanel replaces it */}
      <nav ref={railRef} className="browse-hub__rail" style={{ '--i': active.idx }} aria-label="Explore sections">
        <i className="browse-hub__rail-pill" style={{ '--accent': `var(--color-${activeSection.accent === 'ink' ? 'primary' : activeSection.accent})` }} />
        {rail.map(section => (
          <button
            key={section.key}
            className={`browse-hub__rail-item browse-hub__rail-item--${section.accent}${active.key === section.key ? ' browse-hub__rail-item--active' : ''}`}
            onClick={() => handleRailClick(section.key)}
            aria-pressed={active.key === section.key}
            title={section.label}
          >
            <span className="browse-hub__rail-icon">{section.icon}</span>
            <span className="browse-hub__rail-label">{section.label}</span>
          </button>
        ))}
      </nav>

      <div className="browse-hub__panel" style={{ '--dy': active.dy, '--cols': panelCols }}>
        <h2 className={`browse-hub__panel-title ${active.flow}`}>{activeSection.label}</h2>

        {activeSection.groups ? (() => {
          let globalIndex = 0
          return activeSection.groups.map((group, groupIndex) => (
            <div key={group.question} className="browse-hub__group">
              <p className="browse-hub__question">{group.question}</p>
              <div className={`browse-hub__tiles browse-hub__tiles--${activeSection.accent} ${active.flow}`}>
                {group.tiles.map((tile, tileIndexInGroup) => {
                  const className = tileClassName(groupIndex, tileIndexInGroup, globalIndex, group.tiles.length)
                  globalIndex++
                  return (
                    <button
                      key={tile.label}
                      className={className}
                      onClick={() => handleTile(tile)}
                    >
                      <span className="browse-hub__tile-icon">{tile.icon}</span>
                      <span className="browse-hub__tile-label">
                        {tile.label}
                        <span className="browse-hub__tile-cap">{tileCap(tile, groupIndex)}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))
        })() : (
          <div className={`browse-hub__tiles browse-hub__tiles--${activeSection.accent} ${active.flow}`}>
            {activeSection.tiles.map((tile, tileIndex) => (
              <button
                key={tile.label}
                className={
                  tile.placeholder ? 'browse-hub__tile browse-hub__tile--placeholder'
                    : tile.featured ? 'browse-hub__tile browse-hub__tile--wide browse-hub__tile--featured'
                      : tileClassName(0, tileIndex, tileIndex, activeSection.tiles.length)
                }
                onClick={() => handleTile(tile)}
              >
                <span className="browse-hub__tile-icon">{tile.icon}</span>
                <span className="browse-hub__tile-label">
                  {tile.label}
                  {tile.featured && <span className="stamp stamp--marketplace browse-hub__tile-stamp">Sponsored</span>}
                  {tile.cap && <span className="browse-hub__tile-cap">{tile.cap}</span>}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Desktop Top Picks: featured listings as cards (the phone keeps the tile) */}
        {isWide && activeSection.key === 'top' && (
          <section className="browse-hub__featured">
            <div className="browse-hub__featured-head">
              <h3>Featured listings <span className="stamp stamp--marketplace">Sponsored</span></h3>
              <Link className="link" to="/marketplace/featured">See all</Link>
            </div>
            <SponsoredListings />
          </section>
        )}
      </div>
      </div>
    </div>
  )
}

export default BrowseHub
