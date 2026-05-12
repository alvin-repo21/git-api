/**
 * Auth API client — thin fetch wrapper for auth-service endpoints.
 *
 * All auth-specific calls go through these functions.
 * The auth-service runs on a separate port from the recruit-service.
 *
 * Token management:
 * - Access token: returned in JSON response, stored in Zustand (in-memory)
 * - Refresh token: set as HTTP-only cookie by the API, sent automatically
 */

const AUTH_API_URL = process.env.NEXT_PUBLIC_AUTH_API_URL ?? 'http://localhost:3002';
const AUTH_BASE = `${AUTH_API_URL}/api/v1/auth`;

// ── Response types ────────────────────────────────────────────────────────────

export interface TokenResponse {
  accessToken: string;
  expiresIn: number;
}

export interface MfaChallengeResponse {
  mfaRequired: true;
  challengeToken: string;
}

export interface TenantPickerResponse {
  tenantPicker: true;
  selectionToken: string;
  tenants: Array<{ id: string; name: string }>;
}

export type LoginResponse = TokenResponse | MfaChallengeResponse | TenantPickerResponse;
export type MfaVerifyResponse = TokenResponse | TenantPickerResponse;

export interface AuthApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    correlationId: string;
    tenantId: string;
    timestamp: string;
    path: string;
  };
}

// ── Helper ────────────────────────────────────────────────────────────────────

async function authFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers: HeadersInit = { ...options.headers };
  // Only set Content-Type when there is a body — Fastify rejects empty bodies
  // with Content-Type: application/json.
  if (options.body) {
    (headers as Record<string, string>)['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${AUTH_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include', // send HTTP-only refresh cookie
  });

  if (!response.ok) {
    const errorData = (await response.json().catch(() => ({
      success: false,
      error: { code: 'UNKNOWN_ERROR', message: response.statusText },
    }))) as AuthApiError;
    throw errorData;
  }

  // 204 No Content (e.g. logout)
  if (response.status === 204) return {} as T;

  return response.json() as Promise<T>;
}

// ── Public API ────────────────────────────────────────────────────────────────

/** Register a new user against a specific tenant + branch. Returns the new userId.
 * The caller must call login() afterwards to obtain a JWT. */
export function register(params: {
  email: string;
  password: string;
  tenantId: string;
  branchId: string;
}): Promise<{ userId: string }> {
  return authFetch<{ userId: string }>('/register', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

/** Login with email and password. Returns JWT, MFA challenge, or tenant picker. */
export function login(email: string, password: string): Promise<LoginResponse> {
  return authFetch<LoginResponse>('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

/** Verify MFA TOTP code. Returns JWT or tenant picker. */
export function verifyMfa(challengeToken: string, code: string): Promise<MfaVerifyResponse> {
  return authFetch<MfaVerifyResponse>('/mfa/verify', {
    method: 'POST',
    body: JSON.stringify({ challengeToken, code }),
  });
}

/** Select tenant after login (multi-tenant users). Returns JWT. */
export function selectTenant(selectionToken: string, tenantId: string): Promise<TokenResponse> {
  return authFetch<TokenResponse>('/select-tenant', {
    method: 'POST',
    body: JSON.stringify({ selectionToken, tenantId }),
  });
}

/**
 * Request a password-reset email. Always resolves on 200 — the API never
 * reveals whether the address is registered (anti-enumeration).
 */
export function forgotPassword(email: string): Promise<{ success: true }> {
  return authFetch<{ success: true }>('/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

/**
 * Complete a password reset using the token from the email link.
 * Throws AuthApiError on a 400 (bad/expired/used token) or validation failure.
 */
export function resetPassword(token: string, newPassword: string): Promise<{ success: true }> {
  return authFetch<{ success: true }>('/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  });
}

/**
 * Change the authenticated user's password.
 * Requires the current password for verification before accepting the new one.
 */
export function changePassword(
  accessToken: string,
  currentPassword: string,
  newPassword: string,
): Promise<{ success: true }> {
  return authFetch<{ success: true }>('/change-password', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

/** Refresh access token using HTTP-only cookie. No body required. */
export function refresh(): Promise<TokenResponse> {
  return authFetch<TokenResponse>('/refresh', {
    method: 'POST',
  });
}

/** Logout current session. Requires Bearer token. */
export function logout(accessToken: string): Promise<void> {
  return authFetch<void>('/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

/** Logout all sessions. Requires Bearer token. */
export function logoutAll(accessToken: string): Promise<void> {
  return authFetch<void>('/logout-all', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

/** Switch to a different tenant. Requires Bearer token. */
export function switchTenant(
  accessToken: string,
  targetTenantId: string,
): Promise<TokenResponse> {
  return authFetch<TokenResponse>('/switch-tenant', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ targetTenantId }),
  });
}

/** Switch to a different branch. Requires Bearer token. */
export function switchBranch(
  accessToken: string,
  targetBranchId: string,
): Promise<TokenResponse> {
  return authFetch<TokenResponse>('/switch-branch', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ targetBranchId }),
  });
}

/** Switch active module/role. Requires Bearer token. */
export function switchRole(accessToken: string, module: string): Promise<TokenResponse> {
  return authFetch<TokenResponse>('/switch-role', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ module }),
  });
}

/** Get current user profile. Requires Bearer token. */
export function fetchMe(accessToken: string): Promise<{
  userId: string;
  email: string;
  activeTenantId: string;
  activeBranchId: string;
  activeRole: { module: string; role: string };
  tenants: Array<{ id: string; name: string }>;
  branches: Array<{ id: string; name: string; isPrimary: boolean; accessType: string }>;
  moduleRoles: Record<string, string>;
  isCompanyAdmin: boolean;
}> {
  return authFetch('/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
