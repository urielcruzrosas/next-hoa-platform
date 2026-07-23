import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { governanceService, castVoteSchema } from '@hoa/domain-governance';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET  /api/v1/proposals/:id/votes   — list votes + running tally
 * POST /api/v1/proposals/:id/votes   — cast a vote (one per user, only while open_for_voting)
 */
export async function GET(_request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'votes:read');
      const { id } = await params;
      const data = await governanceService.getProposalTally(id);
      return NextResponse.json({ data });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'votes:write');
      const { id } = await params;
      const input = castVoteSchema.parse(await request.json());
      const vote = await governanceService.castVote(id, input);
      return NextResponse.json({ data: vote }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
