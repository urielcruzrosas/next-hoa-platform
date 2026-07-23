import { pgTable, uuid, text, jsonb, timestamp, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';

export const auditActionEnum = pgEnum('audit_action', [
  'create',
  'update',
  'delete',
  'read_sensitive',
  'login',
  'logout',
  'login_failed',
  'permission_denied',
  'step_up_verified',
]);

/**
 * Immutable audit trail (Zero Trust: "Audit everything").
 * No updatedAt / deletedAt on purpose — rows are never modified or removed.
 * Application layer must INSERT-only; enforce with a REVOKE UPDATE/DELETE
 * grant in production (see rls/policies.sql).
 */
export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    actorId: uuid('actor_id'),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull(),
    action: auditActionEnum('action').notNull(),
    before: jsonb('before'),
    after: jsonb('after'),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    tenantIdx: index('audit_logs_tenant_idx').on(table.tenantId),
    entityIdx: index('audit_logs_entity_idx').on(table.entityType, table.entityId),
    createdAtIdx: index('audit_logs_created_at_idx').on(table.createdAt),
  }),
);
