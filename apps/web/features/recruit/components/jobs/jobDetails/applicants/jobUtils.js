export const DEPT_GRADIENTS = {
  Engineering: ['#818CF8', '#60A5FA'],
  'Human Resources': ['#F472B6', '#818CF8'],
  Finance: ['#34D399', '#06B6D4'],
  Design: ['#FBBF24', '#A78BFA'],
  Marketing: ['#F87171', '#FB923C'],
  Sales: ['#4ADE80', '#22D3EE'],
};

export function deptGradient(name) {
  return DEPT_GRADIENTS[name] || ['#9CA3AF', '#818CF8'];
}

export function initials(title = '') {
  return title
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export function nameInitials(first = '', last = '') {
  return `${first[0] || ''}${last[0] || ''}`.toUpperCase();
}

export function formatSalary(min, max) {
  if (!min && !max) return null;
  const fmt = (v) => (v >= 1000 ? `£${Math.round(v / 1000)}K` : `£${v}`);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max)}`;
}

export function formatSalaryFull(min, max) {
  if (!min && !max) return null;
  const fmt = (v) => `£${Number(v).toLocaleString()}`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max)}`;
}

export function formatEmploymentType(t) {
  const map = {
    full_time: 'Full-time',
    part_time: 'Part-time',
    contract: 'Contract',
    temporary: 'Temporary',
    internship: 'Internship',
    apprenticeship: 'Apprenticeship',
  };
  return map[t] || t || '';
}

export function formatExpLevel(l) {
  const map = {
    entry: 'Entry',
    mid: 'Mid-Level',
    senior: 'Senior',
    lead: 'Lead',
    director: 'Director',
    executive: 'Executive',
  };
  return map[l] || l || '';
}

export function relativeTime(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return mins <= 1 ? 'Just now' : `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export const WORK_MODEL_STYLE = {
  hybrid: { bg: '#EFF6FF', color: '#1D4ED8', label: 'Hybrid' },
  remote: { bg: '#F0FDF4', color: '#15803D', label: 'Remote' },
  onsite: { bg: '#FFFBEB', color: '#B45309', label: 'Onsite' },
};

export const STATUS_STYLE = {
  active: { bg: '#DCFCE7', color: '#15803D', label: 'Active' },
  paused: { bg: '#FEF3C7', color: '#B45309', label: 'Paused' },
  draft: { bg: '#F3F4F6', color: '#6B7280', label: 'Draft' },
  closed: { bg: '#FEE2E2', color: '#DC2626', label: 'Closed' },
  archived: { bg: '#F3F4F6', color: '#9CA3AF', label: 'Archived' },
};

export function nameToColor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const colors = [
    ['#818CF8', '#60A5FA'],
    ['#F472B6', '#F87171'],
    ['#34D399', '#06B6D4'],
    ['#FBBF24', '#A78BFA'],
    ['#FB923C', '#F87171'],
    ['#4ADE80', '#22D3EE'],
  ];
  return colors[Math.abs(hash) % colors.length];
}
