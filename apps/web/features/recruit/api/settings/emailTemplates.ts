import { apiClient } from '../client';

export type EmailTemplateType = 'INTERVIEW' | 'OFFER' | 'CUSTOM';

export interface EmailTemplate {
  id: string;
  name: string;
  type: EmailTemplateType;
  subject: string;
  body: string;
  isActive: boolean;
  isProtected: boolean;
  updatedAt: string;
  createdAt: string;
}

export interface EmailTemplatePayload {
  name: string;
  type: EmailTemplateType;
  subject: string;
  body: string;
}

export type EmailTemplateUpdatePayload = Partial<EmailTemplatePayload>;

export interface PaginatedEmailTemplatesResponse {
  data: EmailTemplate[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export function fetchAdminEmailTemplates(
  tenantId: string,
  status: 'active' | 'inactive' = 'active',
  type?: EmailTemplateType,
  page = 1,
  limit = 50,
): Promise<PaginatedEmailTemplatesResponse> {
  const params = new URLSearchParams({
    status,
    page: String(page),
    limit: String(limit),
  });
  if (type) params.set('type', type);
  return apiClient<PaginatedEmailTemplatesResponse>(
    `/recruit/settings/email-templates?${params.toString()}`,
    { tenantId },
  );
}

export function createEmailTemplate(
  tenantId: string,
  payload: EmailTemplatePayload,
): Promise<EmailTemplate> {
  return apiClient<EmailTemplate>('/recruit/settings/email-templates', {
    method: 'POST',
    body: payload,
    tenantId,
  });
}

export function updateEmailTemplate(
  tenantId: string,
  id: string,
  payload: EmailTemplateUpdatePayload,
): Promise<EmailTemplate> {
  return apiClient<EmailTemplate>(`/recruit/settings/email-templates/${id}`, {
    method: 'PATCH',
    body: payload,
    tenantId,
  });
}

export function deactivateEmailTemplate(tenantId: string, id: string): Promise<void> {
  return apiClient<void>(`/recruit/settings/email-templates/${id}/deactivate`, {
    method: 'POST',
    tenantId,
  });
}

export function activateEmailTemplate(tenantId: string, id: string): Promise<void> {
  return apiClient<void>(`/recruit/settings/email-templates/${id}/activate`, {
    method: 'POST',
    tenantId,
  });
}

export function deleteEmailTemplate(tenantId: string, id: string): Promise<void> {
  return apiClient<void>(`/recruit/settings/email-templates/${id}`, {
    method: 'DELETE',
    tenantId,
  });
}

export function sendTestEmailTemplate(
  tenantId: string,
  id: string,
  toEmail: string,
): Promise<{ queued: true }> {
  return apiClient<{ queued: true }>(`/recruit/settings/email-templates/${id}/send-test`, {
    method: 'POST',
    body: { toEmail },
    tenantId,
  });
}
