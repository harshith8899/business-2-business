import { useEffect, useState } from 'react'
import { searchUsers } from '../../lib/api/admin'
import useDebouncedValue from './useDebouncedValue'
import { formatDate, formatLastActive, formatNumber, locationOf } from './adminFormat'
import UserDetail from './UserDetail'

const PAGE_SIZE = 50

const STATUS_FILTERS = [
  { value: null, label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'SUSPENDED', label: 'Suspended' }
]

function UserRow({ user, onOpen }) {
  const name = user.company_name || user.full_name || user.email || 'Unnamed account'
  const location = locationOf(user)

  return (
    <button className="admin-row admin-row--button" onClick={() => onOpen(user.id)}>
      <div className="admin-row__badges">
        {user.status === 'SUSPENDED' && <span className="stamp stamp--danger">Suspended</span>}
        {user.is_admin && <span className="stamp stamp--marketplace">Admin</span>}
        {!user.email_confirmed_at && <span className="stamp stamp--muted">Email not confirmed</span>}
      </div>
      <h3 className="admin-row__title">{name}</h3>
      <p className="admin-row__meta mono">
        {[user.email, location].filter(Boolean).join(' · ')}
      </p>
      <p className="admin-row__meta">
        Joined {formatDate(user.created_at)} · {formatLastActive(user.last_seen_at)}
      </p>
    </button>
  )
}

function UsersTab({ openUserId, onOpenUser, onCloseUser }) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(null)
  const [users, setUsers] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const debouncedSearch = useDebouncedValue(search)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    searchUsers({ search: debouncedSearch, status, limit: PAGE_SIZE })
      .then(result => {
        if (cancelled) return
        setUsers(result.users)
        setTotal(result.total)
      })
      .catch(err => {
        if (cancelled) return
        console.error('Error searching users:', err)
        setError('Failed to load users.')
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [debouncedSearch, status])

  const loadMore = async () => {
    setLoadingMore(true)
    try {
      const result = await searchUsers({ search: debouncedSearch, status, limit: PAGE_SIZE, offset: users.length })
      setUsers(prev => [...prev, ...result.users])
    } catch (err) {
      console.error('Error loading more users:', err)
      setError('Failed to load more users.')
    } finally {
      setLoadingMore(false)
    }
  }

  const handleUserChanged = updated => {
    setUsers(prev => prev.map(u => (u.id === updated.id ? { ...u, status: updated.status } : u)))
  }

  if (openUserId) {
    return <UserDetail userId={openUserId} onBack={onCloseUser} onChanged={handleUserChanged} />
  }

  return (
    <div>
      <div className="admin-filters">
        <input
          type="search"
          className="admin-filters__search"
          placeholder="Search email, name, company, city or phone"
          aria-label="Search users"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="seg admin-filters__seg" role="group" aria-label="Account status">
          {STATUS_FILTERS.map(option => (
            <button
              key={option.label}
              className={`seg__item ${status === option.value ? 'seg__item--on' : ''}`}
              aria-pressed={status === option.value}
              onClick={() => setStatus(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="banner">{error}</div>}

      {loading ? (
        <div className="admin__loading">Loading…</div>
      ) : users.length === 0 ? (
        <div className="admin__empty">{debouncedSearch ? 'No users match your search.' : 'No users yet.'}</div>
      ) : (
        <>
          <p className="admin__count">{formatNumber(total)} {total === 1 ? 'user' : 'users'}</p>
          <div className="admin__rows">
            {users.map(user => <UserRow key={user.id} user={user} onOpen={onOpenUser} />)}
          </div>
          {users.length < total && (
            <button className="btn btn--sm btn--ghost btn--block admin__more" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? 'Loading…' : 'Load more'}
            </button>
          )}
        </>
      )}
    </div>
  )
}

export default UsersTab
