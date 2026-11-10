import { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { getListing, getListings } from '../api/listings'
import { formatListingPrice, formatLocation, formatRelativeDate } from '../../../lib/format'
import './SellDone.css'

function SellDone() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [listing, setListing] = useState(null)
  const [requirements, setRequirements] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    getListing(id)
      .then(data => {
        if (cancelled) return
        setListing(data)
        return getListings({ intent: 'REQUIREMENT', section: data.section, limit: 3 })
      })
      .then(reqs => { if (!cancelled && reqs) setRequirements(reqs) })
      .catch(err => console.error('Error loading listing:', err))
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [id])

  if (loading || !listing) {
    return <div className="sell-done" aria-hidden="true" />
  }

  return (
    <div className="sell-done">
      <div className="top c">
        <button type="button" className="ib f" aria-label="Close" onClick={() => navigate('/dashboard')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <div className="sell-done__title">Listing published</div>
        <span style={{ width: 44 }} />
      </div>

      <div className="sell-done__body">
        {location.state?.notice && <div className="banner">{location.state.notice}</div>}

        <div className="sell-done__hero">
          <span className="ico s sell-done__check">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
          <h1 className="h1" style={{ marginTop: 16 }}>Your listing is live</h1>
          <p className="p" style={{ marginTop: 6 }}>Buyers can now find it. You can edit it any time from My activity.</p>
        </div>

        <button type="button" className="card cp row sell-done__listing" onClick={() => navigate(`/marketplace/${listing.id}`)}>
          <span className="img sell-done__listing-thumb">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="3" y="4" width="18" height="16" rx="1.5" /><circle cx="8.5" cy="9.5" r="1.5" /><path d="M21 16l-5.5-5.5a1.5 1.5 0 0 0-2.12 0L5 19" /></svg>
          </span>
          <span className="grow" style={{ textAlign: 'left' }}>
            <span className="t" style={{ display: 'block' }}>{listing.title}</span>
            <span className="cap" style={{ display: 'block', marginTop: 2 }}>{formatListingPrice(listing)} · {formatLocation(listing)}</span>
          </span>
          <span className="tag tg">Live</span>
        </button>

        {requirements.length > 0 && (
          <>
            <div className="sh" style={{ marginTop: 26 }}>
              <h2 className="h2">Buyers looking for this</h2>
              <a className="link" href="#/marketplace" onClick={(e) => { e.preventDefault(); navigate(`/marketplace/requirements`) }}>See all</a>
            </div>
            <div className="col" style={{ gap: 12 }}>
              {requirements.map(req => (
                <div key={req.id} className="card cp">
                  <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
                    <div className="grow">
                      <p className="t">{req.title}</p>
                      <p className="cap" style={{ marginTop: 3 }}>{req.section !== 'PROPERTY' ? `Qty ${req.quantity} · ` : ''}{formatLocation(req)}</p>
                    </div>
                    <span className="tag">{formatRelativeDate(req.created_at)}</span>
                  </div>
                  <div className="row" style={{ marginTop: 14 }}>
                    <button type="button" className="btn btn--primary btn--sm" style={{ marginLeft: 'auto' }} onClick={() => navigate(`/marketplace/${req.id}`, { state: { openEnquiry: true } })}>
                      Enquire
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="sticky-bar">
        <button type="button" className="btn btn--ghost" style={{ width: 130 }} onClick={() => navigate('/marketplace/sell/new')}>
          Sell another
        </button>
        <button type="button" className="btn btn--primary grow" onClick={() => navigate('/dashboard')}>
          View my listings
        </button>
      </div>
    </div>
  )
}

export default SellDone
