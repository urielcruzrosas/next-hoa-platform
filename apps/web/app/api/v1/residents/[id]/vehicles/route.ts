import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { residentsService, createVehicleSchema } from '@hoa/domain-residents';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET  /api/v1/residents/:id/vehicles   — list a resident's vehicles
 * POST /api/v1/residents/:id/vehicles   — register a vehicle for a resident
 */
export async function GET(_request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'vehicles:read');
      const { id } = await params;
      const data = await residentsService.listVehiclesByResident(id);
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
      requirePermission(ctx, 'vehicles:write');
      const { id } = await params;
      const input = createVehicleSchema.parse(await request.json());
      const vehicle = await residentsService.addVehicleToResident(id, input);
      return NextResponse.json({ data: vehicle }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
