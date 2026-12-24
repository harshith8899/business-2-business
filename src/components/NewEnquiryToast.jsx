import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEnquiryNotifications } from '../context/EnquiryNotificationsContext'
import './NewEnquiryToast.css'

export const TOAST_VISIBLE_MS = 8000
const PREVIEW_CHARS = 90

function preview(message = '') {
  const text = message.trim().replace(/\s+/g, ' ')
  return text.length > PREVIEW_CHARS ? `${text.slice(0, PREVIEW_CHARS).trimEnd()}…` : text
}

/**
 * "New enquiry" toast for an enquiry that arrives while the app is open.
 * Tapping it opens the enquiry; it hides itself after a few seconds.
 */
function NewEnquiryToast() {
  const { latest, dismissLatest } = useEnquiryNotifications()
  const navigate = useNavigate()

  useEffect(() => {
    if (!latest) return
    const timer = setTimeout(dismissLatest, TOAST_VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [latest, dismissLatest])

  if (!latest) return null

  const open = () => {
    dismissLatest()
    navigate(`/enquiries/${latest.id}`, { state: { openReceived: true } })
  }

  return (
    <div className="enquiry-toast" role="status" aria-live="polite">
      <button type="button" className="enquiry-toast__body" onClick={open}>
        <span className="enquiry-toast__title">New enquiry</span>
        {latest.message && <span className="enquiry-toast__text">{preview(latest.message)}</span>}
        <span className="enquiry-toast__action">View</span>
      </button>
      <button type="button" className="enquiry-toast__close" aria-label="Dismiss" onClick={dismissLatest}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}

export default NewEnquiryToast
