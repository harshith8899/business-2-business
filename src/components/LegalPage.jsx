import { useNavigate } from 'react-router-dom'
import './LegalPage.css'

/**
 * Shared layout for Terms of Use / Privacy Policy — reachable without being
 * signed in (linked from Register), so it renders its own back button rather
 * than relying on the authenticated-only TopBar/Layout shell.
 */
function LegalPage({ title, updated, sections }) {
  const navigate = useNavigate()

  return (
    <div className="legal-page">
      <div className="top">
        <button type="button" className="ib" aria-label="Back" onClick={() => navigate(-1)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
      </div>

      <div className="legal-page__body">
        <h1 className="legal-page__title">{title}</h1>
        <p className="legal-page__updated">Last updated {updated}</p>

        <LegalSections sections={sections} />
      </div>
    </div>
  )
}

/** Section list shared by the full page and LegalDialog. */
export function LegalSections({ sections }) {
  return sections.map(section => (
    <section key={section.heading} className="legal-page__section">
      <h2 className="legal-page__heading">{section.heading}</h2>
      {section.body.map((paragraph, i) => (
        <p key={i} className="legal-page__text">{paragraph}</p>
      ))}
    </section>
  ))
}

export default LegalPage
