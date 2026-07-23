import { pgTable, uuid, text, date, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { auditColumns } from './_columns';

export const maintenanceAssetStatusEnum = pgEnum('maintenance_asset_status', [
  'in_service',
  'under_repair',
  'retired',
]);

/** The "inventory" from Fase 1's scope: tools/equipment owned by the HOA. */
export const maintenanceAssets = pgTable(
  'maintenance_assets',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    category: text('category'),
    serialNumber: text('serial_number'),
    location: text('location'),
    status: maintenanceAssetStatusEnum('status').notNull().default('in_service'),
    purchaseDate: date('purchase_date'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('maintenance_assets_tenant_idx').on(table.tenantId),
  }),
);
