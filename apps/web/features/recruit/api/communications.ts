/**
 * Communications API — send tracked emails, fetch history, templates, activities (PE-63)
 */

import { apiClient } from './client';

// ── Types ──────────────────────────────────────────────────────────────────

export interface SendEmailParams {
  applicationId: string;
  templateId?: string | undefined;
  subject?: string | undefined;
  body?: string | undefined;
  cc?: string[] | undefined;
  attachmentKeys?: string[] | undefined;
}

export interface CommunicationResponse {
  id: string;
  candidateId: string;
  toEmail: string;
  subject: string;
  body: string;
  cc: string[];
  status: 'QUEUED' | 'SENT' | 'DELIVERED' | 'OPENED' | 'FAILED';
  templateName: string | null;
  attachmentCount: number;
  sentBy: string;
  sentAt: string | null;
  openedAt: string | null;
  createdAt: string;
}

export interface CommunicationListResponse {
  data: CommunicationResponse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  isActive: boolean;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  activityType: string;
  description: string;
  actorId: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface ActivityListResponse {
  data: ActivityItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// ── API Functions ──────────────────────────────────────────────────────────

export async function sendCandidateEmail(
  candidateId: string,
  params: SendEmailParams,
): Promise<CommunicationResponse> {
  return apiClient<CommunicationResponse>(
    `/recruit/candidates/${candidateId}/communications`,
    { method: 'POST', body: params },
  );
}

export async function fetchCommunicationHistory(
  candidateId: string,
  page = 1,
  limit = 20,
): Promise<CommunicationListResponse> {
  return apiClient<CommunicationListResponse>(
    `/recruit/candidates/${candidateId}/communications?page=${page}&limit=${limit}`,
  );
}

export async function fetchCommunicationById(
  communicationId: string,
): Promise<CommunicationResponse> {
  return apiClient<CommunicationResponse>(
    `/recruit/communications/${communicationId}`,
  );
}

export async function fetchEmailTemplates(): Promise<EmailTemplate[]> {
  return apiClient<EmailTemplate[]>('/recruit/email-templates');
}

export async function fetchCandidateActivities(
  candidateId: string,
  page = 1,
  limit = 20,
): Promise<ActivityListResponse> {
  return apiClient<ActivityListResponse>(
    `/recruit/candidates/${candidateId}/activities?page=${page}&limit=${limit}`,
  );
}
