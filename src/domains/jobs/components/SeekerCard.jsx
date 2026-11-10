import { formatLocation, getInitials } from '../../../lib/format'
import '../../../components/ProviderCard.css'

/**
 * Inner card content for a job seeker profile — avatar, headline, experience,
 * location, category chips, and an inline Enquire action. Reuses
 * ProviderCard's layout/CSS since the shape is the same, but reads from
 * job_seeker_profiles fields (headline, experience_years) rather than a
 * capability profile's title.
 */
function SeekerCard({ seeker, onEnquire }) {
  const categories = (seeker.job_seeker_categories || [])
    .map(c => c.machine_categories?.name)
    .filter(Boolean)

  return (
    <div className="provider-card__content">
      <div className="provider-card__row">
        <span className="provider-card__avatar">{getInitials(seeker.headline)}</span>
        <div className="provider-card__heading">
          <h3 className="provider-card__title">{seeker.headline}</h3>
          <p className="provider-card__location">
            {formatLocation(seeker)}
            {seeker.experience_years > 0 && ` · ${seeker.experience_years} yr${seeker.experience_years === 1 ? '' : 's'} experience`}
          </p>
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

export default SeekerCard
