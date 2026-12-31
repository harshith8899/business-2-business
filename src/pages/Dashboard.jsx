import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMyListings } from '../domains/marketplace/api/listings'
import { getMyServiceRequirements } from '../domains/services/api/serviceRequirements'
import { getMyServiceCapability } from '../domains/services/api/serviceCapabilities'
import { getMyJobWorkRequirements } from '../domains/jobwork/api/jobworkRequirements'
import { getMyJobWorkCapability } from '../domains/jobwork/api/jobworkCapabilities'
import { getMyJobPosts } from '../domains/jobs/api/jobPosts'
import { getMyJobSeekerProfile } from '../domains/jobs/api/jobSeekerProfiles'
import { getMyPackersMoversRequirements } from '../domains/packersmovers/api/packersMoversRequirements'
import { getMyPackersMoversCapability } from '../domains/packersmovers/api/packersMoversCapabilities'
import { getMyBusinessServiceRequirements } from '../domains/businessservices/api/businessServicesRequirements'
import { getMyBusinessServiceCapability } from '../domains/businessservices/api/businessServicesCapabilities'
import { getMyFundingRequirements } from '../domains/investors/api/fundingRequirements'
import { getMyInvestorCapability } from '../domains/investors/api/investorCapabilities'
import { getEnquiryCounts } from '../lib/api/enquiries'
import { getDomainActivity } from '../lib/api/activity'
import { DOMAINS, rankDomains } from '../lib/domains'
import { DASHBOARD_DOMAIN_CONFIG } from './dashboard/domainDashboardConfig'
import DomainSection from './dashboard/DomainSection'
import { SIDES, SIDE_TITLES, splitBySide } from './dashboard/dashboardSides'
import SavedListingsSection from './dashboard/SavedListingsSection'
import DashboardSkeleton from './dashboard/DashboardSkeleton'
import './Dashboard.css'

