import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getDashboardMetrics } from '../../lib/api/adminMetrics'
import { SECTIONS, SECTION_LABELS } from '../../lib/constants'
import { StatTile, DailyBarChart, BreakdownBars } from './AdminCharts'
import {
  RANGE_OPTIONS, OTHER_DOMAINS, domainLabel, formatNumber, formatPercent
} from './adminFormat'

function MarketplaceTable({ rows }) {
  const bySection = SECTIONS.map(section => {
    const match = intent => rows.find(r => r.section === section && r.intent === intent) || {}
    const sell = match('SELL')
    const req = match('REQUIREMENT')
    return {
      section,
      sell: sell.active || 0,
      requirements: req.active || 0,
      inactive: (sell.total || 0) - (sell.active || 0) + (req.total || 0) - (req.active || 0),
      fresh: (sell.new || 0) + (req.new || 0)
    }
  })

  return (
    <div className="admin-card">
      <h3 className="admin-card__title">Marketplace listings</h3>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>Section</th><th>For sale</th><th>Requirements</th><th>Inactive</th><th>New in range</th></tr>
          </thead>
          <tbody>
            {bySection.map(row => (
              <tr key={row.section}>
                <td>{SECTION_LABELS[row.section]}</td>
                <td className="num">{formatNumber(row.sell)}</td>
                <td className="num">{formatNumber(row.requirements)}</td>
                <td className="num">{formatNumber(row.inactive)}</td>
                <td className="num">{formatNumber(row.fresh)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function OtherDomainsTable({ capabilities, requirements }) {
  return (
    <div className="admin-card">
      <h3 className="admin-card__title">Other sections</h3>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>Section</th><th>Active profiles</th><th>Open posts</th><th>New posts</th></tr>
          </thead>
          <tbody>
            {OTHER_DOMAINS.map(domain => (
              <tr key={domain.key}>
                <td>
                  {domainLabel(domain.key)}
                  <span className="admin-table__sub">{domain.providers} · {domain.posts}</span>
                </td>
                <td className="num">{formatNumber(capabilities[domain.key])}</td>
                <td className="num">{formatNumber(requirements[domain.key]?.active)}</td>
                <td className="num">{formatNumber(requirements[domain.key]?.new)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function TopListings({ items }) {
  return (
    <div className="admin-card">
      <h3 className="admin-card__title">Most enquired listings</h3>
      {items.length === 0 ? (
        <p className="admin-card__empty">No listing enquiries in this range.</p>
      ) : (
        <ol className="admin-toplist">
          {items.map(item => (
            <li key={item.id}>
              <Link to={`/marketplace/${item.id}`} className="admin-toplist__title">{item.title}</Link>
              <span className="admin-toplist__meta">{item.company_name || 'Unknown business'}</span>
              <span className="admin-toplist__value num">{formatNumber(item.enquiries)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

function MetricsSkeleton() {
  return (
    <div className="admin-stats" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => <div key={i} className="admin-stat admin-stat--loading" />)}
    </div>
  )
}

function MetricsTab() {
  const [days, setDays] = useState(30)
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setMetrics(await getDashboardMetrics({ days }))
    } catch (err) {
      console.error('Error loading metrics:', err)
      setError('Failed to load metrics.')
    } finally {
      setLoading(false)
    }
  }, [days])

  useEffect(() => { load() }, [load])

  const rangeLabel = RANGE_OPTIONS.find(o => o.days === days)?.label

  return (
    <div className="admin-metrics">
      <div className="admin-toolbar">
        <div className="seg admin-toolbar__seg" role="group" aria-label="Date range">
          {RANGE_OPTIONS.map(option => (
            <button
              key={option.days}
              className={`seg__item ${days === option.days ? 'seg__item--on' : ''}`}
              aria-pressed={days === option.days}
              onClick={() => setDays(option.days)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <button className="btn btn--sm btn--ghost" onClick={load} disabled={loading}>Refresh</button>
      </div>

      {error && (
        <div className="banner">
          {error} <button className="admin-link" onClick={load}>Try again</button>
        </div>
      )}

      {loading && !metrics && <MetricsSkeleton />}

      {metrics && (
        <div className={loading ? 'admin-metrics__body admin-metrics__body--stale' : 'admin-metrics__body'}>
          <MetricsBody metrics={metrics} rangeLabel={rangeLabel} />
        </div>
      )}
    </div>
  )
}

function MetricsBody({ metrics, rangeLabel }) {
  const { users, posts, enquiries, breakdowns, daily } = metrics

  const newPosts =
    posts.marketplace.reduce((sum, row) => sum + Number(row.new || 0), 0) +
    Object.values(posts.requirements).reduce((sum, r) => sum + Number(r.new || 0), 0)

  const enquiriesByDomain = Object.entries(enquiries.by_domain || {})
    .map(([key, count]) => ({ label: domainLabel(key), count }))
    .sort((a, b) => b.count - a.count)

  const interests = breakdowns.interests.map(item => ({ ...item, label: domainLabel(item.label) }))

  return (
    <>
      <section className="admin-block">
        <h2 className="admin-block__title">Users</h2>
        <div className="admin-stats">
          <StatTile label="Total users" value={formatNumber(users.total)} />
          <StatTile label={`New signups · ${rangeLabel}`} value={formatNumber(users.new)} />
          <StatTile label="Active today" value={formatNumber(users.active_1d)} hint="Last 24 hours" />
          <StatTile label="Active this week" value={formatNumber(users.active_7d)} hint="Last 7 days" />
          <StatTile label="Active this month" value={formatNumber(users.active_30d)} hint="Last 30 days" />
          <StatTile label={`Logged in · ${rangeLabel}`} value={formatNumber(users.signed_in)} hint="Signed in with password" />
          <StatTile label="Posted at least once" value={formatNumber(posts.users_who_posted)} hint={`${formatPercent(posts.users_who_posted, users.total)} of users`} />
          <StatTile label="Inactive 30+ days" value={formatNumber(users.dormant_30d)} />
          <StatTile label="Unconfirmed email" value={formatNumber(users.unconfirmed)} />
          <StatTile label="Suspended" value={formatNumber(users.suspended)} />
        </div>
        <DailyBarChart title="Signups per day" unit="signups" unitOne="signup" data={daily} valueKey="signups" />
      </section>

      <section className="admin-block">
        <h2 className="admin-block__title">Activity</h2>
        <div className="admin-stats">
          <StatTile label={`New posts · ${rangeLabel}`} value={formatNumber(newPosts)} hint="Listings and requirements" />
          <StatTile label={`Enquiries · ${rangeLabel}`} value={formatNumber(enquiries.total)} />
          <StatTile label="Enquiries read" value={formatPercent(enquiries.read, enquiries.total)} hint={`${formatNumber(enquiries.read)} of ${formatNumber(enquiries.total)}`} />
          <StatTile label="Boosted listings" value={formatNumber(posts.boosted)} hint="Active, shown as Sponsored" />
          <StatTile label="No enquiries in 30+ days" value={formatNumber(enquiries.stale_listings)} hint="Active listings, never enquired" />
        </div>
        <div className="admin-grid">
          <DailyBarChart title="Posts per day" unit="posts" unitOne="post" data={daily} valueKey="posts" />
          <DailyBarChart title="Enquiries per day" unit="enquiries" unitOne="enquiry" data={daily} valueKey="enquiries" />
        </div>
      </section>

      <section className="admin-block">
        <h2 className="admin-block__title">Content</h2>
        <MarketplaceTable rows={posts.marketplace} />
        <OtherDomainsTable capabilities={posts.capabilities} requirements={posts.requirements} />
      </section>

      <section className="admin-block">
        <h2 className="admin-block__title">Breakdowns</h2>
        <div className="admin-grid">
          <BreakdownBars title={`Enquiries by section · ${rangeLabel}`} items={enquiriesByDomain} emptyLabel="No enquiries in this range." />
          <TopListings items={enquiries.top_listings} />
          <BreakdownBars title="Top categories (active listings)" items={breakdowns.categories} />
          <BreakdownBars title="Top cities (users)" items={breakdowns.cities} />
          <BreakdownBars title="Interests picked at onboarding" items={interests} />
        </div>
      </section>

      <p className="admin-footnote">
        “Active” means the user logged in or had the app open in that window. Supabase only keeps each
        user’s latest activity, so past days’ active-user counts can’t be charted.
      </p>
    </>
  )
}

export default MetricsTab
