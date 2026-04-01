// NOT NEEDED FOR PE-52
// Fetches KPI stats — used by the jobs dashboard page, not the wizard.
// Uncomment when implementing the job stats / dashboard feature.
//
// 'use client';
//
// import { useQuery } from '@tanstack/react-query';
//
// import { useAuthStore } from '../stores/authStore';
// import { fetchJobStats } from '../api/jobs';
//
// export function useJobStats() {
//   const tenantId = useAuthStore((state) => state.activeTenantId);
//
//   return useQuery({
//     queryKey: ['jobStats', tenantId],
//     queryFn: () => {
//       if (!tenantId) throw new Error('No tenantId — user not authenticated');
//       return fetchJobStats(tenantId);
//     },
//     enabled: !!tenantId,
//   });
// }