function Dashboard() {
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const [counts, setCounts] = useState({ sent: 0, received: 0, unread: 0 })
  const [domainData, setDomainData] = useState(null)
  const [domainOrder, setDomainOrder] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [advertiseError, setAdvertiseError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [
        listings,
        serviceRequirements,
        serviceCapability,
        jobworkRequirements,
        jobworkCapability,
        jobPosts,
        jobSeekerProfile,
        packersMoversRequirements,
        packersMoversCapability,
        businessServiceRequirements,
        businessServiceCapability,
        fundingRequirements,
        investorCapability,
        countsData,
        activity
      ] = await Promise.all([
        getMyListings(user.id),
        getMyServiceRequirements(user.id),
        getMyServiceCapability(user.id),
        getMyJobWorkRequirements(user.id),
        getMyJobWorkCapability(user.id),
        getMyJobPosts(user.id),
        getMyJobSeekerProfile(user.id),
        getMyPackersMoversRequirements(user.id),
        getMyPackersMoversCapability(user.id),
        getMyBusinessServiceRequirements(user.id),
        getMyBusinessServiceCapability(user.id),
        getMyFundingRequirements(user.id),
        getMyInvestorCapability(user.id),
        getEnquiryCounts(user.id),
        getDomainActivity(user.id)
      ])

      const data = {
        marketplace: { records: listings || [], capability: null },
        services: { records: serviceRequirements || [], capability: serviceCapability },
        jobwork: { records: jobworkRequirements || [], capability: jobworkCapability },
        jobs: { records: jobPosts || [], capability: jobSeekerProfile },
        packersmovers: { records: packersMoversRequirements || [], capability: packersMoversCapability },
        businessservices: { records: businessServiceRequirements || [], capability: businessServiceCapability },
        investors: { records: fundingRequirements || [], capability: investorCapability }
      }

      setDomainData(data)
      setCounts(countsData)

      const visibleKeys = Object.keys(data).filter(
        key => data[key].records.length > 0 || !!data[key].capability
      )
      const ranked = rankDomains(profile?.interests, activity)
        .map(d => d.key)
        .filter(key => visibleKeys.includes(key))
      setDomainOrder(ranked)
    } catch (err) {
      console.error('Error loading dashboard:', err)
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }, [user, profile])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const handleDeleteRecord = async (domainKey, record) => {
    const confirmed = window.confirm(`Delete "${record.title}"? This cannot be undone.`)
    if (!confirmed) return

    setDeleteError('')
    setDeletingId(record.id)
    try {
      await DASHBOARD_DOMAIN_CONFIG[domainKey].deleteRecord(record)
      await loadDashboard()
    } catch (err) {
      console.error('Error deleting record:', err)
      setDeleteError('Failed to delete. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }

  const handleToggleAdvertise = async (domainKey, record) => {
    setAdvertiseError('')
    try {
      await DASHBOARD_DOMAIN_CONFIG[domainKey].toggleAdvertise(record)
      await loadDashboard()
    } catch (err) {
      console.error('Error toggling advertise:', err)
      setAdvertiseError('Failed to update. Please try again.')
    }
  }

  const activeCount = domainData
    ? Object.values(domainData).reduce(
        (sum, { records }) => sum + records.filter(r => r.status === 'ACTIVE').length,
        0
      )
    : 0

  const sides = domainData ? splitBySide(domainData, domainOrder) : { offering: [], looking: [] }

  const topDomainKey = domainOrder[0] ?? 'marketplace'
  const topDomain = DOMAINS[topDomainKey]
  const topDomainConfig = DASHBOARD_DOMAIN_CONFIG[topDomainKey]

  return (
    <div className="dashboard">
      <div className="dashboard__container">
        <span className="eyebrow">Dashboard</span>
        <h1 className="dashboard__title">Your dashboard</h1>

        {error && <div className="banner">{error}</div>}
        {deleteError && <div className="banner">{deleteError}</div>}
        {advertiseError && <div className="banner">{advertiseError}</div>}

        {loading ? (
          <DashboardSkeleton />
        ) : (
          <>
            <div className="dashboard__stats">
              <div className="stat-card">
                <div className="stat-card__value mono">{activeCount}</div>
                <div className="stat-card__label">Active posts</div>
              </div>
              <div className="stat-card">
                <div className="stat-card__value mono">{counts.received}</div>
                <div className="stat-card__label">Enquiries received</div>
              </div>
              <div className="stat-card">
                <div className="stat-card__value mono">{counts.sent}</div>
                <div className="stat-card__label">Enquiries sent</div>
              </div>
              <div className="stat-card stat-card--accent">
                <div className="stat-card__value mono">{counts.unread}</div>
                <div className="stat-card__label">Unread</div>
              </div>
            </div>

            {domainOrder.length === 0 ? (
              <div className="dashboard__section">
                <div className="dashboard__empty">
                  <p>You haven't posted anything yet.</p>
                  <button className="btn btn--primary" onClick={() => navigate('/marketplace/sell/new')}>
                    Create your first listing
                  </button>
                </div>
              </div>
            ) : (
              // Both sides on one page, offering first; a side with nothing
              // in it is simply not shown, so nobody has to pick a view.
              SIDES.filter(side => sides[side].length > 0).map(side => (
                <section key={side} className="dashboard__side" aria-labelledby={`dashboard-side-${side}`}>
                  <h2 id={`dashboard-side-${side}`} className="dashboard__side-title">{SIDE_TITLES[side]}</h2>
                  {sides[side].map(({ domainKey, records, capability }) => (
                    <DomainSection
                      key={domainKey}
                      domainKey={domainKey}
                      side={side}
                      records={records}
                      capability={capability}
                      onDeleteRecord={record => handleDeleteRecord(domainKey, record)}
                      onToggleAdvertise={record => handleToggleAdvertise(domainKey, record)}
                      deletingId={deletingId}
                    />
                  ))}
                </section>
              ))
            )}

            <SavedListingsSection />

            <div className="dashboard__section">
              <h2 className="dashboard__section-title">Quick actions</h2>
              <div className="dashboard__actions">
                <button className="action-card" onClick={() => navigate(topDomainConfig.newRecordPath)}>
                  <span>Post a {topDomainConfig.recordNounSingular}</span>
                </button>
                <button className="action-card" onClick={() => navigate('/enquiries')}>
                  <span>View enquiries</span>
                </button>
                <button className="action-card" onClick={() => navigate(topDomain.to)}>
                  <span>Browse {topDomain.label}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default Dashboard
