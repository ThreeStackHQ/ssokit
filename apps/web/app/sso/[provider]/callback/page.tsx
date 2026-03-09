// SSO callback handler — SAML ACS and OIDC redirect URI
// Full implementation in [2.1] SAML Engine and [2.2] OIDC Engine sprints

export default async function SsoCallbackPage({
  params,
}: {
  params: { provider: string }
}) {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400 text-sm">Completing SSO authentication for {params.provider}...</p>
      </div>
    </div>
  )
}
