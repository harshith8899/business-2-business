import { DOMAIN_LIST } from '../lib/domains'
import './InterestPicker.css'

// Browse-hub-only domains aren't part of interests (profiles.interests is a fixed enum).
export const INTEREST_DOMAINS = DOMAIN_LIST.filter(domain => domain.homeVisible !== false)

/**
 * Multi-select domain tile grid for profiles.interests. Shared by the
 * one-time OnboardingModal and Profile's "Your interests" editor, so the
 * signal can be revisited after onboarding.
 */
function InterestPicker({ selected, onToggle, disabled }) {
  return (
    <div className="interest-picker">
      {INTEREST_DOMAINS.map(domain => (
        <button
          key={domain.key}
          type="button"
          className={`interest-picker__tile interest-picker__tile--${domain.accent} ${selected.includes(domain.key) ? 'interest-picker__tile--selected' : ''}`}
          onClick={() => onToggle(domain.key)}
          aria-pressed={selected.includes(domain.key)}
          disabled={disabled}
        >
          <span className="interest-picker__tile-icon">{domain.icon}</span>
          <span className="interest-picker__tile-label">{domain.label}</span>
        </button>
      ))}
    </div>
  )
}

export default InterestPicker
