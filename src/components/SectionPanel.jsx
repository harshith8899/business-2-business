import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { DOMAINS, MARKETPLACE_SECTION_ICONS } from '../lib/domains'
import { SECTIONS, SECTION_LABELS, SECTION_PATH } from '../lib/constants'
import './SectionPanel.css'

const TOP_PICKS_ICON = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
  </svg>
)

// Same sections, keys and order as Explore's rail (BrowseHub), so on
// Explore an item switches the panel there and elsewhere it opens the domain.
const DOMAIN_KEYS = ['services', 'packersmovers', 'businessservices', 'investors', 'jobwork', 'jobs']

export const SECTION_ITEMS = [
  { key: 'top', label: 'Top Picks', icon: TOP_PICKS_ICON, to: '/browse', accent: 'marketplace' },
  ...SECTIONS.map(section => ({
    key: `marketplace-${section}`,
    label: SECTION_LABELS[section],
    icon: MARKETPLACE_SECTION_ICONS[section],
    to: `/marketplace${SECTION_PATH[section]}`,
    accent: 'marketplace'
  })),
  ...DOMAIN_KEYS.map(key => ({
    key,
    label: DOMAINS[key].label,
    icon: DOMAINS[key].icon,
    to: DOMAINS[key].to,
    accent: DOMAINS[key].accent
  }))
]

const DOMAIN_PREFIXES = DOMAIN_KEYS.map(key => [DOMAINS[key].to, key])

/** Which section a domain page belongs to, or null outside the domains. */
export function getSectionKey(pathname) {
  if (pathname.startsWith('/marketplace')) {
    const match = SECTIONS.find(s => SECTION_PATH[s] && pathname.startsWith(`/marketplace${SECTION_PATH[s]}`))
    return `marketplace-${match || 'MACHINERY'}`
  }
  const hit = DOMAIN_PREFIXES.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`))
  return hit ? hit[1] : null
}

export function isSectionPage(pathname) {
  return pathname === '/browse' || getSectionKey(pathname) !== null
}

const STORAGE_KEY = 'did.sectionPanelCollapsed'

/**
 * Desktop/tablet (768px+) level-2 menu from the design: Explore's sections
 * down the left on Explore and every domain page, under the global top bar.
 * Collapses to an icon strip that opens over the page on hover.
 */
function SectionPanel() {
  const { pathname, state } = useLocation()
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem(STORAGE_KEY) === '1' } catch { return false }
  })

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0') } catch { /* private mode */ }
  }, [collapsed])

  if (!isSectionPage(pathname)) return null

  const onExplore = pathname === '/browse'
  const activeKey = onExplore ? (state?.railKey || 'top') : getSectionKey(pathname)

  return (
    <div className={`section-panel${collapsed ? ' section-panel--collapsed' : ''}`}>
      <nav className="section-panel__inner" aria-label="Explore sections">
        <div className="section-panel__head">
          <span>Explore</span>
          <button
            type="button"
            className="section-panel__toggle"
            onClick={() => setCollapsed(v => !v)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expand section menu' : 'Collapse section menu'}
            title={collapsed ? 'Expand' : 'Collapse'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
        </div>
        {SECTION_ITEMS.map(item => (
          <Link
            key={item.key}
            // On Explore the item switches its panel in place (BrowseHub
            // follows state.railKey); elsewhere it opens that domain.
            to={onExplore ? '/browse' : item.to}
            state={onExplore || item.key === 'top' ? { railKey: item.key } : undefined}
            replace={onExplore}
            title={item.label}
            aria-current={activeKey === item.key ? 'page' : undefined}
            className={`section-panel__item section-panel__item--${item.accent}${activeKey === item.key ? ' section-panel__item--active' : ''}`}
          >
            <span className="section-panel__icon">{item.icon}</span>
            <span className="section-panel__label">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  )
}

export default SectionPanel
