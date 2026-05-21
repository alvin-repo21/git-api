/**
 * Reference Data API — departments, locations, applicant sources
 *
 * These are tenant-scoped lookup lists used to populate dropdowns.
 * Responses are cached server-side in Redis for 5 minutes.
 */

import { apiClient } from './client';

export interface RefDataItem {
  id: string;
  name: string;
  isActive: boolean;
}

export async function fetchDepartments(tenantId: string): Promise<RefDataItem[]> {
  return apiClient<RefDataItem[]>('/recruit/ref/departments', { tenantId });
}

export async function fetchLocations(tenantId: string): Promise<RefDataItem[]> {
  return apiClient<RefDataItem[]>('/recruit/ref/locations', { tenantId });
}

export async function fetchSources(tenantId: string): Promise<RefDataItem[]> {
  return apiClient<RefDataItem[]>('/recruit/ref/sources', { tenantId });
}

export interface TeamMemberRefItem {
  id: string;
  fullName: string | null;
  email: string;
  role: string;
}

export async function fetchRefTeamMembers(tenantId: string): Promise<TeamMemberRefItem[]> {
  return apiClient<TeamMemberRefItem[]>('/recruit/ref/team-members', { tenantId });
}
