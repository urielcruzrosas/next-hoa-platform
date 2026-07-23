import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { maintenanceService, createWorkOrderSchema } from '@hoa/domain-maintenance';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/v1/maintenance-requests/:id/work-order — generate the (1:1)
 * work order for a maintenance request. Rejects if one already exists.
 */
export async function POST(request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'work_orders:write');
      const { id } = await params;
      const input = createWorkOrderSchema.parse(await request.json().catch(() => ({})));
      const workOrder = await maintenanceService.createWorkOrderForRequest(id, input);
      return NextResponse.json({ data: workOrder }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
