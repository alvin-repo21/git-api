/**
 * API Client — base fetch wrapper for PayEzy service APIs.
 *
 * All API calls go through this function. It:
 * - Prepends the API base URL
 * - Injects the access token from authStore (in-memory)
 * - Injects the x-tenant-id header
 * - Retries once on 401 by refreshing the token
 * - Throws typed ApiError on non-2xx responses
 *
 * This function is called by TanStack Query queryFn / mutationFn.
 * Never call fetch() directly in hooks or components.
 */

import { useAuthStore } from '../stores/authStore';
import * as authApi from '../../../lib/auth/auth-api';

import type { ApiError } from '../types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1';

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  /**
   * Multipart payload. When set, the browser-built FormData is sent as-is and
   * Content-Type is omitted so the browser supplies the correct boundary.
   * Mutually exclusive with `body`.
   */
  formData?: FormData;
  tenantId?: string;
}

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { body, formData, tenantId, headers: customHeaders, ...restOptions } = options;

  const result = await attemptFetch<T>(endpoint, {
    body,
    formData,
    tenantId,
    customHeaders: customHeaders as Record<string, string> | undefined,
    restOptions,
  });

  return result;
}

interface FetchParams {
  body?: unknown;
  formData?: FormData | undefined;
  tenantId?: string | undefined;
  customHeaders?: Record<string, string> | undefined;
  restOptions: Omit<RequestInit, 'body' | 'headers'>;
}

async function attemptFetch<T>(endpoint: string, params: FetchParams, isRetry = false): Promise<T> {
  const { body, formData, tenantId, customHeaders, restOptions } = params;
  const store = useAuthStore.getState();
  const token = store.accessToken;
  const resolvedTenantId = tenantId ?? store.activeTenantId;

  const authHeader: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  const isMultipart = formData !== undefined;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...restOptions,
    headers: {
      // For multipart, don't set Content-Type — the browser appends the boundary.
      ...(!isMultipart && body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...authHeader,
      ...(resolvedTenantId ? { 'x-tenant-id': resolvedTenantId } : {}),
      ...customHeaders,
    },
    ...(isMultipart
      ? { body: formData }
      : body !== undefined
        ? { body: JSON.stringify(body) }
        : {}),
  });

  // 401 — try refreshing the token once
  if (response.status === 401 && !isRetry) {
    try {
      const refreshResult = await authApi.refresh();
      store.setFromToken(refreshResult.accessToken);
      return attemptFetch<T>(endpoint, params, true);
    } catch {
      // Refresh also failed — clear auth state
      store.clearUser();
    }
  }

  if (!response.ok) {
    // Backend returns { success: false, error: { code, message }, meta: {...} }
    // (recruit-service ResponseInterceptor envelope). Older/external errors fall
    // through to a synthesized shape. We always attach the HTTP `statusCode` so
    // callers can branch on 401 / 403 / 422 etc.
    const raw = (await response.json().catch(() => null)) as unknown;
    let code = 'UNKNOWN_ERROR';
    let message: string = response.statusText;

    function applyFrom(obj: Record<string, unknown>): void {
      if (typeof obj['code'] === 'string') code = obj['code'] as string;
      if (typeof obj['message'] === 'string') message = obj['message'] as string;
      else if (Array.isArray(obj['message'])) message = (obj['message'] as string[]).join(' · ');
    }

    let details: ApiError['details'] | undefined;

    if (raw !== null && typeof raw === 'object') {
      const obj = raw as Record<string, unknown>;
      const envelope = obj['error'];
      if (envelope !== null && typeof envelope === 'object') {
        const env = envelope as Record<string, unknown>;
        applyFrom(env);
        if (env['details'] !== null && typeof env['details'] === 'object') {
          details = env['details'] as ApiError['details'];
        }
      } else {
        applyFrom(obj);
      }
    }

    const apiError = Object.assign(new Error(message), {
      statusCode: response.status,
      code,
      ...(details ? { details } : {}),
    } satisfies Omit<ApiError, 'message'>);
    throw apiError;
  }

  // 204 No Content — return empty object
  if (response.status === 204) return {} as T;

  const json: unknown = await response.json();

  // Unwrap the API envelope: { success: true, data: <payload>, meta: {...} }
  // All recruit-service responses follow this shape via ResponseInterceptor.
  if (
    json !== null &&
    typeof json === 'object' &&
    'success' in json &&
    'data' in json &&
    (json as Record<string, unknown>).success === true
  ) {
    return (json as Record<string, unknown>).data as T;
  }

  return json as T;
}
