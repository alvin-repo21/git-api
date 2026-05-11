'use client';
import { useCallback } from 'react';
import { DATE_TIME_SETTINGS_DEFAULTS, type TimeFormat, type DateFormat } from '@payezy/contracts';
import { useSettingsDateTime } from './useSettingsDateTime';

export function useDateTimeFormat() {
  const { data } = useSettingsDateTime();

  const timeFormat: TimeFormat = data?.timeFormat ?? DATE_TIME_SETTINGS_DEFAULTS.timeFormat;
  const dateFormat: DateFormat = data?.dateFormat ?? DATE_TIME_SETTINGS_DEFAULTS.dateFormat;

  const formatTime = useCallback(
    (value: Date | string): string => {
      const d = typeof value === 'string' ? new Date(value) : value;
      return d.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: timeFormat === '12_hour',
      });
    },
    [timeFormat],
  );

  const formatDate = useCallback(
    (value: Date | string): string => {
      const d = typeof value === 'string' ? new Date(value) : value;
      const DD = String(d.getDate()).padStart(2, '0');
      const MM = String(d.getMonth() + 1).padStart(2, '0');
      const YYYY = String(d.getFullYear());
      const parts: Record<string, string> = { DD, MM, YYYY };
      return dateFormat.replace(/DD|MM|YYYY/g, (token) => parts[token] ?? token);
    },
    [dateFormat],
  );

  // Formats raw hour/minute numbers — avoids constructing a throwaway Date object.
  const formatTimeParts = useCallback(
    (h: number, m: number): string => {
      const d = new Date();
      d.setHours(h, m, 0, 0);
      return d.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: timeFormat === '12_hour',
      });
    },
    [timeFormat],
  );

  // Returns "Weekday, <formatted date>" e.g. "Friday, 09-05-2026".
  const formatLongDate = useCallback(
    (value: Date | string): string => {
      const d = typeof value === 'string' ? new Date(value) : value;
      return `${d.toLocaleDateString('en-GB', { weekday: 'long' })}, ${formatDate(d)}`;
    },
    [formatDate],
  );

  return { formatDate, formatTime, formatTimeParts, formatLongDate, timeFormat, dateFormat };
}
