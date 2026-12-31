// Remembers where a signed-out visitor was headed (a listing they tapped, a
// post form, a deep link) so that after sign-in, by email or via the Google
// redirect, they land there instead of on Home. sessionStorage keeps it to
// this tab, and it expires so a stale target never hijacks a later sign-in.

const KEY = 'did:return-to'
const MAX_AGE_MS = 30 * 60 * 1000

function isAppPath(path) {
  // Only in-app hash-router paths; never a full URL (open redirect).
  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//')
}

export function saveReturnPath(path) {
  if (!isAppPath(path) || path === '/') return
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ path, at: Date.now() }))
  } catch {
    // Storage can be unavailable (private mode); returning to Home is fine.
  }
}

export function clearReturnPath() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}

// Reads the saved path without clearing it (safe to call during render).
// Returns null when none, expired or invalid.
export function peekReturnPath(now = Date.now()) {
  let saved = null
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY))
  } catch {
    saved = null
  }
  if (!saved || !isAppPath(saved.path)) return null
  if (typeof saved.at !== 'number' || now - saved.at > MAX_AGE_MS) return null
  return saved.path
}

// Reads and clears the saved path.
export function consumeReturnPath(now = Date.now()) {
  const path = peekReturnPath(now)
  clearReturnPath()
  return path
}
