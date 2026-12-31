import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getServiceRequirements } from '../../domains/services/api/serviceRequirements'
import { getJobWorkRequirements } from '../../domains/jobwork/api/jobworkRequirements'
import { getJobPosts } from '../../domains/jobs/api/jobPosts'
import { getPackersMoversRequirements } from '../../domains/packersmovers/api/packersMoversRequirements'
import { getBusinessServiceRequirements } from '../../domains/businessservices/api/businessServicesRequirements'
import { getFundingRequirements } from '../../domains/investors/api/fundingRequirements'
import { DOMAINS } from '../../lib/domains'
import { formatRelativeDate } from '../../lib/format'
import { DASHBOARD_DOMAIN_CONFIG } from '../dashboard/domainDashboardConfig'

// Latest public posts per non-marketplace domain. Marketplace is left out on
// purpose: Home already has Featured + "Buyers are looking for" for it.
// Detail paths and meta lines come from DASHBOARD_DOMAIN_CONFIG so they stay
// in sync with how each domain describes its records elsewhere.
const FOR_YOU_SOURCES = {
  services: { fetch: getServiceRequirements, listPath: '/services/requirements' },
  jobwork: { fetch: getJobWorkRequirements, listPath: '/job-work/requirements' },
  jobs: { fetch: getJobPosts, listPath: '/jobs' },
  packersmovers: { fetch: getPackersMoversRequirements, listPath: '/packers-movers/requirements' },
  businessservices: { fetch: getBusinessServiceRequirements, listPath: '/business-services/requirements' },
  investors: { fetch: getFundingRequirements, listPath: '/investors/requirements' }
}

/**
 * Picks the domain Home's "For you" row should feature: the highest-ranked
 * (see rankDomains) non-marketplace domain the user has actually signalled —
 * via recent activity or a declared interest. Returns null when there's no
 * signal, so users who skipped onboarding and haven't posted see no row
 * rather than an arbitrary default.
 */
export function pickForYouDomain(rankedDomains, interests = [], activity = {}) {
  const domain = rankedDomains.find(
    d => FOR_YOU_SOURCES[d.key] && (activity[d.key] || interests.includes(d.key))
  )
  return domain?.key ?? null
}

/**
 * Home's personalised row: the 3 newest posts (not the user's own) in the
 * picked domain. Hidden while loading, on error, and when empty — same as
 * Home's other feed rows.
 */
function HomeForYou({ domainKey, userId }) {
  const navigate = useNavigate()
  const [records, setRecords] = useState([])

  useEffect(() => {
    setRecords([])
    const source = FOR_YOU_SOURCES[domainKey]
    if (!source) return

    let cancelled = false

    source.fetch({ excludeProfileId: userId, limit: 3 })
      .then(data => { if (!cancelled) setRecords(data || []) })
      .catch(err => console.error('Error loading For you feed:', err))

    return () => { cancelled = true }
  }, [domainKey, userId])

  if (records.length === 0) return null

  const domain = DOMAINS[domainKey]
  const { viewRecordPath, recordMeta } = DASHBOARD_DOMAIN_CONFIG[domainKey]
  const { listPath } = FOR_YOU_SOURCES[domainKey]

  return (
    <section className="home__section home__for-you">
      <div className="sh">
        <div>
          <h2 className="h2">For you</h2>
          <span className="cap home__for-you-sub">Latest in {domain.label}</span>
        </div>
        <a className="link" href={`#${listPath}`} onClick={(e) => { e.preventDefault(); navigate(listPath) }}>See all</a>
      </div>
      <div className="card home__requirements">
        {records.map(record => (
          <button key={record.id} type="button" className="home__requirement-row" onClick={() => navigate(viewRecordPath(record.id))}>
            <span className="grow">
              <span className="t">{record.title}</span>
              <span className="cap home__requirement-meta">{recordMeta(record)}</span>
            </span>
            <span className="tag">{formatRelativeDate(record.created_at)}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

export default HomeForYou
