export const INTERVIEW_TYPE_COLORS = {
  phone: '#3B82F6',
  video: '#8B5CF6',
  in_person: '#22C55E',
  panel: '#F59E0B',
  technical: '#EC4899',
  assessment: '#6B7280',
};

export const INTERVIEW_TYPE_LABELS = {
  phone: 'Phone',
  video: 'Video',
  in_person: 'In-Person',
  panel: 'Panel',
  technical: 'Technical',
  assessment: 'Assessment',
};

export const STATUS_STYLES = {
  scheduled: { bg: '#EFF6FF', color: '#1D4ED8', label: 'Scheduled' },
  confirmed: { bg: '#F0FDF4', color: '#16A34A', label: 'Confirmed' },
  completed: { bg: '#F9FAFB', color: '#374151', label: 'Completed' },
  cancelled: { bg: '#FEF2F2', color: '#DC2626', label: 'Cancelled' },
  no_show: { bg: '#F9FAFB', color: '#9CA3AF', label: 'No Show' },
};

export const RECOMMENDATION_STYLES = {
  strong_yes: { bg: '#F0FDF4', color: '#16A34A', label: 'Strong Yes' },
  yes: { bg: '#ECFDF5', color: '#059669', label: 'Yes' },
  neutral: { bg: '#F9FAFB', color: '#6B7280', label: 'Neutral' },
  no: { bg: '#FEF2F2', color: '#DC2626', label: 'No' },
  strong_no: { bg: '#FEF2F2', color: '#991B1B', label: 'Strong No' },
};

export function formatInterviewTime(dt, formatter) {
  if (!dt) return '';
  if (formatter) return formatter(dt);
  return new Date(dt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatInterviewDate(dt) {
  if (!dt) return '';
  const d = new Date(dt);
  const today = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function formatFullDate(dt) {
  if (!dt) return '';
  return new Date(dt).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function timeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function isToday(dt) {
  return new Date(dt).toDateString() === new Date().toDateString();
}

export function isThisWeek(dt) {
  const d = new Date(dt);
  const now = new Date();
  const startOfWeek = new Date(now); startOfWeek.setDate(now.getDate() - now.getDay() + 1); startOfWeek.setHours(0, 0, 0, 0);
  const endOfWeek = new Date(startOfWeek); endOfWeek.setDate(startOfWeek.getDate() + 7);
  return d >= startOfWeek && d < endOfWeek;
}

export function nameToColor(name = '') {
  const COLORS = [
    ['#1D4ED8', '#3B82F6'], ['#0F766E', '#14B8A6'], ['#B45309', '#F59E0B'],
    ['#166534', '#22C55E'], ['#BE185D', '#F472B6'], ['#9D174D', '#EC4899'],
    ['#1E3A5F', '#60A5FA'], ['#065F46', '#34D399'],
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
}

export function initials(first = '', last = '') {
  return ((first[0] || '') + (last[0] || '')).toUpperCase();
}
