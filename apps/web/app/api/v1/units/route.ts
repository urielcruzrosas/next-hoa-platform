import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { residentsService, createUnitSchema } from '@hoa/domain-residents';

/**
 * GET  /api/v1/units       — list units for the current tenant
 * POST /api/v1/units       — create a unit
 * Protected by middleware.ts (Zero Trust: JWT + tenant + rate limit) and,
 * here, by fine-grained permission checks.
 */
export async function GET() {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'units:read');
      const data = await residentsService.listUnits();
      return NextResponse.json({ data });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}

export async function POST(request: Request) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'units:write');
      const input = createUnitSchema.parse(await request.json());
      const unit = await residentsService.createUnit(input);
      return NextResponse.json({ data: unit }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
