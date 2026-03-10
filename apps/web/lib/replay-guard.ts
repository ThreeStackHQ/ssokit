// In-memory sliding window replay guard for SAML assertion IDs
// TTL: 5 minutes (SAML assertions are short-lived)
const seenIds = new Map<string, number>() // assertionId -> timestamp

const TTL_MS = 5 * 60 * 1000 // 5 minutes

export function checkReplay(assertionId: string): boolean {
  // true = replay detected (reject), false = OK (accept)
  const now = Date.now()
  // Cleanup expired entries
  for (const [id, ts] of seenIds.entries()) {
    if (now - ts > TTL_MS) seenIds.delete(id)
  }
  if (seenIds.has(assertionId)) return true // replay!
  seenIds.set(assertionId, now)
  return false
}
