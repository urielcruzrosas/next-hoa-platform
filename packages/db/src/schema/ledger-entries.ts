import { pgTable, uuid, text, integer, timestamp, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { invoices } from './invoices';
import { payments } from './payments';
import { budgetLines } from './budget-lines';

export const ledgerEntryTypeEnum = pgEnum('ledger_entry_type', ['debit', 'credit']);

/**
 * Append-only accounting ledger — posted from invoices (debit) and
 * completed payments (credit), optionally tagged against a budget line.
 * Like audit_logs, this table is intended to be insert-only from the
 * application; the migration script revokes UPDATE/DELETE for the app role
 * (see rls/policies.sql) since a real accounting ledger must never be
 * edited in place — corrections are posted as new offsetting entries.
 */
export const ledgerEntries = pgTable(
  'ledger_entries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    entryType: ledgerEntryTypeEnum('entry_type').notNull(),
    amountCents: integer('amount_cents').notNull(),
    description: text('description'),
    invoiceId: uuid('invoice_id').references(() => invoices.id, { onDelete: 'set null' }),
    paymentId: uuid('payment_id').references(() => payments.id, { onDelete: 'set null' }),
    budgetLineId: uuid('budget_line_id').references(() => budgetLines.id, {
      onDelete: 'set null',
    }),
    postedAt: timestamp('posted_at', { withTimezone: true }).defaultNow().notNull(),
    createdBy: text('created_by'),
  },
  (table) => ({
    tenantIdx: index('ledger_entries_tenant_idx').on(table.tenantId),
    invoiceIdx: index('ledger_entries_invoice_idx').on(table.invoiceId),
    postedAtIdx: index('ledger_entries_posted_at_idx').on(table.postedAt),
  }),
);
