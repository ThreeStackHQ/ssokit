import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@ssokit/db'
import { users, workspaces, subscriptions } from '@ssokit/db/schema'
import { eq } from 'drizzle-orm'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  workspaceName: z.string().min(1),
})

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as unknown
    const { email, password, name, workspaceName } = schema.parse(body)

    const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1)
    if (existing) return NextResponse.json({ error: 'Email already in use' }, { status: 409 })

    const passwordHash = await bcrypt.hash(password, 12)
    const slug = workspaceName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 32)

    const [user] = await db.insert(users).values({ email, name, passwordHash }).returning()
    if (!user) throw new Error('Failed to create user')
    const [workspace] = await db
      .insert(workspaces)
      .values({ name: workspaceName, slug, ownerId: user.id })
      .returning()
    if (!workspace) throw new Error('Failed to create workspace')
    await db
      .insert(subscriptions)
      .values({ workspaceId: workspace.id, tier: 'free', status: 'active' })

    return NextResponse.json({ success: true })
  } catch (e: unknown) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors }, { status: 400 })
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
