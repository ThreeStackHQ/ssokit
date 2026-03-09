import { Shield, Key, FileText, Activity } from 'lucide-react'

const stats = [
  { label: 'SSO Connections', value: '0', icon: Key, desc: 'Active IdP connections' },
  { label: 'SSO Logins Today', value: '0', icon: Activity, desc: 'Successful authentications' },
  { label: 'Audit Events', value: '0', icon: FileText, desc: 'Last 30 days' },
  { label: 'Plan', value: 'Free', icon: Shield, desc: '1 connection included' },
]

export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-100 mb-6">Dashboard</h1>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-slate-400">{stat.label}</span>
              <stat.icon className="w-4 h-4 text-violet-400" />
            </div>
            <div className="text-2xl font-bold text-slate-100">{stat.value}</div>
            <div className="text-xs text-slate-500 mt-1">{stat.desc}</div>
          </div>
        ))}
      </div>

      {/* Empty state */}
      <div className="card p-12 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-violet-600/10 rounded-2xl flex items-center justify-center mb-4">
          <Key className="w-8 h-8 text-violet-500" />
        </div>
        <h2 className="text-lg font-semibold text-slate-100 mb-2">No SSO connections yet</h2>
        <p className="text-slate-400 text-sm max-w-sm mb-6">
          Add your first IdP connection to enable SSO for your customers. Supports SAML 2.0 and OIDC.
        </p>
        <button className="btn-primary">Add SSO Connection</button>
      </div>
    </div>
  )
}
