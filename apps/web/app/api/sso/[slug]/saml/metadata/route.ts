import { NextRequest, NextResponse } from 'next/server'
import { db } from '@ssokit/db'
import { sso_connections } from '@ssokit/db/schema'
import { eq, and } from 'drizzle-orm'

export const dynamic = 'force-dynamic'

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
        eq(sso_connections.type, 'saml'),
        eq(sso_connections.active, true)
      )
    )
    .limit(1)

  if (!conn) return NextResponse.json({ error: 'Connection not found' }, { status: 404 })

  const baseUrl = process.env['NEXTAUTH_URL'] ?? 'https://ssokit.threestack.io'
  const metadata = `<?xml version="1.0"?>
<EntityDescriptor xmlns="urn:oasis:names:tc:SAML:2.0:metadata" entityID="${baseUrl}/api/sso/${params.slug}/saml/metadata">
  <SPSSODescriptor AuthnRequestsSigned="false" WantAssertionsSigned="true" protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol">
    <AssertionConsumerService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST" Location="${baseUrl}/api/sso/${params.slug}/saml/acs" index="0" isDefault="true"/>
  </SPSSODescriptor>
</EntityDescriptor>`

  return new NextResponse(metadata, {
    headers: { 'Content-Type': 'application/xml' },
  })
}
