import { pgTable, uuid, text, date, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { users } from './users';
import { units } from './units';
import { auditColumns } from './_columns';

export const residentTypeEnum = pgEnum('resident_type', ['owner', 'tenant', 'family_member']);

export const residentStatusEnum = pgEnum('resident_status', [
  'active',
  'inactive',
  'moved_out',
]);

/**
 * Links a `users` row to a `units` row — the ERD's RESIDENT_PROFILE entity.
 * One user can have more than one profile over time (e.g. moves between
 * units), so this is intentionally its own table rather than columns on
 * `users`.
 */
export const residentProfiles = pgTable(
  'resident_profiles',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    unitId: uuid('unit_id')
      .notNull()
      .references(() => units.id, { onDelete: 'restrict' }),
    residentType: residentTypeEnum('resident_type').notNull().default('owner'),
    status: residentStatusEnum('status').notNull().default('active'),
    moveInDate: date('move_in_date'),
    moveOutDate: date('move_out_date'),
    notes: text('notes'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('resident_profiles_tenant_idx').on(table.tenantId),
    unitIdx: index('resident_profiles_unit_idx').on(table.unitId),
    userIdx: index('resident_profiles_user_idx').on(table.userId),
  }),
);
