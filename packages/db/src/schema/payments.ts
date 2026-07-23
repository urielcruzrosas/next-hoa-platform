import { pgTable, uuid, text, integer, timestamp, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { invoices } from './invoices';
import { auditColumns } from './_columns';

export const paymentMethodEnum = pgEnum('payment_method', [
  'cash',
  'check',
  'bank_transfer',
  'card',
  'other',
]);

export const paymentStatusEnum = pgEnum('payment_status', [
  'pending',
  'completed',
  'failed',
  'refunded',
]);

export const payments = pgTable(
  'payments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    invoiceId: uuid('invoice_id')
      .notNull()
      .references(() => invoices.id, { onDelete: 'restrict' }),
    amountCents: integer('amount_cents').notNull(),
    method: paymentMethodEnum('method').notNull().default('other'),
    referenceNumber: text('reference_number'),
    status: paymentStatusEnum('status').notNull().default('pending'),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('payments_tenant_idx').on(table.tenantId),
    invoiceIdx: index('payments_invoice_idx').on(table.invoiceId),
  }),
);
