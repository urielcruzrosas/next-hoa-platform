import { pgTable, uuid, text, date, integer, pgEnum, index, unique } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { maintenanceRequests } from './maintenance-requests';
import { vendors } from './vendors';
import { auditColumns } from './_columns';

export const workOrderStatusEnum = pgEnum('work_order_status', [
  'pending',
  'scheduled',
  'in_progress',
  'completed',
  'cancelled',
]);

/**
 * 1:1 with maintenance_requests ("MAINTENANCE_REQUEST ||--|| WORK_ORDER:
 * generates" in the ERD) — enforced with a unique constraint on
 * maintenance_request_id rather than making it the primary key, so the
 * work order keeps its own identity/lifecycle.
 */
export const workOrders = pgTable(
  'work_orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    maintenanceRequestId: uuid('maintenance_request_id')
      .notNull()
      .references(() => maintenanceRequests.id, { onDelete: 'cascade' }),
    vendorId: uuid('vendor_id').references(() => vendors.id, { onDelete: 'set null' }),
    status: workOrderStatusEnum('status').notNull().default('pending'),
    scheduledDate: date('scheduled_date'),
    completedDate: date('completed_date'),
    costEstimateCents: integer('cost_estimate_cents'),
    notes: text('notes'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('work_orders_tenant_idx').on(table.tenantId),
    vendorIdx: index('work_orders_vendor_idx').on(table.vendorId),
    oneWorkOrderPerRequest: unique('work_orders_maintenance_request_unique').on(
      table.maintenanceRequestId,
    ),
  }),
);
