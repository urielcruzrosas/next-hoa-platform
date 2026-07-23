import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { maintenanceService, createMaintenanceAssetSchema } from '@hoa/domain-maintenance';

/**
 * GET  /api/v1/assets   — list maintenance inventory
 * POST /api/v1/assets   — register a new asset
 */
export async function GET() {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'assets:read');
      const data = await maintenanceService.listAssets();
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
      requirePermission(ctx, 'assets:write');
      const input = createMaintenanceAssetSchema.parse(await request.json());
      const asset = await maintenanceService.createAsset(input);
      return NextResponse.json({ data: asset }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
