import { NextRequest, NextResponse } from 'next/server'
import { auth } from '../../../../auth'
import { getStripe } from '../../../../lib/stripe'

export const dynamic = 'force-dynamic'

const PRICES: Record<string, string> = {
  pro: process.env['STRIPE_PRICE_PRO'] ?? '',
  team: process.env['STRIPE_PRICE_TEAM'] ?? '',
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = (await req.json()) as { tier?: string; workspaceId?: string }
  const { tier, workspaceId } = body

  if (!tier || !workspaceId)
    return NextResponse.json({ error: 'tier and workspaceId required' }, { status: 400 })

  const priceId = PRICES[tier]
  if (!priceId) return NextResponse.json({ error: 'Invalid tier' }, { status: 400 })

  const stripe = getStripe()
  const baseUrl = process.env['NEXTAUTH_URL'] ?? 'https://ssokit.threestack.io'

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    metadata: { workspaceId, tier },
    success_url: `${baseUrl}/dashboard?upgraded=true`,
    cancel_url: `${baseUrl}/dashboard/billing`,
    customer_email: session.user.email,
  })

  return NextResponse.json({ url: checkoutSession.url })
}
