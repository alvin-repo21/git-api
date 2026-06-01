'use client';

/**
 * useSortedColleagues — PE-303 follow-up.
 *
 * Returns the active branch members for the "Viewing as" picker, excluding
 * the current user, sorted alphabetically by display label. Pulls from
 * useDashboardTeamMembersRef so the underlying fetch is shared (TanStack
 * Query dedupes by queryKey).
 *
 * Sort key falls back through `fullName → email → '~'` so members without
 * a usable name sort to the BOTTOM (not the top, as a plain
 * `(a.fullName ?? '').localeCompare(b.fullName ?? '')` would).
 */

import { useMemo } from 'react';
import type { TeamMemberRefResponse } from '@payezy/contracts';

import { useAuthStore } from '../stores/authStore';
import { useDashboardTeamMembersRef } from './useDashboardTeamMembersRef';

/** Display label used for both sort comparison and the picker button. */
export function colleagueLabel(m: TeamMemberRefResponse): string {
  return m.fullName ?? m.email ?? 'Unnamed';
}

/** Sort key — '~' (high ASCII) pushes nameless rows to the bottom. */
function sortKey(m: TeamMemberRefResponse): string {
  return m.fullName ?? m.email ?? '~';
}

export function useSortedColleagues(): TeamMemberRefResponse[] {
  const { data: refMembers } = useDashboardTeamMembersRef();
  const userId = useAuthStore((s) => s.userId);

  return useMemo(() => {
    if (!refMembers) return [];
    return [...refMembers]
      .filter((m) => m.id !== userId)
      .sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  }, [refMembers, userId]);
}
