import { pgTable, uuid, text, date, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { auditColumns } from './_columns';

export const complianceAuditTypeEnum = pgEnum('compliance_audit_type', [
  'regulatory',
  'internal',
  'financial',
  'safety',
]);

export const complianceAuditStatusEnum = pgEnum('compliance_audit_status', [
  'scheduled',
  'in_progress',
  'completed',
  'failed',
]);

export const complianceAudits = pgTable(
  'compliance_audits',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    auditType: complianceAuditTypeEnum('audit_type').notNull().default('internal'),
    scheduledDate: date('scheduled_date').notNull(),
    completedDate: date('completed_date'),
    status: complianceAuditStatusEnum('status').notNull().default('scheduled'),
    findings: text('findings'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('compliance_audits_tenant_idx').on(table.tenantId),
  }),
);
