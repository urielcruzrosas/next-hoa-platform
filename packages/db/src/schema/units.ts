import { pgTable, uuid, text, integer, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { auditColumns } from './_columns';

export const unitStatusEnum = pgEnum('unit_status', [
  'active',
  'inactive',
  'under_renovation',
]);

export const unitOwnershipEnum = pgEnum('unit_ownership_type', ['owned', 'rented']);

/**
 * A physical property unit within a tenant (HOA). Owned by the `residents`
 * domain since a unit's lifecycle is driven by who lives there — other
 * domains (maintenance, accounting) will reference `units.id` as a foreign
 * key once implemented, importing the table from @hoa/db like this file does.
 */
export const units = pgTable(
  'units',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    unitNumber: text('unit_number').notNull(),
    addressLine: text('address_line'),
    floor: text('floor'),
    sqft: integer('sqft'),
    ownershipType: unitOwnershipEnum('ownership_type').notNull().default('owned'),
    status: unitStatusEnum('status').notNull().default('active'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('units_tenant_idx').on(table.tenantId),
  }),
);
