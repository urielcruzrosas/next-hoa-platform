import { timestamp, text } from 'drizzle-orm/pg-core';

/**
 * Standard audit + soft-delete columns applied to every tenant-scoped table,
 * per the ERD "Patrón de Soft Delete + Auditoría".
 * Usage: { ...id, ...tenantScoped, ...auditColumns }
 */
export const auditColumns = {
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  createdBy: text('created_by'),
  updatedBy: text('updated_by'),
};
