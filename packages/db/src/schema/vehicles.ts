import { pgTable, uuid, text, integer, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { residentProfiles } from './resident-profiles';
import { auditColumns } from './_columns';

export const vehicles = pgTable(
  'vehicles',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    residentProfileId: uuid('resident_profile_id')
      .notNull()
      .references(() => residentProfiles.id, { onDelete: 'cascade' }),
    make: text('make').notNull(),
    model: text('model').notNull(),
    year: integer('year'),
    color: text('color'),
    licensePlate: text('license_plate').notNull(),
    parkingSpot: text('parking_spot'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('vehicles_tenant_idx').on(table.tenantId),
    residentProfileIdx: index('vehicles_resident_profile_idx').on(table.residentProfileId),
  }),
);
