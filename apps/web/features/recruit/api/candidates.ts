/**
 * Candidates API — all candidate endpoints
 */

import type {
  DisqualifyCandidate,
  EmploymentPreference,
  UpdateCandidate,
} from '@payezy/contracts';

export interface CandidateEmailLookupResult {
  id: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  email: string;
  phone: string | null;
  source: string;
  title: string | null;
  location: string | null;
  coverLetterText: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  town: string | null;
  county: string | null;
  postcode: string | null;
  employmentPreference: EmploymentPreference | null;
  cvS3Key: string | null;
}

export interface CandidateEmailLookupResponse {
  results: CandidateEmailLookupResult[];
}

import { apiClient } from './client';
import type { Candidate, CandidateFilters, CandidateStatus, PaginatedResponse } from '../types';

export interface ApiCandidateDetail {
  id: string;
  branchId: string;
  firstName: string;
  lastName: string;
  middleName?: string | null;
  email: string;
  source: string;
  phone?: string;
  cvS3Key?: string;
  coverLetterKey?: string;
  /** PE-191 — free-text cover letter captured on the Add Applicant popup. */
  coverLetterText?: string | null;
  notes?: string;
  currentTitle: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  town: string | null;
  county: string | null;
  postcode: string | null;
  /** PE-297 — candidate's own Permanent/Temporary/Both preference. NULL for legacy rows. */
  employmentPreference: EmploymentPreference | null;
  /** Tags assigned to this candidate — id/name/color objects from the API. */
  tags?: { id: string; name: string; color?: string | null }[];
  linkedInUrl: string | null;
  cvParseStatus?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PresignedCvUrl {
  url: string;
  expiresAt: string;
}

export async function fetchCandidates(
  tenantId: string,
  jobId?: string,
  filters: Partial<CandidateFilters> = {},
  page = 1,
  pageSize = 25,
): Promise<PaginatedResponse<Candidate>> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    ...(jobId ? { jobId } : {}),
    ...(filters.search ? { search: filters.search } : {}),
    ...(filters.status && filters.status !== 'ALL' ? { status: filters.status } : {}),
    ...(filters.sortBy ? { sortBy: filters.sortBy } : {}),
    ...(filters.sortOrder ? { sortOrder: filters.sortOrder } : {}),
  });

  return apiClient<PaginatedResponse<Candidate>>(`/recruit/candidates?${params.toString()}`, {
    tenantId,
  });
}

export async function fetchCandidate(tenantId: string, candidateId: string): Promise<Candidate> {
  return apiClient<Candidate>(`/recruit/candidates/${candidateId}`, { tenantId });
}

export async function fetchCandidateDetail(
  tenantId: string,
  candidateId: string,
): Promise<ApiCandidateDetail> {
  return apiClient<ApiCandidateDetail>(`/recruit/candidates/${candidateId}`, { tenantId });
}

export async function updateCandidateStatus(
  tenantId: string,
  candidateId: string,
  status: CandidateStatus,
  note?: string,
): Promise<Candidate> {
  return apiClient<Candidate>(`/recruit/candidates/${candidateId}/status`, {
    method: 'PATCH',
    body: { status, note },
    tenantId,
  });
}

export interface MoveStagePayload {
  applicationId: string;
  stage: string;
  notes?: string;
}

export async function moveCandidateToStage(
  tenantId: string,
  candidateId: string,
  payload: MoveStagePayload,
): Promise<unknown> {
  return apiClient<unknown>(`/recruit/candidates/${candidateId}/stage`, {
    method: 'PATCH',
    body: payload,
    tenantId,
  });
}

export interface CreateCandidateInput {
  firstName: string;
  lastName: string;
  middleName?: string;
  email: string;
  phone?: string;
  source?: string;
  notes?: string;
  title?: string;
  /** PE-299: Structured UK address */
  addressLine1: string;
  addressLine2?: string;
  town: string;
  county?: string;
  postcode: string;
  /** PE-297: Permanent / Temporary / Both — required at the form layer. */
  employmentPreference?: EmploymentPreference;
  /** PE-191 — free-text cover letter, max 5000 chars. */
  coverLetterText?: string;
  gdprConsentAt: string;
}

