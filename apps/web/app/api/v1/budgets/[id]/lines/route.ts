import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { accountingService, createBudgetLineSchema } from '@hoa/domain-accounting';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET  /api/v1/budgets/:id/lines   — list a budget's line items
 * POST /api/v1/budgets/:id/lines   — add a line item (increments the budget's totalAmountCents)
 */
export async function GET(_request: Request, { params }: RouteParams) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'budgets:read');
      const { id } = await params;
      const data = await accountingService.listBudgetLines(id);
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
      requirePermission(ctx, 'budgets:write');
      const { id } = await params;
      const input = createBudgetLineSchema.parse(await request.json());
      const line = await accountingService.addBudgetLine(id, input);
      return NextResponse.json({ data: line }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
