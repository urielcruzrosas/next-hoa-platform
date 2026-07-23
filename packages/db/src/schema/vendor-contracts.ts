import { pgTable, uuid, text, date, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { vendors } from './vendors';
import { auditColumns } from './_columns';

export const vendorContractStatusEnum = pgEnum('vendor_contract_status', [
  'active',
  'expired',
  'terminated',
]);

export const vendorContracts = pgTable(
  'vendor_contracts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    vendorId: uuid('vendor_id')
      .notNull()
      .references(() => vendors.id, { onDelete: 'cascade' }),
    contractNumber: text('contract_number').notNull(),
    startDate: date('start_date').notNull(),
    endDate: date('end_date'),
    terms: text('terms'),
    status: vendorContractStatusEnum('status').notNull().default('active'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('vendor_contracts_tenant_idx').on(table.tenantId),
    vendorIdx: index('vendor_contracts_vendor_idx').on(table.vendorId),
  }),
);
