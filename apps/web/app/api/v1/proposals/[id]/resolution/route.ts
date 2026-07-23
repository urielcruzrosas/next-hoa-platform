import { NextResponse } from 'next/server';
import { requirePermission, requireStepUp, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { governanceService, createResolutionSchema } from '@hoa/domain-governance';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/v1/proposals/:id/resolution — issues the official (1:1)
 * resolution for an approved proposal. Also step-up gated: creating a
 * binding resolution is as consequential as closing the vote.
 */
export async function POST(request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'resolutions:write');
      requireStepUp(ctx);
      const { id } = await params;
      const input = createResolutionSchema.parse(await request.json());
      const resolution = await governanceService.createResolutionFromProposal(id, input);
      return NextResponse.json({ data: resolution }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
