import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getUserDetail, setUserActive } from '../../lib/api/admin'
import { SECTION_SHORT_LABELS, INTENT_LABELS } from '../../lib/constants'
import { StatTile } from './AdminCharts'
import {
  OTHER_DOMAINS, domainLabel, formatDate, formatLastActive, formatNumber, locationOf
} from './adminFormat'

function DetailRow({ label, children }) {
  return (
    <div className="admin-detail__row">
      <dt>{label}</dt>
      <dd>{children || '—'}</dd>
    </div>
  )
}

function UserDetail({ userId, onBack, onChanged }) {
  const { user: currentUser } = useAuth()
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setDetail(await getUserDetail(userId))
    } catch (err) {
      console.error('Error loading user:', err)
      setError('Failed to load this user.')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => { load() }, [load])

  const isSelf = currentUser?.id === userId
  const suspended = detail?.status === 'SUSPENDED'

  const toggleStatus = async () => {
    setActionError('')
    setSaving(true)
    try {
      const updated = await setUserActive(userId, suspended)
      setDetail(prev => ({ ...prev, status: updated.status }))
      onChanged?.(updated)
    } catch (err) {
      console.error('Error updating user status:', err)
      setActionError('Failed to update this account. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-detail">
      <button className="admin-link admin-detail__back" onClick={onBack}>← All users</button>

      {loading ? (
        <div className="admin__loading">Loading…</div>
      ) : error ? (
        <div className="banner">{error} <button className="admin-link" onClick={load}>Try again</button></div>
      ) : !detail ? (
        <div className="admin__empty">This user no longer exists.</div>
      ) : (
        <>
          <div className="admin-detail__head">
            <div className="admin-row__badges">
              <span className={`stamp ${suspended ? 'stamp--danger' : 'stamp--positive'}`}>
                {suspended ? 'Suspended' : 'Active'}
              </span>
              {detail.is_admin && <span className="stamp stamp--marketplace">Admin</span>}
            </div>
            <h2 className="admin-detail__name">{detail.company_name || detail.full_name || detail.email}</h2>
            {detail.full_name && detail.company_name && detail.full_name !== detail.company_name && (
              <p className="admin-row__meta">{detail.full_name}</p>
            )}
          </div>

          {actionError && <div className="banner">{actionError}</div>}

          <div className="admin-detail__actions">
            {isSelf ? (
              <p className="admin-row__meta">This is your own account.</p>
            ) : (
              <button
                className={`btn btn--sm ${suspended ? 'btn--primary' : 'btn--danger'}`}
                onClick={toggleStatus}
                disabled={saving}
              >
                {saving ? '…' : suspended ? 'Reactivate account' : 'Suspend account'}
              </button>
            )}
          </div>

          <div className="admin-stats">
            <StatTile label="Listings" value={formatNumber(detail.counts.listings)} hint={`${formatNumber(detail.counts.listings_active)} active`} />
            <StatTile label="Other posts" value={formatNumber(detail.counts.requirements)} hint="Requirements and job posts" />
            <StatTile label="Enquiries sent" value={formatNumber(detail.counts.enquiries_sent)} />
            <StatTile label="Enquiries received" value={formatNumber(detail.counts.enquiries_received)} hint={`${formatNumber(detail.counts.enquiries_unread)} unread`} />
          </div>

          <div className="admin-card">
            <h3 className="admin-card__title">Account</h3>
            <dl className="admin-detail__list">
              <DetailRow label="Email">{detail.email}</DetailRow>
              <DetailRow label="Phone">{detail.phone}</DetailRow>
              <DetailRow label="Location">{locationOf(detail)}</DetailRow>
              <DetailRow label="Website">{detail.website}</DetailRow>
              <DetailRow label="Joined">{formatDate(detail.created_at)}</DetailRow>
              <DetailRow label="Email confirmed">{detail.email_confirmed_at ? formatDate(detail.email_confirmed_at) : 'Not confirmed'}</DetailRow>
              <DetailRow label="Last login">{formatDate(detail.last_sign_in_at)}</DetailRow>
              <DetailRow label="Activity">{formatLastActive(detail.last_seen_at)}</DetailRow>
              <DetailRow label="Onboarding">{detail.onboarded_at ? `Seen ${formatDate(detail.onboarded_at)}` : 'Not started'}</DetailRow>
              <DetailRow label="Interests">{(detail.interests || []).map(domainLabel).join(', ')}</DetailRow>
            </dl>
            {detail.about && <p className="admin-detail__about">{detail.about}</p>}
          </div>

          <div className="admin-card">
            <h3 className="admin-card__title">Profiles enabled</h3>
            <ul className="admin-capabilities">
              {OTHER_DOMAINS.map(domain => {
                const state = detail.capabilities[domain.key]
                return (
                  <li key={domain.key}>
                    <span>{domain.providers}</span>
                    {state == null ? (
                      <span className="stamp stamp--muted">Not enabled</span>
                    ) : state ? (
                      <span className="stamp stamp--positive">Active</span>
                    ) : (
                      <span className="stamp stamp--danger">Deactivated</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="admin-card">
            <h3 className="admin-card__title">Recent marketplace listings</h3>
            {detail.recent_listings.length === 0 ? (
              <p className="admin-card__empty">No marketplace listings.</p>
            ) : (
              <ul className="admin-toplist">
                {detail.recent_listings.map(listing => (
                  <li key={listing.id}>
                    <Link to={`/marketplace/${listing.id}`} className="admin-toplist__title">{listing.title}</Link>
                    <span className="admin-toplist__meta">
                      {SECTION_SHORT_LABELS[listing.section]} · {INTENT_LABELS[listing.intent] || listing.intent} · {formatDate(listing.created_at)}
                      {listing.is_advertised && ' · Boosted'}
                    </span>
                    <span className={`stamp ${listing.status === 'ACTIVE' ? 'stamp--positive' : 'stamp--muted'}`}>
                      {listing.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default UserDetail
