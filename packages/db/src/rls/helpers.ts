import { sql } from 'drizzle-orm';
import type { Database } from '../client';

/**
 * Sets the Postgres session variable `app.tenant_id` that every RLS policy
 * relies on. MUST be called at the start of every request-scoped DB
 * transaction — see packages/core/src/tenant-context.ts for the middleware
 * that wires this up automatically for Route Handlers and Server Actions.
 *
 * `set_config(..., true)` scopes the setting to the current transaction only,
 * so it can never leak across pooled connections between requests.
 */
export async function withTenantScope<T>(
  db: Database,
  tenantId: string,
  fn: (tx: Database) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.tenant_id', ${tenantId}, true)`);
    return fn(tx as unknown as Database);
  });
}
