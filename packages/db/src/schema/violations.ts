import { pgTable, uuid, text, timestamp, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { users } from './users';
import { residentProfiles } from './resident-profiles';
import { units } from './units';
import { auditColumns } from './_columns';

export const violationStatusEnum = pgEnum('violation_status', [
  'reported',
  'under_review',
  'resolved',
  'dismissed',
]);

/**
 * violationType is free text (not an enum) since HOA rule categories vary
 * widely per association bylaws — validated at the Zod layer with a
 * reasonable max length instead of a fixed set.
 */
export const violations = pgTable(
  'violations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    residentProfileId: uuid('resident_profile_id')
      .notNull()
      .references(() => residentProfiles.id, { onDelete: 'restrict' }),
    unitId: uuid('unit_id').references(() => units.id, { onDelete: 'set null' }),
    violationType: text('violation_type').notNull(),
    description: text('description').notNull(),
    status: violationStatusEnum('status').notNull().default('reported'),
    reportedBy: uuid('reported_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    reportedAt: timestamp('reported_at', { withTimezone: true }).defaultNow().notNull(),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('violations_tenant_idx').on(table.tenantId),
    residentProfileIdx: index('violations_resident_profile_idx').on(table.residentProfileId),
    statusIdx: index('violations_status_idx').on(table.status),
  }),
);
