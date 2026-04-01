/**
 * Jobs API — all job posting endpoints
 *
 * These functions are the queryFn / mutationFn passed to TanStack Query.
 * They return typed promises — never raw fetch calls.
 *
 * Usage in a hook:
 *   const { data } = useQuery({ queryKey: ['jobs', filters], queryFn: () => fetchJobs(tenantId, filters) })
 */

import type {
  CreateJobPosting,
  ExperienceLevel,
  JobListItemResponse,
  JobPostingResponse,
  JobStatsResponse,
  UpdateJobPosting,
  WorkModel,
} from '@payezy/contracts';

import { apiClient } from './client';
import type { JobPosting, PaginatedResponse } from '../types';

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
  salaryMin: string;
  salaryMax: string;
  currency: string;
  status: string;
  vacancies: number;
  headcount: number;
  isConfidential: boolean;
  benefits: string | null;
  closingDate?: string;
  createdAt: string;
  updatedAt: string;
  viewCount: number;
  publishedOn: string[];
  publishedAt: string | null;
  departmentId: string | null;
  workModel: string | null;
  experienceLevel: string | null;
}

interface ApiJobListItem extends ApiJobPosting {
  totalApplicants: number;
  departmentName: string | null;
  boardsCount: number;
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

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

// ── Status normalisation ──────────────────────────────────────────────────────
// API statuses: DRAFT | PUBLISHED | PAUSED | CLOSED | ARCHIVED
// Frontend statuses: DRAFT | ACTIVE | PAUSED | CLOSED

function normaliseStatus(apiStatus: string): JobPosting['status'] {
  switch (apiStatus) {
    case 'PUBLISHED':
      return 'ACTIVE';
    case 'PAUSED':
      return 'PAUSED';
    case 'DRAFT':
      return 'DRAFT';
    case 'CLOSED':
      return 'CLOSED';
    default:
      return 'DRAFT';
  }
}

function statusToApi(frontendStatus?: string): string | undefined {
  if (!frontendStatus || frontendStatus === 'ALL') return undefined;
  switch (frontendStatus) {
    case 'ACTIVE':
      return 'PUBLISHED';
    case 'PAUSED':
      return 'PAUSED';
    case 'DRAFT':
      return 'DRAFT';
    case 'CLOSED':
      return 'CLOSED';
    default:
      return undefined;
  }
}

function mapSortToApi(sort?: string): string | undefined {
  switch (sort) {
    case 'newest':
      return 'newest';
    case 'oldest':
      return 'oldest';
    case 'az':
      return 'title_asc';
    case 'za':
      return 'title_desc';
    default:
      return undefined;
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
    viewCount: raw.viewCount ?? 0,
    publishedOn: raw.publishedOn ?? [],
    publishedAt: raw.publishedAt,
    departmentId: raw.departmentId,
    workModel: raw.workModel as WorkModel | null,
    experienceLevel: raw.experienceLevel as ExperienceLevel | null,
    headcount: raw.headcount ?? 1,
    isConfidential: raw.isConfidential ?? false,
    ...(raw.benefits != null ? { benefits: raw.benefits } : {}),
  };
}

function mapListItem(raw: ApiJobListItem): JobPosting {
  return {
    ...mapJob(raw, raw.totalApplicants, raw.departmentName ?? ''),
    boardsCount: raw.boardsCount ?? 0,
  };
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

export interface FetchJobsParams {
  search?: string | undefined;
  status?: string | undefined;
  departmentId?: string | undefined;
  location?: string | undefined;
  sort?: string | undefined;
  page?: number | undefined;
  limit?: number | undefined;
}

export async function fetchJobs(
  tenantId: string,
  params: FetchJobsParams = {},
): Promise<PaginatedResponse<JobPosting>> {
  const qp = new URLSearchParams();
  qp.set('page', String(params.page ?? 1));
  qp.set('limit', String(params.limit ?? 25));

  const apiStatus = statusToApi(params.status);
  if (apiStatus) qp.set('status', apiStatus);
  if (params.search) qp.set('search', params.search);
  if (params.departmentId) qp.set('departmentId', params.departmentId);
  if (params.location) qp.set('location', params.location);

  const apiSort = mapSortToApi(params.sort);
  if (apiSort) qp.set('sort', apiSort);

  const raw = await apiClient<ApiPaginatedResponse<ApiJobListItem>>(
    `/recruit/jobs?${qp.toString()}`,
    { tenantId },
  );

  const result = mapPaginated(raw);

  // Client-side sort for applicant-based ordering (API doesn't support this)
  if (params.sort === 'most_applicants') {
    result.data.sort((a, b) => b.applicationCount - a.applicationCount);
  } else if (params.sort === 'fewest_applicants') {
    result.data.sort((a, b) => a.applicationCount - b.applicationCount);
  }

  return result;
}

export async function fetchJobStats(tenantId: string): Promise<JobStatsResponse> {
  return apiClient<JobStatsResponse>('/recruit/jobs/stats', { tenantId });
}

export async function fetchJob(tenantId: string, jobId: string): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}`, { tenantId });
  return mapJob(raw);
}

export async function createJob(
  tenantId: string,
  data: CreateJobPosting,
): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>('/recruit/jobs', { method: 'POST', body: data, tenantId });
  return mapJob(raw);
}

export async function updateJob(
  tenantId: string,
  jobId: string,
  data: UpdateJobPosting,
): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}`, { method: 'PATCH', body: data, tenantId });
  return mapJob(raw);
}

