import { pgTable, uuid, text, integer, timestamp, index, unique } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { users } from './users';
import { documents } from './documents';

/**
 * Append-only version history for a document — no soft-delete/update
 * columns, same reasoning as `votes`/`audit_logs`: a new version is
 * appended, an old one is never edited or removed.
 */
export const documentVersions = pgTable(
  'document_versions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    documentId: uuid('document_id')
      .notNull()
      .references(() => documents.id, { onDelete: 'cascade' }),
    versionNumber: integer('version_number').notNull(),
    fileUrl: text('file_url').notNull(),
    notes: text('notes'),
    uploadedBy: uuid('uploaded_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    tenantIdx: index('document_versions_tenant_idx').on(table.tenantId),
    documentIdx: index('document_versions_document_idx').on(table.documentId),
    oneVersionNumberPerDocument: unique('document_versions_document_version_unique').on(
      table.documentId,
      table.versionNumber,
    ),
  }),
);
