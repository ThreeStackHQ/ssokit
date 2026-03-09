import { db } from '@ssokit/db'
import { subscriptions } from '@ssokit/db/schema'
import { eq } from 'drizzle-orm'

const TIER_CONNECTION_LIMITS: Record<string, number> = {
  free: 1,
  pro: 5,
  team: Infinity,
}

export async function getWorkspaceTier(workspaceId: string): Promise<string> {
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.workspaceId, workspaceId))
    .limit(1)
  return sub?.tier ?? 'free'
}

export function getConnectionLimit(tier: string): number {
  return TIER_CONNECTION_LIMITS[tier] ?? 1
}

export function isTeamTier(tier: string): boolean {
  return tier === 'team'
}
