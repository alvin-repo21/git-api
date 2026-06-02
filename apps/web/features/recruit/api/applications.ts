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

export interface CreateApplicationInput {
  candidateId: string;
  jobPostingId: string;
  status?: string;
  source?: string;
  notes?: string;
}

export async function createApplication(
  tenantId: string,
  data: CreateApplicationInput,
): Promise<Application> {
  return apiClient<Application>('/recruit/applications', {
    method: 'POST',
    body: data,
    tenantId,
  });
}

export async function deleteApplication(tenantId: string, applicationId: string): Promise<void> {
  return apiClient<void>(`/recruit/applications/${applicationId}`, {
    method: 'DELETE',
    tenantId,
  });
}
