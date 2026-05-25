import type { DashboardHomeResponse, DismissActionRequest } from '@payezy/contracts';
import { apiClient } from './client';

export type { DashboardHomeResponse };

export async function fetchDashboard(tenantId: string): Promise<DashboardHomeResponse> {
  return apiClient<DashboardHomeResponse>('/recruit/dashboard', { tenantId });
}

// PE-305: record a 24h snooze on a per-row action target. Backend returns 204
// (no body) on success — apiClient just resolves with undefined.
export async function dismissAction(
  tenantId: string,
  body: DismissActionRequest,
): Promise<void> {
  await apiClient<unknown>('/recruit/dashboard/actions/dismiss', {
    method: 'POST',
    body,
    tenantId,
  });
}
