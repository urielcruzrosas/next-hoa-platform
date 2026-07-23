import { pgTable, uuid, text, integer, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { budgets } from './budgets';
import { auditColumns } from './_columns';

export const budgetLines = pgTable(
  'budget_lines',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    budgetId: uuid('budget_id')
      .notNull()
      .references(() => budgets.id, { onDelete: 'cascade' }),
    category: text('category').notNull(),
    allocatedAmountCents: integer('allocated_amount_cents').notNull(),
    notes: text('notes'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('budget_lines_tenant_idx').on(table.tenantId),
    budgetIdx: index('budget_lines_budget_idx').on(table.budgetId),
  }),
);
