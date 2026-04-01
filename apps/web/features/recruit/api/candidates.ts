/**
 * Candidates API — all candidate endpoints
 */

import { apiClient } from './client';
import type { Candidate, CandidateFilters, CandidateStatus, PaginatedResponse } from '../types';

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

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
  const envelope = await apiClient<ApiEnvelope<ApiCandidateDetail>>(
    `/recruit/candidates/${candidateId}`,
    { tenantId },
  );
  return envelope.data;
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

export async function moveCandidateToStage(
  tenantId: string,
  candidateId: string,
  stageId: string,
): Promise<Candidate> {
  return apiClient<Candidate>(`/recruit/candidates/${candidateId}/stage`, {
    method: 'PATCH',
    body: { stageId },
    tenantId,
  });
}
