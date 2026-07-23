import { NextResponse } from 'next/server';
import { requirePermission, requireStepUp, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { residentsService } from '@hoa/domain-residents';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET    /api/v1/residents/:id   — fetch one resident profile
 * DELETE /api/v1/residents/:id   — soft-delete a resident profile.
 * DELETE is a sensitive mutation (Zero Trust: "assume breach") so it
 * additionally requires recent step-up authentication, same as the
 * audit-logs example route from Fase 0.
 */
export async function GET(_request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'residents:read');
      const { id } = await params;
      const data = await residentsService.getResidentProfile(id);
      return NextResponse.json({ data });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'residents:delete');
      requireStepUp(ctx);
      const { id } = await params;
      const data = await residentsService.deleteResidentProfile(id);
      return NextResponse.json({ data });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
