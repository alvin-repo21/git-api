/**
 * JWT decode utilities — client-side only.
 *
 * No crypto verification needed on the frontend since the auth-service
 * signed the token with its RS256 private key. We only decode the payload
 * to populate the Zustand auth store.
 */

import type { JwtPayload } from '@payezy/contracts';

/**
 * Decodes a JWT access token and returns the typed payload.
 * Throws if the token is malformed.
 */
export function decodeJwtPayload(token: string): JwtPayload {
  const parts = token.split('.');
  const payloadPart = parts[1];
  if (!payloadPart) {
    throw new Error('Invalid JWT: missing payload segment');
  }

  // Base64url → Base64 → decoded string
  const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
  const json = atob(base64);
  return JSON.parse(json) as JwtPayload;
}

/**
 * Returns true if the JWT has expired (or will expire within bufferSeconds).
 * Default buffer: 120 seconds (2 minutes) — used for proactive refresh.
 */
export function isTokenExpired(payload: JwtPayload, bufferSeconds = 0): boolean {
  const nowSeconds = Math.floor(Date.now() / 1000);
  return payload.exp <= nowSeconds + bufferSeconds;
}
