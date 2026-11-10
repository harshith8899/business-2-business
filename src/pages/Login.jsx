import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Login.css'

const PILLS = [
  { label: 'Marketplace', color: '#7C8CFF' },
  { label: 'Services', color: '#2DD4BF' },
  { label: 'Jobs', color: '#FB923C' },
  { label: 'Job Work', color: '#B794F6' },
  { label: 'Movers', color: '#FBBF24' }
]

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please fill in all fields')
      return
    }

    setLoading(true)
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div className="row g8">
          <span className="logo">b</span>
          <span className="auth-hero__wordmark">b2b</span>
        </div>
        <h1 className="auth-hero__title">One account to buy, sell &amp; get work done.</h1>
        <p className="auth-hero__subtitle">Machinery, repair services, jobs, job work and movers, built for businesses like yours.</p>
        <div className="auth-hero__pills">
          {PILLS.map(pill => (
            <span key={pill.label} className="auth-hero__pill">
              <i style={{ background: pill.color }} />
              {pill.label}
            </span>
          ))}
        </div>
      </div>

      <div className="auth-sheet">
        <h2 className="auth-sheet__title">Welcome back</h2>
        <p className="auth-sheet__subtitle">Sign in to your business account.</p>

        <form onSubmit={handleSubmit} className="auth-sheet__form">
          {error && <div className="banner">{error}</div>}

          <div className="field">
            <label htmlFor="email" className="field__label">Work email</label>
            <div className="field__input-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </div>
          </div>

          <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="auth-sheet__divider">
          <hr />
          <span className="cap">New to b2b?</span>
          <hr />
        </div>
        <button type="button" className="btn btn--ghost btn--block" onClick={() => navigate('/register')}>
          Create a business account
        </button>
      </div>
    </div>
  )
}

export default Login
