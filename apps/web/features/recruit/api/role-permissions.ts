/**
 * Role Permissions API — /recruit/role-permissions endpoints (PE-167).
 *
 * Wire format keys roles by `team_member.access_level` enum
 * (ADMIN/HR_MANAGER/RECRUITER/HIRING_MANAGER); the recruit-service translates
 * to the underlying module role string before reading/writing core.role_permissions.
 */

import type {
  RecruitAccessLevel,
  RecruitPermissionDescriptorDto,
  UpdateRecruitRolePermissions,
} from '@payezy/contracts';

import { apiClient } from './client';

export interface RolePermissionsRow {
  role: RecruitAccessLevel;
  permissions: string[];
}

export interface RolePermissionsMatrix {
  roles: RolePermissionsRow[];
  availablePermissions: RecruitPermissionDescriptorDto[];
}

export async function fetchRolePermissionsMatrix(tenantId: string): Promise<RolePermissionsMatrix> {
  return apiClient<RolePermissionsMatrix>('/recruit/role-permissions', { tenantId });
}

export async function updateRolePermissions(
  tenantId: string,
  role: RecruitAccessLevel,
  body: UpdateRecruitRolePermissions,
): Promise<RolePermissionsRow> {
  return apiClient<RolePermissionsRow>(`/recruit/role-permissions/${role}`, {
    method: 'PUT',
    tenantId,
    body,
  });
}

export async function resetRolePermissions(tenantId: string): Promise<RolePermissionsMatrix> {
  return apiClient<RolePermissionsMatrix>('/recruit/role-permissions/reset', {
    method: 'POST',
    tenantId,
  });
}
