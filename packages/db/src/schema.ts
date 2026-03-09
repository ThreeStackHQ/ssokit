import { pgTable, uuid, text, timestamp, pgEnum, jsonb } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// Enums
export const ssoConnectionTypeEnum = pgEnum('sso_connection_type', ['saml', 'oidc'])
export const ssoConnectionStatusEnum = pgEnum('sso_connection_status', ['active', 'inactive'])
export const subscriptionTierEnum = pgEnum('subscription_tier', ['free', 'pro', 'team'])
export const subscriptionStatusEnum = pgEnum('subscription_status', ['active', 'inactive', 'canceled'])

// Users
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name'),
  passwordHash: text('password_hash'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Workspaces
export const workspaces = pgTable('workspaces', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// SSO Connections (one per IdP per workspace)
export const ssoConnections = pgTable('sso_connections', {
  id: uuid('id').defaultRandom().primaryKey(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  type: ssoConnectionTypeEnum('type').notNull(),
  status: ssoConnectionStatusEnum('status').notNull().default('inactive'),
  config: jsonb('config').notNull().default({}),  // SAML metadata or OIDC client config
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// SSO Audit Log (immutable)
export const ssoAuditLog = pgTable('sso_audit_log', {
  id: uuid('id').defaultRandom().primaryKey(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  connectionId: uuid('connection_id').references(() => ssoConnections.id, { onDelete: 'set null' }),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  event: text('event').notNull(),  // 'sso_login', 'sso_login_failed', 'connection_created', etc.
  metadata: jsonb('metadata').notNull().default({}),
  ip: text('ip'),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Subscriptions
export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tier: subscriptionTierEnum('tier').notNull().default('free'),
  status: subscriptionStatusEnum('status').notNull().default('active'),
  stripeCustomerId: text('stripe_customer_id'),
  stripeSubscriptionId: text('stripe_subscription_id'),
  currentPeriodEnd: timestamp('current_period_end'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  workspaces: many(workspaces),
  subscription: one(subscriptions, { fields: [users.id], references: [subscriptions.userId] }),
}))

export const workspacesRelations = relations(workspaces, ({ one, many }) => ({
  owner: one(users, { fields: [workspaces.userId], references: [users.id] }),
  ssoConnections: many(ssoConnections),
  auditLog: many(ssoAuditLog),
}))

export const ssoConnectionsRelations = relations(ssoConnections, ({ one }) => ({
  workspace: one(workspaces, { fields: [ssoConnections.workspaceId], references: [workspaces.id] }),
}))

// TypeScript types
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Workspace = typeof workspaces.$inferSelect
export type NewWorkspace = typeof workspaces.$inferInsert
export type SsoConnection = typeof ssoConnections.$inferSelect
export type NewSsoConnection = typeof ssoConnections.$inferInsert
export type SsoAuditLog = typeof ssoAuditLog.$inferSelect
export type Subscription = typeof subscriptions.$inferSelect
