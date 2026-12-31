import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthHero, { AuthBrand } from '../components/AuthHero'
import './Login.css'

const MIN_PASSWORD_LENGTH = 8

function validateEmail(value) {
  if (!value.trim()) return 'Enter your email address.'
  if (!/\S+@\S+\.\S+/.test(value)) return 'Enter a valid email address.'
  return ''
}

function validateCode(value) {
  if (!value) return 'Enter the code from the email.'
  if (!/^\d{6,10}$/.test(value)) return 'Enter the code exactly as shown in the email.'
  return ''
}

function validatePassword(value) {
  if (!value) return 'Enter a new password.'
  if (value.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  return ''
}

function validateConfirm(value, password) {
  if (!value) return 'Re-enter your new password.'
  if (value !== password) return 'Passwords do not match.'
  return ''
}

// Two steps on one screen: (1) email → Supabase emails a one-time code,
// (2) code + new password → verify code, then set the password.
function ForgotPassword() {
  const location = useLocation()
  const navigate = useNavigate()
  const { requestPasswordReset, verifyPasswordResetCode, setNewPassword } = useAuth()

  const [step, setStep] = useState('email')
  const [email, setEmail] = useState(location.state?.email || '')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  // Once the code is verified it's consumed; if setting the password then
  // fails, retry only the password update with the session we already have.
  const [codeVerified, setCodeVerified] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)

  const handleSendCode = async (e) => {
    e.preventDefault()
    setError('')
    const emailError = validateEmail(email)
    setFieldErrors({ email: emailError })
    if (emailError) return

    setLoading(true)
    try {
      await requestPasswordReset(email.trim())
      setStep('reset')
      setNotice('')
    } catch (err) {
      setError(err.message || 'Could not send the code. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setError('')
    setNotice('')
    setResending(true)
    try {
      await requestPasswordReset(email.trim())
      setCode('')
      setNotice('A new code is on its way. Use the latest one.')
    } catch (err) {
      setError(err.message || 'Could not resend the code. Please try again.')
    } finally {
      setResending(false)
    }
  }

  const handleReset = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    const errors = {
      code: codeVerified ? '' : validateCode(code),
      password: validatePassword(password),
      confirmPassword: validateConfirm(confirmPassword, password)
    }
    setFieldErrors(errors)
    if (Object.values(errors).some(Boolean)) return

    setLoading(true)
    try {
      if (!codeVerified) {
        await verifyPasswordResetCode(email.trim(), code)
        setCodeVerified(true)
      }
      await setNewPassword(password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.code === 'otp_expired'
        ? 'That code is wrong or has expired. Check your latest email or resend the code.'
        : (err.message || 'Could not reset your password. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  const goBack = () => {
    if (step === 'reset' && !codeVerified) {
      setStep('email')
      setError('')
      setNotice('')
      setFieldErrors({})
      return
    }
    navigate('/login')
  }

  return (
    <div className="auth-page">
      <AuthHero
        desktopOnly
        title="One account to buy, sell & get work done."
        subtitle="Machinery, repair services, jobs, job work and movers, built for businesses like yours."
      />

      <div className="auth-main">
      <AuthBrand />
      <div className="auth-main__inner">
      <div className="top">
        <button type="button" className="ib" aria-label="Back" onClick={goBack}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
      </div>

      <div className="auth-register__body">
        {step === 'email' ? (
          <>
            <h1 className="auth-sheet__title" style={{ fontSize: 26 }}>Reset your password</h1>
            <p className="p" style={{ marginTop: 8 }}>Enter the email you sign in with. We&apos;ll send you a code to set a new password.</p>

            <form onSubmit={handleSendCode} className="auth-sheet__form" style={{ marginTop: 24 }} noValidate>
              {error && <div className="banner">{error}</div>}

              <div className="field">
                <label htmlFor="reset-email" className="field__label">Work email</label>
                <div className="field__input-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); if (fieldErrors.email) setFieldErrors({ email: validateEmail(e.target.value) }) }}
                    onBlur={() => setFieldErrors({ email: validateEmail(email) })}
                    placeholder="you@company.com"
                    aria-invalid={!!fieldErrors.email}
                  />
                </div>
                {fieldErrors.email && <p className="field__error">{fieldErrors.email}</p>}
              </div>

              <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
                {loading ? 'Sending code…' : 'Send code'}
              </button>
            </form>

            <p className="auth-sheet__note" style={{ marginTop: 16 }}>
              Signed up with Google? Just use &ldquo;Continue with Google&rdquo; on the sign-in screen.
            </p>
          </>
        ) : (
          <>
            <h1 className="auth-sheet__title" style={{ fontSize: 26 }}>
              {codeVerified ? 'Set a new password' : 'Check your email'}
            </h1>
            {!codeVerified && (
              <p className="p" style={{ marginTop: 8 }}>
                If an account exists for <strong>{email.trim()}</strong>, we&apos;ve sent it a code. Enter it below with your new password.
              </p>
            )}

            <form onSubmit={handleReset} className="auth-sheet__form" style={{ marginTop: 24 }} noValidate>
              {error && <div className="banner">{error}</div>}
              {notice && <p className="auth-sheet__note" role="status">{notice}</p>}

              {!codeVerified && (
                <div className="field">
                  <label htmlFor="reset-code" className="field__label">Code</label>
                  <input
                    id="reset-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={10}
                    value={code}
                    onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); setCode(v); if (fieldErrors.code) setFieldErrors(prev => ({ ...prev, code: validateCode(v) })) }}
                    onBlur={() => setFieldErrors(prev => ({ ...prev, code: validateCode(code) }))}
                    placeholder="6-digit code"
                    aria-invalid={!!fieldErrors.code}
                    style={{ letterSpacing: '0.2em' }}
                  />
                  {fieldErrors.code && <p className="field__error">{fieldErrors.code}</p>}
                </div>
              )}

              <div className="field">
                <label htmlFor="new-password" className="field__label">New password</label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: validatePassword(e.target.value) })) }}
                  onBlur={() => setFieldErrors(prev => ({ ...prev, password: validatePassword(password) }))}
                  placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                  aria-invalid={!!fieldErrors.password}
                />
                {fieldErrors.password && <p className="field__error">{fieldErrors.password}</p>}
              </div>

              <div className="field">
                <label htmlFor="confirm-new-password" className="field__label">Confirm new password</label>
                <input
                  id="confirm-new-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); if (fieldErrors.confirmPassword) setFieldErrors(prev => ({ ...prev, confirmPassword: validateConfirm(e.target.value, password) })) }}
                  onBlur={() => setFieldErrors(prev => ({ ...prev, confirmPassword: validateConfirm(confirmPassword, password) }))}
                  placeholder="Re-enter new password"
                  aria-invalid={!!fieldErrors.confirmPassword}
                />
                {fieldErrors.confirmPassword && <p className="field__error">{fieldErrors.confirmPassword}</p>}
              </div>

              <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
                {loading ? 'Saving…' : 'Reset password'}
              </button>
            </form>

            {!codeVerified && (
              <button type="button" className="btn btn--ghost btn--block" style={{ marginTop: 12 }} onClick={handleResend} disabled={resending || loading}>
                {resending ? 'Sending…' : 'Resend code'}
              </button>
            )}
          </>
        )}
      </div>
      </div>
      </div>
    </div>
  )
}

export default ForgotPassword
