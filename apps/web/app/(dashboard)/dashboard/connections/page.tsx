'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Key, Trash2, ToggleLeft, ToggleRight, ExternalLink, X, Shield } from 'lucide-react'

interface Connection {
  id: string
  name: string
  type: 'saml' | 'oidc'
  active: boolean
  slug: string
  createdAt: string
  loginCount: number
}

interface Workspace {
  id: string
  slug: string
  name: string
}

interface CreateFormState {
  name: string
  type: 'saml' | 'oidc'
  // SAML
  ssoUrl: string
  entityId: string
  certificate: string
  // OIDC
  clientId: string
  clientSecret: string
  issuer: string
}

const defaultForm: CreateFormState = {
  name: '',
  type: 'saml',
  ssoUrl: '',
  entityId: '',
  certificate: '',
  clientId: '',
  clientSecret: '',
  issuer: '',
}

export default function ConnectionsPage() {
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [connections, setConnections] = useState<Connection[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState<CreateFormState>(defaultForm)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const fetchWorkspace = useCallback(async () => {
    const res = await fetch('/api/workspace')
    if (!res.ok) throw new Error('Failed to get workspace')
    const data = (await res.json()) as { workspace: Workspace }
    return data.workspace
  }, [])

  const fetchConnections = useCallback(async (ws: Workspace) => {
    const res = await fetch(`/api/connections?workspace=${ws.slug}`)
    if (!res.ok) throw new Error('Failed to load connections')
    const data = (await res.json()) as { connections: Connection[] }
    return data.connections
  }, [])

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const ws = await fetchWorkspace()
        setWorkspace(ws)
        const conns = await fetchConnections(ws)
        setConnections(conns)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [fetchWorkspace, fetchConnections])

  const handleCreate = async () => {
    if (!workspace) return
    setSubmitting(true)
    setFormError(null)
    try {
      const config: Record<string, string> = {}
      if (form.type === 'saml') {
        config.ssoUrl = form.ssoUrl
        config.entityId = form.entityId
        config.certificate = form.certificate
      } else {
        config.clientId = form.clientId
        config.clientSecret = form.clientSecret
        config.issuer = form.issuer
      }
      const res = await fetch('/api/connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          type: form.type,
          workspaceId: workspace.id,
          config,
        }),
      })
      if (!res.ok) {
        const err = (await res.json()) as { error?: string }
        throw new Error(err.error ?? 'Failed to create connection')
      }
      const conns = await fetchConnections(workspace)
      setConnections(conns)
      setShowModal(false)
      setForm(defaultForm)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggle = async (conn: Connection) => {
    if (!workspace) return
    await fetch(`/api/connections/${conn.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !conn.active }),
    })
    setConnections((prev) =>
      prev.map((c) => (c.id === conn.id ? { ...c, active: !c.active } : c))
    )
  }

  const handleDelete = async (conn: Connection) => {
    if (!confirm(`Delete "${conn.name}"? This cannot be undone.`)) return
    await fetch(`/api/connections/${conn.id}`, { method: 'DELETE' })
    setConnections((prev) => prev.filter((c) => c.id !== conn.id))
  }

  const appUrl = typeof window !== 'undefined' ? window.location.origin : ''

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
          <h1 className="text-2xl font-bold text-slate-100">SSO Connections</h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage SAML 2.0 and OIDC identity provider connections
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Connection
        </button>
      </div>

      {/* Empty state */}
      {connections.length === 0 ? (
        <div className="card p-12 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-violet-600/10 rounded-2xl flex items-center justify-center mb-4">
            <Key className="w-8 h-8 text-violet-500" />
          </div>
          <h2 className="text-lg font-semibold text-slate-100 mb-2">No SSO connections yet</h2>
          <p className="text-slate-400 text-sm max-w-sm mb-6">
            Add your first IdP connection to enable SSO for your customers. Supports SAML 2.0 and
            OIDC.
          </p>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Connection
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {connections.map((conn) => (
            <div key={conn.id} className="card p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-violet-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Shield className="w-5 h-5 text-violet-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-100">{conn.name}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          conn.type === 'saml'
                            ? 'bg-blue-600/20 text-blue-400'
                            : 'bg-emerald-600/20 text-emerald-400'
                        }`}
                      >
                        {conn.type.toUpperCase()}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          conn.active
                            ? 'bg-green-600/20 text-green-400'
                            : 'bg-slate-700 text-slate-400'
                        }`}
                      >
                        {conn.active ? 'Active' : 'Disabled'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {conn.loginCount} logins · slug: {conn.slug}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <a
                    href={`${appUrl}/sso/${conn.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary flex items-center gap-1 text-xs"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Test Login
                  </a>
                  <button
                    onClick={() => void handleToggle(conn)}
                    className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
                    title={conn.active ? 'Disable' : 'Enable'}
                  >
                    {conn.active ? (
                      <ToggleRight className="w-5 h-5 text-violet-400" />
                    ) : (
                      <ToggleLeft className="w-5 h-5" />
                    )}
                  </button>
                  <button
                    onClick={() => void handleDelete(conn)}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Connection Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-100">Create SSO Connection</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-400 text-sm">
                {formError}
              </div>
            )}

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Connection Name
                </label>
                <input
                  className="input w-full"
                  placeholder="e.g. Acme Corp SAML"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>

              {/* Type */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Protocol
                </label>
                <div className="flex gap-3">
                  {(['saml', 'oidc'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setForm((f) => ({ ...f, type: t }))}
                      className={`flex-1 py-2 px-4 rounded-lg border text-sm font-medium transition-colors ${
                        form.type === t
                          ? 'bg-violet-600/20 border-violet-500 text-violet-300'
                          : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {t === 'saml' ? 'SAML 2.0' : 'OIDC / OAuth2'}
                    </button>
                  ))}
                </div>
              </div>

              {/* SAML fields */}
              {form.type === 'saml' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      IdP SSO URL
                    </label>
                    <input
                      className="input w-full"
                      placeholder="https://idp.example.com/sso/saml"
                      value={form.ssoUrl}
                      onChange={(e) => setForm((f) => ({ ...f, ssoUrl: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      Entity ID (Issuer)
                    </label>
                    <input
                      className="input w-full"
                      placeholder="https://idp.example.com/entity"
                      value={form.entityId}
                      onChange={(e) => setForm((f) => ({ ...f, entityId: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      X.509 Certificate
                    </label>
                    <textarea
                      className="input w-full h-24 resize-none font-mono text-xs"
                      placeholder="-----BEGIN CERTIFICATE-----&#10;..."
                      value={form.certificate}
                      onChange={(e) => setForm((f) => ({ ...f, certificate: e.target.value }))}
                    />
                  </div>
                  <div className="bg-slate-800 rounded-lg p-3">
                    <p className="text-xs text-slate-400 font-medium mb-1">ACS URL (give to your IdP)</p>
                    <code className="text-xs text-violet-300 break-all">
                      {appUrl}/api/sso/saml/callback
                    </code>
                  </div>
                </>
              )}

              {/* OIDC fields */}
              {form.type === 'oidc' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      Discovery URL
                    </label>
                    <input
                      className="input w-full"
                      placeholder="https://accounts.google.com"
                      value={form.issuer}
                      onChange={(e) => setForm((f) => ({ ...f, issuer: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      Client ID
                    </label>
                    <input
                      className="input w-full"
                      placeholder="client_id"
                      value={form.clientId}
                      onChange={(e) => setForm((f) => ({ ...f, clientId: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">
                      Client Secret
                    </label>
                    <input
                      type="password"
                      className="input w-full"
                      placeholder="client_secret"
                      value={form.clientSecret}
                      onChange={(e) => setForm((f) => ({ ...f, clientSecret: e.target.value }))}
                    />
                  </div>
                  <div className="bg-slate-800 rounded-lg p-3">
                    <p className="text-xs text-slate-400 font-medium mb-1">Redirect URI (give to your IdP)</p>
                    <code className="text-xs text-violet-300 break-all">
                      {appUrl}/api/sso/oidc/callback
                    </code>
                  </div>
                </>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={() => void handleCreate()}
                disabled={submitting || !form.name}
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Creating...' : 'Create Connection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
