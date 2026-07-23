import { pgTable, uuid, text, integer, date, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { auditColumns } from './_columns';

export const assessmentFrequencyEnum = pgEnum('assessment_frequency', [
  'monthly',
  'quarterly',
  'annual',
  'one_time',
]);

export const assessmentStatusEnum = pgEnum('assessment_status', ['active', 'inactive']);

/** A periodic-dues definition (e.g. "2026 HOA monthly fee"). Generates invoices per unit. */
export const assessments = pgTable(
  'assessments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    description: text('description'),
    amountCents: integer('amount_cents').notNull(),
    frequency: assessmentFrequencyEnum('frequency').notNull().default('monthly'),
    periodStart: date('period_start'),
    periodEnd: date('period_end'),
    status: assessmentStatusEnum('status').notNull().default('active'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('assessments_tenant_idx').on(table.tenantId),
  }),
);
