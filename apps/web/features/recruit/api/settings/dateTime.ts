import { apiClient } from '../client';
import type { TimeFormat, DateFormat } from '@payezy/contracts';

export type { TimeFormat, DateFormat };

export interface DateTimeSettings {
  timeFormat: TimeFormat;
  dateFormat: DateFormat;
  updatedBy: string | null;
  updatedAt: string | null;
}

export interface UpdateDateTimePayload {
  timeFormat: TimeFormat;
  dateFormat: DateFormat;
}

export function fetchDateTimeSettings(tenantId: string): Promise<DateTimeSettings> {
  return apiClient<DateTimeSettings>('/recruit/settings/date-time', { tenantId });
}

export function updateDateTimeSettings(
  tenantId: string,
  payload: UpdateDateTimePayload,
): Promise<DateTimeSettings> {
  return apiClient<DateTimeSettings>('/recruit/settings/date-time', {
    method: 'PUT',
    body: payload,
    tenantId,
  });
}
