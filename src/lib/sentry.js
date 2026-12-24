/**
 * Sentry error tracking and light performance tracing (#113).
 *
 * Off unless VITE_SENTRY_DSN is set at build time, so local and CI builds
 * without a DSN send nothing, and always off in unit tests. Imported first in main.jsx so it initialises
 * before the rest of the app loads.
 *
 * Privacy (DPDP Act): no default PII (no IP address, cookies or request
 * bodies), only the user's id is attached (see setErrorTrackingUser), and
 * auth codes/tokens are stripped from every URL Sentry records.
 */
import { useEffect } from 'react'
import { useLocation, useNavigationType, createRoutesFromChildren, matchRoutes } from 'react-router-dom'
import * as Sentry from '@sentry/react'

const dsn = import.meta.env.VITE_SENTRY_DSN

// Never in unit tests: Vitest loads .env.local, and tests throw on purpose.
export const errorTrackingEnabled = Boolean(dsn) && import.meta.env.MODE !== 'test'

// URL parameters that can carry credentials: Supabase's PKCE `code`, the
// tokens in password-reset/magic links, and the realtime socket's `apikey`.
const SECRET_PARAMS = /([?&#](?:code|access_token|refresh_token|provider_token|token|token_hash|apikey)=)[^&#\s]*/gi

export function scrubUrl(value) {
  return typeof value === 'string' ? value.replace(SECRET_PARAMS, '$1[Filtered]') : value
}

function scrubBreadcrumb(breadcrumb) {
  const data = breadcrumb.data
  if (data) {
    for (const key of ['url', 'from', 'to']) {
      if (key in data) data[key] = scrubUrl(data[key])
    }
  }
  return breadcrumb
}

function scrubSpan(span) {
  span.description = scrubUrl(span.description)
  if (span.data) {
    for (const key of ['url', 'http.url', 'server.address', 'http.query']) {
      if (key in span.data) span.data[key] = scrubUrl(span.data[key])
    }
  }
  return span
}

function scrubEvent(event) {
  if (event.request?.url) event.request.url = scrubUrl(event.request.url)
  if (event.request?.query_string) event.request.query_string = '[Filtered]'
  return event
}

if (errorTrackingEnabled) {
  Sentry.init({
    dsn,
    // Set per GitHub environment in CI (production / staging / preview).
    environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || (import.meta.env.DEV ? 'development' : 'production'),
    // The release (deployed commit SHA) is injected by @sentry/vite-plugin
    // at build time, matching the source maps it uploads.
    sendDefaultPii: false,
    integrations: defaults => [
      // main.jsx routes window errors and unhandled rejections through
      // reportError(); Sentry's own global handlers would report them twice.
      ...defaults.filter(integration => integration.name !== 'GlobalHandlers'),
      Sentry.reactRouterV7BrowserTracingIntegration({
        useEffect,
        useLocation,
        useNavigationType,
        createRoutesFromChildren,
        matchRoutes,
      }),
    ],
    // Every trace locally (to verify); 10% of page loads/navigations in
    // deployed builds.
    tracesSampleRate: import.meta.env.DEV ? 1.0 : 0.1,
    // Only same-origin requests get trace headers. Supabase and the pincode
    // API don't allow the extra headers in CORS, so they must not get them.
    tracePropagationTargets: [/^\//],
    beforeBreadcrumb: scrubBreadcrumb,
    beforeSend: scrubEvent,
    beforeSendTransaction: event => {
      scrubEvent(event)
      event.spans?.forEach(scrubSpan)
      return event
    },
  })
}

/** Wraps react-router's <Routes> so traces are named by route pattern. */
export const withRouteTracing = Routes =>
  errorTrackingEnabled ? Sentry.withSentryReactRouterV7Routing(Routes) : Routes

/** Attaches only the signed-in user's id to reported errors (null clears it). */
export function setErrorTrackingUser(userId) {
  if (errorTrackingEnabled) Sentry.setUser(userId ? { id: userId } : null)
}

/** Sends an error to Sentry; called only from reportError(). */
export function captureError(error, context = {}) {
  if (!errorTrackingEnabled) return
  const { componentStack, ...extra } = context
  Sentry.captureException(error, scope => {
    if (componentStack) scope.setContext('react', { componentStack })
    if (Object.keys(extra).length) scope.setContext('details', extra)
    return scope
  })
}
