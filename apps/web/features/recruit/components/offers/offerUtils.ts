import { format, formatDistanceToNow } from 'date-fns';

export const STATUS_CONFIG = {
  draft: { label: 'Draft', dot: '#9CA3AF', bg: '#F3F4F6', color: '#6B7280' },
  pending_approval: { label: 'Pending Approval', dot: '#D97706', bg: '#FFFBEB', color: '#B45309' },
  approved: { label: 'Approved', dot: '#10B981', bg: '#ECFDF5', color: '#059669' },
  sent: { label: 'Sent', dot: '#3B82F6', bg: '#EFF6FF', color: '#1D4ED8' },
  accepted: { label: 'Accepted', dot: '#22C55E', bg: '#F0FDF4', color: '#15803D' },
  declined: { label: 'Declined', dot: '#EF4444', bg: '#FEF2F2', color: '#DC2626' },
  withdrawn: { label: 'Withdrawn', dot: '#6B7280', bg: '#F9FAFB', color: '#374151' },
  expired: { label: 'Expired', dot: '#F59E0B', bg: '#FFFBEB', color: '#92400E' },
} as const;

export function formatSalaryWithPeriod(
  salary: string,
  currency: string,
  period?: string | null,
): string {
  const symbol = currency === 'GBP' ? '£' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency;
  const amount = parseFloat(salary);
  const formatted = new Intl.NumberFormat('en-GB').format(amount);
  const periodLabel =
    period === 'annual' ? '/ yr'
    : period === 'monthly' ? '/ mo'
    : period === 'hourly' ? '/ hr'
    : '';
  return `${symbol}${formatted}${periodLabel ? ` ${periodLabel}` : ''}`;
}

export function formatOfferDate(date: string | null | undefined, formatter?: (d: string) => string): string {
  if (!date) return '—';
  if (formatter) return formatter(date);
  return format(new Date(date), 'd MMM yyyy');
}

export function relativeTime(date: string | null | undefined): string {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}
