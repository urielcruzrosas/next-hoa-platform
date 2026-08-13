export const runtime = 'nodejs';
import { NextResponse, type NextRequest } from 'next/server';
import { verifyAccessToken } from '@hoa/auth';
import { enforceZeroTrust } from '@hoa/core';

/**
 * Zero Trust edge middleware — "Never trust, always verify".
 * Runs before every request under /api (and can be extended to protected
 * app routes). It does NOT execute business logic; it only verifies identity,
 * resolves tenant, and enforces rate limiting, then forwards resolved
 * identity to the Route Handler via request headers so the handler can
 * re-enter withZeroTrust() and populate the AsyncLocalStorage context
 * (edge middleware and the Node runtime handler execute in separate
 * contexts, so AsyncLocalStorage can't cross that boundary directly).
 */
export async function middleware(request: NextRequest) {
  // Public routes bypass Zero Trust entirely.
  const publicPaths = ['/api/health', '/api/auth'];
  if (publicPaths.some((p) => request.nextUrl.pathname.startsWith(p))) {
    return NextResponse.next();
  }

  try {
    const ctx = await enforceZeroTrust({
      request,
      verifyToken: verifyAccessToken,
      rateLimit: {
        limit: Number(process.env.RATE_LIMIT_MAX_REQUESTS_PER_TENANT ?? 300),
        windowSeconds: Number(process.env.RATE_LIMIT_WINDOW_SECONDS ?? 60),
      },
    });

    const headers = new Headers(request.headers);
    headers.set('x-hoa-tenant-id', ctx.tenantId);
    headers.set('x-hoa-user-id', ctx.userId ?? '');
    headers.set('x-hoa-roles', ctx.roles.join(','));
    headers.set('x-hoa-permissions', ctx.permissions.join(','));
    headers.set('x-hoa-request-id', ctx.requestId);
    headers.set('x-hoa-step-up', ctx.stepUpVerified ? '1' : '0');

    return NextResponse.next({ request: { headers } });
  } catch {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 },
    );
  }
}

export const config = {
  matcher: ['/api/:path*'],
};
