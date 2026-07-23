import { AsyncLocalStorage } from 'node:async_hooks';

export interface RequestContext {
  tenantId: string;
  userId: string | null;
  roles: string[];
  permissions: string[];
  requestId: string;
  ipAddress: string | null;
  userAgent: string | null;
  /** True if the session recently completed step-up (re)authentication. */
  stepUpVerified: boolean;
}

/**
 * Zero Trust "continuous verification": every downstream call (service,
 * repository, audit writer) reads tenant/user identity from here instead of
 * trusting a parameter passed manually — eliminating an entire class of bugs
 * where a dev forgets to pass tenantId and accidentally queries cross-tenant.
 *
 * Populated once per request by the security middleware
 * (see security-middleware.ts) and read via `getRequestContext()`.
 */
const storage = new AsyncLocalStorage<RequestContext>();

export function runWithContext<T>(ctx: RequestContext, fn: () => T): T {
  return storage.run(ctx, fn);
}

export function getRequestContext(): RequestContext {
  const ctx = storage.getStore();
  if (!ctx) {
    throw new Error(
      'No request context found. Did you forget to wrap this call with runWithContext() ' +
        'in the Zero Trust middleware?',
    );
  }
  return ctx;
}

export function tryGetRequestContext(): RequestContext | null {
  return storage.getStore() ?? null;
}
