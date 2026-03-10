import { NextRequest, NextResponse } from 'next/server'
import { SAML } from '@node-saml/node-saml'
import { db } from '@ssokit/db'
import { sso_connections, sso_sessions, audit_logs } from '@ssokit/db/schema'
import { eq, and } from 'drizzle-orm'
import { checkRateLimit } from '../../../../../../lib/rate-limit'
import { checkReplay } from '../../../../../../lib/replay-guard'

export const dynamic = 'force-dynamic'

interface SamlConfig {
  ssoUrl: string
  entityId: string
  certificate: string
}

export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  // Rate limiting: 30 req/min per IP
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'
  if (checkRateLimit(`saml-acs:${ip}`, 30, 60000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const [conn] = await db
    .select()
    .from(sso_connections)
    .where(
      and(
        eq(sso_connections.slug, params.slug),
        eq(sso_connections.type, 'saml'),
        eq(sso_connections.active, true)
      )
    )
    .limit(1)

  if (!conn) return NextResponse.json({ error: 'Connection not found' }, { status: 404 })

  const config = conn.config as unknown as SamlConfig
  const ipAddr = ip
  const baseUrl = process.env['NEXTAUTH_URL'] ?? 'https://ssokit.threestack.io'

  try {
    const formData = await req.formData()
    const samlResponse = formData.get('SAMLResponse') as string | null
    if (!samlResponse) {
      return NextResponse.json({ error: 'Missing SAMLResponse' }, { status: 400 })
    }

    const saml = new SAML({
      entryPoint: config.ssoUrl,
      issuer: config.entityId,
      idpCert: config.certificate,
      callbackUrl: `${baseUrl}/api/sso/${params.slug}/saml/acs`,
      wantAssertionsSigned: true,
    })

    const { profile } = await saml.validatePostResponseAsync({ SAMLResponse: samlResponse })
    const userEmail = profile?.email ?? profile?.nameID ?? ''

    // Replay prevention: check assertion ID
    const profileRecord = profile as Record<string, unknown>
    const assertionId: string =
      (profileRecord['inResponseTo'] as string | undefined) ??
      (profileRecord['sessionIndex'] as string | undefined) ??
      userEmail + Date.now().toString()
    if (checkReplay(assertionId)) {
      return NextResponse.json({ error: 'Replay attack detected' }, { status: 400 })
    }

    await db.insert(sso_sessions).values({
      connectionId: conn.id,
      userEmail,
      ipAddr,
      outcome: 'success',
    })
    await db.insert(audit_logs).values({
      workspaceId: conn.workspaceId,
      connectionId: conn.id,
      userEmail,
      action: 'sso.login.success',
      ipAddr,
    })

    return NextResponse.json({ success: true, email: userEmail, connectionId: conn.id })
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'SAML validation failed'
    await db.insert(sso_sessions).values({
      connectionId: conn.id,
      ipAddr,
      outcome: 'failure',
      errorMessage,
    })
    await db.insert(audit_logs).values({
      workspaceId: conn.workspaceId,
      connectionId: conn.id,
      action: 'sso.login.failure',
      ipAddr,
      metadata: { error: errorMessage },
    })
    return NextResponse.json({ error: errorMessage }, { status: 400 })
  }
}
