import type { ComplianceSettingsResponse, UpdateComplianceSettings } from '@payezy/contracts';
import { apiClient } from './client';

export async function fetchComplianceSettings(tenantId: string): Promise<ComplianceSettingsResponse> {
  return apiClient<ComplianceSettingsResponse>('/recruit/settings/compliance', { tenantId });
}

export async function updateComplianceSettings(
  tenantId: string,
  data: UpdateComplianceSettings,
): Promise<ComplianceSettingsResponse> {
  return apiClient<ComplianceSettingsResponse>('/recruit/settings/compliance', {
    tenantId,
    method: 'PATCH',
    body: data,
  });
}
