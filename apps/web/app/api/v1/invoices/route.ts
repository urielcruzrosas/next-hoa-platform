import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { accountingService, createInvoiceSchema } from '@hoa/domain-accounting';

/**
 * GET  /api/v1/invoices?unitId=&status=   — list invoices
 * POST /api/v1/invoices                    — create a draft invoice (posts the debit ledger entry immediately)
 */
export async function GET(request: Request) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'invoices:read');
      const params = new URL(request.url).searchParams;
      const filters = {
        unitId: params.get('unitId') ?? undefined,
        status: params.get('status') ?? undefined,
      };
      const data = await accountingService.listInvoices(filters);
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
      requirePermission(ctx, 'invoices:write');
      const input = createInvoiceSchema.parse(await request.json());
      const invoice = await accountingService.createInvoice(input);
      return NextResponse.json({ data: invoice }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
