export const STATUS_CONFIG = {
  draft:            { label: 'Draft',             dot: '#9CA3AF', bg: '#F3F4F6', color: '#4B5563' },
  pending_approval: { label: 'Pending Approval',  dot: '#F59E0B', bg: '#FFFBEB', color: '#B45309' },
  approved:         { label: 'Approved',           dot: '#3B82F6', bg: '#EFF6FF', color: '#1D4ED8' },
  sent:             { label: 'Sent',               dot: '#1D4ED8', bg: '#EFF6FF', color: '#1D4ED8' },
  accepted:         { label: 'Accepted',           dot: '#22C55E', bg: '#F0FDF4', color: '#15803D' },
  declined:         { label: 'Declined',           dot: '#EF4444', bg: '#FEF2F2', color: '#DC2626' },
  expired:          { label: 'Expired',            dot: '#9CA3AF', bg: '#F3F4F6', color: '#6B7280' },
  withdrawn:        { label: 'Withdrawn',          dot: '#9CA3AF', bg: '#F3F4F6', color: '#6B7280' },
};

export const OFFER_STEPS = [
  { key: 'draft',            label: 'Draft' },
  { key: 'pending_approval', label: 'Pending Approval' },
  { key: 'approved',         label: 'Approved' },
  { key: 'sent',             label: 'Sent' },
  { key: 'responded',        label: 'Response' },
];

export function getStepIndex(status) {
  const map = {
    draft: 0,
    pending_approval: 1,
    approved: 2,
    sent: 3,
    accepted: 4,
    declined: 4,
    expired: 3,
    withdrawn: 3,
  };
  return map[status] ?? 0;
}

export function formatSalary(amount, currency = 'GBP', period = 'annual') {
  if (!amount) return '—';
  const sym = currency === 'GBP' ? '£' : currency === 'EUR' ? '€' : '$';
  const formatted = Number(amount).toLocaleString('en-GB');
  return `${sym}${formatted}`;
}

export function formatSalaryWithPeriod(amount, currency = 'GBP', period = 'annual') {
  const base = formatSalary(amount, currency, period);
  const labels = { annual: '/year', monthly: '/month', daily: '/day', hourly: '/hr' };
  return `${base}${labels[period] || ''}`;
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - Date.now();
  return Math.ceil(diff / 86400000);
}

export function formatOfferDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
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

export function candidateInitials(applicant) {
  if (!applicant) return '?';
  return `${(applicant.first_name?.[0] || '')}${(applicant.last_name?.[0] || '')}`.toUpperCase();
}
