import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import useDebouncedValue from './useDebouncedValue'

const LIMIT = 100

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' }
]

/** One searchable, status-filterable moderation list (listings, providers, requirements…). */
function ModerationSection({ section }) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [pendingId, setPendingId] = useState(null)
  const debouncedSearch = useDebouncedValue(search)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    section.getAll({ search: debouncedSearch, status, limit: LIMIT })
      .then(data => { if (!cancelled) setRows(data || []) })
      .catch(err => {
        if (cancelled) return
        console.error(`Error loading ${section.id}:`, err)
        setError(`Failed to load ${section.title.toLowerCase()}.`)
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [section, debouncedSearch, status])

  const handleToggle = async row => {
    const id = row[section.idField]
    setActionError('')
    setPendingId(id)
    try {
      const updated = await section.setActive(id, !section.isActive(row))
      setRows(prev => prev.map(r => (r[section.idField] === id ? { ...r, ...updated } : r)))
    } catch (err) {
      console.error('Error updating status:', err)
      setActionError('Failed to update status. Please try again.')
    } finally {
      setPendingId(null)
    }
  }

  const filtered = debouncedSearch.trim() || status !== 'all'

  return (
    <section className="admin__section">
      <h2 className="admin__section-title">{section.title}</h2>
      <p className="admin__section-description">{section.description}</p>

      <div className="admin-filters">
        <input
          type="search"
          className="admin-filters__search"
          placeholder={section.searchPlaceholder}
          aria-label={`Search ${section.title.toLowerCase()}`}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="seg admin-filters__seg" role="group" aria-label={`${section.title} status`}>
          {STATUS_FILTERS.map(option => (
            <button
              key={option.value}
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
      {actionError && <div className="banner">{actionError}</div>}

      {loading ? (
        <div className="admin__loading">Loading…</div>
      ) : rows.length === 0 ? (
        <div className="admin__empty">{filtered ? 'Nothing matches these filters.' : section.emptyLabel}</div>
      ) : (
        <>
          {rows.length >= LIMIT && (
            <p className="admin__count">Showing the newest {LIMIT}. Search to narrow down.</p>
          )}
          <div className="admin__rows">
            {rows.map(row => {
              const id = row[section.idField]
              const active = section.isActive(row)
              const isPending = pendingId === id

              return (
                <div key={id} className="admin-row">
                  <div className="admin-row__main">
                    <div className="admin-row__badges">
                      <span className={`stamp ${active ? 'stamp--positive' : 'stamp--muted'}`}>
                        {active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <h3 className="admin-row__title">{section.getRowTitle(row)}</h3>
                    <p className="admin-row__meta mono">{section.getRowMeta(row)}</p>
                  </div>
                  <div className="admin-row__actions">
                    {section.getRowLink && (
                      <Link to={section.getRowLink(row)} className="btn btn--sm btn--ghost">Open</Link>
                    )}
                    <button
                      className={`btn btn--sm ${active ? 'btn--danger' : 'btn--primary'}`}
                      disabled={isPending}
                      onClick={() => handleToggle(row)}
                    >
                      {isPending ? '…' : active ? 'Deactivate' : 'Reactivate'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}

export default ModerationSection
