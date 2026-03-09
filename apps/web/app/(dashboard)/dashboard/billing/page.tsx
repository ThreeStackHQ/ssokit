'use client'

import { useState } from 'react'
import { CheckCircle2, Zap, Shield, Building2 } from 'lucide-react'

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: '/mo',
    description: 'For individuals and small projects',
    icon: Shield,
    features: [
      '1 SSO connection',
      '100 SSO logins/mo',
      'SAML 2.0 & OIDC',
      'Audit log (7 days)',
      'Community support',
    ],
    cta: 'Current Plan',
    tier: 'free',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '$9',
    period: '/mo',
    description: 'For growing SaaS products',
    icon: Zap,
    features: [
      '10 SSO connections',
      'Unlimited SSO logins',
      'SAML 2.0 & OIDC',
      'Audit log (90 days)',
      'JIT provisioning',
      'Email support',
    ],
    cta: 'Upgrade to Pro',
    tier: 'pro',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: '$49',
    period: '/mo',
    description: 'For scale-up SaaS companies',
    icon: Building2,
    features: [
      'Unlimited connections',
      'Unlimited SSO logins',
      'SAML 2.0 & OIDC',
      'Audit log (365 days)',
      'JIT provisioning',
      'Custom SAML attributes',
      'SLA 99.9%',
      'Priority support',
    ],
    cta: 'Upgrade to Enterprise',
    tier: 'enterprise',
    highlight: false,
  },
]

export default function BillingPage() {
  const [loading, setLoading] = useState<string | null>(null)

  const handleUpgrade = async (tier: string) => {
    setLoading(tier)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: tier }),
      })
      if (res.ok) {
        const data = (await res.json()) as { url?: string }
        if (data.url) window.location.href = data.url
      }
    } finally {
      setLoading(null)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-100">Billing</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your subscription and plan</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div
            key={plan.tier}
            className={`card p-6 flex flex-col ${
              plan.highlight ? 'border-violet-500 ring-1 ring-violet-500' : ''
            }`}
          >
            {plan.highlight && (
              <div className="mb-3">
                <span className="text-xs bg-violet-600 text-white px-2 py-0.5 rounded-full font-medium">
                  Most Popular
                </span>
              </div>
            )}
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  plan.highlight ? 'bg-violet-600' : 'bg-slate-800'
                }`}
              >
                <plan.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-slate-100">{plan.name}</h3>
                <p className="text-xs text-slate-400">{plan.description}</p>
              </div>
            </div>

            <div className="mb-5">
              <span className="text-3xl font-extrabold text-slate-100">{plan.price}</span>
              <span className="text-slate-400 text-sm">{plan.period}</span>
            </div>

            <ul className="space-y-2 mb-6 flex-1">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-violet-400 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>

            {plan.tier === 'free' ? (
              <button disabled className="btn-secondary w-full opacity-60 cursor-default">
                Current Plan
              </button>
            ) : (
              <button
                onClick={() => void handleUpgrade(plan.tier)}
                disabled={loading === plan.tier}
                className={`w-full py-2 px-4 rounded-lg font-medium text-sm transition-colors ${
                  plan.highlight
                    ? 'btn-primary'
                    : 'btn-secondary'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {loading === plan.tier ? 'Redirecting...' : plan.cta}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
