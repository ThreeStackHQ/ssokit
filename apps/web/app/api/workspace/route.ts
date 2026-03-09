import { NextResponse } from 'next/server'
import { auth } from '../../../auth'
import { db } from '@ssokit/db'
import { workspaces, users } from '@ssokit/db/schema'
import { eq } from 'drizzle-orm'

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await auth()
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Get current user
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, session.user.email))
    .limit(1)

  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  // Get or create workspace for this user
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.ownerId, user.id))
    .limit(1)

  if (ws) return NextResponse.json({ workspace: ws })

  // Auto-create workspace on first login
  const slug = session.user.email.split('@')[0]!.toLowerCase().replace(/[^a-z0-9]/g, '-')
  const [newWs] = await db
    .insert(workspaces)
    .values({ name: slug, slug, ownerId: user.id })
    .returning()

  return NextResponse.json({ workspace: newWs })
}
