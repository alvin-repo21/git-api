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
  HiringTeamMemberResponse,
  JobListItemResponse,
  JobPostingResponse,
  JobStatsResponse,
  ReopenJobPosting,
  SalaryPeriod,
  UpdateJobPosting,
  WorkModel,
} from '@payezy/contracts';

import { apiClient } from './client';
import type { HiringTeamRole, JobPosting, PaginatedResponse, StageCounts } from '../types';

// ── Raw API shapes (as returned by recruit-service) ───────────────────────────
// The API uses camelCase but different field names from the frontend JobPosting type.

interface ApiJobPosting {
  id: string;
  branchId: string;
  createdById: string;
  title: string;
  description: string;
  requirements: string | null;
  benefits: string | null;
  jobType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'TEMPORARY' | 'INTERNSHIP';
  officeLocation: string | null;
  salaryMin: string | null;
  salaryMax: string | null;
  currency: string;
  salaryPeriod: string | null;
  status: string;
  vacancies: number;
  headcount: number;
  hiredCount: number;
  isConfidential: boolean;
  closingDate?: string | null;
  createdAt: string;
  updatedAt: string;
  viewCount: number;
  publishedOn: string[];
  publishedAt: string | null;
  departmentId: string | null;
  workModel: string | null;
  experienceLevel: string | null;
  hiringManagerId: string | null;
  requireCoverLetter: boolean;
  rightToWorkCheck: boolean;
  remoteEligible: boolean;
  gdprConsent: boolean;
  equalOpportunityStatement: string | null;
  publishToCareersPage: boolean;
  internalNotes: string | null;
  jobBoards: string[];
  screeningQuestions: Array<{ id: string; question: string; type: string; required: boolean; options?: string[] }>;
  hiringTeam: Array<{ userId: string; role: string; fullName: string | null }>;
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
    case 'ARCHIVED':
      return 'ARCHIVED';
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
    case 'ARCHIVED':
      return 'ARCHIVED';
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
    location: raw.officeLocation ?? '',
    type: raw.jobType as JobPosting['type'],
    status: normaliseStatus(raw.status),
    description: raw.description,
    requirements: raw.requirements ?? null,
    benefits: raw.benefits ?? null,
    salaryMin: raw.salaryMin != null && raw.salaryMin !== '' ? parseFloat(raw.salaryMin) : null,
    salaryMax: raw.salaryMax != null && raw.salaryMax !== '' ? parseFloat(raw.salaryMax) : null,
    salaryCurrency: raw.currency as JobPosting['salaryCurrency'],
    salaryPeriod: raw.salaryPeriod as SalaryPeriod | null,
    applicationCount,
    vacancies: raw.vacancies,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    // Strip time component — DatePicker expects YYYY-MM-DD
    ...(raw.closingDate ? { closingDate: raw.closingDate.split('T')[0] } : {}),
    hiringManagerId: raw.hiringManagerId ?? raw.createdById,
    viewCount: raw.viewCount ?? 0,
    publishedOn: raw.publishedOn ?? [],
    boardsCount: (raw.publishedOn ?? []).length,
    publishedAt: raw.publishedAt,
    departmentId: raw.departmentId,
    workModel: raw.workModel as WorkModel | null,
    experienceLevel: raw.experienceLevel as ExperienceLevel | null,
    headcount: raw.headcount ?? 1,
    hiredCount: raw.hiredCount ?? 0,
    isConfidential: raw.isConfidential ?? false,
    requireCoverLetter: raw.requireCoverLetter ?? false,
    rightToWorkCheck: raw.rightToWorkCheck ?? true,
    remoteEligible: raw.remoteEligible ?? false,
    gdprConsent: raw.gdprConsent ?? false,
    equalOpportunityStatement: raw.equalOpportunityStatement ?? null,
    publishToCareersPage: raw.publishToCareersPage ?? true,
    internalNotes: raw.internalNotes ?? null,
    jobBoards: raw.jobBoards ?? [],
    screeningQuestions: raw.screeningQuestions ?? [],
    hiringTeam: (raw.hiringTeam ?? []).map((m): HiringTeamMemberResponse => ({
      userId: m.userId,
      role: m.role as HiringTeamRole,
      fullName: m.fullName,
    })),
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

