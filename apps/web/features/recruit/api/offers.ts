/**
 * Offers API — offer letter endpoints + list/stats
 *
 * All types imported from @payezy/contracts — the single source of truth shared
 * between payezy-api and payezy-ui.
 */

import type {
  CandidatePickerItem,
  CreateOffer,
  OfferLetterResponse,
  OfferSummaryResponse,
  OfferStatsResponse,
} from '@payezy/contracts';

export type { OfferSummaryResponse, OfferStatsResponse };
import { apiClient } from './client';
import type { PaginatedResponse } from '../types';

// ── Offer CRUD ────────────────────────────────────────────────────────────────

export async function createOffer(
  tenantId: string,
  payload: CreateOffer,
): Promise<OfferLetterResponse> {
  return apiClient<OfferLetterResponse>('/recruit/offers', {
    method: 'POST',
    body: payload,
    tenantId,
  });
}

// ── Candidate picker ──────────────────────────────────────────────────────────

export interface FetchCandidatesForOfferParams {
  search?: string;
  stages?: string[];
  limit?: number;
}

export async function fetchCandidatesForOffer(
  tenantId: string,
  params: FetchCandidatesForOfferParams,
): Promise<CandidatePickerItem[]> {
  const qp = new URLSearchParams();
  if (params.search) qp.set('search', params.search);
  if (params.stages && params.stages.length > 0) {
    params.stages.forEach((s) => qp.append('stages', s));
  }
  if (params.limit !== undefined) {
    qp.set('limit', String(params.limit));
  }

  return apiClient<CandidatePickerItem[]>(
    `/recruit/applicants/candidates-for-offer?${qp.toString()}`,
    { tenantId },
  );
}

// ── Offer list + stats ────────────────────────────────────────────────────────

interface ApiPaginatedResponse<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export async function fetchOfferStats(tenantId: string): Promise<OfferStatsResponse> {
  return apiClient<OfferStatsResponse>('/recruit/offers/stats', { tenantId });
}

export async function fetchOffers(
  tenantId: string,
  params: { page?: number; limit?: number; status?: string; search?: string } = {},
): Promise<PaginatedResponse<OfferSummaryResponse>> {
  const qp = new URLSearchParams();
  qp.set('page', String(params.page ?? 1));
  qp.set('limit', String(params.limit ?? 100));
  if (params.status) qp.set('status', params.status);
  if (params.search) qp.set('search', params.search);

  const raw = await apiClient<ApiPaginatedResponse<OfferSummaryResponse>>(
    `/recruit/offers?${qp.toString()}`,
    { tenantId },
  );

  return {
    data: raw.data,
    total: raw.meta.total,
    page: raw.meta.page,
    pageSize: raw.meta.limit,
    totalPages: raw.meta.totalPages,
  };
}
