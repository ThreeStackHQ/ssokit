import { NextRequest, NextResponse } from 'next/server'
import { auth } from '../../../../auth'
import { getStripe } from '../../../../lib/stripe'
import { db } from '@ssokit/db'
import { subscriptions, workspaces } from '@ssokit/db/schema'
import { eq } from 'drizzle-orm'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = (await req.json()) as { workspaceId?: string }
  const { workspaceId } = body
  if (!workspaceId)
    return NextResponse.json({ error: 'workspaceId required' }, { status: 400 })

  // Verify workspace
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId))
    .limit(1)
  if (!ws) return NextResponse.json({ error: 'Workspace not found' }, { status: 404 })

  // Get subscription
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.workspaceId, workspaceId))
    .limit(1)

  if (!sub?.stripeCustomerId) {
    return NextResponse.json({ error: 'No billing account found' }, { status: 400 })
  }

  const stripe = getStripe()
  const baseUrl = process.env['NEXTAUTH_URL'] ?? 'https://ssokit.threestack.io'

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: sub.stripeCustomerId,
    return_url: `${baseUrl}/dashboard/billing`,
  })

  return NextResponse.json({ url: portalSession.url })
}
