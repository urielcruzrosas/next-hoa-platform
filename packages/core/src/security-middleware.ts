import { randomUUID } from 'node:crypto';
import { rateLimiter } from './rate-limit';
import { RateLimitedError, UnauthorizedError, ForbiddenError, StepUpRequiredError } from './errors';
import type { RequestContext } from './tenant-context';
import { runWithContext } from './tenant-context';

export interface VerifiedIdentity {
  tenantId: string;
  userId: string;
  roles: string[];
  permissions: string[];
  stepUpVerified: boolean;
}

/**
 * Token verifier is injected so @hoa/core has zero dependency on Auth.js —
 * packages/auth provides the real implementation (verifyAccessToken).
 * This keeps core's dependency graph clean per "Future-ready: clear domain
 * boundaries" in the prompt.
 */
export type TokenVerifier = (accessToken: string) => Promise<VerifiedIdentity>;

interface EnforceZeroTrustParams {
  request: Request;
  verifyToken: TokenVerifier;
  rateLimit?: { limit: number; windowSeconds: number };
}

/**
 * Core Zero Trust gate used by middleware.ts (edge) and by individual Route
 * Handlers that need re-verification. Steps, in order:
 *   1. Extract + verify the JWT access token ("never trust, always verify").
 *   2. Resolve tenant + permissions from the verified claims.
 *   3. Enforce per-tenant / per-user rate limiting.
 *   4. Populate AsyncLocalStorage request context for the rest of the request.
 */
export async function enforceZeroTrust(
  params: EnforceZeroTrustParams,
): Promise<RequestContext> {
  const { request, verifyToken, rateLimit } = params;
  const requestId = randomUUID();

  const authHeader = request.headers.get('authorization');
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    throw new UnauthorizedError('Missing bearer token');
  }

  const identity = await verifyToken(token);

  if (rateLimit) {
    const tenantKey = `tenant:${identity.tenantId}`;
    const userKey = `user:${identity.userId}`;
    const [tenantOk, userOk] = await Promise.all([
      rateLimiter.consume(tenantKey, rateLimit.limit, rateLimit.windowSeconds),
      rateLimiter.consume(userKey, Math.ceil(rateLimit.limit / 2), rateLimit.windowSeconds),
    ]);
    if (!tenantOk || !userOk) {
      throw new RateLimitedError();
    }
  }

  const ipAddress =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    null;
  const userAgent = request.headers.get('user-agent');

  return {
    tenantId: identity.tenantId,
    userId: identity.userId,
    roles: identity.roles,
    permissions: identity.permissions,
    requestId,
    ipAddress,
    userAgent,
    stepUpVerified: identity.stepUpVerified,
  };
}

/** Convenience wrapper: verify + run the handler inside the tenant context. */
export async function withZeroTrust<T>(
  params: EnforceZeroTrustParams,
  handler: (ctx: RequestContext) => Promise<T>,
): Promise<T> {
  const ctx = await enforceZeroTrust(params);
  return runWithContext(ctx, () => handler(ctx));
}

/** Least privilege: throw ForbiddenError unless the context has `permission`. */
export function requirePermission(ctx: RequestContext, permission: string) {
  const hasWildcard = ctx.permissions.includes('*');
  const hasExact = ctx.permissions.includes(permission);
  if (!hasWildcard && !hasExact) {
    throw new ForbiddenError(`Missing permission: ${permission}`);
  }
}

/** Assume breach: gate a sensitive action behind recent step-up auth. */
export function requireStepUp(ctx: RequestContext) {
  if (!ctx.stepUpVerified) {
    throw new StepUpRequiredError();
  }
}
