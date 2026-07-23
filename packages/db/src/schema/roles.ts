import { pgTable, uuid, text, jsonb } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { auditColumns } from './_columns';

/**
 * tenant_id is nullable: system-wide roles (e.g. "super_admin") have
 * tenant_id = NULL and are excluded from tenant RLS by design (see rls/policies.sql).
 */
export const roles = pgTable('roles', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').references(() => tenants.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  /** RBAC/ABAC permission strings, e.g. ["maintenance:write", "accounting:read"] */
  permissions: jsonb('permissions').$type<string[]>().notNull().default([]),
  ...auditColumns,
});
