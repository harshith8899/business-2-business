import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Login.css'

function Register() {
  const [formData, setFormData] = useState({
    companyName: '',
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!formData.companyName || !formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (!agreedToTerms) {
      setError('Please agree to the Terms of Use and Privacy Policy')
      return
    }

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
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <div className="auth-page">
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
                value={formData.companyName}
                onChange={handleChange}
                placeholder="Acme Fabrication"
              />
            </div>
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
                value={formData.name}
                onChange={handleChange}
                placeholder="Full name"
              />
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
                value={formData.email}
                onChange={handleChange}
                placeholder="you@company.com"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="password" className="field__label">Password</label>
            <div className="field__input-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <rect x="5" y="11" width="14" height="9" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="confirmPassword" className="field__label">Confirm password</label>
            <div className="field__input-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <rect x="5" y="11" width="14" height="9" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
              />
            </div>
          </div>

          <label className="auth-register__terms">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
            />
            <p className="p">I agree to the <span className="link">Terms of Use</span> and <span className="link">Privacy Policy</span>.</p>
          </label>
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
  )
}

export default Register
