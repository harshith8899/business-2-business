import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMyListings, getListings } from '../domains/marketplace/api/listings'
import { getEnquiryCounts } from '../lib/api/enquiries'
import { getDomainActivity } from '../lib/api/activity'
import { MARKETPLACE_SECTION_ICONS, rankDomains } from '../lib/domains'
import { SECTIONS, SECTION_SHORT_LABELS } from '../lib/constants'
import { formatLocation, formatRelativeDate, getInitials } from '../lib/format'
import SearchOverlay from '../components/SearchOverlay'
import SponsoredListings from '../domains/marketplace/components/SponsoredListings'
import FreshListings from '../domains/marketplace/components/FreshListings'
import { useMediaQuery } from '../lib/useMediaQuery'
import HomeForYou, { pickForYouDomain } from './home/HomeForYou'
import './Home.css'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

const SEARCH_PLACEHOLDER = 'Search machines, tools, scrap…'
const SELL_TO = '/marketplace/sell/new'
const PROMO = { title: 'Can’t find what you need?', sub: 'Post a requirement. Sellers reach out to you.', cta: 'Post', to: '/marketplace/requirements/new' }

function Home() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [activity, setActivity] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [requirements, setRequirements] = useState([])
  // Desktop/tablet-only sections; phone keeps its original content.
  const isWide = useMediaQuery('(min-width: 768px)')
  const [domainActivity, setDomainActivity] = useState({})

  useEffect(() => {
    if (!user) return

    let cancelled = false

    Promise.all([getMyListings(user.id), getEnquiryCounts(user.id)])
      .then(([listings, counts]) => {
        if (cancelled) return
        setActivity({
          activeListings: listings.filter(l => l.status === 'ACTIVE').length,
          unreadEnquiries: counts.unread,
          receivedEnquiries: counts.received,
          sentEnquiries: counts.sent
        })
      })
      .catch(err => console.error('Error loading home activity:', err))

    // Separate from the pulse fetch so a failure here only loses the
    // personalised ordering, not the stats.
    getDomainActivity(user.id)
      .then(data => { if (!cancelled) setDomainActivity(data) })
      .catch(err => console.error('Error loading domain activity:', err))

    return () => { cancelled = true }
  }, [user])

  useEffect(() => {
    let cancelled = false

    getListings({ intent: 'REQUIREMENT', limit: 3 })
      .then(data => { if (!cancelled) setRequirements(data) })
      .catch(err => console.error('Error loading requirements feed:', err))

    return () => { cancelled = true }
  }, [])

  const displayName = profile?.company_name || user?.user_metadata?.full_name || 'Your business'
  const locationLabel = formatLocation(profile || {})
  // Interest/activity-ranked domain order. Marketplace's 4 section tiles move
  // as one block wherever marketplace ranks.
  const rankedDomains = rankDomains(profile?.interests, domainActivity)
  const forYouDomain = pickForYouDomain(rankedDomains, profile?.interests, domainActivity)

  return (
    <div className="home">
      <header className="home__header">
        <div className="row g8 home__header-start">
          <span className="logo">D</span>
          <button type="button" className="home__location" onClick={() => navigate('/profile')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              <path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" />
            </svg>
            <span>{locationLabel}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </button>
        </div>
        <div className="row g8 home__header-end">
          <span className="ib" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>
          </span>
          <button type="button" className="home__avatar" onClick={() => navigate('/profile')} aria-label="Your profile">
            {getInitials(displayName)}
          </button>
        </div>
      </header>

      <div className="home__head">
        <div className="home__intro">
          <h1 className="home__greeting">{getGreeting()},<br className="home__greeting-br" />{' '}{displayName}</h1>
          <p className="home__sub">Here is what is happening across your business today.</p>
        </div>
        <div className="home__actions">
          <button type="button" className="btn btn--sm" onClick={() => navigate(PROMO.to)}>Post a requirement</button>
          <button type="button" className="btn btn--primary btn--sm" onClick={() => navigate(SELL_TO)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            Sell something
          </button>
        </div>
      </div>

      <button type="button" className="home__search" onClick={() => setSearchOpen(true)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <span className="home__search-placeholder grow">{SEARCH_PLACEHOLDER}</span>
        <span className="home__search-filter" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M4 7h9m4 0h3M4 17h3m4 0h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></svg>
        </span>
      </button>

      <div className="home__layout">
        <div className="home__main">
          <section className="home__section">
            <div className="sh">
              <h2 className="h2">Explore domains</h2>
              <a className="link" href="#/browse" onClick={(e) => { e.preventDefault(); navigate('/browse') }}>{isWide ? 'Open Explore' : 'See all'}</a>
            </div>
            {isWide ? (
              // Desktop: one card per domain, straight to its browse page
              <div className="home__domain-cards">
                {rankedDomains.map(d => (
                  <button
                    key={d.key}
                    type="button"
                    className={`home__domain-card home__domain-card--${d.accent}`}
                    onClick={() => navigate(d.to)}
                  >
                    <span className={`home__domain-icon home__domain-icon--${d.accent}`}>{d.icon}</span>
                    <span className="home__domain-text">
                      <span className="home__domain-label">{d.label}</span>
                      <span className="home__domain-blurb">{d.blurb}</span>
                    </span>
                  </button>
                ))}
              </div>
            ) : (
            <div className="home__domains-wrap">
              {/* Keyed by order: re-ranking would otherwise leave the snap-scrolled
                  row parked past the new first domain. */}
              <div key={rankedDomains.map(d => d.key).join()} className="home__domains">
                {rankedDomains.flatMap(d => d.key === 'marketplace'
                  ? SECTIONS.map(section => (
                    <button
                      key={section}
                      type="button"
                      className="card home__domain home__domain--section"
                      onClick={() => navigate('/browse', { state: { domain: 'marketplace', section } })}
                    >
                      <span className="home__domain-icon home__domain-icon--marketplace">{MARKETPLACE_SECTION_ICONS[section]}</span>
                      <span className="home__domain-text">
                        <span className="home__domain-label">{SECTION_SHORT_LABELS[section]}</span>
                        <span className="home__domain-blurb">Marketplace</span>
                      </span>
                    </button>
                  ))
                  : (
                    <button
                      key={d.key}
                      type="button"
                      className={`card home__domain home__domain--${d.accent}`}
                      onClick={() => navigate('/browse', { state: { domain: d.key } })}
                    >
                      <span className={`home__domain-icon home__domain-icon--${d.accent}`}>{d.icon}</span>
                      <span className="home__domain-text">
                        <span className="home__domain-label">{d.shortLabel}</span>
                        <span className="home__domain-blurb">{d.blurb}</span>
                      </span>
                    </button>
                  ))}
              </div>
            </div>
            )}
          </section>

          {user && forYouDomain && <HomeForYou domainKey={forYouDomain} userId={user.id} />}

          <section className="home__section">
            <div className="sh">
              <h2 className="h2">Featured</h2>
              <a className="link" href="#/marketplace" onClick={(e) => { e.preventDefault(); navigate('/marketplace') }}>See all</a>
            </div>
            <SponsoredListings />
          </section>

          {isWide && (
            <section className="home__section">
              <div className="sh">
                <h2 className="h2">Fresh listings</h2>
                <a className="link" href="#/marketplace" onClick={(e) => { e.preventDefault(); navigate('/marketplace') }}>See all</a>
              </div>
              <FreshListings />
            </section>
          )}
        </div>

        <aside className="home__side">
          {isWide && activity && (
            <section className="home__activity">
              <div className="sh">
                <h2 className="h2">Your activity</h2>
                <a className="link" href="#/dashboard" onClick={(e) => { e.preventDefault(); navigate('/dashboard') }}>Open</a>
              </div>
              <div className="home__stats">
                <button type="button" className="home__stat" onClick={() => navigate('/dashboard')}>
                  <b className="num">{activity.activeListings}</b><span>Active listings</span>
                </button>
                <button type="button" className="home__stat" onClick={() => navigate('/enquiries')}>
                  <b className="num">{activity.unreadEnquiries}</b><span>New enquiries</span>
                </button>
                <button type="button" className="home__stat" onClick={() => navigate('/enquiries')}>
                  <b className="num">{activity.receivedEnquiries}</b><span>Enquiries received</span>
                </button>
                <button type="button" className="home__stat" onClick={() => navigate('/enquiries')}>
                  <b className="num">{activity.sentEnquiries}</b><span>Enquiries sent</span>
                </button>
              </div>
            </section>
          )}

          {!isWide && activity && (activity.activeListings > 0 || activity.unreadEnquiries > 0) && (
            <section className="home__pulse">
              <div className="row home__pulse-head" style={{ justifyContent: 'space-between' }}>
                <span className="eyebrow home__pulse-eyebrow">Your business</span>
                <button type="button" className="home__pulse-link" onClick={() => navigate('/dashboard')}>
                  View activity
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
                </button>
              </div>
              <div className="home__pulse-stats">
                <button type="button" onClick={() => navigate('/dashboard')}>
                  <b className="num">{activity.activeListings}</b>
                  <span>Active<br className="home__pulse-br" /> listings</span>
                </button>
                <button type="button" onClick={() => navigate('/enquiries')}>
                  <b className="num">{activity.unreadEnquiries}</b>
                  <span>Unread<br className="home__pulse-br" /> enquiries</span>
                </button>
              </div>
            </section>
          )}

          {requirements.length > 0 && (
            <section className="home__section home__reqs">
              <div className="sh">
                <h2 className="h2">{isWide ? 'Open requirements' : 'Buyers are looking for'}</h2>
                <a className="link" href="#/marketplace" onClick={(e) => { e.preventDefault(); navigate('/marketplace') }}>See all</a>
              </div>
              <div className="card home__requirements">
                {requirements.map(r => (
                  <button key={r.id} type="button" className="home__requirement-row" onClick={() => navigate(`/marketplace/${r.id}`)}>
                    <span className="home__requirement-icon" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z" /><path d="M9 13h6M9 17h6" /></svg>
                    </span>
                    <span className="grow">
                      <span className="t">{r.title}</span>
                      <span className="cap home__requirement-meta">Qty {r.quantity} · {formatLocation(r)}</span>
                    </span>
                    <span className="tag">{formatRelativeDate(r.created_at)}</span>
                    <span className="btn btn--sm home__requirement-cta" aria-hidden="true">View</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="home__section home__promo">
            <div className="home__promo-band">
              <div className="grow">
                <b className="t" style={{ color: '#fff' }}>{PROMO.title}</b>
                <p>{PROMO.sub}</p>
              </div>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => navigate(PROMO.to)}>{PROMO.cta}</button>
            </div>
          </section>
        </aside>
      </div>

      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </div>
  )
}

export default Home
