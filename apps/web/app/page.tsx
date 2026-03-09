import Link from 'next/link'
import {
  Shield,
  Key,
  FileText,
  Users,
  Zap,
  Lock,
  CheckCircle2,
  ArrowRight,
  Code2,
  Building2,
  Globe,
} from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'SSOKit — Enterprise SSO for $9/mo',
  description:
    'Add SAML 2.0 & OIDC SSO to your SaaS in minutes — not months. No enterprise contract required. Start free, upgrade when you scale.',
  openGraph: {
    title: 'SSOKit — Enterprise SSO for $9/mo',
    description:
      'Add SAML 2.0 & OIDC SSO to your SaaS in minutes — not months. No enterprise contract required.',
    type: 'website',
  },
}

const features = [
  {
    icon: Shield,
    title: 'SAML 2.0',
    desc: 'Full SAML 2.0 support. Works with Okta, Azure AD, Google Workspace, and any SAML IdP.',
  },
  {
    icon: Key,
    title: 'OIDC / OAuth2',
    desc: 'OpenID Connect support for modern IdPs. Auto-discovery via well-known endpoints.',
  },
  {
    icon: Zap,
    title: 'Just-In-Time Provisioning',
    desc: 'Automatically create user accounts on first SSO login. No manual setup required.',
  },
  {
    icon: FileText,
    title: 'Audit Log',
    desc: 'Full audit trail of every login, connection change, and configuration event.',
  },
  {
    icon: Users,
    title: 'Multi-Tenant',
    desc: 'Support unlimited customer orgs with isolated SSO connections and audit logs.',
  },
  {
    icon: Lock,
    title: 'No Enterprise Contract',
    desc: 'Start on the free plan, upgrade when you need more. No NDAs, no sales calls.',
  },
]

const steps = [
  {
    n: '1',
    title: 'Create a connection',
    desc: 'Add an SSO connection from your SSOKit dashboard. Choose SAML 2.0 or OIDC.',
  },
  {
    n: '2',
    title: 'Configure your IdP',
    desc: "Give your customer the ACS URL and Entity ID. They configure it in Okta, Azure, or Google.",
  },
  {
    n: '3',
    title: 'Users log in',
    desc: 'Users click SSO login, get redirected to their IdP, and land back in your app. Done.',
  },
]

const comparison = [
  { feature: 'SAML 2.0', ssokit: true, workos: true, auth0: true, boxy: true },
  { feature: 'OIDC', ssokit: true, workos: true, auth0: true, boxy: true },
  { feature: 'Audit Log', ssokit: true, workos: true, auth0: false, boxy: false },
  { feature: 'JIT Provisioning', ssokit: true, workos: true, auth0: false, boxy: false },
  { feature: 'Multi-Tenant', ssokit: true, workos: true, auth0: false, boxy: true },
  { feature: 'No sales call', ssokit: true, workos: false, auth0: false, boxy: true },
  { feature: 'Price', ssokit: '$9/mo', workos: '$149/mo', auth0: '$23/mo', boxy: 'Self-hosted' },
]

const pricing = [
  {
    name: 'Free',
    price: '$0',
    period: '/mo',
    desc: 'Perfect to get started',
    features: ['1 SSO connection', '100 logins/mo', 'SAML 2.0 & OIDC', 'Audit log (7 days)'],
    cta: 'Start Free',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '$9',
    period: '/mo',
    desc: 'For growing SaaS products',
    features: [
      '10 SSO connections',
      'Unlimited logins',
      'SAML 2.0 & OIDC',
      'Audit log (90 days)',
      'JIT provisioning',
    ],
    cta: 'Get Pro',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: '$49',
    period: '/mo',
    desc: 'For scale-up companies',
    features: [
      'Unlimited connections',
      'Unlimited logins',
      'Audit log (365 days)',
      'Custom SAML attributes',
      'SLA 99.9%',
    ],
    cta: 'Get Enterprise',
    highlight: false,
  },
]

