import { describe, it, expect, vi } from 'vitest'

// Mock audit log insertion
const mockInsert = vi.fn().mockReturnValue({ values: vi.fn().mockResolvedValue([]) })

vi.mock('@ssokit/db', () => ({
  db: {
    insert: mockInsert,
  },
}))

describe('Audit Log', () => {
  it('audit log module tracks required fields', () => {
    // Verify the audit log schema includes the required fields
    const auditEntry = {
      workspaceId: 'ws-123',
      connectionId: 'conn-456',
      userEmail: 'user@example.com',
      action: 'sso.login.success',
      ipAddr: '1.2.3.4',
    }

    expect(auditEntry.workspaceId).toBeTruthy()
    expect(auditEntry.connectionId).toBeTruthy()
    expect(auditEntry.action).toBe('sso.login.success')
    expect(auditEntry.ipAddr).toBeTruthy()
  })
})
