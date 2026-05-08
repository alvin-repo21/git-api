'use client';
import { DATE_TIME_SETTINGS_DEFAULTS, type TimeFormat, type DateFormat } from '@payezy/contracts';
import { useSettingsDateTime } from './useSettingsDateTime';

export function useDateTimeFormat() {
  const { data } = useSettingsDateTime();

  const timeFormat: TimeFormat = data?.timeFormat ?? DATE_TIME_SETTINGS_DEFAULTS.timeFormat;
  const dateFormat: DateFormat = data?.dateFormat ?? DATE_TIME_SETTINGS_DEFAULTS.dateFormat;

  function formatTime(value: Date | string): string {
    const d = typeof value === 'string' ? new Date(value) : value;
    return d.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: timeFormat === '12_hour',
    });
  }

  function formatDate(value: Date | string): string {
    const d = typeof value === 'string' ? new Date(value) : value;
    const DD = String(d.getDate()).padStart(2, '0');
    const MM = String(d.getMonth() + 1).padStart(2, '0');
    const YYYY = String(d.getFullYear());
    return dateFormat.replace('DD', DD).replace('MM', MM).replace('YYYY', YYYY);
  }

  return { formatDate, formatTime, timeFormat, dateFormat };
}
