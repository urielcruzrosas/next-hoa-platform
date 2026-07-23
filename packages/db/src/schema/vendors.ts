import { pgTable, uuid, text, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { auditColumns } from './_columns';

export const vendorStatusEnum = pgEnum('vendor_status', ['active', 'inactive', 'suspended']);

export const vendorServiceTypeEnum = pgEnum('vendor_service_type', [
  'plumbing',
  'electrical',
  'landscaping',
  'cleaning',
  'general_contractor',
  'security',
  'other',
]);

export const vendors = pgTable(
  'vendors',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    serviceType: vendorServiceTypeEnum('service_type').notNull().default('other'),
    contactEmail: text('contact_email'),
    contactPhone: text('contact_phone'),
    status: vendorStatusEnum('status').notNull().default('active'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('vendors_tenant_idx').on(table.tenantId),
  }),
);
