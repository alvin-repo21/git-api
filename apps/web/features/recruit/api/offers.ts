/**
 * Offers API — offer letter endpoints
 *
 * All types imported from @payezy/contracts — the single source of truth shared
 * between payezy-api and payezy-ui.
 */

import type { CandidatePickerItem, CreateOffer, OfferLetterResponse } from '@payezy/contracts';

import { apiClient } from './client';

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
