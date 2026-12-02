import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import PasswordInput from '../components/PasswordInput'
import AuthHero, { AuthBrand } from '../components/AuthHero'
import LegalDialog from '../components/LegalDialog'
import './Login.css'

function validateField(field, value, values = {}) {
  switch (field) {
    case 'companyName':
      return value.trim() ? '' : 'Enter your company name.'
    case 'name':
      return value.trim() ? '' : 'Enter your name.'
    case 'email':
      if (!value.trim()) return 'Enter your email address.'
      if (!/\S+@\S+\.\S+/.test(value)) return 'Enter a valid email address.'
      return ''
    case 'password':
      if (!value) return 'Enter a password.'
      if (value.length < 8) return 'Use at least 8 characters.'
      return ''
    case 'confirmPassword':
      if (!value) return 'Re-enter your password.'
      if (value !== values.password) return 'Passwords do not match.'
      return ''
    default:
      return ''
  }
}

function Register() {
  const [formData, setFormData] = useState({
    companyName: '',
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [termsError, setTermsError] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [legalDoc, setLegalDoc] = useState(null)
  const closeLegal = useCallback(() => setLegalDoc(null), [])
  // Buttons sit inside the terms <label>; stop the click from toggling the checkbox.
  const openLegal = (doc) => (e) => { e.preventDefault(); e.stopPropagation(); setLegalDoc(doc) }
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const errors = {}
    for (const field of ['companyName', 'name', 'email', 'password', 'confirmPassword']) {
      errors[field] = validateField(field, formData[field], formData)
    }
    setFieldErrors(errors)

    const hasFieldError = Object.values(errors).some(Boolean)
    const termsMissing = !agreedToTerms
    setTermsError(termsMissing ? 'Please agree to the Terms of Use and Privacy Policy.' : '')
    if (hasFieldError || termsMissing) return

    setLoading(true)
    try {
      await register(formData.email, formData.password, formData.name, formData.companyName)
      navigate('/')
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    const next = { ...formData, [name]: value }
    setFormData(next)

    setFieldErrors(prev => {
      if (!prev[name] && !(name === 'password' && prev.confirmPassword)) return prev
      const updated = { ...prev }
      if (prev[name]) updated[name] = validateField(name, value, next)
      // Re-check confirmPassword too when password changes, since its error depends on both.
      if (name === 'password' && prev.confirmPassword) updated.confirmPassword = validateField('confirmPassword', next.confirmPassword, next)
      return updated
    })
  }

  const handleBlur = (field) => () => {
    setFieldErrors(prev => ({ ...prev, [field]: validateField(field, formData[field], formData) }))
  }

  return (
    <div className="auth-page auth-page--register">
      <AuthHero
        desktopOnly
        title="Set up once. Use everywhere."
        subtitle="Buy and sell machinery, find repair experts, hire people, outsource job work and book movers from a single account."
      />

      <div className="auth-main">
      <AuthBrand />
      <div className="auth-main__inner">
      <div className="top">
        <button type="button" className="ib" aria-label="Back" onClick={() => navigate('/login')}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
      </div>

      <div className="auth-register__body">
        <h1 className="auth-sheet__title" style={{ fontSize: 26 }}>Create your business account</h1>
        <p className="p" style={{ marginTop: 8 }}>One account lets you buy, sell, offer services and hire. No separate profiles to manage.</p>

        <form id="register-form" onSubmit={handleSubmit} className="auth-sheet__form" style={{ marginTop: 24 }}>
          {error && <div className="banner">{error}</div>}

          <div className="auth-grid">
          <div className="field">
            <label htmlFor="companyName" className="field__label">Company name</label>
            <div className="field__input-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <path d="M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18" />
              </svg>
              <input
                id="companyName"
                name="companyName"
                type="text"
                autoComplete="organization"
                value={formData.companyName}
                onChange={handleChange}
                onBlur={handleBlur('companyName')}
                placeholder="Acme Fabrication"
                aria-invalid={!!fieldErrors.companyName}
              />
            </div>
            {fieldErrors.companyName && <p className="field__error">{fieldErrors.companyName}</p>}
          </div>

          <div className="field">
            <label htmlFor="name" className="field__label">Your name</label>
            <div className="field__input-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" />
              </svg>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                onBlur={handleBlur('name')}
                placeholder="Full name"
                aria-invalid={!!fieldErrors.name}
              />
            </div>
            {fieldErrors.name && <p className="field__error">{fieldErrors.name}</p>}
          </div>
          </div>

          <div className="field">
            <label htmlFor="email" className="field__label">Work email</label>
            <div className="field__input-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur('email')}
                placeholder="you@company.com"
                aria-invalid={!!fieldErrors.email}
              />
            </div>
            {fieldErrors.email && <p className="field__error">{fieldErrors.email}</p>}
          </div>

          <div className="auth-grid">
          <div className="field">
            <label htmlFor="password" className="field__label">Password</label>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur('password')}
              placeholder="At least 8 characters"
              aria-invalid={!!fieldErrors.password}
            />
            {fieldErrors.password && <p className="field__error">{fieldErrors.password}</p>}
          </div>

          <div className="field">
            <label htmlFor="confirmPassword" className="field__label">Confirm password</label>
            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              autoComplete="new-password"
              value={formData.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur('confirmPassword')}
              placeholder="••••••••"
              aria-invalid={!!fieldErrors.confirmPassword}
            />
            {fieldErrors.confirmPassword && <p className="field__error">{fieldErrors.confirmPassword}</p>}
          </div>
          </div>

          <div className="field">
            <label className="auth-register__terms">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => { setAgreedToTerms(e.target.checked); if (termsError) setTermsError('') }}
              />
              <p className="p">
                I agree to the{' '}
                <button type="button" className="link auth-register__legal-link" onClick={openLegal('terms')}>Terms of Use</button>
                {' '}and{' '}
                <button type="button" className="link auth-register__legal-link" onClick={openLegal('privacy')}>Privacy Policy</button>.
              </p>
            </label>
            {termsError && <p className="field__error">{termsError}</p>}
          </div>
        </form>

        <div className="note" style={{ marginTop: 20 }}>
          <span className="note__icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" /><path d="m9 12 2 2 4-4" /></svg>
          </span>
          <p className="note__body">You can enable repair, job work, mover or job seeker profiles later from your account.</p>
        </div>
      </div>

      <div className="sticky-bar" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <button type="submit" form="register-form" className="btn btn--primary btn--block" disabled={loading}>
          {loading ? 'Creating account…' : 'Create account'}
        </button>
        <p className="cap" style={{ textAlign: 'center', marginTop: 10 }}>
          Already have an account? <button type="button" onClick={() => navigate('/login')} className="link" style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>Sign in</button>
        </p>
      </div>
      </div>
      </div>

      <LegalDialog doc={legalDoc} onClose={closeLegal} />
    </div>
  )
}

export default Register
