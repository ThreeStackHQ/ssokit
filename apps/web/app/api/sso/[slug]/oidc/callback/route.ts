import { NextRequest, NextResponse } from 'next/server'
import { Issuer } from 'openid-client'
import { db } from '@ssokit/db'
import { sso_connections, sso_sessions, audit_logs } from '@ssokit/db/schema'
import { eq, and } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { checkRateLimit } from '../../../../../../lib/rate-limit'

export const dynamic = 'force-dynamic'

interface OidcConfig {
  clientId: string
  clientSecret: string
  issuer: string
}

export async function GET(
  req: NextRequest,
  { params: routeParams }: { params: { slug: string } }
) {
  // Rate limiting: 30 req/min per IP
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'
  if (checkRateLimit(`oidc-callback:${ip}`, 30, 60000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const { slug } = routeParams

  const [conn] = await db
    .select()
    .from(sso_connections)
    .where(
      and(
        eq(sso_connections.slug, slug),
        eq(sso_connections.type, 'oidc'),
        eq(sso_connections.active, true)
      )
    )
    .limit(1)

  if (!conn) return NextResponse.json({ error: 'Connection not found' }, { status: 404 })

  const config = conn.config as unknown as OidcConfig
  const ipAddr = ip
  const baseUrl = process.env['NEXTAUTH_URL'] ?? 'https://ssokit.threestack.io'
  const redirectUri = `${baseUrl}/api/sso/${slug}/oidc/callback`

  try {
    const cookieStore = await cookies()
    const expectedState = cookieStore.get(`oidc_state_${slug}`)?.value
    const expectedNonce = cookieStore.get(`oidc_nonce_${slug}`)?.value

    const issuer = await Issuer.discover(config.issuer)
    const client = new issuer.Client({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uris: [redirectUri],
      response_types: ['code'],
    })

    const callbackUrl = new URL(req.url)
    const callbackQueryParams = client.callbackParams(callbackUrl.toString())
    const tokenSet = await client.callback(redirectUri, callbackQueryParams, {
      state: expectedState,
      nonce: expectedNonce,
    })

    const claims = tokenSet.claims()
    const userEmail = (claims['email'] as string | undefined) ?? ''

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
    const errorMessage = err instanceof Error ? err.message : 'OIDC callback failed'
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
