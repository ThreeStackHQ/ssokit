import { NextRequest, NextResponse } from 'next/server'
import { auth } from '../../../auth'
import { db } from '@ssokit/db'
import { audit_logs } from '@ssokit/db/schema'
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
  const limitParam = req.nextUrl.searchParams.get('limit')
  const limit = Math.min(parseInt(limitParam ?? '50', 10) || 50, 50)

  if (!workspaceId)
    return NextResponse.json({ error: 'workspaceId required' }, { status: 400 })

  const conditions: SQL[] = [eq(audit_logs.workspaceId, workspaceId)]
  if (startDate) conditions.push(gte(audit_logs.createdAt, new Date(startDate)))
  if (endDate) conditions.push(lte(audit_logs.createdAt, new Date(endDate)))

  const logs = await db
    .select()
    .from(audit_logs)
    .where(and(...conditions))
    .orderBy(desc(audit_logs.createdAt))
    .limit(limit)

  return NextResponse.json({ logs, total: logs.length })
}
