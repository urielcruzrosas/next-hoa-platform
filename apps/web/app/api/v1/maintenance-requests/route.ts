import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { maintenanceService, createMaintenanceRequestSchema } from '@hoa/domain-maintenance';

/**
 * GET  /api/v1/maintenance-requests?unitId=&status=   — list, optionally filtered
 * POST /api/v1/maintenance-requests                    — any authenticated resident can submit
 */
export async function GET(request: Request) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'maintenance:read');
      const params = new URL(request.url).searchParams;
      const filters = {
        unitId: params.get('unitId') ?? undefined,
        status: params.get('status') ?? undefined,
      };
      const data = await maintenanceService.listMaintenanceRequests(filters);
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
      requirePermission(ctx, 'maintenance:write');
      const input = createMaintenanceRequestSchema.parse(await request.json());
      const created = await maintenanceService.createMaintenanceRequest(input);
      return NextResponse.json({ data: created }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
