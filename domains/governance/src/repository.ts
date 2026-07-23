import { getDb, withTenantScope, boardMeetings, proposals, votes, resolutions } from '@hoa/db';
import { and, eq, isNull } from 'drizzle-orm';
import type {
  CreateBoardMeetingInput,
  CreateProposalInput,
  CastVoteInput,
  CreateResolutionInput,
} from './types';

// ---------- Board meetings ----------

export async function listBoardMeetings(tenantId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx.select().from(boardMeetings).where(isNull(boardMeetings.deletedAt)),
  );
}

export async function findBoardMeetingById(tenantId: string, id: string) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .select()
      .from(boardMeetings)
      .where(and(eq(boardMeetings.id, id), isNull(boardMeetings.deletedAt))),
  );
  return row ?? null;
}

export async function createBoardMeeting(
  tenantId: string,
  input: CreateBoardMeetingInput,
  createdBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx.insert(boardMeetings).values({ tenantId, ...input, createdBy }).returning(),
  );
  return row;
}

export async function updateBoardMeetingStatus(
  tenantId: string,
  id: string,
  status: string,
  minutesUrl: string | undefined,
  updatedBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .update(boardMeetings)
      .set({
        status: status as (typeof boardMeetings.status.enumValues)[number],
        ...(minutesUrl ? { minutesUrl } : {}),
        updatedBy,
        updatedAt: new Date(),
      })
      .where(eq(boardMeetings.id, id))
      .returning(),
  );
  return row ?? null;
}

// ---------- Proposals ----------

export async function listProposalsByMeeting(tenantId: string, boardMeetingId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx
      .select()
      .from(proposals)
      .where(and(eq(proposals.boardMeetingId, boardMeetingId), isNull(proposals.deletedAt))),
  );
}

export async function findProposalById(tenantId: string, id: string) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx.select().from(proposals).where(and(eq(proposals.id, id), isNull(proposals.deletedAt))),
  );
  return row ?? null;
}

export async function createProposal(
  tenantId: string,
  boardMeetingId: string,
  input: CreateProposalInput,
  proposedBy: string,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(proposals)
      .values({ tenantId, boardMeetingId, proposedBy, createdBy: proposedBy, ...input })
      .returning(),
  );
  return row;
}

export async function updateProposalStatus(
  tenantId: string,
  id: string,
  status: string,
  updatedBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .update(proposals)
      .set({
        status: status as (typeof proposals.status.enumValues)[number],
        updatedBy,
        updatedAt: new Date(),
      })
      .where(eq(proposals.id, id))
      .returning(),
  );
  return row ?? null;
}

// ---------- Votes ----------

export async function findVoteByProposalAndUser(tenantId: string, proposalId: string, userId: string) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .select()
      .from(votes)
      .where(and(eq(votes.proposalId, proposalId), eq(votes.userId, userId))),
  );
  return row ?? null;
}

export async function listVotesForProposal(tenantId: string, proposalId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx.select().from(votes).where(eq(votes.proposalId, proposalId)),
  );
}

export async function castVote(
  tenantId: string,
  proposalId: string,
  userId: string,
  input: CastVoteInput,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx.insert(votes).values({ tenantId, proposalId, userId, choice: input.choice }).returning(),
  );
  return row;
}

// ---------- Resolutions ----------

export async function findResolutionByProposalId(tenantId: string, proposalId: string) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .select()
      .from(resolutions)
      .where(and(eq(resolutions.proposalId, proposalId), isNull(resolutions.deletedAt))),
  );
  return row ?? null;
}

export async function listResolutions(tenantId: string) {
  const db = getDb();
  return withTenantScope(db, tenantId, (tx) =>
    tx.select().from(resolutions).where(isNull(resolutions.deletedAt)),
  );
}

export async function createResolution(
  tenantId: string,
  proposalId: string,
  input: CreateResolutionInput,
  resolutionNumber: string,
  createdBy: string | null,
) {
  const db = getDb();
  const [row] = await withTenantScope(db, tenantId, (tx) =>
    tx
      .insert(resolutions)
      .values({
        tenantId,
        proposalId,
        resolutionNumber,
        summary: input.summary,
        effectiveDate: input.effectiveDate ? input.effectiveDate.toISOString().slice(0, 10) : null,
        createdBy,
      })
      .returning(),
  );
  return row;
}
