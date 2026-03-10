import { NextRequest, NextResponse } from 'next/server'
import { auth } from '../../../auth'
import { db } from '@ssokit/db'
import { sso_connections, workspaces, subscriptions, users } from '@ssokit/db/schema'
import { eq, and, sql } from 'drizzle-orm'
import { z } from 'zod'
import { customAlphabet } from 'nanoid'

export const dynamic = 'force-dynamic'

const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 8)

const TIER_LIMITS: Record<string, number> = { free: 1, pro: 5, team: Infinity }

const createSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['saml', 'oidc']),
  workspaceId: z.string().uuid(),
  config: z.object({
    // SAML fields
    ssoUrl: z.string().url().optional(),
    entityId: z.string().optional(),
    certificate: z.string().optional(),
    // OIDC fields
    clientId: z.string().optional(),
    clientSecret: z.string().optional(),
    issuer: z.string().optional(),
  }),
})

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const workspaceSlug = req.nextUrl.searchParams.get('workspace') ?? ''
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.slug, workspaceSlug))
    .limit(1)
  if (!ws) return NextResponse.json({ error: 'Workspace not found' }, { status: 404 })

  // IDOR fix: verify the requesting user owns this workspace
  const [owner] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, session.user.email))
    .limit(1)
  if (!owner || ws.ownerId !== owner.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const connections = await db
    .select({
      id: sso_connections.id,
      name: sso_connections.name,
      type: sso_connections.type,
      active: sso_connections.active,
      slug: sso_connections.slug,
      createdAt: sso_connections.createdAt,
      loginCount:
        sql<number>`(SELECT COUNT(*) FROM sso_sessions WHERE connection_id = ${sso_connections.id})::int`,
    })
    .from(sso_connections)
    .where(eq(sso_connections.workspaceId, ws.id))

  return NextResponse.json({ connections })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = (await req.json()) as unknown
    const { workspaceId, name, type, config } = createSchema.parse(body)

    // Verify workspace exists
    const [ws] = await db
      .select()
      .from(workspaces)
      .where(and(eq(workspaces.id, workspaceId)))
      .limit(1)
    if (!ws) return NextResponse.json({ error: 'Workspace not found' }, { status: 404 })

    // Tier check
    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.workspaceId, workspaceId))
      .limit(1)
    const tier = sub?.tier ?? 'free'
    const tierLimit = TIER_LIMITS[tier] ?? 1

    const [countRow] = await db
      .select({ count: sql<number>`COUNT(*)::int` })
      .from(sso_connections)
      .where(eq(sso_connections.workspaceId, workspaceId))

    const count = countRow?.count ?? 0
    if (count >= tierLimit) {
      return NextResponse.json(
        { error: `Your ${tier} plan allows max ${tierLimit} connection(s). Upgrade to add more.` },
        { status: 402 }
      )
    }

    const slug = nanoid()
    const [conn] = await db
      .insert(sso_connections)
      .values({ workspaceId, name, type, config, slug, active: true })
      .returning()

    return NextResponse.json({ connection: conn }, { status: 201 })
  } catch (e: unknown) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors }, { status: 400 })
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
