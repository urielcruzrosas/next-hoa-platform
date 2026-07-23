import { pgTable, uuid, text, boolean, pgEnum } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { auditColumns } from './_columns';

export const userStatusEnum = pgEnum('user_status', ['active', 'invited', 'disabled']);

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id')
    .notNull()
    .references(() => tenants.id, { onDelete: 'cascade' }),
  email: text('email').notNull(),
  fullName: text('full_name').notNull(),
  passwordHash: text('password_hash'), // nullable: WebAuthn/OAuth-only users
  status: userStatusEnum('status').notNull().default('invited'),
  mfaEnabled: boolean('mfa_enabled').notNull().default(false),
  ...auditColumns,
});
