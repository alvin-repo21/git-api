import { apiClient } from './client';
import type { Application, PaginatedResponse } from '../types';

export async function fetchApplications(
  tenantId: string,
  jobPostingId: string,
): Promise<PaginatedResponse<Application>> {
  const params = new URLSearchParams({ jobPostingId, limit: '200' });
  return apiClient<PaginatedResponse<Application>>(
    `/recruit/applications?${params.toString()}`,
    { tenantId },
  );
}
