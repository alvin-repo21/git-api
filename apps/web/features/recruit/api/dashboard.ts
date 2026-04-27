import type { DashboardHomeResponse } from '@payezy/contracts';
import { apiClient } from './client';

export type { DashboardHomeResponse };

export async function fetchDashboard(tenantId: string): Promise<DashboardHomeResponse> {
  return apiClient<DashboardHomeResponse>('/recruit/dashboard', { tenantId });
}
