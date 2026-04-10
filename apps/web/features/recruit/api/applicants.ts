/**
 * Applicants API — cross-job applicant search with filters
 *
 * Calls GET /recruit/applicants (PE-57) and GET /recruit/tags.
 * All types imported from @payezy/contracts — never duplicate locally.
 */

import type {
  ApplicantDetailResponse,
  ApplicantListItem,
  ApplicantListResponse,
  TagResponse,
} from '@payezy/contracts';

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
  sort?: string | undefined;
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
  if (params.sort) qp.set('sort', params.sort);
  if (params.tagIds && params.tagIds.length > 0) {
    for (const id of params.tagIds) qp.append('tagIds', id);
  }

  return apiClient<ApplicantListResponse>(`/recruit/applicants?${qp.toString()}`, { tenantId });
}

// ── Fetch Applicant Detail ──────────────────────────────────────────────────

export async function fetchApplicantDetail(
  tenantId: string,
  applicantId: string,
): Promise<ApplicantDetailResponse> {
  return apiClient<ApplicantDetailResponse>(`/recruit/applicants/${applicantId}`, { tenantId });
}

// ── Fetch Tags ──────────────────────────────────────────────────────────────

export async function fetchTags(tenantId: string): Promise<TagResponse[]> {
  return apiClient<TagResponse[]>('/recruit/tags', { tenantId });
}

// ── Re-export contract types for feature code convenience ───────────────────

export type { ApplicantListItem, ApplicantListResponse, TagResponse };
