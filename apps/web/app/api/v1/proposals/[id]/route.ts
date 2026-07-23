import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { governanceService, updateProposalStatusSchema } from '@hoa/domain-governance';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET   /api/v1/proposals/:id   — fetch one proposal
 * PATCH /api/v1/proposals/:id   — transition status (open_for_voting/withdrawn).
 *   Direct transition to approved/rejected is intentionally not allowed here —
 *   use POST .../close, which tallies real votes before deciding the outcome.
 */
export async function GET(_request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'proposals:read');
      const { id } = await params;
      const data = await governanceService.getProposal(id);
      return NextResponse.json({ data });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'proposals:update');
      const { id } = await params;
      const { status } = updateProposalStatusSchema.parse(await request.json());
      const data = await governanceService.updateProposalStatus(id, status);
      return NextResponse.json({ data });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
