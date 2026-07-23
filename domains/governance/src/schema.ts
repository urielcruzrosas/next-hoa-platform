/**
 * Governance domain tables live in @hoa/db (packages/db/src/schema/
 * board-meetings.ts, proposals.ts, votes.ts, resolutions.ts) so migrations
 * stay centralized — see domains/shared/README.md. Re-exported here under
 * the domain's own namespace.
 */
export {
  boardMeetings,
  meetingTypeEnum,
  meetingStatusEnum,
  proposals,
  proposalStatusEnum,
  votes,
  voteChoiceEnum,
  resolutions,
  resolutionStatusEnum,
} from '@hoa/db';
