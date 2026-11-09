import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMyListings, getListings } from '../domains/marketplace/api/listings'
import { getEnquiryCounts } from '../lib/api/enquiries'
import { getDomainActivity } from '../lib/api/activity'
import { getMachineCategories } from '../lib/api/categories'
import { DOMAINS, rankDomains } from '../lib/domains'
import { formatLocation, formatRelativeDate, getInitials } from '../lib/format'
import SearchOverlay from '../components/SearchOverlay'
import SponsoredListings from '../domains/marketplace/components/SponsoredListings'
import './Home.css'

const BROWSE_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
    <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
  </svg>
)
const POST_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
    <circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" />
  </svg>
)

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

// Only the 4 "primary" domains show on Home (same set as the old quicklink
// grid, homeVisible !== false) — packers/movers, business services and
// investors stay Explore-hub-only, matching the rest of the app's convention.
const HOME_TABS = [
  {
    key: 'marketplace',
    searchPlaceholder: 'Search machines, tools, scrap…',
    intents: [
      { label: 'Buy', sub: 'Browse machines & tools', to: '/marketplace', icon: BROWSE_ICON },
      { label: 'Sell', sub: 'List what you don’t need', to: '/marketplace/sell/new', icon: POST_ICON }
    ],
    promo: { title: 'Can’t find what you need?', sub: 'Post a requirement. Sellers reach out to you.', cta: 'Post', to: '/marketplace/requirements/new' }
  },
  {
    key: 'services',
    searchPlaceholder: 'Search repair providers…',
    intents: [
      { label: 'Find a provider', sub: 'Repair experts near you', to: '/services', icon: BROWSE_ICON },
      { label: 'Post a repair need', sub: 'Get responses fast', to: '/services/requirements/new', icon: POST_ICON }
    ],
    promo: { title: 'Run a repair business?', sub: 'Enable your provider profile to receive requirements.', cta: 'Set up', to: '/services/provider/setup' }
  },
  {
    key: 'jobs',
    searchPlaceholder: 'Search jobs & candidates…',
    intents: [
      { label: 'Find a job', sub: 'Browse openings', to: '/jobs', icon: BROWSE_ICON },
      { label: 'Post a job', sub: 'Hire skilled people', to: '/jobs/new', icon: POST_ICON }
    ],
    promo: { title: 'Looking for work?', sub: 'A complete profile gets more employer enquiries.', cta: 'Build', to: '/jobs/seeker/setup' }
  },
  {
    key: 'jobwork',
    searchPlaceholder: 'Search vendors & job work…',
    intents: [
      { label: 'Find a vendor', sub: 'Match by process', to: '/job-work', icon: BROWSE_ICON },
      { label: 'Post job work', sub: 'Share your requirement', to: '/job-work/requirements/new', icon: POST_ICON }
    ],
    promo: { title: 'Have idle machines?', sub: 'Offer capacity and receive job work enquiries.', cta: 'Offer', to: '/job-work/vendor/setup' }
  }
]

