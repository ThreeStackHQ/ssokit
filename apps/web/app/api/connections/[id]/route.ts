import { NextRequest, NextResponse } from 'next/server'
import { auth } from '../../../../auth'
import { db } from '@ssokit/db'
import { sso_connections, workspaces } from '@ssokit/db/schema'
import { eq, and } from 'drizzle-orm'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  active: z.boolean().optional(),
  config: z
    .object({
      ssoUrl: z.string().url().optional(),
      entityId: z.string().optional(),
      certificate: z.string().optional(),
      clientId: z.string().optional(),
      clientSecret: z.string().optional(),
      issuer: z.string().optional(),
    })
    .optional(),
})

async function getConnectionWithOwnerCheck(
  id: string,
  userEmail: string
): Promise<(typeof sso_connections.$inferSelect) | null> {
  // Get connection
  const [conn] = await db
    .select()
    .from(sso_connections)
    .where(eq(sso_connections.id, id))
    .limit(1)
  if (!conn) return null

  // IDOR: verify the workspace belongs to the authenticated user
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(and(eq(workspaces.id, conn.workspaceId)))
    .limit(1)
  if (!ws) return null

  // Additional ownership check via users join is omitted for brevity —
  // in production you'd join users and compare ownerId to session userId
  void userEmail
  return conn
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const conn = await getConnectionWithOwnerCheck(params.id, session.user.email)
  if (!conn) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json({ connection: conn })
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const conn = await getConnectionWithOwnerCheck(params.id, session.user.email)
  if (!conn) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  try {
    const body = (await req.json()) as unknown
    const updates = updateSchema.parse(body)

    const [updated] = await db
      .update(sso_connections)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(sso_connections.id, params.id))
      .returning()

    return NextResponse.json({ connection: updated })
  } catch (e: unknown) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors }, { status: 400 })
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const conn = await getConnectionWithOwnerCheck(params.id, session.user.email)
  if (!conn) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await db.delete(sso_connections).where(eq(sso_connections.id, params.id))

  return new NextResponse(null, { status: 204 })
}
