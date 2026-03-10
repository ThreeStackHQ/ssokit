import { describe, it, expect } from 'vitest'

// Test rate limiter
describe('Rate Limiter', () => {
  it('allows requests under limit', async () => {
    const { checkRateLimit } = await import('../lib/rate-limit')
    // Clear state between tests
    expect(checkRateLimit('test-key-1', 5, 60000)).toBe(false)
  })

  it('blocks requests over limit', async () => {
    const { checkRateLimit } = await import('../lib/rate-limit')
    const key = 'test-key-burst-' + Math.random()
    for (let i = 0; i < 5; i++) checkRateLimit(key, 3, 60000)
    expect(checkRateLimit(key, 3, 60000)).toBe(true)
  })
})

// Test replay guard
describe('Replay Guard', () => {
  it('accepts first assertion', async () => {
    const { checkReplay } = await import('../lib/replay-guard')
    expect(checkReplay('unique-assertion-' + Math.random())).toBe(false)
  })

  it('rejects duplicate assertion ID', async () => {
    const { checkReplay } = await import('../lib/replay-guard')
    const id = 'replay-test-' + Math.random()
    checkReplay(id) // first - OK
    expect(checkReplay(id)).toBe(true) // second - REPLAY!
  })
})
