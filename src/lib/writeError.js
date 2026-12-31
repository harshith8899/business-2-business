/**
 * The database rejects writes over a user's rate limit with SQLSTATE PT429
 * (HTTP 429), and a message written for users
 * (supabase/migrations/20261224023206_rate_limit_user_writes.sql).
 * Show that message; for any other error, show the screen's own fallback.
 */
export const RATE_LIMITED = 'PT429'

export function writeErrorMessage(err, fallback) {
  return err?.code === RATE_LIMITED && err.message ? err.message : fallback
}
