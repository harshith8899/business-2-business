import { useNavigate } from 'react-router-dom'
import { DOMAINS } from '../../lib/domains'
import { DASHBOARD_DOMAIN_CONFIG } from './domainDashboardConfig'
import { postActionFor } from './dashboardSides'

/**
 * One "my activity" card for a single domain on one side of Dashboard
 * ("offering" or "looking" — see dashboardSides.js). Only rendered when the
 * user has something in that domain on that side, so what shows is driven
 * by what the user has done, not a fixed set of sections. The side decides
 * which form "+ Post new" opens, so the user never picks an intent.
 */
function DomainSection({ domainKey, side, records, capability, onDeleteRecord, onToggleAdvertise, deletingId }) {
  const navigate = useNavigate()
  const domain = DOMAINS[domainKey]
  const config = DASHBOARD_DOMAIN_CONFIG[domainKey]
  const postAction = postActionFor(domainKey, side)

  return (
    <div className="dashboard__section">
      <div className="dashboard__section-header">
        <h3 className="dashboard__section-title">
          <span className={`stamp stamp--${domain.accent}`}>{domain.code}</span> {domain.label}
        </h3>
        {postAction && (
          <button
            className="btn btn--sm btn--primary"
            onClick={() => navigate(postAction.path)}
            aria-label={`Post a new ${domain.label} ${postAction.noun}`}
          >
            + Post new
          </button>
        )}
      </div>

      {postAction?.secondaryAction && (
        <button className="dashboard__secondary-link" onClick={() => navigate(postAction.secondaryAction.path)}>
          {postAction.secondaryAction.label}
        </button>
      )}

      {config.capability && capability && (
        <button className="capability-row" onClick={() => navigate(config.capability.editPath)}>
          <span>{config.capability.label}</span>
          <span className={`stamp ${capability.is_active ? 'stamp--positive' : 'stamp--muted'}`}>
            {capability.is_active ? 'Active' : 'Paused'}
          </span>
        </button>
      )}

      {records.length === 0 ? (
        !capability && (
          <div className="dashboard__empty">
            <p>You haven't posted a {config.recordNounSingular} yet.</p>
          </div>
        )
      ) : (
        <div className="dashboard__listings">
          {records.map(record => {
            const isDeleting = deletingId === record.id
            return (
              <div key={record.id} className="listing-row">
                <div className="listing-row__main" onClick={() => navigate(config.viewRecordPath(record.id))}>
                  <div className="listing-row__badges">
                    {config.recordBadge && <span className="stamp stamp--ink">{config.recordBadge(record)}</span>}
                    <span className={`stamp ${record.status === 'ACTIVE' ? 'stamp--positive' : 'stamp--muted'}`}>
                      {record.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <h3 className="listing-row__title">{record.title}</h3>
                  <p className="listing-row__meta mono">{config.recordMeta(record)}</p>
                </div>
                <div className="listing-row__actions">
                  {config.canAdvertise?.(record) && (
                    <button
                      className="btn btn--ghost btn--sm"
                      onClick={() => onToggleAdvertise(record)}
                      disabled={isDeleting}
                    >
                      {record.is_advertised ? 'Un-boost' : 'Boost this post'}
                    </button>
                  )}
                  <button
                    className="btn btn--ghost btn--sm"
                    onClick={() => navigate(config.editRecordPath(record.id))}
                    disabled={isDeleting}
                  >
                    Edit
                  </button>
                </div>
                <div className="listing-row__danger-zone">
                  <button className="btn btn--danger btn--sm" onClick={() => onDeleteRecord(record)} disabled={isDeleting}>
                    {isDeleting ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default DomainSection
