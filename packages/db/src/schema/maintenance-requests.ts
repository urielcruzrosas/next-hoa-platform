import { pgTable, uuid, text, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { users } from './users';
import { units } from './units';
import { auditColumns } from './_columns';

export const maintenanceRequestCategoryEnum = pgEnum('maintenance_request_category', [
  'plumbing',
  'electrical',
  'structural',
  'landscaping',
  'common_area',
  'other',
]);

export const maintenanceRequestPriorityEnum = pgEnum('maintenance_request_priority', [
  'low',
  'medium',
  'high',
  'urgent',
]);

export const maintenanceRequestStatusEnum = pgEnum('maintenance_request_status', [
  'open',
  'in_progress',
  'on_hold',
  'resolved',
  'cancelled',
]);

/**
 * unitId is nullable: a request can be about a common area rather than a
 * specific unit (per ERD note "UNIT ||--o{ MAINTENANCE_REQUEST : has requests",
 * but common-area maintenance has no owning unit).
 */
export const maintenanceRequests = pgTable(
  'maintenance_requests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    unitId: uuid('unit_id').references(() => units.id, { onDelete: 'set null' }),
    submittedBy: uuid('submitted_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    title: text('title').notNull(),
    description: text('description'),
    category: maintenanceRequestCategoryEnum('category').notNull().default('other'),
    priority: maintenanceRequestPriorityEnum('priority').notNull().default('medium'),
    status: maintenanceRequestStatusEnum('status').notNull().default('open'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('maintenance_requests_tenant_idx').on(table.tenantId),
    unitIdx: index('maintenance_requests_unit_idx').on(table.unitId),
    statusIdx: index('maintenance_requests_status_idx').on(table.status),
  }),
);
