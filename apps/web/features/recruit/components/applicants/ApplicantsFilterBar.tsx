'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, Star, X, Check } from 'lucide-react';
import { Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@payezy/ui';

import type { TagResponse } from '../../api/applicants';

import type { RefDataItem } from '../../api/ref-data';
import type { JobPosting } from '../../types';

// ── Stage options ───────────────────────────────────────────────────────────
// PE-310: canonical 12-stage pipeline (11 active + REJECTED). Mirrors
// ApplicationStatusSchema.options minus terminals not shown in this filter.

import { APPLICATION_STATUS_LABELS } from '../../lib/format';

const STAGE_OPTIONS = [
  { value: 'APPLIED',           label: APPLICATION_STATUS_LABELS.APPLIED },
  { value: 'SCREENING',         label: APPLICATION_STATUS_LABELS.SCREENING },
  { value: 'SENT_TO_CLIENT',    label: APPLICATION_STATUS_LABELS.SENT_TO_CLIENT },
  { value: 'INTERVIEW',         label: APPLICATION_STATUS_LABELS.INTERVIEW },
  { value: 'REFERENCE_CHECK',   label: APPLICATION_STATUS_LABELS.REFERENCE_CHECK },
  { value: 'TRAINING',          label: APPLICATION_STATUS_LABELS.TRAINING },
  { value: 'DBS',               label: APPLICATION_STATUS_LABELS.DBS },
  { value: 'STAGE_2_COMPLIANCE',label: APPLICATION_STATUS_LABELS.STAGE_2_COMPLIANCE },
  { value: 'CLIENT_INTERVIEW',  label: APPLICATION_STATUS_LABELS.CLIENT_INTERVIEW },
  { value: 'OFFER',             label: APPLICATION_STATUS_LABELS.OFFER },
  { value: 'HIRED',             label: APPLICATION_STATUS_LABELS.HIRED },
  { value: 'REJECTED',          label: APPLICATION_STATUS_LABELS.REJECTED },
];

// ── Source enum options (matches candidates.source in DB) ───────────────────

const SOURCE_OPTIONS = [
  { value: 'DIRECT', label: 'Direct' },
  { value: 'LINKEDIN', label: 'LinkedIn' },
  { value: 'INDEED', label: 'Indeed' },
  { value: 'REFERRAL', label: 'Referral' },
  { value: 'AGENCY', label: 'Agency' },
  { value: 'OTHER', label: 'Other' },
];

// ── Props ───────────────────────────────────────────────────────────────────

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'name_asc', label: 'A-Z' },
  { value: 'name_desc', label: 'Z-A' },
];

interface ApplicantsFilterBarProps {
  total: number;
  sort: string;
  onSortChange: (value: string) => void;

  search: string;
  onSearchChange: (value: string) => void;

  stage: string;
  onStageChange: (value: string) => void;

  departmentId: string;
  onDepartmentChange: (value: string) => void;
  departments: RefDataItem[];

  jobPostingId: string;
  onJobChange: (value: string) => void;
  jobs: JobPosting[];

  sourceId: string;
  onSourceChange: (value: string) => void;

  // Tags multi-select
  selectedTagIds: string[];
  onTagToggle: (tagId: string) => void;
  tags: TagResponse[];

  starred: boolean;
  onStarredToggle: () => void;

  activeFilterCount: number;
  onClearAll: () => void;
}

// ── Component ───────────────────────────────────────────────────────────────

