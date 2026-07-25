import { pgTable, uuid, text, timestamp, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { users } from './users';
import { complianceAudits } from './compliance-audits';
import { documents } from './documents';

/** Evidence attached to an audit — always backed by a `documents` row. */
export const complianceEvidence = pgTable(
  'compliance_evidence',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    auditId: uuid('audit_id')
      .notNull()
      .references(() => complianceAudits.id, { onDelete: 'cascade' }),
    documentId: uuid('document_id')
      .notNull()
      .references(() => documents.id, { onDelete: 'restrict' }),
    description: text('description'),
    collectedBy: uuid('collected_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    collectedAt: timestamp('collected_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    tenantIdx: index('compliance_evidence_tenant_idx').on(table.tenantId),
    auditIdx: index('compliance_evidence_audit_idx').on(table.auditId),
  }),
);
