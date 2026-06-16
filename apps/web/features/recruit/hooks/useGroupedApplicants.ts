import { useMemo } from 'react';
import type { ApplicantListItem } from '../api/applicants';
import type { GroupedApplicantRow } from '../types/index';

// Known limitation (PE-334): grouping is client-side over the current page only.
// A candidate whose applications span two pages will appear as two separate
// grouped rows with partial counts. Fix requires server-side group-by-candidate
// pagination (candidate-level cursor + per-candidate application sub-list).
export function useGroupedApplicants(applicants: ApplicantListItem[]): GroupedApplicantRow[] {
  return useMemo(() => {
    const map = new Map<string, ApplicantListItem[]>();
    for (const a of applicants) {
      const existing = map.get(a.candidateId);
      if (existing) {
        existing.push(a);
      } else {
        map.set(a.candidateId, [a]);
      }
    }

    return Array.from(map.entries()).map(([candidateId, apps]) => {
      if (apps.length === 1) {
        return { type: 'single' as const, application: apps[0]! };
      }
      return {
        type: 'grouped' as const,
        candidateId,
        candidate: apps[0]!,
        applications: apps,
      };
    });
  }, [applicants]);
}
