import { NextRequest, NextResponse } from 'next/server'
import { Issuer } from 'openid-client'
import { db } from '@ssokit/db'
import { sso_connections } from '@ssokit/db/schema'
import { eq, and } from 'drizzle-orm'
import { cookies } from 'next/headers'
import crypto from 'crypto'

export const dynamic = 'force-dynamic'

interface OidcConfig {
  clientId: string
  clientSecret: string
  issuer: string
}

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const [conn] = await db
    .select()
    .from(sso_connections)
    .where(
      and(
        eq(sso_connections.slug, params.slug),
        eq(sso_connections.type, 'oidc'),
        eq(sso_connections.active, true)
      )
    )
    .limit(1)

  if (!conn) return NextResponse.json({ error: 'Connection not found' }, { status: 404 })

  const config = conn.config as unknown as OidcConfig
  const baseUrl = process.env['NEXTAUTH_URL'] ?? 'https://ssokit.threestack.io'
  const redirectUri = `${baseUrl}/api/sso/${params.slug}/oidc/callback`

  try {
    const issuer = await Issuer.discover(config.issuer)
    const client = new issuer.Client({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uris: [redirectUri],
      response_types: ['code'],
    })

    const state = crypto.randomBytes(16).toString('hex')
    const nonce = crypto.randomBytes(16).toString('hex')

    const cookieStore = await cookies()
    cookieStore.set(`oidc_state_${params.slug}`, state, {
      httpOnly: true,
      maxAge: 600,
      path: '/',
    })
    cookieStore.set(`oidc_nonce_${params.slug}`, nonce, {
      httpOnly: true,
      maxAge: 600,
      path: '/',
    })

    const authUrl = client.authorizationUrl({
      redirect_uri: redirectUri,
      scope: 'openid email profile',
      state,
      nonce,
    })

    return NextResponse.redirect(authUrl)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'OIDC discovery failed'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
