import { NextResponse } from 'next/server';
import { requirePermission, requireStepUp, toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { getDb, auditLogs, withTenantScope } from '@hoa/db';
import { desc } from 'drizzle-orm';
import { paginationQuerySchema } from '@hoa/types';

/**
 * Second example route: reading audit logs is a sensitive operation, so it
 * additionally requires step-up (recent re-)authentication — demonstrates
 * Zero Trust's "assume breach / step-up for sensitive operations" principle.
 */
export async function GET(request: Request) {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'audit:read');
      requireStepUp(ctx);

      const url = new URL(request.url);
      const { page, pageSize } = paginationQuerySchema.parse(
        Object.fromEntries(url.searchParams),
      );

      const db = getDb();
      const rows = await withTenantScope(db, ctx.tenantId, (tx) =>
        tx
          .select()
          .from(auditLogs)
          .orderBy(desc(auditLogs.createdAt))
          .limit(pageSize)
          .offset((page - 1) * pageSize),
      );

      return NextResponse.json({ data: rows, page, pageSize });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
