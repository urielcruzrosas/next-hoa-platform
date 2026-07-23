import { NextResponse } from 'next/server';
import { requirePermission, requireStepUp, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { accountingService, createPaymentSchema } from '@hoa/domain-accounting';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET  /api/v1/invoices/:id/payments   — list payments for an invoice
 * POST /api/v1/invoices/:id/payments   — record a payment (money movement:
 *   requires step-up auth, per Zero Trust "sensitive operations").
 */
export async function GET(_request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'payments:read');
      const { id } = await params;
      const data = await accountingService.listPaymentsForInvoice(id);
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
      requirePermission(ctx, 'payments:write');
      requireStepUp(ctx);
      const { id } = await params;
      const input = createPaymentSchema.parse(await request.json());
      const payment = await accountingService.recordPayment(id, input);
      return NextResponse.json({ data: payment }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
