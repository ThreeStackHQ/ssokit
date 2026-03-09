'use client'

import { useState, useEffect, useCallback } from 'react'
import { FileText } from 'lucide-react'

interface AuditLog {
  id: string
  action: string
  userEmail: string | null
  ipAddr: string | null
  metadata: Record<string, unknown> | null
  createdAt: string
}

interface Workspace {
  id: string
  slug: string
  name: string
}

const ACTION_LABELS: Record<string, string> = {
  sso_login: 'SSO Login',
  sso_login_failed: 'SSO Login Failed',
  connection_created: 'Connection Created',
  connection_deleted: 'Connection Deleted',
  connection_updated: 'Connection Updated',
  settings_updated: 'Settings Updated',
  billing_upgraded: 'Billing Upgraded',
}

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchWorkspace = useCallback(async () => {
    const res = await fetch('/api/workspace')
    if (!res.ok) throw new Error('Failed to get workspace')
    const data = (await res.json()) as { workspace: Workspace }
    return data.workspace
  }, [])

  const fetchLogs = useCallback(async (ws: Workspace) => {
    const params = new URLSearchParams({
      workspaceId: ws.id,
      limit: '50',
    })
    const res = await fetch(`/api/audit-log?${params}`)
    if (!res.ok) throw new Error('Failed to load audit log')
    const data = (await res.json()) as { logs: AuditLog[]; total: number }
    return data
  }, [])

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const ws = await fetchWorkspace()
        const data = await fetchLogs(ws)
        setLogs(data.logs)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [fetchWorkspace, fetchLogs])

  const formatDate = (d: string) =>
    new Date(d).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-violet-500 border-t-transparent" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="card p-6 text-center text-red-400">
        <p>{error}</p>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Audit Log</h1>
          <p className="text-slate-400 text-sm mt-1">
            All authentication and configuration events for your workspace
          </p>
        </div>
      </div>

      {/* Table */}
      {logs.length === 0 ? (
        <div className="card p-12 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-violet-600/10 rounded-2xl flex items-center justify-center mb-4">
            <FileText className="w-8 h-8 text-violet-500" />
          </div>
          <h2 className="text-lg font-semibold text-slate-100 mb-2">No events yet</h2>
          <p className="text-slate-400 text-sm max-w-sm">
            Audit log events will appear here once users start authenticating via SSO.
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Event
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider hidden md:table-cell">
                    IP Address
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Timestamp
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="text-slate-200 font-medium">
                        {ACTION_LABELS[log.action] ?? log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-slate-400">{log.userEmail ?? '—'}</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-slate-500 font-mono text-xs">{log.ipAddr ?? '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-slate-500 text-xs">{formatDate(log.createdAt)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Showing {logs.length} most recent events
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
