'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  activateEmailTemplate,
  createEmailTemplate,
  deactivateEmailTemplate,
  deleteEmailTemplate,
  type EmailTemplate,
  type EmailTemplatePayload,
  type EmailTemplateType,
  type EmailTemplateUpdatePayload,
  fetchAdminEmailTemplates,
  sendTestEmailTemplate,
  updateEmailTemplate,
} from '../api/settings/emailTemplates';
import { useAuthStore } from '../stores/authStore';

const KEY = 'settings-email-templates';

export function useEmailTemplatesAdmin(
  status: 'active' | 'inactive' = 'active',
  type?: EmailTemplateType,
  page = 1,
  limit = 50,
) {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: [KEY, tenantId, status, type ?? 'ALL', page, limit],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchAdminEmailTemplates(tenantId, status, type, page, limit);
    },
    enabled: !!tenantId,
    staleTime: 30_000,
  });
}

export function useCreateEmailTemplate() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation<EmailTemplate, Error, EmailTemplatePayload>({
    mutationFn: (payload) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return createEmailTemplate(tenantId, payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [KEY, tenantId] });
      // Compose dropdown also reads templates — bust its cache too.
      void queryClient.invalidateQueries({ queryKey: ['email-templates', tenantId] });
    },
  });
}

export function useUpdateEmailTemplate() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation<EmailTemplate, Error, { id: string; payload: EmailTemplateUpdatePayload }>({
    mutationFn: ({ id, payload }) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return updateEmailTemplate(tenantId, id, payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [KEY, tenantId] });
      void queryClient.invalidateQueries({ queryKey: ['email-templates', tenantId] });
    },
  });
}

export function useDeactivateEmailTemplate() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation<void, Error, string>({
    mutationFn: (id) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return deactivateEmailTemplate(tenantId, id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [KEY, tenantId] });
      void queryClient.invalidateQueries({ queryKey: ['email-templates', tenantId] });
    },
  });
}

export function useActivateEmailTemplate() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation<void, Error, string>({
    mutationFn: (id) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return activateEmailTemplate(tenantId, id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [KEY, tenantId] });
      void queryClient.invalidateQueries({ queryKey: ['email-templates', tenantId] });
    },
  });
}

export function useDeleteEmailTemplate() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation<void, Error, string>({
    mutationFn: (id) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return deleteEmailTemplate(tenantId, id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [KEY, tenantId] });
      void queryClient.invalidateQueries({ queryKey: ['email-templates', tenantId] });
    },
  });
}

export function useSendTestEmailTemplate() {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation<{ queued: true }, Error, { id: string; toEmail: string }>({
    mutationFn: ({ id, toEmail }) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return sendTestEmailTemplate(tenantId, id, toEmail);
    },
  });
}
