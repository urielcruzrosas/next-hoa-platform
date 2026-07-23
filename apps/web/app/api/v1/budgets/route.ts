import { NextResponse } from 'next/server';
import { requirePermission, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { accountingService, createBudgetSchema } from '@hoa/domain-accounting';

export async function GET() {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'budgets:read');
      const data = await accountingService.listBudgets();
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
      requirePermission(ctx, 'budgets:write');
      const input = createBudgetSchema.parse(await request.json());
      const budget = await accountingService.createBudget(input);
      return NextResponse.json({ data: budget }, { status: 201 });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
