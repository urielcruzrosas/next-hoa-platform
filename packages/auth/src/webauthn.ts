import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from '@simplewebauthn/server';

/**
 * WebAuthn skeleton wired to @simplewebauthn/server. Route Handlers in
 * apps/web/app/api/auth/webauthn/* call these; passkey/credential storage
 * will live in a `webauthn_credentials` table added alongside the shared
 * domain in Fase 1.
 */
function config() {
  const rpID = process.env.WEBAUTHN_RP_ID;
  const rpName = process.env.WEBAUTHN_RP_NAME;
  const origin = process.env.WEBAUTHN_ORIGIN;
  if (!rpID || !rpName || !origin) {
    throw new Error('WEBAUTHN_RP_ID / WEBAUTHN_RP_NAME / WEBAUTHN_ORIGIN must be set');
  }
  return { rpID, rpName, origin };
}

export async function createRegistrationOptions(userId: string, userEmail: string) {
  const { rpID, rpName } = config();
  return generateRegistrationOptions({
    rpID,
    rpName,
    userName: userEmail,
    userID: new TextEncoder().encode(userId),
    attestationType: 'none',
    authenticatorSelection: {
      residentKey: 'preferred',
      userVerification: 'preferred',
    },
  });
}

export async function createAuthenticationOptions() {
  const { rpID } = config();
  return generateAuthenticationOptions({ rpID, userVerification: 'preferred' });
}

export { verifyRegistrationResponse, verifyAuthenticationResponse };
