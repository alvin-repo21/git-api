'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users, MapPin, MoreHorizontal, FileEdit, Eye } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@payezy/ui';
import type { JobPosting } from '../../types';
import { type JobAction } from './JobListView';
import { deptGradient, getInitials } from '../../lib/format';
import { useAbility } from '../../hooks/useAbility';

function formatSalary(min?: number, max?: number, currency = 'GBP'): string {
  if (!min && !max) return '';
  const sym = currency === 'GBP' ? '£' : currency === 'EUR' ? '€' : '$';
  const fmt = (n: number) => (n >= 1000 ? `${sym}${(n / 1000).toFixed(0)}K` : `${sym}${n}`);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  return min ? `From ${fmt(min)}` : `Up to ${fmt(max!)}`;
}

const JOB_TYPE_LABELS: Record<JobPosting['type'], string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  TEMPORARY: 'Temporary',
  INTERNSHIP: 'Internship',
};

function formatType(type: JobPosting['type']): string {
  return JOB_TYPE_LABELS[type] ?? type;
}

function relativeTime(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? '1mo ago' : `${months}mo ago`;
}

const STATUS_STYLE: Record<string, { bg: string; color: string; label: string; accent: string }> = {
  ACTIVE: { bg: '#DCFCE7', color: '#15803D', label: 'Active', accent: '#22C55E' },
  PAUSED: { bg: '#FEF9C3', color: '#A16207', label: 'Paused', accent: '#EAB308' },
  DRAFT: { bg: '#F3F4F6', color: '#6B7280', label: 'Draft', accent: '#9CA3AF' },
  CLOSED: { bg: '#FEE2E2', color: '#B91C1C', label: 'Closed', accent: '#EF4444' },
  ARCHIVED: { bg: '#F3F4F6', color: '#6B7280', label: 'Archived', accent: '#9CA3AF' },
};

// ── More menu ─────────────────────────────────────────────────────────────────