function Home() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [activity, setActivity] = useState(null)
  const [tabOrder, setTabOrder] = useState(HOME_TABS.map(t => t.key))
  const [activeTab, setActiveTab] = useState('marketplace')
  const [searchOpen, setSearchOpen] = useState(false)
  const [categories, setCategories] = useState([])
  const [requirements, setRequirements] = useState([])

  useEffect(() => {
    if (!user) return

    let cancelled = false

    Promise.all([getMyListings(user.id), getEnquiryCounts(user.id)])
      .then(([listings, counts]) => {
        if (cancelled) return
        setActivity({
          activeListings: listings.filter(l => l.status === 'ACTIVE').length,
          unreadEnquiries: counts.unread
        })
      })
      .catch(err => console.error('Error loading home activity:', err))

    return () => { cancelled = true }
  }, [user])

  useEffect(() => {
    if (!user || !profile) return

    let cancelled = false

    getDomainActivity(user.id)
      .then(domainActivity => {
        if (cancelled) return
        const ranked = rankDomains(profile.interests, domainActivity)
          .map(d => d.key)
          .filter(key => HOME_TABS.some(t => t.key === key))
        setTabOrder(ranked)
        if (ranked[0]) setActiveTab(ranked[0])
      })
      .catch(err => console.error('Error loading domain activity:', err))

    return () => { cancelled = true }
  }, [user, profile])

  useEffect(() => {
    if (activeTab !== 'marketplace') return

    let cancelled = false

    getMachineCategories()
      .then(data => { if (!cancelled) setCategories(data.filter(c => !c.parent_id).slice(0, 4)) })
      .catch(err => console.error('Error loading categories:', err))

    getListings({ intent: 'REQUIREMENT', limit: 3 })
      .then(data => { if (!cancelled) setRequirements(data) })
      .catch(err => console.error('Error loading requirements feed:', err))

    return () => { cancelled = true }
  }, [activeTab])

  const tabs = tabOrder.map(key => HOME_TABS.find(t => t.key === key)).filter(Boolean)
  const tab = HOME_TABS.find(t => t.key === activeTab) || HOME_TABS[0]
  const domain = DOMAINS[activeTab]

  const displayName = profile?.company_name || user?.user_metadata?.full_name || 'Your business'
  const locationLabel = formatLocation(profile || {})

  return (
    <div className="home">
      <header className="home__header">
        <div className="row g8">
          <span className="logo">b</span>
          <button type="button" className="home__location" onClick={() => navigate('/profile')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              <path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" />
            </svg>
            <span>{locationLabel}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </button>
        </div>
        <div className="row g8">
          <span className="ib" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>
          </span>
          <button type="button" className="home__avatar" onClick={() => navigate('/profile')} aria-label="Your profile">
            {getInitials(displayName)}
          </button>
        </div>
      </header>

      <h1 className="home__greeting">{getGreeting()},<br />{displayName}</h1>

      <button type="button" className="home__search" onClick={() => setSearchOpen(true)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <span className="home__search-placeholder grow">{tab.searchPlaceholder}</span>
        <span className="home__search-filter" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M4 7h9m4 0h3M4 17h3m4 0h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></svg>
        </span>
      </button>

      {activity && (activity.activeListings > 0 || activity.unreadEnquiries > 0) && (
        <section className="home__pulse">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="eyebrow home__pulse-eyebrow">Your business</span>
            <button type="button" className="home__pulse-link" onClick={() => navigate('/dashboard')}>
              View activity
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </div>
          <div className="home__pulse-stats">
            <button type="button" onClick={() => navigate('/dashboard')}>
              <b className="num">{activity.activeListings}</b>
              <span>Active<br />listings</span>
            </button>
            <button type="button" onClick={() => navigate('/enquiries')}>
              <b className="num">{activity.unreadEnquiries}</b>
              <span>Unread<br />enquiries</span>
            </button>
          </div>
        </section>
      )}

      <div className="home__tabs">
        <div className="hs">
          {tabs.map(t => (
            <button
              key={t.key}
              type="button"
              className={`chip ${activeTab === t.key ? 'chip--active' : ''}`}
              onClick={() => setActiveTab(t.key)}
              aria-pressed={activeTab === t.key}
            >
              <span className="home__tab-icon">{DOMAINS[t.key].icon}</span>
              {DOMAINS[t.key].label}
            </button>
          ))}
        </div>
      </div>

      <section className="home__intents">
        {tab.intents.map(intent => (
          <button
            key={intent.label}
            type="button"
            className="card home__intent"
            onClick={() => navigate(intent.to)}
          >
            <span className={`home__intent-icon home__intent-icon--${domain.accent}`}>{intent.icon}</span>
            <b className="t">{intent.label}</b>
            <span className="cap">{intent.sub}</span>
          </button>
        ))}
      </section>

      {activeTab === 'marketplace' && (
        <>
          {categories.length > 0 && (
            <section className="home__section">
              <div className="sh">
                <h2 className="h2">Popular categories</h2>
                <a className="link" href="#/marketplace/categories" onClick={(e) => { e.preventDefault(); navigate('/marketplace/categories') }}>See all</a>
              </div>
              <div className="home__category-grid">
                {categories.map(category => (
                  <button
                    key={category.id}
                    type="button"
                    className="card home__category"
                    onClick={() => navigate(`/marketplace/categories/${category.id}`)}
                  >
                    <span className="t">{category.name}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="home__section">
            <div className="sh">
              <h2 className="h2">Featured</h2>
              <a className="link" href="#/marketplace" onClick={(e) => { e.preventDefault(); navigate('/marketplace') }}>See all</a>
            </div>
            <SponsoredListings />
          </section>

          {requirements.length > 0 && (
            <section className="home__section">
              <div className="sh">
                <h2 className="h2">Buyers are looking for</h2>
                <a className="link" href="#/marketplace" onClick={(e) => { e.preventDefault(); navigate('/marketplace') }}>See all</a>
              </div>
              <div className="card home__requirements">
                {requirements.map(r => (
                  <button key={r.id} type="button" className="home__requirement-row" onClick={() => navigate(`/marketplace/${r.id}`)}>
                    <span className="grow">
                      <span className="t">{r.title}</span>
                      <span className="cap home__requirement-meta">Qty {r.quantity} · {formatLocation(r)}</span>
                    </span>
                    <span className="tag">{formatRelativeDate(r.created_at)}</span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <section className="home__section home__promo">
        <div className="home__promo-band">
          <div className="grow">
            <b className="t" style={{ color: '#fff' }}>{tab.promo.title}</b>
            <p>{tab.promo.sub}</p>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate(tab.promo.to)}>{tab.promo.cta}</button>
        </div>
      </section>

      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </div>
  )
}

export default Home