export async function deleteJob(tenantId: string, jobId: string): Promise<void> {
  return apiClient<void>(`/recruit/jobs/${jobId}`, { method: 'DELETE', tenantId });
}

// ── Job actions (state transitions) ──────────────────────────────────────────

export async function pauseJob(tenantId: string, jobId: string): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}/pause`, { method: 'PATCH', tenantId });
  return mapJob(raw);
}

export async function resumeJob(tenantId: string, jobId: string): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}/resume`, { method: 'PATCH', tenantId });
  return mapJob(raw);
}

export async function publishJob(tenantId: string, jobId: string): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}/publish`, { method: 'PATCH', tenantId });
  return mapJob(raw);
}

export async function duplicateJob(tenantId: string, jobId: string): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}/duplicate`, { method: 'POST', tenantId });
  return mapJob(raw);
}

export async function closeJob(tenantId: string, jobId: string): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}/close`, { method: 'PATCH', tenantId });
  return mapJob(raw);
}

// ── Applicants / Pipeline ─────────────────────────────────────────────────────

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

export interface StageCounts {
  APPLIED: number;
  SCREENING: number;
  ASSESSMENT: number;
  PANEL_INTERVIEW: number;
  STAKEHOLDER_REVIEW: number;
  REFERENCE_CHECK: number;
  OFFER: number;
  HIRED: number;
  REJECTED: number;
}

export interface ApiApplicantsResponse {
  data: ApiApplicantItem[];
  meta: { total: number; page: number; limit: number; totalPages: number };
  stageCounts: StageCounts;
}

export interface JobApplicantsResult {
  total: number;
  stageCounts: StageCounts;
}

export interface ApiActivityItem {
  id: string;
  jobPostingId: string;
  activityType: string;
  description: string;
  actorId: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface ApiActivityResponse {
  data: ApiActivityItem[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export async function fetchJobActivity(
  tenantId: string,
  jobId: string,
  params: { page?: number; limit?: number } = {},
): Promise<ApiActivityResponse> {
  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 50),
  });
  return apiClient<ApiActivityResponse>(
    `/recruit/jobs/${jobId}/activity?${query.toString()}`,
    { tenantId },
  );
}

export async function fetchJobApplicants(
  tenantId: string,
  jobId: string,
  params: { page?: number; limit?: number; search?: string } = {},
): Promise<ApiApplicantsResponse> {
  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    limit: String(params.limit ?? 100),
    ...(params.search ? { search: params.search } : {}),
  });
  return apiClient<ApiApplicantsResponse>(
    `/recruit/jobs/${jobId}/applicants?${query.toString()}`,
    { tenantId },
  );
}