export async function disqualifyCandidate(
  tenantId: string,
  candidateId: string,
  payload: DisqualifyCandidate,
): Promise<unknown> {
  return apiClient<unknown>(`/recruit/candidates/${candidateId}/disqualify`, {
    method: 'POST',
    body: payload,
    tenantId,
  });
}

export async function createCandidate(
  tenantId: string,
  data: CreateCandidateInput,
): Promise<ApiCandidateDetail> {
  return apiClient<ApiCandidateDetail>('/recruit/candidates', {
    method: 'POST',
    body: data,
    tenantId,
  });
}

// ── PE-191 — CV upload + presigned URL fetch ─────────────────────────────────

/**
 * Uploads a CV file (PDF / DOC / DOCX, max 10 MB) for a candidate.
 * Backend enforces the same MIME and size rules — frontend pre-validates so
 * users get immediate feedback without burning a network round-trip.
 */
export async function uploadCandidateCv(
  tenantId: string,
  candidateId: string,
  file: File,
): Promise<PresignedCvUrl> {
  const formData = new FormData();
  formData.append('file', file);

  return apiClient<PresignedCvUrl>(`/recruit/candidates/${candidateId}/cv`, {
    method: 'POST',
    formData,
    tenantId,
  });
}

// ── PE-336 — synchronous CV parse-preview ────────────────────────────────────
// Mirrors the recruit-service ParseCvResponse contract. Defined locally (like the
// other request/response shapes in this file) so the UI isn't blocked on a
// @payezy/contracts publish. All fields optional — the backend omits anything the
// CV lacks or that fails the Add-Applicant form rules. GDPR consent is never here.
export interface ParsedCvFields {
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  currentTitle?: string;
  addressLine1?: string;
  addressLine2?: string;
  town?: string;
  county?: string;
  postcode?: string;
  linkedInUrl?: string;
  skills?: string[];
}

export interface ParseCvResult {
  fields: ParsedCvFields;
  confidence?: number;
}

/**
 * Parse an uploaded CV and return candidate form fields WITHOUT creating anything.
 * Used by the Add/Edit Applicant popup to pre-fill on file select; the file itself
 * is still uploaded via `uploadCandidateCv` on Save. Best-effort: an unreadable CV
 * resolves to `{ fields: {} }` rather than erroring.
 */
export async function parseCvForFields(tenantId: string, file: File): Promise<ParseCvResult> {
  const formData = new FormData();
  formData.append('file', file);

  return apiClient<ParseCvResult>('/recruit/candidates/parse-cv', {
    method: 'POST',
    formData,
    tenantId,
  });
}

/**
 * Fetches a pre-signed (or SAS-signed) URL for the candidate's current CV.
 * The URL is opaque and short-lived (1-hour TTL). Always re-fetch — never cache.
 */
export async function fetchCandidateCvUrl(
  tenantId: string,
  candidateId: string,
): Promise<PresignedCvUrl> {
  return apiClient<PresignedCvUrl>(`/recruit/candidates/${candidateId}/cv`, { tenantId });
}

export async function starCandidate(tenantId: string, candidateId: string): Promise<void> {
  await apiClient<unknown>(`/recruit/candidates/${candidateId}/star`, {
    method: 'POST',
    tenantId,
  });
}

export async function unstarCandidate(tenantId: string, candidateId: string): Promise<void> {
  await apiClient<unknown>(`/recruit/candidates/${candidateId}/star`, {
    method: 'DELETE',
    tenantId,
  });
}

export async function lookupCandidatesByEmail(
  tenantId: string,
  q: string,
  limit = 5,
): Promise<CandidateEmailLookupResponse> {
  const params = new URLSearchParams({ q, limit: String(limit) });
  return apiClient<CandidateEmailLookupResponse>(
    `/recruit/candidates/email-lookup?${params.toString()}`,
    { tenantId },
  );
}

export async function updateCandidate(
  tenantId: string,
  candidateId: string,
  data: UpdateCandidate,
): Promise<ApiCandidateDetail> {
  return apiClient<ApiCandidateDetail>(`/recruit/candidates/${candidateId}`, {
    method: 'PATCH',
    body: data,
    tenantId,
  });
}

export async function gdprEraseCandidate(tenantId: string, candidateId: string): Promise<void> {
  return apiClient<void>(`/recruit/candidates/${candidateId}/gdpr-erase`, {
    method: 'DELETE',
    tenantId,
  });
}
