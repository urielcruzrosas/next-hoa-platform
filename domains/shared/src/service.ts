import { getDb, tenants, withTenantScope } from '@hoa/db';
import { eq } from 'drizzle-orm';
import { recordAudit, getRequestContext } from '@hoa/core';

/**
 * Business-logic skeleton for the shared domain. Real domains (residents,
 * maintenance, accounting...) follow this exact same shape:
 *   service.ts     -> orchestrates use-cases, calls repository + audit
 *   repository.ts  -> raw Drizzle queries, always tenant-scoped
 *   api/            -> Route Handlers, Zod-validated, call service.ts only
 */
export async function getCurrentTenant() {
  const ctx = getRequestContext();
  const db = getDb();
  const [tenant] = await withTenantScope(db, ctx.tenantId, (tx) =>
    tx.select().from(tenants).where(eq(tenants.id, ctx.tenantId)),
  );
  return tenant ?? null;
}

export async function updateTenantName(name: string) {
  const ctx = getRequestContext();
  const db = getDb();

  const [before] = await withTenantScope(db, ctx.tenantId, (tx) =>
    tx.select().from(tenants).where(eq(tenants.id, ctx.tenantId)),
  );

  const [after] = await withTenantScope(db, ctx.tenantId, (tx) =>
    tx.update(tenants).set({ name, updatedAt: new Date() }).where(eq(tenants.id, ctx.tenantId)).returning(),
  );

  await recordAudit({
    entityType: 'tenant',
    entityId: ctx.tenantId,
    action: 'update',
    before: before ?? null,
    after: after ?? null,
  });

  return after;
}
