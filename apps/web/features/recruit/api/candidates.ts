/**
 * Candidates API — all candidate endpoints
 */

import type { DisqualifyCandidate } from '@payezy/contracts';

import { apiClient } from './client';
import type { Candidate, CandidateFilters, CandidateStatus, PaginatedResponse } from '../types';

export interface ApiCandidateDetail {
  id: string;
  branchId: string;
  firstName: string;
  lastName: string;
  email: string;
  source: string;
  phone?: string;
  cvS3Key?: string;
  coverLetterKey?: string;
  notes?: string;
  currentTitle: string | null;
  location: string | null;
  linkedInUrl: string | null;
  cvParseStatus?: string;
  createdAt: string;
  updatedAt: string;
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
  email: string;
  phone?: string;
  source?: string;
  notes?: string;
  title?: string;
  location?: string;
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
