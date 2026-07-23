import { NextResponse } from 'next/server';

/**
 * Public health-check route — intentionally excluded from Zero Trust
 * middleware (see apps/web/middleware.ts publicPaths). Used by the
 * docker-compose healthcheck and by uptime monitoring on the VPS.
 */
export async function GET() {
  return NextResponse.json({ status: 'ok', timestamp: new Date().toISOString() });
}