function MoreMenu({
  job,
  onAction,
}: {
  job: JobPosting;
  onAction: (a: JobAction, j: JobPosting) => void;
}) {
  const ability = useAbility();

  const canEdit         = ability.can('update', 'JobPosting');
  const canDuplicate    = ability.can('create',  'JobPosting');
  const canManageStatus = ability.can('update', 'JobPosting');
  const canClose        = ability.can('publish', 'JobPosting');
  const canDelete       = ability.can('delete', 'JobPosting');

  const regularItems: { label: string; action: JobAction }[] = [
    ...(canEdit && job.status !== 'CLOSED'        ? [{ label: 'Edit',        action: 'edit'      as JobAction }] : []),
    ...(canManageStatus && job.status === 'CLOSED'  ? [{ label: 'Reopen Job', action: 'reopen'   as JobAction }] : []),
    ...(canDuplicate ? [{ label: 'Duplicate', action: 'duplicate' as JobAction }] : []),
    ...(canManageStatus && job.status === 'ACTIVE'  ? [{ label: 'Pause',  action: 'pause'  as JobAction }] : []),
    ...(canManageStatus && job.status === 'PAUSED'  ? [{ label: 'Resume', action: 'resume' as JobAction }] : []),
    ...(canClose && job.status !== 'CLOSED' && job.status !== 'ARCHIVED'
      ? [{ label: 'Close', action: 'close' as JobAction }]
      : []),
  ];
  const showDelete = canDelete && (job.status === 'DRAFT' || job.status === 'ARCHIVED');

  if (regularItems.length === 0 && !showDelete) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          onClick={(e) => e.stopPropagation()}
          className="w-7 h-7 flex items-center justify-center rounded-lg transition-colors hover:bg-gray-100 outline-none"
        >
          <MoreHorizontal size={14} className="text-gray-400" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {regularItems.map((item) => (
          <DropdownMenuItem
            key={item.action}
            onClick={(e) => {
              e.stopPropagation();
              onAction(item.action, job);
            }}
          >
            {item.label}
          </DropdownMenuItem>
        ))}
        {showDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={(e) => {
                e.stopPropagation();
                onAction('delete', job);
              }}
            >
              Delete
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────

function JobCard({
  job,
  onAction,
}: {
  job: JobPosting;
  onAction: (a: JobAction, j: JobPosting) => void;
}) {
  const router = useRouter();
  const [hovered, setHovered] = useState(false);

  const [g1, g2] = deptGradient(job.department || job.title);
  const st = STATUS_STYLE[job.status] ?? STATUS_STYLE['DRAFT']!;
  const salary = formatSalary(
    job.salaryMin ?? undefined,
    job.salaryMax ?? undefined,
    job.salaryCurrency,
  );
  const href = `/recruit/jobs/${job.id}`;

  return (
    <div
      className="rounded-[18px] overflow-hidden cursor-pointer transition-all flex flex-col"
      style={{
        background: 'white',
        border: '1px solid #F1F5F9',
        borderTop: `3px solid ${st.accent}`,
        transform: hovered ? 'translateY(-2px)' : 'none',
        boxShadow: hovered ? '0 8px 24px rgba(0,0,0,0.08)' : '0 1px 3px rgba(0,0,0,0.04)',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => router.push(href)}
    >
      {/* Card body */}
      <div className="p-4 flex-1">
        {/* Top row: avatar + status + menu */}
        <div className="flex items-start justify-between mb-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-[11px] font-black shrink-0"
            style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}
          >
            {getInitials(job.title)}
          </div>
          <div className="flex items-center gap-1">
            <span
              className="text-[11px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1"
              style={{ background: st.bg, color: st.color }}
            >
              {job.status === 'ACTIVE' && (
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              )}
              {job.status === 'DRAFT' && <FileEdit size={9} />}
              {st.label}
            </span>
            <MoreMenu job={job} onAction={onAction} />
          </div>
        </div>

        {/* Title + department */}
        <div className="mb-2">
          <div className="text-[14px] font-bold text-gray-900 leading-tight">{job.title}</div>
          <div className="text-[12px] text-gray-400 mt-0.5">{job.department}</div>
        </div>

        {/* Location + type */}
        <div className="flex items-center gap-3 text-[12px] text-gray-400 mt-2">
          <span className="flex items-center gap-1">
            <MapPin size={11} />
            {job.location}
          </span>
          <span>{formatType(job.type)}</span>
        </div>

        {/* Salary */}
        {salary && <div className="text-[12px] font-semibold text-gray-600 mt-2">{salary}</div>}
      </div>

      {/* Footer stats */}
      <div className="flex items-center" style={{ borderTop: '1px solid #F9FAFB' }}>
        <div
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[12px] text-gray-400 font-medium"
          style={{ borderRight: '1px solid #F9FAFB' }}
        >
          <Users size={11} /> {job.applicationCount}
        </div>
        <div
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[12px] text-gray-400 font-medium"
          style={{ borderRight: '1px solid #F9FAFB' }}
        >
          <Eye size={11} /> {job.applicationCount}
        </div>
      </div>
      <div className="px-4 pb-3 flex flex-wrap gap-1">
        <span
          className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
          style={{ background: '#F3F4F6', color: '#6B7280' }}
        >
          indeed linkedin
        </span>
      </div>
      <div className="px-4 pb-3 text-[11px] text-gray-400">
        {job.status === 'DRAFT' ? 'Created' : 'Posted'} {relativeTime(job.createdAt)}
      </div>
    </div>
  );
}

// ── Grid ──────────────────────────────────────────────────────────────────────

interface JobCardViewProps {
  jobs: JobPosting[];
  onAction: (action: JobAction, job: JobPosting) => void;
}

export default function JobCardView({ jobs, onAction }: JobCardViewProps) {
  if (jobs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-[32px] mb-3">🔍</div>
        <div className="text-[15px] font-bold text-gray-700">No jobs found</div>
        <div className="text-[13px] text-gray-400 mt-1">Try adjusting your filters</div>
      </div>
    );
  }

  return (
    <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
      {jobs.map((job) => (
        <JobCard key={job.id} job={job} onAction={onAction} />
      ))}
    </div>
  );
}
