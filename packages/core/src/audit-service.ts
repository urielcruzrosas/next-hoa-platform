import { getDb, auditLogs, withTenantScope } from '@hoa/db';
import type { CreateAuditLogInput } from '@hoa/types';
import { getRequestContext } from './tenant-context';
import { logger } from '@hoa/utils';

/**
 * Zero Trust "Audit everything": call `recordAudit` from every service-layer
 * mutation (create/update/delete) and from sensitive reads/auth events.
 * Writes are append-only — see packages/db RLS policies which revoke
 * UPDATE/DELETE on audit_logs for the application role.
 */
export async function recordAudit(input: Omit<CreateAuditLogInput, 'tenantId' | 'actorId' | 'ipAddress' | 'userAgent'>) {
  const ctx = getRequestContext();
  const db = getDb();

  try {
    await withTenantScope(db, ctx.tenantId, async (tx) => {
      await tx.insert(auditLogs).values({
        tenantId: ctx.tenantId,
        actorId: ctx.userId,
        ipAddress: ctx.ipAddress,
        userAgent: ctx.userAgent,
        ...input,
      });
    });
  } catch (err) {
    // Audit failures must never silently disappear, but they also must never
    // block the primary business operation from returning to the user.
    logger.error('Failed to write audit log', {
      tenantId: ctx.tenantId,
      entityType: input.entityType,
      action: input.action,
      err: String(err),
    });
  }
}
