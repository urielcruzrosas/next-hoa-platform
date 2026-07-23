import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { governanceService, createProposalSchema } from '@hoa/domain-governance';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET  /api/v1/board-meetings/:id/proposals   — list proposals for a meeting
 * POST /api/v1/board-meetings/:id/proposals   — submit a new proposal (starts as "draft")
 */
export async function GET(_request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'proposals:read');
      const { id } = await params;
      const data = await governanceService.listProposalsByMeeting(id);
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
      requirePermission(ctx, 'proposals:write');
      const { id } = await params;
      const input = createProposalSchema.parse(await request.json());
      const proposal = await governanceService.createProposal(id, input);
      return NextResponse.json({ data: proposal }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
