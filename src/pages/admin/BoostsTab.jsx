import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getBoostedListings, removeListingBoost } from '../../lib/api/admin'
import { SECTION_SHORT_LABELS, INTENT_LABELS } from '../../lib/constants'
import { formatDate, locationOf } from './adminFormat'

function BoostsTab() {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [pendingId, setPendingId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setListings(await getBoostedListings())
    } catch (err) {
      console.error('Error loading boosted listings:', err)
      setError('Failed to load boosted listings.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleRemove = async id => {
    setActionError('')
    setPendingId(id)
    try {
      await removeListingBoost(id)
      setListings(prev => prev.filter(l => l.id !== id))
    } catch (err) {
      console.error('Error removing boost:', err)
      setActionError('Failed to remove boost. Please try again.')
    } finally {
      setPendingId(null)
    }
  }

  return (
    <section className="admin__section">
      <h2 className="admin__section-title">Boosted listings</h2>
      <p className="admin__section-description">
        Active for-sale listings here appear in Home’s Sponsored section. Removing a boost takes the listing
        out of Sponsored; the owner can boost it again from their dashboard.
      </p>

      {error && <div className="banner">{error} <button className="admin-link" onClick={load}>Try again</button></div>}
      {actionError && <div className="banner">{actionError}</div>}

      {loading ? (
        <div className="admin__loading">Loading…</div>
      ) : !error && listings.length === 0 ? (
        <div className="admin__empty">No listings are boosted right now.</div>
      ) : (
        <div className="admin__rows">
          {listings.map(listing => {
            const visible = listing.status === 'ACTIVE' && listing.intent === 'SELL'
            return (
              <div key={listing.id} className="admin-row">
                <div className="admin-row__main">
                  <div className="admin-row__badges">
                    <span className={`stamp ${visible ? 'stamp--positive' : 'stamp--muted'}`}>
                      {visible ? 'Showing in Sponsored' : 'Not showing'}
                    </span>
                    <span className="stamp stamp--marketplace">{SECTION_SHORT_LABELS[listing.section]}</span>
                  </div>
                  <h3 className="admin-row__title">{listing.title}</h3>
                  <p className="admin-row__meta mono">
                    {[listing.profiles?.company_name || 'Unknown business', locationOf(listing)].filter(Boolean).join(' · ')}
                  </p>
                  <p className="admin-row__meta">
                    {INTENT_LABELS[listing.intent] || listing.intent} · Boosted {formatDate(listing.advertised_at)}
                    {listing.status !== 'ACTIVE' && ' · Listing inactive'}
                  </p>
                </div>
                <div className="admin-row__actions">
                  <Link to={`/marketplace/${listing.id}`} className="btn btn--sm btn--ghost">Open</Link>
                  <button
                    className="btn btn--sm btn--danger"
                    disabled={pendingId === listing.id}
                    onClick={() => handleRemove(listing.id)}
                  >
                    {pendingId === listing.id ? '…' : 'Remove boost'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default BoostsTab
