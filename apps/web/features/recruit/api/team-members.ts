/**
 * Team Members API — all /recruit/team-members endpoints.
 */

import type {
  InviteTeamMember,
  TeamMemberResponse,
  TeamMemberStatus,
  UpdateTeamMember,
  ValidateInviteResponse,
} from '@payezy/contracts';

import { apiClient } from './client';

export interface TeamMembersListParams {
  status?: TeamMemberStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface TeamMembersListResponse {
  items: TeamMemberResponse[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export async function fetchTeamMembersList(
  tenantId: string,
  params: TeamMembersListParams = {},
): Promise<TeamMembersListResponse> {
  const qs = new URLSearchParams();
  if (params.status) qs.set('status', params.status);
  if (params.search) qs.set('search', params.search);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  const suffix = qs.toString() ? `?${qs}` : '';
  return apiClient<TeamMembersListResponse>(`/recruit/team-members${suffix}`, {
    tenantId,
  });
}

export async function inviteTeamMember(
  tenantId: string,
  body: InviteTeamMember,
): Promise<TeamMemberResponse> {
  return apiClient<TeamMemberResponse>('/recruit/team-members/invite', {
    method: 'POST',
    body,
    tenantId,
  });
}

export async function updateTeamMember(
  tenantId: string,
  id: string,
  body: UpdateTeamMember,
): Promise<TeamMemberResponse> {
  return apiClient<TeamMemberResponse>(`/recruit/team-members/${id}`, {
    method: 'PUT',
    body,
    tenantId,
  });
}

export async function resendTeamMemberInvite(
  tenantId: string,
  id: string,
): Promise<TeamMemberResponse> {
  return apiClient<TeamMemberResponse>(`/recruit/team-members/${id}/resend-invite`, {
    method: 'POST',
    tenantId,
  });
}

export async function deactivateTeamMember(
  tenantId: string,
  id: string,
): Promise<TeamMemberResponse> {
  return apiClient<TeamMemberResponse>(`/recruit/team-members/${id}/deactivate`, {
    method: 'PATCH',
    tenantId,
  });
}

export async function reactivateTeamMember(
  tenantId: string,
  id: string,
): Promise<TeamMemberResponse> {
  return apiClient<TeamMemberResponse>(`/recruit/team-members/${id}/reactivate`, {
    method: 'PATCH',
    tenantId,
  });
}

/** Public — no Authorization header. Token is the full `{tenantId}.{uuid}` string. */
export async function validateInviteToken(token: string): Promise<ValidateInviteResponse> {
  return apiClient<ValidateInviteResponse>(
    `/recruit/team-members/validate-invite/${encodeURIComponent(token)}`,
  );
}
