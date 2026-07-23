import { pgTable, uuid, text, date, pgEnum, index, unique } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { proposals } from './proposals';
import { auditColumns } from './_columns';

export const resolutionStatusEnum = pgEnum('resolution_status', [
  'active',
  'superseded',
  'repealed',
]);

/** 1:1 with proposals ("PROPOSAL ||--o{ RESOLUTION: becomes resolution" — enforced 1:1 here since a proposal becomes at most one official resolution). */
export const resolutions = pgTable(
  'resolutions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    proposalId: uuid('proposal_id')
      .notNull()
      .references(() => proposals.id, { onDelete: 'restrict' }),
    resolutionNumber: text('resolution_number').notNull(),
    summary: text('summary').notNull(),
    effectiveDate: date('effective_date'),
    status: resolutionStatusEnum('status').notNull().default('active'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('resolutions_tenant_idx').on(table.tenantId),
    oneResolutionPerProposal: unique('resolutions_proposal_unique').on(table.proposalId),
    resolutionNumberUnique: unique('resolutions_tenant_number_unique').on(
      table.tenantId,
      table.resolutionNumber,
    ),
  }),
);
