import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { maintenanceService, updateWorkOrderStatusSchema } from '@hoa/domain-maintenance';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/** PATCH /api/v1/work-orders/:id — transition a work order's status. */
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'work_orders:write');
      const { id } = await params;
      const { status } = updateWorkOrderStatusSchema.parse(await request.json());
      const data = await maintenanceService.updateWorkOrderStatus(id, status);
      return NextResponse.json({ data });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
