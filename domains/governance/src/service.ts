// @ts-nocheck
import { getRequestContext, recordAudit } from '@hoa/core';
import { ValidationError, NotFoundError } from '@hoa/core';
import * as repo from './repository';
import type {
  CreateBoardMeetingInput,
  UpdateBoardMeetingStatusInput,
  CreateProposalInput,
  CastVoteInput,
  CreateResolutionInput,
  Vote,
  VoteTally,
} from './types';

// ---------- Pure business rules (dependency-free, unit-tested) ----------

const PROPOSAL_TRANSITIONS: Record<string, string[]> = {
  draft: ['open_for_voting', 'withdrawn'],
  open_for_voting: ['approved', 'rejected', 'withdrawn'],
  approved: [],
  rejected: [],
  withdrawn: [],
};

export function assertProposalTransition(current: string, next: string) {
  if (current === next) return;
  const allowed = PROPOSAL_TRANSITIONS[current] ?? [];
  if (!allowed.includes(next)) {
    throw new ValidationError(`Cannot transition proposal from "${current}" to "${next}"`);
  }
}

/** A vote can only be cast while the proposal is actively open for voting. */
export function assertVoteAllowed(proposalStatus: string) {
  if (proposalStatus !== 'open_for_voting') {
    throw new ValidationError(
      `Cannot cast a vote: proposal is "${proposalStatus}", not "open_for_voting"`,
    );
  }
}

/** Tally raw vote choices into for/against/abstain/total counts. */
export function tallyVotes(voteChoices: Pick<Vote, 'choice'>[]): VoteTally {
  const tally: VoteTally = { for: 0, against: 0, abstain: 0, total: voteChoices.length };
  for (const { choice } of voteChoices) {
    tally[choice] += 1;
  }
  return tally;
}

/** Simple-majority rule: approved if "for" strictly outnumbers "against"; abstentions don't count either way. Ties are rejected (fail-closed). */
export function determineProposalOutcome(tally: VoteTally): 'approved' | 'rejected' {
  return tally.for > tally.against ? 'approved' : 'rejected';
}

export function generateResolutionNumber(date: Date, randomSuffix: string): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `RES-${yyyy}${mm}-${randomSuffix.toUpperCase()}`;
}

// ---------- Board meetings ----------

export async function listBoardMeetings() {
  const ctx = getRequestContext();
  return repo.listBoardMeetings(ctx.tenantId);
}

export async function getBoardMeeting(id: string) {
  const ctx = getRequestContext();
  const meeting = await repo.findBoardMeetingById(ctx.tenantId, id);
  if (!meeting) throw new NotFoundError('Board meeting not found');
  return meeting;
}

export async function createBoardMeeting(input: CreateBoardMeetingInput) {
  const ctx = getRequestContext();
  const meeting = await repo.createBoardMeeting(ctx.tenantId, input, ctx.userId);
  await recordAudit({
    entityType: 'board_meeting',
    entityId: meeting.id,
    action: 'create',
    before: null,
    after: meeting,
  });
  return meeting;
}

export async function updateBoardMeetingStatus(id: string, input: UpdateBoardMeetingStatusInput) {
  const ctx = getRequestContext();
  const before = await getBoardMeeting(id);
  const after = await repo.updateBoardMeetingStatus(
    ctx.tenantId,
    id,
    input.status,
    input.minutesUrl,
    ctx.userId,
  );
  await recordAudit({
    entityType: 'board_meeting',
    entityId: id,
    action: 'update',
    before,
    after,
  });
  return after;
}

// ---------- Proposals ----------

export async function listProposalsByMeeting(boardMeetingId: string) {
  const ctx = getRequestContext();
  await getBoardMeeting(boardMeetingId);
  return repo.listProposalsByMeeting(ctx.tenantId, boardMeetingId);
}

