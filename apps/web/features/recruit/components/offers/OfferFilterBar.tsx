'use client';

import { Search } from 'lucide-react';
import { Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@payezy/ui';

const STATUS_OPTIONS = [
  { value: '__all__', label: 'All Statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'pending_approval', label: 'Pending Approval' },
  { value: 'approved', label: 'Approved' },
  { value: 'sent', label: 'Sent' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'declined', label: 'Declined' },
  { value: 'expired', label: 'Expired' },
  { value: 'withdrawn', label: 'Withdrawn' },
];

const DATE_OPTIONS = [
  { value: '__all__', label: 'All Time' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' },
];

const TRIGGER_CLASS =
  'h-[38px] rounded-[10px]! border-[1.5px] border-[#E5E7EB] bg-white text-[13px] font-semibold text-[#374151] min-w-[140px]';

interface Filters {
  search: string;
  status: string;
  job: string;
  date: string;
}
export default function OfferFilterBar({
  filters = { search: '', status: '', job: '', date: '' },
  onChange,
  jobs = [],
  total = 0,
}: {
  filters?: Filters;
  onChange: (f: Filters) => void;
  jobs?: { id: string; title: string }[];
  total?: number;
}) {
  function update(key: string, val: string) {
    onChange({ ...filters, [key]: val === '__all__' ? '' : val });
  }

  return (
    <div className="flex flex-wrap px-5 py-3 border-b border-gray-100 items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <span className="text-[13px] font-semibold text-gray-500 tracking-wide uppercase whitespace-nowrap">
          {total} {total === 1 ? 'Offer' : 'Offers'}
        </span>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-50">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            value={filters.search || ''}
            onChange={(e) => update('search', e.target.value)}
            placeholder="Search offers..."
            className="w-full pl-9 pr-4 text-[13px] font-medium text-gray-700 placeholder-gray-400 outline-none"
            style={{
              height: 38,
              borderRadius: 10,
              border: '1.5px solid #E5E7EB',
              background: 'white',
            }}
          />
        </div>

        <Select value={filters.status || '__all__'} onValueChange={(val) => update('status', val)}>
          <SelectTrigger className={TRIGGER_CLASS}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.job || '__all__'} onValueChange={(val) => update('job', val)}>
          <SelectTrigger className={`${TRIGGER_CLASS} min-w-60`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All Jobs</SelectItem>
            {jobs.map((j) => (
              <SelectItem key={j.id} value={j.id}>
                {j.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.date || '__all__'} onValueChange={(val) => update('date', val)}>
          <SelectTrigger className={TRIGGER_CLASS}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DATE_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