const codeSnippet = `// Install in 30 seconds
import SSOKitProvider from '@ssokit/next-auth'

// In your NextAuth config:
export const authOptions = {
  providers: [
    SSOKitProvider({
      workspaceSlug: process.env.SSOKIT_WORKSPACE,
      apiKey: process.env.SSOKIT_API_KEY,
    }),
  ],
}

// That's it. Your users can now log in
// via their company IdP.`

function Check({ ok, val }: { ok?: boolean; val?: string }) {
  if (val !== undefined)
    return <span className="text-sm font-semibold text-violet-400">{val}</span>
  return ok ? (
    <CheckCircle2 className="w-5 h-5 text-green-400 mx-auto" />
  ) : (
    <span className="text-slate-600 text-lg mx-auto block text-center">—</span>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Nav */}
      <nav className="border-b border-slate-800 sticky top-0 bg-slate-950/80 backdrop-blur-md z-20">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg">SSOKit</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="#pricing" className="text-sm text-slate-400 hover:text-slate-100 transition-colors hidden sm:block">
              Pricing
            </Link>
            <Link href="#" className="text-sm text-slate-400 hover:text-slate-100 transition-colors hidden sm:block">
              Docs
            </Link>
            <Link href="/login" className="text-sm text-slate-400 hover:text-slate-100 transition-colors">
              Login
            </Link>
            <Link href="/signup" className="btn-primary text-sm">
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-950/40 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 py-24 lg:py-32 text-center relative">
          <div className="inline-flex items-center gap-2 bg-violet-600/10 border border-violet-600/30 text-violet-400 text-xs px-3 py-1.5 rounded-full mb-6 font-medium">
            <Zap className="w-3 h-3" />
            Enterprise SSO without the enterprise price tag
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 text-balance">
            Enterprise SSO
            <span className="block text-violet-400">for $9/mo</span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-8 text-balance">
            Add SAML 2.0 &amp; OIDC SSO to your SaaS in minutes — not months. No enterprise
            contract. No sales call. Just SSO that works.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/signup" className="btn-primary flex items-center gap-2 justify-center text-base px-6 py-3">
              Start for free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="#how-it-works" className="btn-secondary flex items-center gap-2 justify-center text-base px-6 py-3">
              How it works
            </Link>
          </div>
          <p className="text-xs text-slate-500 mt-4">No credit card required · Free forever · Upgrade anytime</p>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 border-t border-slate-800/50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-3">Up and running in minutes</h2>
          <p className="text-slate-400 text-center mb-12">Three steps. Zero meetings.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step) => (
              <div key={step.n} className="card p-6">
                <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center text-lg font-bold text-white mb-4">
                  {step.n}
                </div>
                <h3 className="font-bold text-slate-100 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 border-t border-slate-800/50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-3">Everything you need</h2>
          <p className="text-slate-400 text-center mb-12">Built for indie SaaS. Ready for enterprise customers.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f) => (
              <div key={f.title} className="card p-5">
                <div className="w-10 h-10 bg-violet-600/20 rounded-lg flex items-center justify-center mb-3">
                  <f.icon className="w-5 h-5 text-violet-400" />
                </div>
                <h3 className="font-semibold text-slate-100 mb-1">{f.title}</h3>
                <p className="text-sm text-slate-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Code snippet */}
      <section className="py-20 border-t border-slate-800/50">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-violet-400 text-sm font-medium mb-4">
                <Code2 className="w-4 h-4" />
                Developer-first
              </div>
              <h2 className="text-3xl font-bold mb-4">Integrate in 10 minutes</h2>
              <p className="text-slate-400 mb-6">
                One npm package, one config change. SSOKit works with NextAuth, Passport, and any
                Node.js auth framework.
              </p>
              <ul className="space-y-2">
                {[
                  'TypeScript SDK included',
                  'Works with any Next.js version',
                  'Webhook events for every login',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-violet-400 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card overflow-hidden">
              <div className="bg-slate-800 px-4 py-2 flex items-center gap-2 border-b border-slate-700">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
                <span className="text-xs text-slate-400 ml-2">auth.ts</span>
              </div>
              <pre className="p-4 text-xs text-slate-300 overflow-x-auto leading-relaxed">
                <code>{codeSnippet}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison table */}
      <section className="py-20 border-t border-slate-800/50">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-3">WorkOS at 1/16th the price</h2>
          <p className="text-slate-400 text-center mb-10">Full enterprise SSO features without the enterprise price tag.</p>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-800/50">
                    <th className="text-left px-4 py-3 text-slate-300 font-medium">Feature</th>
                    <th className="text-center px-4 py-3 text-violet-400 font-bold">SSOKit</th>
                    <th className="text-center px-4 py-3 text-slate-400 font-medium">WorkOS</th>
                    <th className="text-center px-4 py-3 text-slate-400 font-medium">Auth0</th>
                    <th className="text-center px-4 py-3 text-slate-400 font-medium">BoxyHQ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {comparison.map((row) => (
                    <tr key={row.feature} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 text-slate-300">{row.feature}</td>
                      <td className="px-4 py-3 text-center">
                        {typeof row.ssokit === 'string' ? (
                          <Check val={row.ssokit} />
                        ) : (
                          <Check ok={row.ssokit} />
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {typeof row.workos === 'string' ? (
                          <span className="text-sm text-slate-400">{row.workos}</span>
                        ) : (
                          <Check ok={row.workos} />
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {typeof row.auth0 === 'string' ? (
                          <span className="text-sm text-slate-400">{row.auth0}</span>
                        ) : (
                          <Check ok={row.auth0} />
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {typeof row.boxy === 'string' ? (
                          <span className="text-sm text-slate-400">{row.boxy}</span>
                        ) : (
                          <Check ok={row.boxy} />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 border-t border-slate-800/50">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-3">Simple, transparent pricing</h2>
          <p className="text-slate-400 text-center mb-12">Start free. Pay only when you grow.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {pricing.map((plan) => (
              <div
                key={plan.name}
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
                <h3 className="text-xl font-bold text-slate-100">{plan.name}</h3>
                <p className="text-slate-400 text-sm mb-4">{plan.desc}</p>
                <div className="mb-5">
                  <span className="text-4xl font-extrabold text-slate-100">{plan.price}</span>
                  <span className="text-slate-400">{plan.period}</span>
                </div>
                <ul className="space-y-2 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-violet-400 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  className={`text-center py-2 px-4 rounded-lg font-medium text-sm transition-colors ${
                    plan.highlight ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-slate-800/50">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="w-16 h-16 bg-violet-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Start adding SSO today</h2>
          <p className="text-slate-400 mb-8">
            Free forever for 1 connection. No credit card required.
          </p>
          <Link href="/signup" className="btn-primary inline-flex items-center gap-2 text-base px-8 py-3">
            Get started free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-violet-600 rounded flex items-center justify-center">
              <Shield className="w-3 h-3 text-white" />
            </div>
            <span className="font-semibold text-sm">SSOKit</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-slate-400">
            <Link href="#" className="hover:text-slate-100 transition-colors flex items-center gap-1">
              <Globe className="w-3 h-3" /> Docs
            </Link>
            <Link href="#pricing" className="hover:text-slate-100 transition-colors">Pricing</Link>
            <Link href="https://github.com/ThreeStackHQ/ssokit" target="_blank" className="hover:text-slate-100 transition-colors flex items-center gap-1">
              <Building2 className="w-3 h-3" /> GitHub
            </Link>
            <Link href="/login" className="hover:text-slate-100 transition-colors">Login</Link>
          </div>
          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} ThreeStack · ssokit.threestack.io
          </p>
        </div>
      </footer>
    </div>
  )
}
