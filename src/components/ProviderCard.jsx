import { formatLocation, getInitials } from '../lib/format'
import './ProviderCard.css'

/**
 * Inner card content for a capability profile (service provider / job-work
 * vendor) — avatar, title, location, category chips, and an inline Enquire
 * action. No price/image. Kept copy-free (no domain-specific wording) so
 * Job Work's vendor browsing can reuse it as-is.
 */
function ProviderCard({ provider, onEnquire }) {
  // Business Services / Investors providers carry a plain service_types / sectors list instead of machine categories.
  const categories = provider.service_types || provider.sectors || (provider.service_capability_categories || provider.jobwork_capability_categories || provider.packers_movers_capability_categories || [])
    .map(c => c.machine_categories?.name)
    .filter(Boolean)

  return (
    <div className="provider-card__content">
      <div className="provider-card__row">
        <span className="provider-card__avatar">{getInitials(provider.title)}</span>
        <div className="provider-card__heading">
          <h3 className="provider-card__title">{provider.title}</h3>
          <p className="provider-card__location">{formatLocation(provider)}</p>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="provider-card__tags">
          {categories.slice(0, 3).map(name => (
            <span key={name} className="provider-card__tag">{name}</span>
          ))}
          {categories.length > 3 && <span className="provider-card__tag">+{categories.length - 3}</span>}
        </div>
      )}

      {onEnquire && (
        <>
          <hr className="provider-card__divider" />
          <div className="provider-card__footer">
            <button
              type="button"
              className="btn btn--sm btn--primary"
              onClick={(e) => { e.stopPropagation(); onEnquire() }}
            >
              Enquire
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default ProviderCard
