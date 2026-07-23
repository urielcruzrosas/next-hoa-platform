import { pgTable, uuid, text, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { residentProfiles } from './resident-profiles';
import { auditColumns } from './_columns';

export const residentDocumentTypeEnum = pgEnum('resident_document_type', [
  'id_verification',
  'lease_agreement',
  'proof_of_ownership',
  'other',
]);

/**
 * Simplified, resident-scoped document record for Fase 1. The ERD's fully
 * polymorphic DOCUMENT / DOCUMENT_LINK pattern (documents attached to any
 * entity: units, invoices, board meetings, violations...) is deferred to the
 * `compliance` domain, which will own the generic `documents` +
 * `document_links` tables. This table only covers "documentos del residente"
 * from the Fase 1 scope (perfiles, historial, documentos, vehículos).
 */
export const residentDocuments = pgTable(
  'resident_documents',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    residentProfileId: uuid('resident_profile_id')
      .notNull()
      .references(() => residentProfiles.id, { onDelete: 'cascade' }),
    documentType: residentDocumentTypeEnum('document_type').notNull().default('other'),
    fileName: text('file_name').notNull(),
    fileUrl: text('file_url').notNull(),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('resident_documents_tenant_idx').on(table.tenantId),
    residentProfileIdx: index('resident_documents_resident_profile_idx').on(
      table.residentProfileId,
    ),
  }),
);
