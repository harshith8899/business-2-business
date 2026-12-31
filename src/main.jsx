// First, so Sentry (when configured) is initialised before anything else runs.
import './lib/sentry'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'
import { reportError } from './lib/reportError'
import '@fontsource/manrope/500.css'
import '@fontsource/manrope/600.css'
import '@fontsource/manrope/700.css'
import '@fontsource/manrope/800.css'
import './index.css'
import { registerSW } from 'virtual:pwa-register'
// Imported for its side effect: captures beforeinstallprompt before React mounts.
import './lib/pwaInstall'

registerSW({
  immediate: true
})

// Errors outside React rendering (event handlers, async code) never reach an
// error boundary; route them to the same reporter.
window.addEventListener('error', e => reportError(e.error ?? e.message, { source: 'window.error' }))
window.addEventListener('unhandledrejection', e => reportError(e.reason, { source: 'unhandledrejection' }))

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary fullPage>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
)
