import type { OfferSummaryResponse, OfferStatsResponse } from '@payezy/contracts';

export type { OfferSummaryResponse, OfferStatsResponse };
import { apiClient } from './client';
import type { PaginatedResponse } from '../types';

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
