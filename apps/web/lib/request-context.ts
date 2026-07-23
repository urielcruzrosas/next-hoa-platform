import { headers } from 'next/headers';
import { runWithContext, type RequestContext } from '@hoa/core';

/**
 * Rebuilds the RequestContext inside a Route Handler / Server Action from
 * the headers set by middleware.ts, then runs `fn` inside it via
 * AsyncLocalStorage so `getRequestContext()` works anywhere downstream
 * (services, repositories, audit-service) without threading tenantId
 * through every function signature.
 */
export async function withRequestContext<T>(fn: (ctx: RequestContext) => Promise<T>): Promise<T> {
  const h = await headers();
  const tenantId = h.get('x-hoa-tenant-id');
  if (!tenantId) {
    throw new Error('Missing tenant context — did middleware.ts run for this route?');
  }

  const ctx: RequestContext = {
    tenantId,
    userId: h.get('x-hoa-user-id') || null,
    roles: (h.get('x-hoa-roles') || '').split(',').filter(Boolean),
    permissions: (h.get('x-hoa-permissions') || '').split(',').filter(Boolean),
    requestId: h.get('x-hoa-request-id') || '',
    ipAddress: h.get('x-forwarded-for'),
    userAgent: h.get('user-agent'),
    stepUpVerified: h.get('x-hoa-step-up') === '1',
  };

  return runWithContext(ctx, () => fn(ctx));
}
