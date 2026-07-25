import { pgTable, uuid, pgEnum, timestamp, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { users } from './users';
import { documents } from './documents';

/**
 * Every entity a document can be attached to, per the ERD's DOCUMENT_LINK
 * fan-out (resident profiles, maintenance requests, invoices, units, board
 * meetings) plus `violation` for this domain's own use.
 */
export const documentLinkEntityTypeEnum = pgEnum('document_link_entity_type', [
  'resident_profile',
  'maintenance_request',
  'invoice',
  'unit',
  'board_meeting',
  'violation',
]);

/**
 * Semi-polymorphic link: (entityType, entityId) is NOT a real foreign key
 * (Postgres can't FK against a dynamic table), so integrity for entityId is
 * enforced at the service layer (see service.ts's `assertEntityExists`
 * dispatch table) rather than the database — a deliberate, documented
 * trade-off from the ERD ("patrón semi-polimórfico limpio").
 */
export const documentLinks = pgTable(
  'document_links',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    documentId: uuid('document_id')
      .notNull()
      .references(() => documents.id, { onDelete: 'cascade' }),
    entityType: documentLinkEntityTypeEnum('entity_type').notNull(),
    entityId: uuid('entity_id').notNull(),
    linkedBy: uuid('linked_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    tenantIdx: index('document_links_tenant_idx').on(table.tenantId),
    documentIdx: index('document_links_document_idx').on(table.documentId),
    entityIdx: index('document_links_entity_idx').on(table.entityType, table.entityId),
  }),
);
