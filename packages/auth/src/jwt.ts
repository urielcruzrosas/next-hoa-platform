import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import { randomUUID } from 'node:crypto';
import type { VerifiedIdentity } from '@hoa/core';

export interface AccessTokenClaims extends JWTPayload {
  tenantId: string;
  userId: string;
  roles: string[];
  permissions: string[];
  stepUpVerified: boolean;
}

function getSigningKey() {
  const secret = process.env.JWT_SIGNING_SECRET;
  if (!secret) throw new Error('JWT_SIGNING_SECRET is not set');
  return new TextEncoder().encode(secret);
}

/**
 * Short-lived access token (15-30 min per Zero Trust "Continuous verification").
 * Refresh rotation with reuse detection lives in refresh-tokens.ts (DB-backed,
 * since we need to detect/replay a stolen refresh token — JWTs alone can't).
 */
export async function signAccessToken(claims: Omit<AccessTokenClaims, 'iat' | 'exp' | 'jti'>) {
  const ttlMin = Number(process.env.JWT_ACCESS_TOKEN_TTL_MIN ?? 20);
  return new SignJWT({ ...claims })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setJti(randomUUID())
    .setExpirationTime(`${ttlMin}m`)
    .sign(getSigningKey());
}

export async function verifyAccessTokenClaims(token: string): Promise<AccessTokenClaims> {
  const { payload } = await jwtVerify(token, getSigningKey());
  return payload as AccessTokenClaims;
}

/** Adapter matching @hoa/core's TokenVerifier signature, used by middleware.ts. */
export async function verifyAccessToken(token: string): Promise<VerifiedIdentity> {
  const claims = await verifyAccessTokenClaims(token);
  return {
    tenantId: claims.tenantId,
    userId: claims.userId,
    roles: claims.roles,
    permissions: claims.permissions,
    stepUpVerified: claims.stepUpVerified,
  };
}
