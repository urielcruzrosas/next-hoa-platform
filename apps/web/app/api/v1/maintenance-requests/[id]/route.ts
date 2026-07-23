import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { maintenanceService, updateMaintenanceRequestStatusSchema } from '@hoa/domain-maintenance';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET   /api/v1/maintenance-requests/:id          — fetch one request
 * PATCH /api/v1/maintenance-requests/:id          — transition its status
 *   (validated by the state machine in service.ts's assertMaintenanceRequestTransition)
 */
export async function GET(_request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'maintenance:read');
      const { id } = await params;
      const data = await maintenanceService.getMaintenanceRequest(id);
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
      requirePermission(ctx, 'maintenance:update');
      const { id } = await params;
      const { status } = updateMaintenanceRequestStatusSchema.parse(await request.json());
      const data = await maintenanceService.updateMaintenanceRequestStatus(id, status);
      return NextResponse.json({ data });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
