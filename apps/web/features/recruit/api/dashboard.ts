import type {
  DashboardHomeResponse,
  DismissActionRequest,
  EmploymentTypeFilter,
  TeamMemberRefResponse,
} from '@payezy/contracts';
import { apiClient } from './client';

export type { DashboardHomeResponse };

export async function fetchDashboard(
  tenantId: string,
  /** PE-303: viewer picker opts — only sent for manager / admin with DASHBOARD_VIEW_TEAM. */
  opts?: { viewingUserId?: string; scope?: 'me' | 'team'; employmentFilter?: EmploymentTypeFilter },
): Promise<DashboardHomeResponse> {
  const params: Record<string, string> = {};
  if (opts?.scope && opts.scope !== 'me') params['scope'] = opts.scope;
  if (opts?.viewingUserId) params['viewing_user_id'] = opts.viewingUserId;
  // PE-304: omit 'all' — backend default is 'all', so no param = no filter applied.
  if (opts?.employmentFilter && opts.employmentFilter !== 'all')
    params['employmentType'] = opts.employmentFilter;
  const query =
    Object.keys(params).length > 0 ? `?${new URLSearchParams(params).toString()}` : '';
  return apiClient<DashboardHomeResponse>(`/recruit/dashboard${query}`, { tenantId });
}

/**
 * PE-303: slim member list for the "Viewing as" picker.
 * Requires DASHBOARD_VIEW_TEAM permission — hook is conditionally enabled.
 */
export async function fetchDashboardTeamMembersRef(
  tenantId: string,
): Promise<TeamMemberRefResponse[]> {
  return apiClient<TeamMemberRefResponse[]>('/recruit/team-members/ref', { tenantId });
}

// PE-305: record a 24h snooze on a per-row action target. Backend returns 204
// (no body) on success — apiClient just resolves with undefined.
export async function dismissAction(
  tenantId: string,
  body: DismissActionRequest,
): Promise<void> {
  await apiClient<unknown>('/recruit/dashboard/actions/dismiss', {
    method: 'POST',
    body,
    tenantId,
  });
}
