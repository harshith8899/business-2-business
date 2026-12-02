import { useEffect, useRef } from 'react'
import { LegalSections } from './LegalPage'
import { LEGAL_DOCS, LEGAL_UPDATED } from '../lib/legalContent'
import './LegalPage.css'
import './LegalDialog.css'

/**
 * Terms of Use / Privacy Policy shown in place over the current screen (with a
 * blurred backdrop) instead of navigating away, so a half-filled form keeps
 * its state. `doc` is 'terms' | 'privacy'; null renders nothing.
 */
function LegalDialog({ doc, onClose }) {
  const closeRef = useRef(null)
  const content = doc ? LEGAL_DOCS[doc] : null

  useEffect(() => {
    if (!content) return undefined
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [content, onClose])

  if (!content) return null

  return (
    <div className="legal-dialog__backdrop" onClick={onClose}>
      <div
        className="legal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-dialog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="legal-dialog__head">
          <div>
            <h2 id="legal-dialog-title" className="legal-dialog__title">{content.title}</h2>
            <p className="legal-page__updated">Last updated {LEGAL_UPDATED}</p>
          </div>
          <button ref={closeRef} type="button" className="ib legal-dialog__close" aria-label="Close" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="legal-dialog__body">
          <LegalSections sections={content.sections} />
        </div>

        <div className="legal-dialog__foot">
          <button type="button" className="btn btn--primary btn--block" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  )
}

export default LegalDialog
