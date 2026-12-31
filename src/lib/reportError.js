import { captureError } from './sentry'

/**
 * Single place where caught errors are reported: logged to the console, and
 * sent to Sentry when it is configured (VITE_SENTRY_DSN, see sentry.js).
 */
export function reportError(error, context = {}) {
  console.error('[DID] Unhandled error', error, context)
  captureError(error, context)
}