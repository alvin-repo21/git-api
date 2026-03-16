/**
 * API Client — base fetch wrapper for PayEzy Recruit API
 *
 * All API calls go through this function. It:
 * - Prepends the API base URL
 * - Injects the Cognito JWT Authorization header
 * - Injects the tenantId header
 * - Throws typed ApiError on non-2xx responses
 *
 * This function is called by TanStack Query queryFn / mutationFn.
 * Never call fetch() directly in hooks or components.
 */

import { fetchAuthSession } from 'aws-amplify/auth';

import type { ApiError } from '../types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001';

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  tenantId?: string;
}

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { body, tenantId, headers: customHeaders, ...restOptions } = options;

  // Get the current Cognito session (Amplify manages token refresh automatically)
  let authHeader: Record<string, string> = {};
  try {
    const session = await fetchAuthSession();
    const token = session.tokens?.accessToken?.toString();
    if (token) {
      authHeader = { Authorization: `Bearer ${token}` };
    }
  } catch {
    // Not authenticated — middleware should have caught this, but be defensive
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...authHeader,
      ...(tenantId ? { 'x-tenant-id': tenantId } : {}),
      ...customHeaders,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  if (!response.ok) {
    // Parse the NestJS error response shape
    const errorData = (await response.json().catch(() => ({
      statusCode: response.status,
      message: response.statusText,
      code: 'UNKNOWN_ERROR',
    }))) as ApiError;

    throw errorData;
  }

  // 204 No Content — return empty object
  if (response.status === 204) return {} as T;

  return response.json() as Promise<T>;
}
