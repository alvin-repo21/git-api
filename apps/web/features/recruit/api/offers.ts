import type { OfferSummaryResponse } from '@payezy/contracts';

export interface OfferStatsResponse {
  draft: number;
  pendingApproval: number;
  approved: number;
  sent: number;
  accepted: number;
  declined: number;
  expired: number;
  withdrawn: number;
  expiringWithin7Days: number;
  acceptanceRatePct: number | null;
}
import { apiClient } from './client';
import type { PaginatedResponse } from '../types';

export interface OfferCardData {
  id: string;
  status: string;
  applicants: { id: string; first_name: string; last_name: string } | null;
  jobs: { title: string } | null;
  job_title_offered: string;
  salary_offered: string;
  salary_currency: string;
  salary_period: string | null;
  bonus_amount: string | null;
  department: string | null;
  work_location: string | null;
  work_model: string | null;
  start_date: string;
  sent_at: string | null;
  expires_at: string | null;
  created_at: string;
  responded_at: string | null;
  decline_reason: string | null;
  approver_profile: { full_name: string } | null;
  creator_profile: { full_name: string } | null;
}

interface ApiPaginatedResponse<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

function mapOffer(o: OfferSummaryResponse): OfferCardData {
  const parts = o.candidateName.trim().split(' ');
  const last = parts.length > 1 ? (parts.pop() ?? '') : '';
  const first = parts.join(' ');
  return {
    id: o.id,
    status: o.status.toLowerCase(),
    applicants: { id: o.applicationId, first_name: first, last_name: last },
    jobs: { title: o.jobTitle },
    job_title_offered: o.jobTitle,
    salary_offered: o.salary,
    salary_currency: o.currency,
    salary_period: o.salaryPeriod?.toLowerCase() ?? null,
    bonus_amount: o.bonusAmount ?? null,
    department: null,
    work_location: o.location ?? null,
    work_model: o.workModel?.toLowerCase() ?? null,
    start_date: o.startDate,
    sent_at: o.sentAt ?? null,
    expires_at: o.expiresAt ?? null,
    created_at: o.createdAt,
    responded_at: o.respondedAt ?? null,
    decline_reason: null,
    approver_profile: null,
    creator_profile: o.createdByName ? { full_name: o.createdByName } : null,
  };
}

export async function fetchOfferStats(tenantId: string): Promise<OfferStatsResponse> {
  return apiClient<OfferStatsResponse>('/recruit/offers/stats', { tenantId });
}

export async function fetchOffers(
  tenantId: string,
  params: { page?: number; limit?: number } = {},
): Promise<PaginatedResponse<OfferCardData>> {
  const qp = new URLSearchParams();
  qp.set('page', String(params.page ?? 1));
  qp.set('limit', String(params.limit ?? 100));

  const raw = await apiClient<ApiPaginatedResponse<OfferSummaryResponse>>(
    `/recruit/offers?${qp.toString()}`,
    { tenantId },
  );

  return {
    data: raw.data.map(mapOffer),
    total: raw.meta.total,
    page: raw.meta.page,
    pageSize: raw.meta.limit,
    totalPages: raw.meta.totalPages,
  };
}
