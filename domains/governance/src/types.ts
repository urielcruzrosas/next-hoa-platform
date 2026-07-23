import { z } from 'zod';

// ---------- Board meetings ----------

export const meetingTypeSchema = z.enum(['regular', 'special', 'annual']);
export const meetingStatusSchema = z.enum(['scheduled', 'in_progress', 'completed', 'cancelled']);

export const boardMeetingSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  title: z.string().min(1).max(200),
  meetingType: meetingTypeSchema,
  scheduledAt: z.coerce.date(),
  location: z.string().nullable(),
  status: meetingStatusSchema,
  minutesUrl: z.string().url().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type BoardMeeting = z.infer<typeof boardMeetingSchema>;

export const createBoardMeetingSchema = z.object({
  title: z.string().min(1).max(200),
  meetingType: meetingTypeSchema.default('regular'),
  scheduledAt: z.coerce.date(),
  location: z.string().max(300).optional(),
});
export type CreateBoardMeetingInput = z.infer<typeof createBoardMeetingSchema>;

export const updateBoardMeetingStatusSchema = z.object({
  status: meetingStatusSchema,
  minutesUrl: z.string().url().optional(),
});
export type UpdateBoardMeetingStatusInput = z.infer<typeof updateBoardMeetingStatusSchema>;

// ---------- Proposals ----------

export const proposalStatusSchema = z.enum([
  'draft',
  'open_for_voting',
  'approved',
  'rejected',
  'withdrawn',
]);

export const proposalSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  boardMeetingId: z.string().uuid(),
  proposedBy: z.string().uuid(),
  title: z.string().min(1).max(200),
  description: z.string().nullable(),
  status: proposalStatusSchema,
  votingDeadline: z.coerce.date().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type Proposal = z.infer<typeof proposalSchema>;

export const createProposalSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(4000).optional(),
  votingDeadline: z.coerce.date().optional(),
});
export type CreateProposalInput = z.infer<typeof createProposalSchema>;

export const updateProposalStatusSchema = z.object({ status: proposalStatusSchema });
export type UpdateProposalStatusInput = z.infer<typeof updateProposalStatusSchema>;

// ---------- Votes ----------

export const voteChoiceSchema = z.enum(['for', 'against', 'abstain']);

export const voteSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  proposalId: z.string().uuid(),
  userId: z.string().uuid(),
  choice: voteChoiceSchema,
  castAt: z.coerce.date(),
});
export type Vote = z.infer<typeof voteSchema>;

export const castVoteSchema = z.object({ choice: voteChoiceSchema });
export type CastVoteInput = z.infer<typeof castVoteSchema>;

export const voteTallySchema = z.object({
  for: z.number().int().nonnegative(),
  against: z.number().int().nonnegative(),
  abstain: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
});
export type VoteTally = z.infer<typeof voteTallySchema>;

// ---------- Resolutions ----------

export const resolutionStatusSchema = z.enum(['active', 'superseded', 'repealed']);

export const resolutionSchema = z.object({
  id: z.string().uuid(),
  tenantId: z.string().uuid(),
  proposalId: z.string().uuid(),
  resolutionNumber: z.string(),
  summary: z.string(),
  effectiveDate: z.coerce.date().nullable(),
  status: resolutionStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable(),
  deletedAt: z.coerce.date().nullable(),
});
export type Resolution = z.infer<typeof resolutionSchema>;

export const createResolutionSchema = z.object({
  summary: z.string().min(1).max(4000),
  effectiveDate: z.coerce.date().optional(),
});
export type CreateResolutionInput = z.infer<typeof createResolutionSchema>;