export async function getProposal(id: string) {
  const ctx = getRequestContext();
  const proposal = await repo.findProposalById(ctx.tenantId, id);
  if (!proposal) throw new NotFoundError('Proposal not found');
  return proposal;
}

export async function createProposal(boardMeetingId: string, input: CreateProposalInput) {
  const ctx = getRequestContext();
  if (!ctx.userId) throw new ValidationError('A user context is required to propose');

  await getBoardMeeting(boardMeetingId);
  const proposal = await repo.createProposal(ctx.tenantId, boardMeetingId, input, ctx.userId);

  await recordAudit({
    entityType: 'proposal',
    entityId: proposal.id,
    action: 'create',
    before: null,
    after: proposal,
  });
  return proposal;
}

export async function updateProposalStatus(id: string, status: string) {
  const ctx = getRequestContext();
  const before = await getProposal(id);

  assertProposalTransition(before.status, status);

  const after = await repo.updateProposalStatus(ctx.tenantId, id, status, ctx.userId);
  await recordAudit({ entityType: 'proposal', entityId: id, action: 'update', before, after });
  return after;
}

// ---------- Votes ----------

export async function castVote(proposalId: string, input: CastVoteInput) {
  const ctx = getRequestContext();
  if (!ctx.userId) throw new ValidationError('A user context is required to vote');

  const proposal = await getProposal(proposalId);
  assertVoteAllowed(proposal.status);

  const existing = await repo.findVoteByProposalAndUser(ctx.tenantId, proposalId, ctx.userId);
  if (existing) {
    throw new ValidationError('You have already voted on this proposal');
  }

  const vote = await repo.castVote(ctx.tenantId, proposalId, ctx.userId, input);
  await recordAudit({ entityType: 'vote', entityId: vote.id, action: 'create', before: null, after: vote });
  return vote;
}

export async function getProposalTally(proposalId: string) {
  const ctx = getRequestContext();
  await getProposal(proposalId);
  const voteRows = await repo.listVotesForProposal(ctx.tenantId, proposalId);
  return { votes: voteRows, tally: tallyVotes(voteRows) };
}

/** Closes voting on a proposal: tallies votes and transitions to approved/rejected. */
export async function closeVoting(proposalId: string) {
  const ctx = getRequestContext();
  const proposal = await getProposal(proposalId);
  assertVoteAllowed(proposal.status); // must currently be open_for_voting to close it

  const voteRows = await repo.listVotesForProposal(ctx.tenantId, proposalId);
  const tally = tallyVotes(voteRows);
  const outcome = determineProposalOutcome(tally);

  assertProposalTransition(proposal.status, outcome);
  const after = await repo.updateProposalStatus(ctx.tenantId, proposalId, outcome, ctx.userId);

  await recordAudit({
    entityType: 'proposal',
    entityId: proposalId,
    action: 'update',
    before: proposal,
    after: { ...after, tally },
  });

  return { proposal: after, tally };
}

// ---------- Resolutions ----------

export async function listResolutions() {
  const ctx = getRequestContext();
  return repo.listResolutions(ctx.tenantId);
}

export async function createResolutionFromProposal(
  proposalId: string,
  input: CreateResolutionInput,
) {
  const ctx = getRequestContext();

  const proposal = await getProposal(proposalId);
  if (proposal.status !== 'approved') {
    throw new ValidationError('Only an approved proposal can become a resolution');
  }

  const existing = await repo.findResolutionByProposalId(ctx.tenantId, proposalId);
  if (existing) {
    throw new ValidationError('This proposal already has a resolution');
  }

  const resolutionNumber = generateResolutionNumber(
    new Date(),
    Math.random().toString(36).slice(2, 6),
  );

  const resolution = await repo.createResolution(
    ctx.tenantId,
    proposalId,
    input,
    resolutionNumber,
    ctx.userId,
  );

  await recordAudit({
    entityType: 'resolution',
    entityId: resolution.id,
    action: 'create',
    before: null,
    after: resolution,
  });

  return resolution;
}
