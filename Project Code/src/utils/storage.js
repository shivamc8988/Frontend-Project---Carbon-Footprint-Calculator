// storage.js - small wrapper around localStorage (FR-25, FR-28). Every access is guarded,
// so a private window or blocked storage never breaks the app.
const PREFIX = 'carbonlens:'

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function clearAll() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k))
  } catch {
    /* storage unavailable: nothing to clear */
  }
}

// Keep only the last 12 results (FR-25).
export function addHistory(history, entry, limit = 12) {
  return [...history, entry].slice(-limit)
}
