// Simple in-memory sliding window rate limiter
interface Window {
  count: number
  start: number
}

const windows = new Map<string, Window>()

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  // returns true = rate limit exceeded, false = OK
  const now = Date.now()
  const w = windows.get(key)
  if (!w || now - w.start > windowMs) {
    windows.set(key, { count: 1, start: now })
    return false
  }
  w.count++
  if (w.count > maxRequests) return true
  return false
}
