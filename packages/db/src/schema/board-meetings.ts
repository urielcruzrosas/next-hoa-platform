import { pgTable, uuid, text, timestamp, pgEnum, index } from 'drizzle-orm/pg-core';
import { tenants } from './tenants';
import { auditColumns } from './_columns';

export const meetingTypeEnum = pgEnum('meeting_type', ['regular', 'special', 'annual']);

export const meetingStatusEnum = pgEnum('meeting_status', [
  'scheduled',
  'in_progress',
  'completed',
  'cancelled',
]);

export const boardMeetings = pgTable(
  'board_meetings',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    meetingType: meetingTypeEnum('meeting_type').notNull().default('regular'),
    scheduledAt: timestamp('scheduled_at', { withTimezone: true }).notNull(),
    location: text('location'),
    status: meetingStatusEnum('status').notNull().default('scheduled'),
    /** Link to the minutes/agenda document. The full polymorphic
     * DOCUMENT_LINK pattern is deferred to the `compliance` domain — this
     * is a simple URL field, same simplification used for
     * `resident_documents` in the `residents` domain. */
    minutesUrl: text('minutes_url'),
    ...auditColumns,
  },
  (table) => ({
    tenantIdx: index('board_meetings_tenant_idx').on(table.tenantId),
  }),
);
