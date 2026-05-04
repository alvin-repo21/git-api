'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { fetchCandidatesForInterview } from '../api/applicants';

/**
 * PE-207 — Searches candidates with applications in PANEL_INTERVIEW stage.
 *
 * Powers the Interviews-tab Schedule Interview modal candidate picker. The
 * backend filters strictly to PANEL_INTERVIEW; candidates with no Panel-stage
 * application are excluded entirely. Each result row carries the list of the
 * candidate's PANEL_INTERVIEW applications so the UI can auto-bind a single
 * application or render a secondary job picker without a second round trip.
 */
export function useCandidatesForInterview(search: string, enabled = true) {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['candidates-for-interview', tenantId, search],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchCandidatesForInterview(tenantId, {
        ...(search ? { search } : {}),
        limit: 20,
      });
    },
    enabled: enabled && !!tenantId,
    staleTime: 10_000,
  });
}
