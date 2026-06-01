import { Calendar, FileCheck, FileEdit } from 'lucide-react';

export const CATEGORY_MAP = {
  interview_invite: 'Interview',
  offer_letter: 'Offer',
  custom: 'Custom',
};

export const TYPE_OPTIONS = [
  { value: 'interview_invite', label: 'Interview' },
  { value: 'offer_letter', label: 'Offer' },
  { value: 'custom', label: 'Custom' },
];

export const CATEGORY_LABELS = ['All', 'Interview', 'Offer', 'Custom'];

export const TYPE_ICON_CONFIG = {
  interview_invite: { bg: '#EFF6FF', color: '#1D4ED8', Icon: Calendar },
  offer_letter:     { bg: '#F0FDF4', color: '#16A34A', Icon: FileCheck },
  custom:           { bg: '#F3F4F6', color: '#6B7280', Icon: FileEdit },
};

export const MERGE_FIELDS_BY_TYPE = {
  interview_invite: ['candidate_name', 'job_title', 'company_name', 'interview_date', 'interview_time', 'interview_duration', 'interview_type', 'interview_link', 'interviewer_names', 'hiring_manager_name'],
  offer_letter: ['candidate_name', 'job_title', 'company_name', 'department', 'start_date', 'salary', 'location', 'offer_deadline', 'hiring_manager_name'],
  custom: ['candidate_name', 'job_title', 'company_name'],
};

export const SAMPLE_DATA = {
  candidate_name: 'John Smith',
  job_title: 'Senior Developer',
  company_name: 'TechFlow Solutions',
  interview_date: 'Wednesday, 15th January 2026',
  interview_time: '10:00 AM GMT',
  interview_link: 'https://meet.google.com/abc-defg-hij',
  interview_duration: '60 minutes',
  interview_type: 'Video Call',
  interviewer_names: 'Sarah Mitchell, David Chen',
  hiring_manager_name: 'Sarah Mitchell',
  department: 'Engineering',
  start_date: 'Monday, 3rd February 2026',
  salary: '£65,000 per annum',
  location: 'London (Hybrid)',
  offer_deadline: 'Friday, 24th January 2026',
};

export function replaceMergeFields(html: string): string {
  return html
    .replace(
      /<span[^>]*data-field="(\w+)"[^>]*>\{\{\w+\}\}<\/span>/g,
      (_: string, key: string) => SAMPLE_DATA[key as keyof typeof SAMPLE_DATA] ?? `[${key}]`,
    )
    .replace(
      /\{\{(\w+)\}\}/g,
      (_: string, key: string) => SAMPLE_DATA[key as keyof typeof SAMPLE_DATA] ?? `[${key}]`,
    );
}

// PE-339: a name/subject made up of only special characters is invalid.
// Mirrors the backend rule (must contain at least one Unicode letter or number).
export function hasAlphanumeric(value: string): boolean {
  return /[\p{L}\p{N}]/u.test(value);
}

export function relativeTime(dateStr: string | null | undefined): string {
  if (!dateStr) return 'Never';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days !== 1 ? 's' : ''} ago`;
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
