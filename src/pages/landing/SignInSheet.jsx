import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import GoogleSignInButton from '../../components/GoogleSignInButton'
import { saveReturnPath, clearReturnPath } from '../../lib/authReturn'
import { Icon } from './LandingIcons'

const COPY = {
  start: { title: 'Let’s get started', hint: 'Choose how you want to sign in.' },
  more: { title: 'Sign in to see more', hint: 'See full details and contact the business.' },
  post: { title: 'Post your requirement', hint: 'Sign in to post it. It is quick.' }
}

// Sign-in popup for signed-out visitors. Reuses the app's Google sign-in and
// sends email sign-in to the existing /login screen. `returnTo` is where the
// visitor lands after signing in (the thing they tapped).
function SignInSheet({ variant, returnTo, onClose }) {
  const navigate = useNavigate()
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const [error, setError] = useState('')
  const copy = COPY[variant] || COPY.start

  useEffect(() => {
    if (returnTo) saveReturnPath(returnTo)
    else clearReturnPath()
  }, [returnTo])

  useEffect(() => {
    const opener = document.activeElement
    closeRef.current?.focus()

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        clearReturnPath()
        onClose()
        return
      }
      if (e.key !== 'Tab' || !dialogRef.current) return
      const focusable = dialogRef.current.querySelectorAll('button:not([disabled]), a[href]')
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [onClose])

  const handleClose = () => {
    clearReturnPath()
    onClose()
  }

  return (
    <>
      <div className="lp-veil" aria-hidden="true" onClick={handleClose} />
      <div className="lp-pop" role="dialog" aria-modal="true" aria-labelledby="lp-pop-title" ref={dialogRef}>
        <button type="button" className="lp-pop__close" onClick={handleClose} aria-label="Close" ref={closeRef}>
          <Icon name="x" />
        </button>
        <h2 id="lp-pop-title" className="lp-pop__title">{copy.title}</h2>
        <p className="lp-sub">{copy.hint}</p>
        {error && <div className="banner">{error}</div>}
        <div className="lp-stack">
          <GoogleSignInButton onError={setError} className="btn btn--block lp-cta lp-cta--plain" />
          <button type="button" className="lp-textlink lp-textlink--dark" onClick={() => navigate('/login')}>
            Sign in with email
          </button>
        </div>
        <p className="lp-fine">
          New here? Google sign in creates your account. By continuing you accept the{' '}
          <Link to="/terms" className="link">Terms of Use</Link> and{' '}
          <Link to="/privacy" className="link">Privacy Policy</Link>.
        </p>
      </div>
    </>
  )
}

export default SignInSheet
