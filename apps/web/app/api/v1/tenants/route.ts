import { NextResponse } from 'next/server';
import { requirePermission } from '@hoa/core';
import { toErrorResponse } from '@hoa/core';
import { withRequestContext } from '@/lib/request-context';
import { getDb, tenants, withTenantScope } from '@hoa/db';
import { eq } from 'drizzle-orm';

/**
 * Example protected Route Handler demonstrating the full Zero Trust flow:
 * middleware.ts already verified the JWT + tenant + rate limit; here we
 * rebuild the request context, check fine-grained permission, and run the
 * query scoped to the tenant via withTenantScope (RLS-backed).
 */
export async function GET() {
  try {
    return await withRequestContext(async (ctx) => {
      requirePermission(ctx, 'tenants:read');

      const db = getDb();
      const rows = await withTenantScope(db, ctx.tenantId, (tx) =>
        tx.select().from(tenants).where(eq(tenants.id, ctx.tenantId)),
      );

      return NextResponse.json({ data: rows });
    });
  } catch (err) {
    const { status, body } = toErrorResponse(err);
    return NextResponse.json(body, { status });
  }
}
