import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

// Module-level singleton
let _db: ReturnType<typeof drizzle<typeof schema>> | undefined

export function getDb(): ReturnType<typeof drizzle<typeof schema>> {
  if (!_db) {
    const connectionString = process.env['DATABASE_URL']
    if (!connectionString) throw new Error('DATABASE_URL is not set')
    const client = postgres(connectionString)
    _db = drizzle(client, { schema })
  }
  return _db
}

// For server-side usage — call getDb() explicitly in server components/actions
export { schema }
