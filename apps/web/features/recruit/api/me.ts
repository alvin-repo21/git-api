/**
 * Me API — current-user endpoints.
 *
 * These functions are the queryFn passed to TanStack Query.
 */

import { apiClient } from './client';

/** Mirrors `MyPermissionsResponse` from @payezy/contracts (PE-393). */
export interface MyPermissions {
  /** Active recruit module-role key, e.g. 'recruiter'. 'admin' for company admins. */
  role: string;
  /** Effective permission keys for the current user in the active tenant. */
  permissions: string[];
}

/**
 * The current user's effective recruit permissions — the same set the backend
 * PermissionGuard enforces, including any admin customisation of the role
 * matrix. Used to build the CASL ability so UI affordances match the backend.
 */
export function fetchMyPermissions(tenantId: string): Promise<MyPermissions> {
  return apiClient<MyPermissions>('/recruit/me/permissions', { tenantId });
}
