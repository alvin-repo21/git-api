import { apiClient } from '../client';

export interface Department {
  id: string;
  name: string;
  headName: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface DepartmentPayload {
  name: string;
  headName?: string | null;
}

export interface PaginatedDepartmentsResponse {
  data: Department[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export function fetchSettingsDepartments(
  tenantId: string,
  status: 'active' | 'inactive' = 'active',
  page = 1,
  limit = 10,
): Promise<PaginatedDepartmentsResponse> {
  return apiClient<PaginatedDepartmentsResponse>(
    `/recruit/settings/departments?status=${status}&page=${page}&limit=${limit}`,
    { tenantId },
  );
}

export function createDepartment(
  tenantId: string,
  payload: DepartmentPayload,
): Promise<Department> {
  return apiClient<Department>('/recruit/settings/departments', {
    method: 'POST',
    body: payload,
    tenantId,
  });
}

export function updateDepartment(
  tenantId: string,
  id: string,
  payload: DepartmentPayload,
): Promise<Department> {
  return apiClient<Department>(`/recruit/settings/departments/${id}`, {
    method: 'PATCH',
    body: payload,
    tenantId,
  });
}

export function deactivateDepartment(tenantId: string, id: string): Promise<void> {
  return apiClient<void>(`/recruit/settings/departments/${id}/deactivate`, {
    method: 'POST',
    tenantId,
  });
}

export function activateDepartment(tenantId: string, id: string): Promise<void> {
  return apiClient<void>(`/recruit/settings/departments/${id}/activate`, {
    method: 'POST',
    tenantId,
  });
}

export function deleteDepartment(tenantId: string, id: string): Promise<void> {
  return apiClient<void>(`/recruit/settings/departments/${id}`, {
    method: 'DELETE',
    tenantId,
  });
}
