'use client';

import { Search, List, LayoutGrid } from 'lucide-react';
import { useQueryState, parseAsString } from 'nuqs';
import { useRecruitUIStore } from '../../stores/recruitUIStore';
import type { JobStatus } from '../../types';
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@payezy/ui';

const STATUS_PILLS: { v: JobStatus | 'ALL'; l: string }[] = [
  { v: 'ALL', l: 'All' },
  { v: 'ACTIVE', l: 'Active' },
  { v: 'PAUSED', l: 'Paused' },
  { v: 'DRAFT', l: 'Draft' },
  { v: 'CLOSED', l: 'Closed' },
];

const VIEW_MODES = [
  { v: 'list' as const, Icon: List },
  { v: 'card' as const, Icon: LayoutGrid },
];

interface Department {
  id: string;
  name: string;
}
interface Location {
  id: string;
  city: string;
}

interface JobFilterBarProps {
  departments: Department[];
  locations: Location[];
}

export default function JobFilterBar({ departments, locations }: JobFilterBarProps) {
  const [search, setSearch] = useQueryState('search', parseAsString.withDefault(''));
  const [status, setStatus] = useQueryState('status', parseAsString.withDefault('ALL'));
  const [department, setDepartment] = useQueryState('dept', parseAsString.withDefault(''));
  const [location, setLocation] = useQueryState('loc', parseAsString.withDefault(''));
  const [sort, setSort] = useQueryState('sort', parseAsString.withDefault('newest'));

  const { jobsViewMode, setJobsViewMode } = useRecruitUIStore();

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Status pills */}
      <div className="flex items-center gap-1 p-1 rounded-full bg-gray-100">
        {STATUS_PILLS.map((p) => (
          <button
            key={p.v}
            onClick={() => setStatus(p.v)}
            className="px-3 py-1 rounded-full text-[12px] font-semibold transition-all"
            style={{
              background: status === p.v ? '#1D4ED8' : 'transparent',
              color: status === p.v ? 'white' : '#6B7280',
            }}
          >
            {p.l}
          </button>
        ))}
      </div>

      <div className="flex-1" />

      {/* Search */}
      <div className="relative">
        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search jobs..."
          className="pl-8 w-55 h-9 text-[13px] font-medium rounded-[10px] focus-visible:ring-0"
        />
      </div>

      {/* Department */}
      <Select value={department || ''} onValueChange={(v) => setDepartment(v === 'ALL' ? '' : v)}>
        <SelectTrigger className="h-9 w-40 rounded-[10px] text-[13px] font-medium">
          <SelectValue placeholder="All Departments" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All Departments</SelectItem>
          {departments.map((d) => (
            <SelectItem key={d.id} value={d.id}>
              {d.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Location */}
      <Select value={location || ''} onValueChange={(v) => setLocation(v === 'ALL' ? '' : v)}>
        <SelectTrigger className="h-9 w-37.5 rounded-[10px] text-[13px] font-medium">
          <SelectValue placeholder="All Locations" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All Locations</SelectItem>
          {locations.map((l) => (
            <SelectItem key={l.id} value={l.id}>
              {l.city}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Sort */}
      <Select value={sort} onValueChange={setSort}>
        <SelectTrigger className="h-9 w-42.5 rounded-[10px] text-[13px] font-medium">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="newest">Newest First</SelectItem>
          <SelectItem value="oldest">Oldest First</SelectItem>
          <SelectItem value="most_applicants">Most Applicants</SelectItem>
          <SelectItem value="fewest_applicants">Fewest Applicants</SelectItem>
          <SelectItem value="az">A–Z</SelectItem>
          <SelectItem value="za">Z–A</SelectItem>
        </SelectContent>
      </Select>

      {/* View toggle */}
      <div className="flex items-center gap-1 p-0.5 rounded-[10px] bg-gray-100">
        {VIEW_MODES.map(({ v, Icon }) => (
          <Button
            key={v}
            variant="ghost"
            size="icon"
            onClick={() => setJobsViewMode(v)}
            className="w-8 h-8 rounded-[8px]!"
            style={{ background: jobsViewMode === v ? 'white' : 'transparent' }}
          >
            <Icon size={14} style={{ color: jobsViewMode === v ? '#1D4ED8' : '#9CA3AF' }} />
          </Button>
        ))}
      </div>
    </div>
  );
}
