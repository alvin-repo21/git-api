export function nameToColor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const colors = [
    ['#818CF8','#60A5FA'],['#F472B6','#F87171'],['#34D399','#06B6D4'],
    ['#FBBF24','#A78BFA'],['#FB923C','#F87171'],['#4ADE80','#22D3EE'],
    ['#60A5FA','#34D399'],['#F472B6','#FBBF24'],
  ];
  return colors[Math.abs(hash) % colors.length];
}

export function initials(first = '', last = '') {
  return `${(first[0]||'')}${(last[0]||'')}`.toUpperCase();
}

export function relativeTime(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 2) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export const SOURCE_LABELS = {
  linkedin: 'LinkedIn', indeed: 'Indeed', reed: 'Reed', direct: 'Direct',
  referral: 'Referral', cv_library: 'CV-Library', agency: 'Agency', other: 'Other',
};

export const SOURCE_COLORS = {
  linkedin: { bg: '#EFF6FF', color: '#1D4ED8' },
  indeed: { bg: '#FFF7ED', color: '#C2410C' },
  reed: { bg: '#FEF2F2', color: '#DC2626' },
  referral: { bg: '#F0FDF4', color: '#15803D' },
  direct: { bg: '#F3F4F6', color: '#374151' },
  cv_library: { bg: '#FDF4FF', color: '#7E22CE' },
};

export const STAGE_COLORS = {
  applied:            '#3B82F6',
  screening:          '#F59E0B',
  sent_to_client:     '#0EA5E9',
  interview:          '#6366F1',
  reference_check:    '#EC4899',
  training:           '#A855F7',
  dbs:                '#14B8A6',
  stage_2_compliance: '#F97316',
  client_interview:   '#8B5CF6',
  offer:              '#10B981',
  hired:              '#22C55E',
  rejected:           '#EF4444',
  withdrawn:          '#9CA3AF',
  // Legacy fallbacks — kept for `legacy_stage_code` surfacing post-PE-310 migration.
  assessment:         '#8B5CF6',
  panel_interview:    '#6366F1',
  stakeholder_review: '#0EA5E9',
};

export const EVENT_TYPE_LABELS = {
  call: 'Call', video_call: 'Video Call', meeting: 'Meeting',
  assessment: 'Assessment', task: 'Task', reminder: 'Reminder',
};

export const EVENT_STATUS_STYLE = {
  scheduled: { bg: '#EFF6FF', color: '#1D4ED8', label: 'Scheduled' },
  completed: { bg: '#F0FDF4', color: '#15803D', label: 'Completed' },
  cancelled: { bg: '#FEF2F2', color: '#DC2626', label: 'Cancelled' },
  no_show:   { bg: '#FFFBEB', color: '#B45309', label: 'No Show' },
};

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatShortDate(dateStr, formatter) {
  if (!dateStr) return '—';
  if (formatter) return formatter(dateStr);
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
