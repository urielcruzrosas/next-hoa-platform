import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { residentsService, createResidentProfileSchema } from '@hoa/domain-residents';

/**
 * GET  /api/v1/residents?unitId=...   — list resident profiles (optionally by unit)
 * POST /api/v1/residents               — create a resident profile
 */
export async function GET(request: Request) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'residents:read');
      const unitId = new URL(request.url).searchParams.get('unitId') ?? undefined;
      const data = await residentsService.listResidentProfiles(unitId ? { unitId } : undefined);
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
      requirePermission(ctx, 'residents:write');
      const input = createResidentProfileSchema.parse(await request.json());
      const profile = await residentsService.createResidentProfile(input);
      return NextResponse.json({ data: profile }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
