import { pgTable, uuid, text, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { users } from './users';
import { auditColumns } from './_columns';

export const documentStatusEnum = pgEnum('document_status', ['active', 'archived']);

/**
 * The generic document entity from the ERD — central storage for any file
 * (meeting minutes, compliance evidence, violation photos, contracts...).
 * Attached to specific entities via `document_links` (polymorphic) and
 * versioned via `document_versions`. This is the pattern that
 * `resident_documents` (residents) and `board_meetings.minutesUrl`
 * (governance) simplified for their Fase 1/2 scope.
 */
export const documents = pgTable(
  'documents',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    fileUrl: text('file_url').notNull(),
    fileType: text('file_type'),
    description: text('description'),
    uploadedBy: uuid('uploaded_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    status: documentStatusEnum('status').notNull().default('active'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('documents_tenant_idx').on(table.tenantId),
  }),
);
