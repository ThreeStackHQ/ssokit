import { NextRequest, NextResponse } from 'next/server'
import { auth } from '../../../../auth'
import { db } from '@ssokit/db'
import { audit_logs, subscriptions, workspaces } from '@ssokit/db/schema'
import { eq, and, gte, lte, desc } from 'drizzle-orm'
import type { SQL } from 'drizzle-orm'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const workspaceId = req.nextUrl.searchParams.get('workspaceId')
  const startDate = req.nextUrl.searchParams.get('startDate')
  const endDate = req.nextUrl.searchParams.get('endDate')

  if (!workspaceId)
    return NextResponse.json({ error: 'workspaceId required' }, { status: 400 })

  // Verify workspace exists
  const [ws] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId))
    .limit(1)
  if (!ws) return NextResponse.json({ error: 'Workspace not found' }, { status: 404 })

  // Team-tier only
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.workspaceId, workspaceId))
    .limit(1)

  if (sub?.tier !== 'team') {
    return NextResponse.json(
      { error: 'CSV export is a Team tier feature. Upgrade to unlock.' },
      { status: 402 }
    )
  }

  const conditions: SQL[] = [eq(audit_logs.workspaceId, workspaceId)]
  if (startDate) conditions.push(gte(audit_logs.createdAt, new Date(startDate)))
  if (endDate) conditions.push(lte(audit_logs.createdAt, new Date(endDate)))

  const logs = await db
    .select()
    .from(audit_logs)
    .where(and(...conditions))
    .orderBy(desc(audit_logs.createdAt))
    .limit(10000)

  const csvHeader = 'id,workspaceId,connectionId,userEmail,action,ipAddr,createdAt\n'
  const csvRows = logs
    .map((log) =>
      [
        log.id,
        log.workspaceId,
        log.connectionId ?? '',
        log.userEmail ?? '',
        log.action,
        log.ipAddr ?? '',
        log.createdAt.toISOString(),
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    )
    .join('\n')

  const csv = csvHeader + csvRows

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="audit-log-${workspaceId}.csv"`,
    },
  })
}
