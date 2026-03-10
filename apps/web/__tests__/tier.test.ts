import { describe, it, expect, vi } from 'vitest'

// Mock the DB module
vi.mock('@ssokit/db', () => ({
  db: {
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({
          limit: vi.fn().mockResolvedValue([{ tier: 'free' }]),
        }),
      }),
    }),
  },
}))

describe('Tier Enforcement', () => {
  it('free tier allows max 1 connection', async () => {
    const { getConnectionLimit } = await import('../lib/tier')
    expect(getConnectionLimit('free')).toBe(1)
  })

  it('pro tier allows max 5 connections', async () => {
    const { getConnectionLimit } = await import('../lib/tier')
    expect(getConnectionLimit('pro')).toBe(5)
  })

  it('team tier has unlimited connections', async () => {
    const { getConnectionLimit } = await import('../lib/tier')
    expect(getConnectionLimit('team')).toBe(Infinity)
  })
})
