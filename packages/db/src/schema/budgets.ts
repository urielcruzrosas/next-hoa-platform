import { pgTable, uuid, text, integer, pgEnum, index, unique } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { auditColumns } from './_columns';

export const budgetStatusEnum = pgEnum('budget_status', ['draft', 'active', 'closed']);

export const budgets = pgTable(
  'budgets',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    fiscalYear: integer('fiscal_year').notNull(),
    totalAmountCents: integer('total_amount_cents').notNull().default(0),
    status: budgetStatusEnum('status').notNull().default('draft'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('budgets_tenant_idx').on(table.tenantId),
    tenantFiscalYearUnique: unique('budgets_tenant_fiscal_year_unique').on(
      table.tenantId,
      table.fiscalYear,
    ),
  }),
);
