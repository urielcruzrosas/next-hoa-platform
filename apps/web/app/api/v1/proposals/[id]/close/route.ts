import { NextResponse } from 'next/server';
import { requirePermission, requireStepUp, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { governanceService } from '@hoa/domain-governance';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/v1/proposals/:id/close — closes voting, tallies the real votes,
 * and transitions the proposal to approved/rejected accordingly. This is a
 * consequential, irreversible board decision, so it requires step-up auth
 * (Zero Trust: "sensitive operations require step-up").
 */
export async function POST(_request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'proposals:update');
      requireStepUp(ctx);
      const { id } = await params;
      const data = await governanceService.closeVoting(id);
      return NextResponse.json({ data });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
