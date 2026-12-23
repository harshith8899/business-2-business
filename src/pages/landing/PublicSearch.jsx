import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Skeleton from '../../components/Skeleton'
import { getPublicItems, publicItemPath } from '../../lib/api/publicBrowse'
import { formatListingPrice, formatLocation } from '../../lib/format'
import SignInSheet from './SignInSheet'
import { Icon } from './LandingIcons'
import './Landing.css'

// Search shortcuts, not listings: tapping one just fills the search box.
const SUGGESTIONS = ['CNC', 'Lathe', 'Job work', 'Repair', 'Movers']

const KIND_META = {
  SALE: { label: 'For sale', icon: 'cog' },
  WANTED: { label: 'Wanted', icon: 'cog' },
  JOB_WORK: { label: 'Job work', icon: 'cog' },
  JOB: { label: 'Job', icon: 'hardhat' },
  REPAIR: { label: 'Repair needed', icon: 'wrench' },
  MOVERS: { label: 'Movers needed', icon: 'truck' }
}

function resultValue(item) {
  if (item.kind === 'SALE') return formatListingPrice({ ...item, intent: 'SELL' })
  if (item.kind === 'WANTED') return formatListingPrice({ ...item, intent: 'REQUIREMENT' })
  return item.category_name || ''
}

// Signed-out search (/find). Reads through public_browse(); opening a
// result or posting asks the visitor to sign in first.
function PublicSearch() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [term, setTerm] = useState('')
  const [state, setState] = useState({ items: [], loading: true, error: null })
  const [attempt, setAttempt] = useState(0)
  const [sheet, setSheet] = useState(null)

  // Debounce typing so each keystroke doesn't hit the database.
  useEffect(() => {
    const t = setTimeout(() => setTerm(query.trim()), 300)
    return () => clearTimeout(t)
  }, [query])

  useEffect(() => {
    let cancelled = false
    setState(prev => ({ ...prev, loading: true, error: null }))
    getPublicItems({ term, limit: 20 })
      .then(items => { if (!cancelled) setState({ items, loading: false, error: null }) })
      .catch(error => {
        console.error('Error searching public listings:', error)
        if (!cancelled) setState({ items: [], loading: false, error })
      })
    return () => { cancelled = true }
  }, [term, attempt])

  const closeSheet = useCallback(() => setSheet(null), [])
  const post = () => setSheet({ variant: 'post', returnTo: '/marketplace/requirements/new' })

  return (
    <div className="lp lp-search">
      <div className="lp-search__top">
        <button type="button" className="lp-iconbtn" aria-label="Back" onClick={() => navigate('/')}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <input
          className="lp-sq"
          type="search"
          aria-label="Search"
          placeholder="What do you need?"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>
      <div className="lp-chips">
        {SUGGESTIONS.map(label => {
          const on = query.toLowerCase() === label.toLowerCase()
          return (
            <button type="button" key={label} className={`lp-chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => setQuery(on ? '' : label)}>
              {label}
            </button>
          )
        })}
      </div>

      <div className="lp-search__body">
        {state.loading && (
          <div className="lp-list" aria-busy="true" aria-label="Loading">
            <Skeleton className="lp-skel-row" /><Skeleton className="lp-skel-row" /><Skeleton className="lp-skel-row" />
          </div>
        )}

        {!state.loading && state.error && (
          <div className="lp-state" role="alert">
            <p>Search isn’t working right now.</p>
            <button type="button" className="btn btn--sm" onClick={() => setAttempt(n => n + 1)}>Try again</button>
          </div>
        )}

        {!state.loading && !state.error && state.items.length > 0 && (
          <>
            <p className="lp-count" aria-live="polite">
              {term ? `${state.items.length} ${state.items.length === 1 ? 'result' : 'results'}` : 'Latest listings'}
            </p>
            {state.items.map(item => {
              const meta = KIND_META[item.kind] || KIND_META.SALE
              return (
                <button type="button" key={`${item.kind}-${item.id}`} className="lp-res" onClick={() => setSheet({ variant: 'more', returnTo: publicItemPath(item) })}>
                  <span className="lp-res__icon"><Icon name={meta.icon} size={28} /></span>
                  <span className="lp-grow">
                    <span className="lp-res__k">{meta.label}</span>
                    <span className="lp-res__n">{item.title}</span>
                    {resultValue(item) && <span className="lp-res__v">{resultValue(item)}</span>}
                    <span className="lp-res__m">{formatLocation(item)}</span>
                  </span>
                </button>
              )
            })}
            <div className="lp-note">
              <p>Not what you need?</p>
              <button type="button" className="btn btn--primary btn--block" onClick={post}>Post your requirement</button>
            </div>
          </>
        )}

        {!state.loading && !state.error && state.items.length === 0 && (
          <div className="lp-none" aria-live="polite">
            <span className="lp-res__icon lp-none__icon"><Icon name="search" size={28} /></span>
            <h1>{term ? `Nothing found for “${term}”` : 'Nothing posted yet'}</h1>
            <p>Tell us what you need. Sellers will contact you.</p>
            <button type="button" className="btn btn--block lp-cta lp-cta--plain" onClick={post}>Post your requirement</button>
            {term && <button type="button" className="btn btn--block" onClick={() => setQuery('')}>Search again</button>}
          </div>
        )}
      </div>

      {sheet && <SignInSheet variant={sheet.variant} returnTo={sheet.returnTo} onClose={closeSheet} />}
    </div>
  )
}

export default PublicSearch
