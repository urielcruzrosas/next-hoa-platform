import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { accountingService, updateInvoiceStatusSchema } from '@hoa/domain-accounting';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET   /api/v1/invoices/:id   — fetch one invoice
 * PATCH /api/v1/invoices/:id   — transition status (e.g. issue, void)
 *   Direct transition to "paid" is intentionally blocked at the service
 *   layer's expectations in practice — use POST .../payments instead, which
 *   marks the invoice paid automatically once fully covered.
 */
export async function GET(_request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'invoices:read');
      const { id } = await params;
      const data = await accountingService.getInvoice(id);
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
      requirePermission(ctx, 'invoices:write');
      const { id } = await params;
      const { status } = updateInvoiceStatusSchema.parse(await request.json());
      const data = await accountingService.updateInvoiceStatus(id, status);
      return NextResponse.json({ data });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
