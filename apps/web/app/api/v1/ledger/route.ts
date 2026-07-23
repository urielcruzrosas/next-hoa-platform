import { NextResponse } from 'next/server';
import { requirePermission, requireStepUp, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { accountingService } from '@hoa/domain-accounting';

/**
 * GET /api/v1/ledger?invoiceId=   — read the accounting ledger.
 * Treated as sensitive financial data (same reasoning as the audit-logs
 * example route from Fase 0): requires step-up auth in addition to the
 * base permission.
 */
export async function GET(request: Request) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'ledger:read');
      requireStepUp(ctx);
      const invoiceId = new URL(request.url).searchParams.get('invoiceId') ?? undefined;
      const data = await accountingService.listLedgerEntries(invoiceId ? { invoiceId } : undefined);
      return NextResponse.json({ data });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
