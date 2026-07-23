import type { NextAuthConfig } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

/**
 * Auth.js v5 configuration. Fase 0 wires the Credentials provider skeleton
 * (email/password -> verified via @hoa/db in the real implementation) plus
 * the session shape used across apps/web. WebAuthn is handled through the
 * dedicated routes in webauthn.ts rather than a next-auth provider, since
 * WebAuthn's challenge/response flow doesn't map cleanly onto next-auth's
 * provider interface as of this writing.
 */
export const authConfig = {
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
  },
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(_credentials) {
        // Fase 1: look up @hoa/db users table, verify password hash,
        // load roles/permissions, return the session user shape below.
        // Intentionally unimplemented in Fase 0 (base scaffolding only).
        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.tenantId = (user as { tenantId?: string }).tenantId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { tenantId?: string }).tenantId = token.tenantId as string | undefined;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
