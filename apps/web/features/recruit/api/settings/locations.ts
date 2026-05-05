import { apiClient } from '../client';

export interface Location {
  id: string;
  name: string;
  street: string | null;
  city: string | null;
  postalCode: string | null;
  country: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface LocationPayload {
  name: string;
  street?: string | null;
  city?: string | null;
  postalCode?: string | null;
  country?: string | null;
}

export interface PaginatedLocationsResponse {
  data: Location[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export function fetchSettingsLocations(
  tenantId: string,
  status: 'active' | 'inactive' = 'active',
  page = 1,
  limit = 10,
): Promise<PaginatedLocationsResponse> {
  return apiClient<PaginatedLocationsResponse>(
    `/recruit/settings/locations?status=${status}&page=${page}&limit=${limit}`,
    { tenantId },
  );
}

export function createLocation(tenantId: string, payload: LocationPayload): Promise<Location> {
  return apiClient<Location>('/recruit/settings/locations', {
    method: 'POST',
    body: payload,
    tenantId,
  });
}

export function updateLocation(
  tenantId: string,
  id: string,
  payload: LocationPayload,
): Promise<Location> {
  return apiClient<Location>(`/recruit/settings/locations/${id}`, {
    method: 'PATCH',
    body: payload,
    tenantId,
  });
}

export function deactivateLocation(tenantId: string, id: string): Promise<void> {
  return apiClient<void>(`/recruit/settings/locations/${id}/deactivate`, {
    method: 'POST',
    tenantId,
  });
}

export function activateLocation(tenantId: string, id: string): Promise<void> {
  return apiClient<void>(`/recruit/settings/locations/${id}/activate`, {
    method: 'POST',
    tenantId,
  });
}

export function deleteLocation(tenantId: string, id: string): Promise<void> {
  return apiClient<void>(`/recruit/settings/locations/${id}`, {
    method: 'DELETE',
    tenantId,
  });
}