export default function ApplicantsFilterBar({
  total,
  sort,
  onSortChange,
  search,
  onSearchChange,
  stage,
  onStageChange,
  departmentId,
  onDepartmentChange,
  departments,
  jobPostingId,
  onJobChange,
  jobs,
  sourceId,
  onSourceChange,
  selectedTagIds,
  onTagToggle,
  tags,
  starred,
  onStarredToggle,
  activeFilterCount,
  onClearAll,
}: ApplicantsFilterBarProps) {
  return (
    <div className="flex flex-wrap px-5 py-3 border-b border-gray-100 items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        {/* Checkbox + count */}
        <span className="text-[13px] font-semibold text-gray-500 tracking-wide uppercase whitespace-nowrap">
          {total} {total === 1 ? 'Applicant' : 'Applicants'}
        </span>
      </div>
      {/* Filter dropdowns */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Search */}
        <div className="relative w-52 shrink-0">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search (min. 2 chars)"
            className="w-full pl-8 pr-3 text-[13px] rounded-xl border border-gray-200 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all h-9"
          />
        </div>
        <Select value={departmentId} onValueChange={onDepartmentChange}>
          <SelectTrigger className="h-9 min-w-37.5 text-[13px] rounded-lg border-gray-200">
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

        <Select value={jobPostingId} onValueChange={onJobChange}>
          <SelectTrigger className="h-9 min-w-30 text-[13px] rounded-lg border-gray-200">
            <SelectValue placeholder="All Jobs" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Jobs</SelectItem>
            {jobs.map((j) => (
              <SelectItem key={j.id} value={j.id}>
                {j.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={stage} onValueChange={onStageChange}>
          <SelectTrigger className="h-9 min-w-32.5 text-[13px] rounded-lg border-gray-200">
            <SelectValue placeholder="All Stages" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Stages</SelectItem>
            {STAGE_OPTIONS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <TagsDropdown tags={tags} selectedIds={selectedTagIds} onToggle={onTagToggle} />

        <Select value={sourceId} onValueChange={onSourceChange}>
          <SelectTrigger className="h-9 min-w-30 text-[13px] rounded-lg border-gray-200">
            <SelectValue placeholder="All Sources" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Sources</SelectItem>
            {SOURCE_OPTIONS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <button
          onClick={onStarredToggle}
          className="h-9 px-3 flex items-center gap-1.5 text-[13px] rounded-lg border transition-colors shrink-0"
          style={{
            borderColor: starred ? '#6366F1' : '#E5E7EB',
            background: starred ? '#EEF2FF' : 'white',
            color: starred ? '#6366F1' : '#4B5563',
          }}
        >
          <Star size={14} fill={starred ? '#6366F1' : 'none'} />
          Starred
        </button>
        {/* Sort */}
        <Select value={sort} onValueChange={onSortChange}>
          <SelectTrigger className="h-9 text-[13px] rounded-lg border-gray-200 shrink-0 min-w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {activeFilterCount > 0 && (
          <button
            onClick={onClearAll}
            className="text-[13px] text-gray-400 hover:text-gray-600 transition-colors shrink-0"
          >
            Clear all
          </button>
        )}
      </div>
    </div>
  );
}

// ── Tags Dropdown (multi-select) ────────────────────────────────────────────

function TagsDropdown({
  tags,
  selectedIds,
  onToggle,
}: {
  tags: TagResponse[];
  selectedIds: string[];
  onToggle: (tagId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const hasSelection = selectedIds.length > 0;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="h-9 px-3 flex items-center gap-1.5 text-[13px] rounded-lg border transition-colors"
        style={{
          borderColor: hasSelection ? '#6366F1' : '#E5E7EB',
          background: hasSelection ? '#EEF2FF' : 'white',
          color: hasSelection ? '#6366F1' : '#4B5563',
        }}
      >
        Tags
        {hasSelection && (
          <span className="ml-0.5 w-5 h-5 flex items-center justify-center text-[11px] font-bold rounded-full bg-primary text-white">
            {selectedIds.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 w-52 bg-white rounded-lg shadow-lg border border-gray-200 z-50 py-1 max-h-60 overflow-y-auto">
          {tags.length === 0 ? (
            <div className="px-3 py-4 text-[13px] text-gray-400 text-center">No tags available</div>
          ) : (
            tags.map((tag) => {
              const selected = selectedIds.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  onClick={() => onToggle(tag.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-[13px] text-left hover:bg-gray-50 transition-colors"
                >
                  <span
                    className="w-4 h-4 rounded border flex items-center justify-center shrink-0"
                    style={{
                      borderColor: selected ? '#6366F1' : '#D1D5DB',
                      background: selected ? '#6366F1' : 'white',
                    }}
                  >
                    {selected && <Check size={10} className="text-white" />}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ background: tag.color ?? '#6366F1' }}
                  />
                  <span className="truncate">{tag.name}</span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

// ── Active Filter Chips ─────────────────────────────────────────────────────

interface FilterChipProps {
  label: string;
  onRemove: () => void;
}

export function FilterChip({ label, onRemove }: FilterChipProps) {
  return (
    <div className="p-3">
      <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium text-primary bg-primary/10 rounded-md">
        {label}
        <button onClick={onRemove} className="hover:text-primary/70 transition-colors">
          <X size={12} />
        </button>
      </span>
    </div>
  );
}
