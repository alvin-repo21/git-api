/**
 * Jobs API — all job posting endpoints
 *
 * These functions are the queryFn / mutationFn passed to TanStack Query.
 * They return typed promises — never raw fetch calls.
 *
 * Usage in a hook:
 *   const { data } = useQuery({ queryKey: ['jobs', filters], queryFn: () => fetchJobs(tenantId, filters) })
 */

import { apiClient } from './client';
import type { JobPosting, JobFilters, PaginatedResponse } from '../types';

export async function fetchJobs(
  tenantId: string,
  filters: Partial<JobFilters> = {},
  page = 1,
  pageSize = 25,
): Promise<PaginatedResponse<JobPosting>> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    ...(filters.search ? { search: filters.search } : {}),
    ...(filters.status && filters.status !== 'ALL' ? { status: filters.status } : {}),
    ...(filters.department && filters.department !== 'ALL'
      ? { department: filters.department }
      : {}),
    ...(filters.sortBy ? { sortBy: filters.sortBy } : {}),
    ...(filters.sortOrder ? { sortOrder: filters.sortOrder } : {}),
  });

  return apiClient<PaginatedResponse<JobPosting>>(`/recruit/jobs?${params.toString()}`, {
    tenantId,
  });
}

export async function fetchJob(tenantId: string, jobId: string): Promise<JobPosting> {
  return apiClient<JobPosting>(`/recruit/jobs/${jobId}`, { tenantId });
}

export async function createJob(
  tenantId: string,
  data: Omit<JobPosting, 'id' | 'tenantId' | 'applicationCount' | 'createdAt' | 'updatedAt'>,
): Promise<JobPosting> {
  return apiClient<JobPosting>('/recruit/jobs', { method: 'POST', body: data, tenantId });
}

export async function updateJob(
  tenantId: string,
  jobId: string,
  data: Partial<JobPosting>,
): Promise<JobPosting> {
  return apiClient<JobPosting>(`/recruit/jobs/${jobId}`, {
    method: 'PATCH',
    body: data,
    tenantId,
  });
}

export async function deleteJob(tenantId: string, jobId: string): Promise<void> {
  return apiClient<void>(`/recruit/jobs/${jobId}`, { method: 'DELETE', tenantId });
}
