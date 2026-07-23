import { pgTable, uuid, text, integer, date, pgEnum, index, unique } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { users } from './users';
import { units } from './units';
import { assessments } from './assessments';
import { maintenanceRequests } from './maintenance-requests';
import { auditColumns } from './_columns';

export const invoiceStatusEnum = pgEnum('invoice_status', [
  'draft',
  'issued',
  'paid',
  'overdue',
  'void',
]);

/**
 * An invoice always belongs to a unit; it may originate from a recurring
 * assessment ("Cuotas periódicas") or from a completed maintenance work
 * order ("Trabajo completado → Cobro"), per the ERD — both FKs are
 * nullable since an invoice can also be created ad hoc.
 */
export const invoices = pgTable(
  'invoices',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    unitId: uuid('unit_id')
      .notNull()
      .references(() => units.id, { onDelete: 'restrict' }),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    assessmentId: uuid('assessment_id').references(() => assessments.id, {
      onDelete: 'set null',
    }),
    maintenanceRequestId: uuid('maintenance_request_id').references(
      () => maintenanceRequests.id,
      { onDelete: 'set null' },
    ),
    invoiceNumber: text('invoice_number').notNull(),
    amountCents: integer('amount_cents').notNull(),
    dueDate: date('due_date').notNull(),
    issuedDate: date('issued_date'),
    status: invoiceStatusEnum('status').notNull().default('draft'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('invoices_tenant_idx').on(table.tenantId),
    unitIdx: index('invoices_unit_idx').on(table.unitId),
    statusIdx: index('invoices_status_idx').on(table.status),
    invoiceNumberUnique: unique('invoices_tenant_invoice_number_unique').on(
      table.tenantId,
      table.invoiceNumber,
    ),
  }),
);
