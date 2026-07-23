import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { governanceService } from '@hoa/domain-governance';

/** GET /api/v1/resolutions — list all official resolutions for the tenant. */
export async function GET() {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'resolutions:read');
      const data = await governanceService.listResolutions();
      return NextResponse.json({ data });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
