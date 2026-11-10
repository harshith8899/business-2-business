// Lets a "post new X" form survive browser back / an accidental nav tap by
// keeping a draft in sessionStorage while the user is filling it in. Only
// meant for create flows — callers should skip this entirely when editing an
// existing record (which already has its own server-loaded initial values).
export function loadDraft(key) {
  try {
    const raw = sessionStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveDraft(key, data) {
  try {
    sessionStorage.setItem(key, JSON.stringify(data))
  } catch {
    // storage unavailable/full — draft persistence is a nice-to-have, not critical
  }
}

export function clearDraft(key) {
  try {
    sessionStorage.removeItem(key)
  } catch {
    // ignore
  }
}
