import { pgTable, uuid, text, timestamp, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { users } from './users';
import { boardMeetings } from './board-meetings';
import { auditColumns } from './_columns';

export const proposalStatusEnum = pgEnum('proposal_status', [
  'draft',
  'open_for_voting',
  'approved',
  'rejected',
  'withdrawn',
]);

export const proposals = pgTable(
  'proposals',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    boardMeetingId: uuid('board_meeting_id')
      .notNull()
      .references(() => boardMeetings.id, { onDelete: 'cascade' }),
    proposedBy: uuid('proposed_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    title: text('title').notNull(),
    description: text('description'),
    status: proposalStatusEnum('status').notNull().default('draft'),
    votingDeadline: timestamp('voting_deadline', { withTimezone: true }),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('proposals_tenant_idx').on(table.tenantId),
    meetingIdx: index('proposals_meeting_idx').on(table.boardMeetingId),
    statusIdx: index('proposals_status_idx').on(table.status),
  }),
);
