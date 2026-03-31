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

// ── Raw API shapes (as returned by recruit-service) ───────────────────────────
// The API uses camelCase but different field names from the frontend JobPosting type.

interface ApiJobPosting {
  id: string;
  branchId: string;
  createdById: string;
  title: string;
  description: string;
  jobType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'TEMPORARY' | 'INTERNSHIP';
  location: string;
  salaryMin: string; // numeric string e.g. "70000.0000"
  salaryMax: string;
  currency: string;
  status: string; // 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'ARCHIVED'
  vacancies: number;
  closingDate?: string;
  createdAt: string;
  updatedAt: string;
}

interface ApiJobListItem extends ApiJobPosting {
  totalApplicants: number;
  departmentName: string | null;
}

interface ApiPaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// ── Status normalisation ──────────────────────────────────────────────────────
// API statuses: DRAFT | PUBLISHED | CLOSED | ARCHIVED
// Frontend statuses: DRAFT | ACTIVE | PAUSED | CLOSED

function normaliseStatus(apiStatus: string): JobPosting['status'] {
  switch (apiStatus) {
    case 'PUBLISHED': return 'ACTIVE';
    case 'ARCHIVED':  return 'PAUSED';
    case 'DRAFT':     return 'DRAFT';
    case 'CLOSED':    return 'CLOSED';
    default:          return 'DRAFT';
  }
}

// ── Response mappers ──────────────────────────────────────────────────────────

function mapJob(raw: ApiJobPosting, applicationCount = 0, department = ''): JobPosting {
  return {
    id: raw.id,
    tenantId: '',
    title: raw.title,
    department,
    location: raw.location,
    type: raw.jobType as JobPosting['type'],
    status: normaliseStatus(raw.status),
    description: raw.description,
    salaryMin: parseFloat(raw.salaryMin),
    salaryMax: parseFloat(raw.salaryMax),
    salaryCurrency: raw.currency as JobPosting['salaryCurrency'],
    applicationCount,
    vacancies: raw.vacancies,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    ...(raw.closingDate ? { closingDate: raw.closingDate } : {}),
    hiringManagerId: raw.createdById,
  };
}

function mapListItem(raw: ApiJobListItem): JobPosting {
  return mapJob(raw, raw.totalApplicants, raw.departmentName ?? '');
}

function mapPaginated(raw: ApiPaginatedResponse<ApiJobListItem>): PaginatedResponse<JobPosting> {
  return {
    data: raw.data.map(mapListItem),
    total: raw.meta.total,
    page: raw.meta.page,
    pageSize: raw.meta.limit,
    totalPages: raw.meta.totalPages,
  };
}

// ── API envelope (ResponseInterceptor wraps every response) ──────────────────

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

// ── Public API functions ──────────────────────────────────────────────────────

export async function fetchJobs(
  tenantId: string,
  filters: Partial<JobFilters> = {},
  page = 1,
  pageSize = 25,
): Promise<PaginatedResponse<JobPosting>> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(pageSize),
    ...(filters.search ? { search: filters.search } : {}),
    ...(filters.status && filters.status !== 'ALL' ? { status: filters.status === 'ACTIVE' ? 'PUBLISHED' : filters.status } : {}),
    ...(filters.sortBy ? { sortBy: filters.sortBy } : {}),
    ...(filters.sortOrder ? { sortOrder: filters.sortOrder } : {}),
  });

  const envelope = await apiClient<ApiEnvelope<ApiPaginatedResponse<ApiJobListItem>>>(
    `/recruit/jobs?${params.toString()}`,
    { tenantId },
  );
  return mapPaginated(envelope.data);
}

export async function fetchJob(tenantId: string, jobId: string): Promise<JobPosting> {
  const envelope = await apiClient<ApiEnvelope<ApiJobPosting>>(`/recruit/jobs/${jobId}`, { tenantId });
  return mapJob(envelope.data);
}

export async function createJob(
  tenantId: string,
  data: Omit<JobPosting, 'id' | 'tenantId' | 'applicationCount' | 'createdAt' | 'updatedAt'>,
): Promise<JobPosting> {
  const envelope = await apiClient<ApiEnvelope<ApiJobPosting>>('/recruit/jobs', { method: 'POST', body: data, tenantId });
  return mapJob(envelope.data);
}

export async function updateJob(
  tenantId: string,
  jobId: string,
  data: Partial<JobPosting>,
): Promise<JobPosting> {
  const envelope = await apiClient<ApiEnvelope<ApiJobPosting>>(`/recruit/jobs/${jobId}`, {
    method: 'PATCH',
    body: data,
    tenantId,
  });
  return mapJob(envelope.data);
}

export async function deleteJob(tenantId: string, jobId: string): Promise<void> {
  return apiClient<void>(`/recruit/jobs/${jobId}`, { method: 'DELETE', tenantId });
}

// ── Applicants ────────────────────────────────────────────────────────────────

export interface ApiApplicantItem {
  applicationId: string;
  candidateId: string;
  firstName: string;
  lastName: string;
  currentTitle: string | null;
  email: string;
  stage: string;
  source: string;
  appliedAt: string;
}

export interface ApiApplicantsResponse {
  data: ApiApplicantItem[];
  meta: { total: number; page: number; limit: number; totalPages: number };
  stageCounts: Record<string, number>;
}

export async function fetchJobApplicants(
  jobId: string,
  params: { page?: number; limit?: number; search?: string } = {},
): Promise<ApiEnvelope<ApiApplicantsResponse>> {
  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 100),
    ...(params.search ? { search: params.search } : {}),
  });
  return apiClient<ApiEnvelope<ApiApplicantsResponse>>(
    `/recruit/jobs/${jobId}/applicants?${query.toString()}`,
  );
}
