import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { maintenanceService, createVendorSchema } from '@hoa/domain-maintenance';

export async function GET() {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'vendors:read');
      const data = await maintenanceService.listVendors();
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
      requirePermission(ctx, 'vendors:write');
      const input = createVendorSchema.parse(await request.json());
      const vendor = await maintenanceService.createVendor(input);
      return NextResponse.json({ data: vendor }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
