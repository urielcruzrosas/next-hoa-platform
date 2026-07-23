import { pgTable, uuid, timestamp, pgEnum, index, unique } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { users } from './users';
import { proposals } from './proposals';

export const voteChoiceEnum = pgEnum('vote_choice', ['for', 'against', 'abstain']);

/**
 * No soft-delete/audit columns on purpose: a cast vote is immutable (like
 * audit_logs / ledger_entries) — corrections happen by proposing again, not
 * by editing a vote. One vote per user per proposal, enforced by a unique
 * constraint (defense in depth alongside the service-layer check).
 */
export const votes = pgTable(
  'votes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    proposalId: uuid('proposal_id')
      .notNull()
      .references(() => proposals.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    choice: voteChoiceEnum('choice').notNull(),
    castAt: timestamp('cast_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    tenantIdx: index('votes_tenant_idx').on(table.tenantId),
    proposalIdx: index('votes_proposal_idx').on(table.proposalId),
    oneVotePerUser: unique('votes_proposal_user_unique').on(table.proposalId, table.userId),
  }),
);
