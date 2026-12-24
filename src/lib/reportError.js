/**
 * Single place where caught errors are reported. For now it only logs to the
 * console; an error-tracking service (e.g. Sentry) plugs in here later, so
 * call sites don't change.
 */
export function reportError(error, context = {}) {
  console.error('[DID] Unhandled error', error, context)
}
