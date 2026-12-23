import { Component } from 'react'
import { reportError } from '../lib/reportError'
import './ErrorBoundary.css'

/**
 * Catches errors thrown while rendering its children, so one broken screen
 * shows a recovery message instead of blanking the whole app.
 *
 * `resetKey`: when it changes (e.g. the route path), the boundary clears its
 * error and renders the children again, so navigating away recovers.
 * `fullPage`: the outermost boundary sits outside the router and app shell,
 * so its fallback fills the screen and can only offer a full reload.
 */
class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    reportError(error, { componentStack: info?.componentStack })
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null })
    }
  }

  handleRetry = () => this.setState({ error: null })

  handleReload = () => window.location.reload()

  render() {
    if (!this.state.error) return this.props.children

    const { fullPage } = this.props
    return (
      <div className={`error-boundary${fullPage ? ' error-boundary--page' : ''}`} role="alert">
        <h1 className="error-boundary__title">Something went wrong</h1>
        <p className="error-boundary__text">
          This screen ran into a problem. Your data is safe. Try again, or reload the app.
        </p>
        <div className="error-boundary__actions">
          {!fullPage && (
            <button type="button" className="btn btn--primary" onClick={this.handleRetry}>
              Try again
            </button>
          )}
          <button
            type="button"
            className={`btn ${fullPage ? 'btn--primary' : 'btn--ghost'}`}
            onClick={this.handleReload}
          >
            Reload app
          </button>
        </div>
      </div>
    )
  }
}

export default ErrorBoundary
