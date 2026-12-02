import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getNeedsAttention } from '../../lib/api/adminMetrics'
import { setListingActive } from '../../lib/api/admin'
import { SECTION_SHORT_LABELS } from '../../lib/constants'
import { formatDate, formatNumber, locationOf } from './adminFormat'

const LISTING_QUEUES = [
  {
    key: 'new_listings',
    title: 'New in the last 24 hours',
    description: 'Fresh marketplace listings to spot-check.',
    emptyLabel: 'No new listings in the last 24 hours.'
  },
  {
    key: 'listings_without_images',
    title: 'For-sale listings without photos',
    description: 'Active listings that buyers will likely skip.',
    emptyLabel: 'Every active for-sale listing has a photo.'
  },
  {
    key: 'thin_descriptions',
    title: 'Very short or missing descriptions',
    description: 'Active listings with under 40 characters of description.',
    emptyLabel: 'No thin descriptions right now.'
  }
]

function QueueHeader({ title, description, count, shown }) {
  return (
    <>
      <h2 className="admin__section-title">
        {title} <span className="admin__section-count num">{formatNumber(count)}</span>
      </h2>
      <p className="admin__section-description">
        {description}
        {count > shown && ` Showing the newest ${shown}.`}
      </p>
    </>
  )
}

function ListingQueue({ queue, data, pendingId, onToggle }) {
  const { count, items } = data

  return (
    <section className="admin__section">
      <QueueHeader title={queue.title} description={queue.description} count={count} shown={items.length} />
      {items.length === 0 ? (
        <div className="admin__empty">{queue.emptyLabel}</div>
      ) : (
        <div className="admin__rows">
          {items.map(item => {
            const active = item.status === 'ACTIVE'
            return (
              <div key={item.id} className="admin-row">
                <div className="admin-row__main">
                  <div className="admin-row__badges">
                    <span className={`stamp ${active ? 'stamp--positive' : 'stamp--muted'}`}>{active ? 'Active' : 'Inactive'}</span>
                    <span className="stamp stamp--marketplace">{SECTION_SHORT_LABELS[item.section]}</span>
                  </div>
                  <h3 className="admin-row__title">{item.title}</h3>
                  <p className="admin-row__meta mono">
                    {[item.company_name || 'Unknown business', locationOf(item), formatDate(item.created_at)].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <div className="admin-row__actions">
                  <Link to={`/marketplace/${item.id}`} className="btn btn--sm btn--ghost">Open</Link>
                  <button
                    className={`btn btn--sm ${active ? 'btn--danger' : 'btn--primary'}`}
                    disabled={pendingId === item.id}
                    onClick={() => onToggle(item)}
                  >
                    {pendingId === item.id ? '…' : active ? 'Deactivate' : 'Reactivate'}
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

function UsersNotStarted({ data, onOpenUser }) {
  const { count, items } = data

  return (
    <section className="admin__section">
      <QueueHeader
        title="Signed up but never got started"
        description="Accounts over a day old that never reached onboarding — often an unconfirmed email."
        count={count}
        shown={items.length}
      />
      {items.length === 0 ? (
        <div className="admin__empty">Everyone who signed up has got started.</div>
      ) : (
        <div className="admin__rows">
          {items.map(user => (
            <button key={user.id} className="admin-row admin-row--button" onClick={() => onOpenUser(user.id)}>
              <div className="admin-row__badges">
                {!user.email_confirmed_at && <span className="stamp stamp--muted">Email not confirmed</span>}
                {user.status === 'SUSPENDED' && <span className="stamp stamp--danger">Suspended</span>}
              </div>
              <h3 className="admin-row__title">{user.company_name || user.email}</h3>
              <p className="admin-row__meta mono">{user.email} · Joined {formatDate(user.created_at)}</p>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

function AttentionTab({ onOpenUser }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [pendingId, setPendingId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await getNeedsAttention())
    } catch (err) {
      console.error('Error loading review queues:', err)
      setError('Failed to load review queues.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleToggle = async item => {
    setActionError('')
    setPendingId(item.id)
    try {
      const updated = await setListingActive(item.id, item.status !== 'ACTIVE')
      // A listing can sit in several queues — update it everywhere.
      setData(prev => Object.fromEntries(Object.entries(prev).map(([key, queue]) => [
        key,
        { ...queue, items: queue.items.map(i => (i.id === item.id ? { ...i, status: updated.status } : i)) }
      ])))
    } catch (err) {
      console.error('Error updating listing:', err)
      setActionError('Failed to update listing. Please try again.')
    } finally {
      setPendingId(null)
    }
  }

  if (loading) return <div className="admin__loading">Loading…</div>
  if (error) return <div className="banner">{error} <button className="admin-link" onClick={load}>Try again</button></div>

  return (
    <div>
      {actionError && <div className="banner">{actionError}</div>}
      {LISTING_QUEUES.map(queue => (
        <ListingQueue key={queue.key} queue={queue} data={data[queue.key]} pendingId={pendingId} onToggle={handleToggle} />
      ))}
      <UsersNotStarted data={data.users_not_started} onOpenUser={onOpenUser} />
    </div>
  )
}

export default AttentionTab
