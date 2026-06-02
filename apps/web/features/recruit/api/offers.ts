import type {
  CandidatePickerItem,
  CreateOffer,
  OfferLetterResponse,
  OfferSummaryResponse,
  OfferStatsResponse,
  OfferActivityItem,
  ApproveOffer,
  RequestChanges,
  RejectOffer,
  SendOffer,
  MarkOfferDeclined,
  UpdateOfferLetter,
  EmailTemplateResponse,
  EmailTemplateType,
  ConfirmStartDate,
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

// ── Offer detail ──────────────────────────────────────────────────────────────

export async function fetchOffer(tenantId: string, id: string): Promise<OfferLetterResponse> {
  return apiClient<OfferLetterResponse>(`/recruit/offers/${id}`, { tenantId });
}

export interface OfferActivityPage {
  data: OfferActivityItem[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export async function fetchOfferActivity(
  tenantId: string,
  id: string,
  limit = 50,
): Promise<OfferActivityPage> {
  return apiClient<OfferActivityPage>(
    `/recruit/offers/${id}/activity?limit=${limit}`,
    { tenantId },
  );
}

export interface OfferDocumentResponse {
  url: string;
  expiresAt: string;
}

export async function fetchOfferDocument(
  tenantId: string,
  id: string,
): Promise<OfferDocumentResponse> {
  return apiClient<OfferDocumentResponse>(`/recruit/offers/${id}/document`, { tenantId });
}

export async function fetchEmailTemplates(
  tenantId: string,
  type: EmailTemplateType,
): Promise<EmailTemplateResponse[]> {
  return apiClient<EmailTemplateResponse[]>(
    `/recruit/email-templates?type=${type}`,
    { tenantId },
  );
}

// ── Offer transitions ─────────────────────────────────────────────────────────

export async function submitOffer(tenantId: string, id: string): Promise<OfferLetterResponse> {
  return apiClient<OfferLetterResponse>(`/recruit/offers/${id}/submit`, {
    method: 'PATCH',
    tenantId,
  });
}

export async function updateOffer(
  tenantId: string,
  id: string,
  body: UpdateOfferLetter,
): Promise<OfferLetterResponse> {
  return apiClient<OfferLetterResponse>(`/recruit/offers/${id}`, {
    method: 'PUT',
    body,
    tenantId,
  });
}

export async function deleteOffer(tenantId: string, id: string): Promise<void> {
  await apiClient<void>(`/recruit/offers/${id}`, { method: 'DELETE', tenantId });
}

export async function approveOffer(
  tenantId: string,
  id: string,
  body: ApproveOffer,
): Promise<OfferLetterResponse> {
  return apiClient<OfferLetterResponse>(`/recruit/offers/${id}/approve`, {
    method: 'PATCH',
    body,
    tenantId,
  });
}

export async function requestChanges(
  tenantId: string,
  id: string,
  body: RequestChanges,
): Promise<OfferLetterResponse> {
  return apiClient<OfferLetterResponse>(`/recruit/offers/${id}/request-changes`, {
    method: 'PATCH',
    body,
    tenantId,
  });
}

export async function rejectOffer(
  tenantId: string,
  id: string,
  body: RejectOffer,
): Promise<OfferLetterResponse> {
  return apiClient<OfferLetterResponse>(`/recruit/offers/${id}/reject`, {
    method: 'PATCH',
    body,
    tenantId,
  });
}

export async function sendOffer(
  tenantId: string,
  id: string,
  body: SendOffer,
): Promise<OfferLetterResponse> {
  return apiClient<OfferLetterResponse>(`/recruit/offers/${id}/send`, {
    method: 'PATCH',
    body,
    tenantId,
  });
}

export async function resendOffer(tenantId: string, id: string): Promise<OfferLetterResponse> {
  return apiClient<OfferLetterResponse>(`/recruit/offers/${id}/resend`, {
    method: 'PATCH',
    tenantId,
  });
}

export async function markOfferAccepted(
  tenantId: string,
  id: string,
): Promise<OfferLetterResponse> {
  return apiClient<OfferLetterResponse>(`/recruit/offers/${id}/mark-accepted`, {
    method: 'PATCH',
    tenantId,
  });
}

export async function markOfferDeclined(
  tenantId: string,
  id: string,
  body: MarkOfferDeclined,
): Promise<OfferLetterResponse> {
  return apiClient<OfferLetterResponse>(`/recruit/offers/${id}/mark-declined`, {
    method: 'PATCH',
    body,
    tenantId,
  });
}

// PE-306: confirm (or update) the start date on an accepted perm offer.
export async function confirmStartDate(
  tenantId: string,
  offerId: string,
  body: ConfirmStartDate,
): Promise<OfferLetterResponse> {
  return apiClient<OfferLetterResponse>(`/recruit/offers/${offerId}/confirm-start-date`, {
    method: 'PATCH',
    body,
    tenantId,
  });
}

export async function withdrawOffer(tenantId: string, id: string): Promise<OfferLetterResponse> {
  return apiClient<OfferLetterResponse>(`/recruit/offers/${id}/withdraw`, {
    method: 'PATCH',
    tenantId,
  });
}

export async function moveToHired(
  tenantId: string,
  applicationId: string,
): Promise<void> {
  await apiClient<void>(`/recruit/applications/${applicationId}/status`, {
    method: 'PATCH',
    body: { status: 'HIRED' },
    tenantId,
  });
}
