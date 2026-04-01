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
  tenantId?: string;
}

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { body, tenantId, headers: customHeaders, ...restOptions } = options;

  const result = await attemptFetch<T>(endpoint, {
    body,
    tenantId,
    customHeaders: customHeaders as Record<string, string> | undefined,
    restOptions,
  });

  return result;
}

interface FetchParams {
  body?: unknown;
  tenantId?: string | undefined;
  customHeaders?: Record<string, string> | undefined;
  restOptions: Omit<RequestInit, 'body' | 'headers'>;
}

async function attemptFetch<T>(endpoint: string, params: FetchParams, isRetry = false): Promise<T> {
  const { body, tenantId, customHeaders, restOptions } = params;
  const store = useAuthStore.getState();
  const token = store.accessToken;
  const resolvedTenantId = tenantId ?? store.activeTenantId;

  const authHeader: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...restOptions,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...authHeader,
      ...(resolvedTenantId ? { 'x-tenant-id': resolvedTenantId } : {}),
      ...customHeaders,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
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
    const errorData = (await response.json().catch(() => ({
      statusCode: response.status,
      message: response.statusText,
      code: 'UNKNOWN_ERROR',
    }))) as ApiError;

    throw errorData;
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
