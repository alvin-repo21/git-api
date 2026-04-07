/**
 * Applicants API — cross-job applicant search with filters
 *
 * Calls GET /recruit/applicants (PE-57) and GET /recruit/tags.
 */

// These types are not yet in @payezy/contracts — defined locally until added
export interface TagResponse {
  id: string;
  name: string;
  color: string | null;
}

export interface ApplicantListItem {
  id: string;
  applicationId?: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  location?: string | null;
  title?: string | null;
  education?: string | null;
  stage?: string | null;
  source?: string | null;
  rating?: number | null;
  is_starred?: boolean;
  is_disqualified?: boolean;
  appliedAt?: string | null;
  jobTitle?: string | null;
  tags: TagResponse[];
  // snake_case aliases (backend response shape)
  first_name?: string | null;
  last_name?: string | null;
  current_title?: string | null;
  pipeline_stage?: string | null;
  applied_at?: string | null;
  job_title?: string | null;
}

export interface ApplicantListResponse {
  data: ApplicantListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

import { apiClient } from './client';

// ── Fetch Applicants ────────────────────────────────────────────────────────

export interface FetchApplicantsParams {
  search?: string | undefined;
  stage?: string | undefined;
  sourceId?: string | undefined;
  departmentId?: string | undefined;
  jobPostingId?: string | undefined;
  tagIds?: string[] | undefined;
  starred?: boolean | undefined;
  page?: number | undefined;
  limit?: number | undefined;
}

export async function fetchApplicants(
  tenantId: string,
  params: FetchApplicantsParams = {},
): Promise<ApplicantListResponse> {
  const qp = new URLSearchParams();
  qp.set('page', String(params.page ?? 1));
  qp.set('limit', String(params.limit ?? 25));

  if (params.search) qp.set('search', params.search);
  if (params.stage) qp.set('stage', params.stage);
  if (params.sourceId) qp.set('sourceId', params.sourceId);
  if (params.departmentId) qp.set('departmentId', params.departmentId);
  if (params.jobPostingId) qp.set('jobPostingId', params.jobPostingId);
  if (params.starred) qp.set('starred', 'true');
  if (params.tagIds && params.tagIds.length > 0) {
    for (const id of params.tagIds) qp.append('tagIds', id);
  }

  return apiClient<ApplicantListResponse>(`/recruit/applicants?${qp.toString()}`, { tenantId });
}

// ── Fetch Tags ──────────────────────────────────────────────────────────────

export async function fetchTags(tenantId: string): Promise<TagResponse[]> {
  return apiClient<TagResponse[]>('/recruit/tags', { tenantId });
}

