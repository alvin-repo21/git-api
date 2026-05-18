/**
 * Applicants API — cross-job applicant search with filters
 *
 * Calls GET /recruit/applicants (PE-57), GET /recruit/applicants/:id, and GET /recruit/tags.
 * Types imported from @payezy/contracts where available.
 * ApplicantDetailResponse is defined locally — not yet in contracts.
 */

import type {
  ApplicantListItem,
  ApplicantListResponse,
  CandidateForInterviewItem,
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

// ── Candidate tag shape returned by the detail endpoint ────────────────────

export interface CandidateTag {
  id: string;
  name: string;
  color?: string | null;
}

// ── Applicant detail (aggregated — not yet in contracts) ───────────────────

export interface ApplicantDetailResponse {
  candidate: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string | null;
    currentTitle?: string | null;
    location?: string | null;
    source: string;
    education?: string | null;
    rightToWork?: string | null;
    experience?: string | null;
    noticePeriod?: string | null;
    gdprConsentAt?: string | null;
    linkedInUrl?: string | null;
    /** PE-191 — present when the candidate has a CV uploaded; the FE then fetches a SAS URL. */
    cvS3Key?: string | null;
    /** PE-191 — free-text cover letter; rendered below the CV block on the detail page. */
    coverLetterText?: string | null;
    /** Reserved for the future file-based cover letter variant. */
    coverLetterKey?: string | null;
    updatedAt?: string;
    starred?: boolean;
    tags?: CandidateTag[];
  };
  application: {
    id: string;
    jobPostingId: string;
    jobTitle?: string | null;
    status: string;
    currentStage?: string | null;
    currentStageEnteredAt?: string | null;
    appliedAt?: string | null;
    source?: string | null;
  };
  timeline: {
    id?: string;
    changedAt: string;
    fromStage?: string | null;
    toStage?: string | null;
    notes?: string | null;
  }[];
  communications: {
    id: string;
    subject: string;
    status: string;
    sentAt: string | null;
    createdAt: string;
  }[];
  interviews: {
    id: string;
    interviewType: string;
    scheduledAt: string;
    durationMinutes: number;
    status: string;
    meetingUrl?: string;
    location?: string;
    notes?: string;
  }[];
  scorecards?: unknown[];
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

// ── Create Tag ──────────────────────────────────────────────────────────────

export interface CreateTagPayload {
  name: string;
  color?: string;
}

export async function createTag(tenantId: string, payload: CreateTagPayload): Promise<TagResponse> {
  return apiClient<TagResponse>('/recruit/tags', { method: 'POST', body: payload, tenantId });
}

// ── Add Tag to Candidate ────────────────────────────────────────────────────

export async function removeCandidateTag(
  tenantId: string,
  candidateId: string,
  tagId: string,
): Promise<void> {
  return apiClient<void>(`/recruit/candidates/${candidateId}/tags/${tagId}`, {
    method: 'DELETE',
    tenantId,
  });
}

export async function addCandidateTag(
  tenantId: string,
  candidateId: string,
  payload: { tagIds: string[] },
): Promise<void> {
  return apiClient<void>(`/recruit/candidates/${candidateId}/tags`, {
    method: 'POST',
    body: payload,
    tenantId,
  });
}

// ── PE-207: Candidate picker for the Interviews-tab schedule modal ─────────

export interface FetchCandidatesForInterviewParams {
  search?: string;
  limit?: number;
}

export async function fetchCandidatesForInterview(
  tenantId: string,
  params: FetchCandidatesForInterviewParams = {},
): Promise<CandidateForInterviewItem[]> {
  const qp = new URLSearchParams();
  if (params.search) qp.set('search', params.search);
  if (params.limit !== undefined) qp.set('limit', String(params.limit));

  const query = qp.toString();
  const path = query
    ? `/recruit/applicants/candidates-for-interview?${query}`
    : '/recruit/applicants/candidates-for-interview';

  return apiClient<CandidateForInterviewItem[]>(path, { tenantId });
}

// ── Re-export contract types for feature code convenience ───────────────────

export type { ApplicantListItem, ApplicantListResponse, CandidateForInterviewItem, TagResponse };
