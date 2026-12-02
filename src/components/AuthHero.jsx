const PILLS = [
  { label: 'Marketplace', color: '#7C8CFF' },
  { label: 'Services', color: '#2DD4BF' },
  { label: 'Jobs', color: '#FB923C' },
  { label: 'Job Work', color: '#B794F6' },
  { label: 'Movers', color: '#FBBF24' }
]

/**
 * Brand panel for the auth screens. On phones it is the dark header above the
 * login sheet; from 1100px it becomes the large rounded panel on the left.
 * `desktopOnly` hides it on phones/tablets (Register has no phone hero).
 */
function AuthHero({ title, subtitle, desktopOnly = false }) {
  return (
    <div className={`auth-hero${desktopOnly ? ' auth-hero--desktop-only' : ''}`}>
      <div className="row g8 auth-hero__brand">
        <span className="logo">D</span>
        <span className="auth-hero__wordmark">DID</span>
      </div>
      <div className="auth-hero__copy">
        <h1 className="auth-hero__title">{title}</h1>
        <p className="auth-hero__subtitle">{subtitle}</p>
        <div className="auth-hero__pills">
          {PILLS.map(pill => (
            <span key={pill.label} className="auth-hero__pill">
              <i style={{ background: pill.color }} />
              {pill.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Logo + wordmark shown above the form on tablet/desktop (hidden on phones). */
export function AuthBrand() {
  return (
    <div className="row g8 auth-brand">
      <span className="logo">D</span>
      <span className="auth-brand__wordmark">DID</span>
    </div>
  )
}

export default AuthHero
