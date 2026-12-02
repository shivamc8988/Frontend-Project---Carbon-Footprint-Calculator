// share.js - challenge-a-friend link (F19, FR-27). The compact result travels in the URL hash,
// so nothing is sent to a server.
export function encodeShare(result, grade) {
  const payload = { t: Math.round(result.total), g: grade, c: result.byCategory.map((c) => Math.round(c.kg)) }
  return btoa(JSON.stringify(payload))
}

export function decodeShare(hash) {
  try {
    const match = /^#s=([A-Za-z0-9+/=]+)$/.exec(hash || '')
    if (!match) return null
    const p = JSON.parse(atob(match[1]))
    if (!Number.isFinite(p.t) || p.t < 0 || !Array.isArray(p.c) || p.c.length !== 6) return null
    if (!/^[A-E]$/.test(p.g)) return null
    return { total: p.t, grade: p.g, categories: p.c.map((v) => Math.max(0, Number(v) || 0)) }
  } catch {
    return null
  }
}

export function shareUrl(result, grade) {
  return `${location.origin}${location.pathname}#s=${encodeShare(result, grade)}`
}
