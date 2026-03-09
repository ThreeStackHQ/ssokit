import { NextRequest, NextResponse } from 'next/server'
import { getStripe } from '../../../../lib/stripe'
import { db } from '@ssokit/db'
import { subscriptions } from '@ssokit/db/schema'
import { eq } from 'drizzle-orm'
import type Stripe from 'stripe'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')
  const webhookSecret = process.env['STRIPE_WEBHOOK_SECRET']

  if (!sig || !webhookSecret) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  let event: Stripe.Event
  try {
    const stripe = getStripe()
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Webhook error'
    return NextResponse.json({ error: `Webhook error: ${msg}` }, { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const workspaceId = session.metadata?.workspaceId
      const tier = session.metadata?.tier
      const stripeCustomerId =
        typeof session.customer === 'string' ? session.customer : session.customer?.id ?? null
      const stripeSubscriptionId =
        typeof session.subscription === 'string'
          ? session.subscription
          : session.subscription?.id ?? null

      if (workspaceId && tier) {
        await db
          .update(subscriptions)
          .set({
            tier,
            status: 'active',
            stripeCustomerId: stripeCustomerId ?? undefined,
            stripeSubscriptionId: stripeSubscriptionId ?? undefined,
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.workspaceId, workspaceId))
      }
      break
    }

    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription
      const stripeSubId = sub.id
      const status = sub.status === 'active' ? 'active' : 'inactive'
      const currentPeriodEnd = new Date((sub as unknown as { current_period_end: number }).current_period_end * 1000)

      await db
        .update(subscriptions)
        .set({ status, currentPeriodEnd, updatedAt: new Date() })
        .where(eq(subscriptions.stripeSubscriptionId, stripeSubId))
      break
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription
      await db
        .update(subscriptions)
        .set({ tier: 'free', status: 'active', stripeSubscriptionId: null, updatedAt: new Date() })
        .where(eq(subscriptions.stripeSubscriptionId, sub.id))
      break
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice
      const stripeSubId =
        typeof invoice.subscription === 'string'
          ? invoice.subscription
          : (invoice.subscription as Stripe.Subscription | null)?.id ?? null

      if (stripeSubId) {
        await db
          .update(subscriptions)
          .set({ status: 'inactive', updatedAt: new Date() })
          .where(eq(subscriptions.stripeSubscriptionId, stripeSubId))
      }
      break
    }

    default:
      break
  }

  return NextResponse.json({ received: true })
}