  return mapPaginated(raw);
}

export async function fetchJobStats(tenantId: string): Promise<JobStatsResponse> {
  return apiClient<JobStatsResponse>('/recruit/jobs/stats', { tenantId });
}

export async function fetchJob(tenantId: string, jobId: string): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}`, { tenantId });
  return mapJob(raw);
}

export async function createJob(tenantId: string, data: Omit<CreateJobPosting, 'status'>): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>('/recruit/jobs', {
    method: 'POST',
    body: data,
    tenantId,
  });
  return mapJob(raw);
}

export async function updateJob(
  tenantId: string,
  jobId: string,
  data: UpdateJobPosting,
): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}`, {
    method: 'PUT',
    body: data,
    tenantId,
  });
  return mapJob(raw);
}

export async function deleteJob(tenantId: string, jobId: string): Promise<void> {
  return apiClient<void>(`/recruit/jobs/${jobId}`, { method: 'DELETE', tenantId });
}

// ── Job actions (state transitions) ──────────────────────────────────────────

export async function pauseJob(tenantId: string, jobId: string): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}/pause`, {
    method: 'PATCH',
    tenantId,
  });
  return mapJob(raw);
}

export async function resumeJob(tenantId: string, jobId: string): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}/resume`, {
    method: 'PATCH',
    tenantId,
  });
  return mapJob(raw);
}

export async function publishJob(tenantId: string, jobId: string): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}/publish`, {
    method: 'PATCH',
    tenantId,
  });
  return mapJob(raw);
}

export async function duplicateJob(tenantId: string, jobId: string): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}/duplicate`, {
    method: 'POST',
    tenantId,
  });
  return mapJob(raw);
}

export async function closeJob(tenantId: string, jobId: string): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}/close`, {
    method: 'PATCH',
    tenantId,
  });
  return mapJob(raw);
}

export async function reopenJob(
  tenantId: string,
  jobId: string,
  body: ReopenJobPosting,
): Promise<JobPosting> {
  const raw = await apiClient<ApiJobPosting>(`/recruit/jobs/${jobId}/reopen`, {
    method: 'PATCH',
    tenantId,
    body,
  });
  return mapJob(raw);
}

// ── Applicants / Pipeline ─────────────────────────────────────────────────────

export interface ApiApplicantItem {
  applicationId: string;
  candidateId: string;
  firstName: string;
  lastName: string;
  middleName?: string | null;
  currentTitle: string | null;
  email: string;
  stage: string;
  source: string;
  appliedAt: string;
}

export interface ApiApplicantsResponse {
  data: ApiApplicantItem[];
  meta: { total: number; page: number; limit: number; totalPages: number };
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
  return apiClient<ApiActivityResponse>(`/recruit/jobs/${jobId}/activity?${query.toString()}`, {
    tenantId,
  });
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
  return apiClient<ApiApplicantsResponse>(`/recruit/jobs/${jobId}/applicants?${query.toString()}`, {
    tenantId,
  });
}

// ── PE-401: AI job-description generation ─────────────────────────────────────
// Local request/response types (the backend validates with its own Zod schema;
// kept out of @payezy/contracts to avoid a cross-repo version bump).

export interface GenerateJobDescriptionPayload {
  title: string;
  jobType?: string;
  workModel?: string;
  experienceLevel?: string;
  location?: string;
  department?: string;
}

export interface GenerateJobDescriptionResult {
  /** Each is an HTML fragment for its own wizard box (sanitise before rendering). */
  description: string;
  requirements: string;
  benefits: string;
}

export function generateJobDescription(
  tenantId: string,
  payload: GenerateJobDescriptionPayload,
): Promise<GenerateJobDescriptionResult> {
  return apiClient<GenerateJobDescriptionResult>('/recruit/jobs/generate-description', {
    method: 'POST',
    body: payload,
    tenantId,
  });
}
