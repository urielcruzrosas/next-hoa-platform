import { pgTable, uuid, index, primaryKey } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { workOrders } from './work-orders';
import { maintenanceAssets } from './maintenance-assets';

/** Join table: "WORK_ORDER ||--o{ MAINTENANCE_ASSET: uses assets" (many-to-many). */
export const workOrderAssets = pgTable(
  'work_order_assets',
  {
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    workOrderId: uuid('work_order_id')
      .notNull()
      .references(() => workOrders.id, { onDelete: 'cascade' }),
    assetId: uuid('asset_id')
      .notNull()
      .references(() => maintenanceAssets.id, { onDelete: 'restrict' }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.workOrderId, table.assetId] }),
    tenantIdx: index('work_order_assets_tenant_idx').on(table.tenantId),
  }),
);
