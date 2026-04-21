'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { fetchCandidatesForOffer } from '../api/offers';

/**
 * Searches candidates eligible for an offer (pipeline stages: PANEL_INTERVIEW,
 * STAKEHOLDER_REVIEW, REFERENCE_CHECK, OFFER).
 *
 * Fires whenever `enabled` is true. When `search` is empty, returns all eligible
 * candidates up to the limit. Used by the CandidatePickerField inside CreateOfferSheet.
 */
export function useCandidatesForOffer(search: string, enabled = true) {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useQuery({
    queryKey: ['candidates-for-offer', tenantId, search],
    queryFn: () => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');
      return fetchCandidatesForOffer(tenantId, {
        ...(search ? { search } : {}),
        limit: 20,
      });
    },
    enabled: enabled && !!tenantId,
    staleTime: 10_000,
  });
}
