'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import {
  createInterview,
  fetchTeamMembers,
  fetchScorecardTemplates,
  type CreateInterviewRequest,
} from '../api/interviews';

export function useCreateInterview() {
  const tenantId = useAuthStore((state) => state.activeTenantId);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateInterviewRequest) => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return createInterview(tenantId, body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] });
    },
  });
}

export function useTeamMembers() {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: ['team-members', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchTeamMembers(tenantId);
    },
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useScorecardTemplates() {
  const tenantId = useAuthStore((state) => state.activeTenantId);

  return useQuery({
    queryKey: ['scorecard-templates', tenantId],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchScorecardTemplates(tenantId);
    },
    enabled: !!tenantId,
    staleTime: 10 * 60 * 1000,
  });
}
