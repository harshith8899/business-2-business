import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useUniversalSearch } from '../lib/useUniversalSearch'
import { DOMAINS } from '../lib/domains'
import SearchEmptyState from '../components/SearchEmptyState'
import SearchResultRow from '../components/SearchResultRow'
import './SearchPage.css'

const PREVIEW_LIMIT = 4

/**
 * Desktop/tablet universal search page (/search). The term lives in ?q=,
 * typed into DesktopTopBar's search box (the page's own field only shows on
 * phone widths), so there is one search box and Back keeps the results.
 */
function SearchPage() {
  const navigate = useNavigate()
  // state.from: the page the search started on (set by DesktopTopBar)
  const { state } = useLocation()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const setQuery = (next) => setParams(next ? { q: next } : {}, { replace: true, state })
  const [domainFilter, setDomainFilter] = useState('all')
  const { term, results, suggestions, loading, error } = useUniversalSearch(query)

  useEffect(() => { setDomainFilter('all') }, [term])

  const domainsWithResults = [...new Set(results.map(r => r.group))]
  const visible = domainFilter === 'all' ? results : results.filter(r => r.group === domainFilter)
  const surfaceLink = (result) => `${result.path}?search=${encodeURIComponent(term)}`

  return (
    <div className="search-page">
      <nav className="search-page__crumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        <span>Search</span>
      </nav>
      <h1 className="search-page__title">Search</h1>

      <div className="search-page__box">
        <label className="search-page__field">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
          <input
            type="search"
            className="search-page__input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search machines, services, jobs and more"
            aria-label="Search"
          />
        </label>
        {domainsWithResults.length > 1 && (
          <div className="search-page__chips">
            <button type="button" className={`chip${domainFilter === 'all' ? ' chip--active' : ''}`} onClick={() => setDomainFilter('all')}>All</button>
            {domainsWithResults.map(key => (
              <button
                key={key}
                type="button"
                className={`chip${domainFilter === key ? ' chip--active' : ''}`}
                onClick={() => setDomainFilter(key)}
              >
                {DOMAINS[key].shortLabel}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="search-page__layout">
        <div className="search-page__results">
          {term.length < 2 && !loading && (
            <p className="search-page__note">
              Type in the search box above (at least 2 letters). Matches from Marketplace, Repair &amp; Services, Job Work, Jobs, Packers &amp; Movers, Business Services and Investors show up here.
            </p>
          )}
          {error && <div className="banner">{error}</div>}
          {loading && <p className="search-page__note">Searching…</p>}
          {!loading && !error && term.length >= 2 && results.length === 0 && (
            <div className="search-page__group search-page__empty">
              <SearchEmptyState term={term} suggestions={suggestions} fromPath={state?.from || '/'} />
            </div>
          )}

          {!loading && visible.map(result => (
            <section key={result.key} className="search-page__group">
              <div className="search-page__group-head">
                <h2>
                  {result.label}
                  <span className="search-page__count">· {result.count} {result.count === 1 ? 'result' : 'results'}</span>
                </h2>
                <Link className="link" to={surfaceLink(result)}>See all</Link>
              </div>
              <div className="search-page__items">
                {result.items.slice(0, PREVIEW_LIMIT).map(item => (
                  <button
                    key={result.itemKey(item)}
                    type="button"
                    className={`search-row search-row--${DOMAINS[result.group].accent}`}
                    onClick={() => navigate(result.detailPath(item))}
                  >
                    <SearchResultRow surfaceKey={result.key} item={item} />
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>

        {term.length >= 2 && results.length > 0 && (
          <aside className="search-page__side">
            <h3>Suggestions</h3>
            {results.map(result => (
              <Link key={result.key} className="search-page__suggestion" to={surfaceLink(result)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
                <span>{term} <b>{result.label}</b></span>
                <em>{result.count}</em>
              </Link>
            ))}
          </aside>
        )}
      </div>
    </div>
  )
}

export default SearchPage
