import { randomBytes, createHash } from 'node:crypto';
import { getDb, withTenantScope } from '@hoa/db';
import { sql } from 'drizzle-orm';

/**
 * Refresh token rotation with reuse detection (Zero Trust: "Continuous
 * verification"). Tokens are stored hashed (never plaintext) with a pepper
 * from JWT_REFRESH_PEPPER. On each use the token is rotated: the old one is
 * marked used, a new one issued. If a *used* token is presented again, that
 * indicates theft — the entire token family is revoked.
 *
 * NOTE: Fase 0 defines the contract + hashing; the refresh_tokens table
 * itself is created when the `shared` domain schema is generated in Fase 1
 * (packages/db/src/schema is intentionally minimal for Fase 0: tenants,
 * users, roles, user_roles, audit_logs).
 */
export function hashRefreshToken(token: string): string {
  const pepper = process.env.JWT_REFRESH_PEPPER ?? '';
  return createHash('sha256').update(token + pepper).digest('hex');
}

export function generateRefreshToken(): string {
  return randomBytes(48).toString('base64url');
}

// Placeholder types for the Fase 1 refresh_tokens table contract.
export interface RefreshTokenRecord {
  id: string;
  tenantId: string;
  userId: string;
  tokenHash: string;
  familyId: string;
  usedAt: Date | null;
  revokedAt: Date | null;
  expiresAt: Date;
  createdAt: Date;
}
