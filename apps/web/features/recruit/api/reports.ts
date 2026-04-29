import type { ReportsOverviewResponse, ReportsSourcesResponse } from '@payezy/contracts';

import { apiClient } from './client';

export function fetchReportsOverview(tenantId?: string): Promise<ReportsOverviewResponse> {
  return apiClient<ReportsOverviewResponse>(
    '/recruit/reports/overview',
    tenantId ? { tenantId } : {},
  );
}

export function fetchReportsSources(tenantId?: string): Promise<ReportsSourcesResponse> {
  return apiClient<ReportsSourcesResponse>(
    '/recruit/reports/sources',
    tenantId ? { tenantId } : {},
  );
}
