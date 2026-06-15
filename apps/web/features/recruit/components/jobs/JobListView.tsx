'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, MoreHorizontal, Users, FileEdit, Layers, Archive, PauseCircle } from 'lucide-react';
import type { JobPosting } from '../../types';
import { deptGradient, getInitials } from '../../lib/format';
import { useAbility } from '../../hooks/useAbility';

// ── Types ─────────────────────────────────────────────────────────────────────

export type JobAction = 'edit' | 'duplicate' | 'pause' | 'resume' | 'close' | 'delete';

function formatSalary(min?: number, max?: number, currency = 'GBP'): string {
  if (!min && !max) return '—';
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

const EXPERIENCE_LABELS: Record<string, string> = {
  ENTRY: 'Entry',
  JUNIOR: 'Junior',
  MID_LEVEL: 'Mid-Level',
  SENIOR: 'Senior',
  LEAD: 'Lead',
  EXECUTIVE: 'Executive',
};

function formatExperience(level?: string | null): string {
  if (!level) return '';
  return EXPERIENCE_LABELS[level] ?? level;
}

const WORK_MODEL_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  HYBRID: { bg: '#DBEAFE', color: '#1D4ED8', label: 'Hybrid' },
  REMOTE: { bg: '#D1FAE5', color: '#047857', label: 'Remote' },
  ON_SITE: { bg: '#FFEDD5', color: '#C2410C', label: 'Onsite' },
};

function relativeTime(iso: string, prefix: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days === 0) return `${prefix} today`;
  if (days === 1) return `${prefix} 1d ago`;
  if (days < 30) return `${prefix} ${days}d ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? `${prefix} 1mo ago` : `${prefix} ${months}mo ago`;
}

const STATUS_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  ACTIVE: { bg: '#DCFCE7', color: '#15803D', label: 'Active' },
  PAUSED: { bg: '#FEF9C3', color: '#A16207', label: 'Paused' },
  DRAFT: { bg: '#F3F4F6', color: '#6B7280', label: 'Draft' },
  CLOSED: { bg: '#FEE2E2', color: '#B91C1C', label: 'Closed' },
  ARCHIVED: { bg: '#F3F4F6', color: '#6B7280', label: 'Archived' },
};

// ── More menu ─────────────────────────────────────────────────────────────────

function MoreMenu({
  job,
  onAction,
}: {
  job: JobPosting;
  onAction: (a: JobAction, j: JobPosting) => void;
}) {
  const [open, setOpen] = useState(false);
  // PE-393: only surface actions the user's role can actually perform. These
  // mirror the backend @RequirePermission on each jobs endpoint (pause/resume/
  // close all require the publish permission).
  const ability = useAbility();
  const canEdit = ability.can('update', 'JobPosting');
  const canDuplicate = ability.can('create', 'JobPosting');
  const canManageStatus = ability.can('publish', 'JobPosting');
  const canDelete = ability.can('delete', 'JobPosting');

  const items: { label: string; action: JobAction; danger?: boolean }[] = [
    ...(canEdit ? [{ label: 'Edit', action: 'edit' as JobAction }] : []),
    ...(canDuplicate ? [{ label: 'Duplicate', action: 'duplicate' as JobAction }] : []),
    ...(canManageStatus && job.status === 'ACTIVE'
      ? [{ label: 'Pause Job', action: 'pause' as JobAction }]
      : []),
    ...(canManageStatus && job.status === 'PAUSED'
      ? [{ label: 'Resume Job', action: 'resume' as JobAction }]
      : []),
    ...(canManageStatus && job.status !== 'CLOSED' && job.status !== 'ARCHIVED'
      ? [{ label: 'Close Job', action: 'close' as JobAction }]
      : []),
    ...(canDelete && (job.status === 'DRAFT' || job.status === 'ARCHIVED')
      ? [{ label: 'Delete Job', action: 'delete' as JobAction, danger: true }]
      : []),
  ];

  // No actionable items for this role — hide the kebab entirely.
  if (items.length === 0) return null;

  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="w-7 h-7 flex items-center justify-center rounded-md transition-colors hover:bg-gray-100"
      >
        <MoreHorizontal size={14} className="text-gray-400" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div
            className="absolute right-0 top-8 z-20 w-44 rounded-xl shadow-lg py-1"
            style={{ background: 'white', border: '1px solid #F1F5F9' }}
          >
            {items.map((item) => (
              <button
                key={item.action}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                  onAction(item.action, job);
                }}
                className="w-full text-left px-4 py-2 text-[13px] font-medium transition-colors hover:bg-gray-50"
                style={{ color: item.danger ? '#DC2626' : '#374151' }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ── Status icon helper ───────────────────────────────────────────────────────

function StatusIcon({ status }: { status: string }) {
  if (status === 'ACTIVE') return <span className="w-1.5 h-1.5 rounded-full bg-green-500" />;
  if (status === 'DRAFT') return <FileEdit size={11} />;
  if (status === 'PAUSED') return <PauseCircle size={11} />;
  if (status === 'ARCHIVED') return <Archive size={11} />;
  return null;
}

// ── Table row ─────────────────────────────────────────────────────────────────

function JobTableRow({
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
  const salary = formatSalary(job.salaryMin ?? undefined, job.salaryMax ?? undefined, job.salaryCurrency);
  const wm = job.workModel ? WORK_MODEL_STYLE[job.workModel] : null;
  const expLabel = formatExperience(job.experienceLevel);
  const typeLabel = formatType(job.type);
  const datePrefix = job.status === 'DRAFT' ? 'Created' : 'Posted';
  const dateStr =
    job.publishedAt && job.status !== 'DRAFT'
      ? relativeTime(job.publishedAt, datePrefix)
      : relativeTime(job.createdAt, datePrefix);
  const href = `/recruit/jobs/${job.id}`;

  return (
    <tr
      className="cursor-pointer transition-colors"
      style={{
        background: hovered ? '#FAFAFA' : 'white',
        borderLeft: hovered ? '3px solid #BFDBFE' : '3px solid transparent',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => router.push(href)}
    >
      {/* Role + Department + Work model + Location + Type · Experience */}
      <td className="px-5 py-3.5" style={{ borderBottom: '1px solid #F3F4F6' }}>
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-white text-[12px] font-black shrink-0"
            style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}
          >
            {getInitials(job.title)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[14px] font-bold text-gray-900 leading-snug truncate">
                {job.title}
              </span>
              {wm && (
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap"
                  style={{ background: wm.bg, color: wm.color }}
                >
                  {wm.label}
                </span>
              )}
              {job.location && (
                <span className="text-[12px] text-gray-400 whitespace-nowrap">{job.location}</span>
              )}
            </div>
            <div className="text-[12px] text-gray-400 font-medium mt-0.5">{job.department}</div>
            <div className="text-[11px] text-gray-400 mt-0.5">
              {typeLabel}
              {expLabel ? ` · ${expLabel}` : ''}
            </div>
          </div>
        </div>
      </td>

      {/* Status */}
      <td className="px-4 py-3.5" style={{ borderBottom: '1px solid #F3F4F6' }}>
        <span
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap"
          style={{ background: st.bg, color: st.color }}
        >
          <StatusIcon status={job.status} />
          {st.label}
        </span>
      </td>

      {/* Applicants */}
      <td
        className="px-4 py-3.5 hidden md:table-cell"
        style={{ borderBottom: '1px solid #F3F4F6' }}
      >
        <div className="flex items-center gap-1 text-[12px] text-gray-500">
          <Users size={12} className="text-gray-300" />
          {job.applicationCount}
        </div>
      </td>

      {/* Views */}
      <td
        className="px-4 py-3.5 hidden md:table-cell"
        style={{ borderBottom: '1px solid #F3F4F6' }}
      >
        <div className="flex items-center gap-1 text-[12px] text-gray-500">
          <Eye size={12} className="text-gray-300" />
          {job.viewCount ?? 0}
        </div>
      </td>

      {/* Boards */}
      <td
        className="px-4 py-3.5 hidden lg:table-cell"
        style={{ borderBottom: '1px solid #F3F4F6' }}
      >
        <div className="flex items-center gap-1 text-[12px] text-gray-500">
          <Layers size={12} className="text-gray-300" />
          {job.boardsCount ?? 0}
        </div>
      </td>

      {/* Salary */}
      <td
        className="px-4 py-3.5 hidden xl:table-cell"
        style={{ borderBottom: '1px solid #F3F4F6' }}
      >
        <span className="text-[12px] font-semibold text-gray-600">{salary}</span>
      </td>

      {/* Posted / Created */}
      <td
        className="px-4 py-3.5 hidden xl:table-cell"
        style={{ borderBottom: '1px solid #F3F4F6' }}
      >
        <span className="text-[12px] text-gray-400 whitespace-nowrap">{dateStr}</span>
      </td>

      {/* Actions */}
      <td
        className="px-3 py-3.5"
        style={{ borderBottom: '1px solid #F3F4F6' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              router.push(href);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold text-gray-500 transition-colors hover:bg-gray-100"
          >
            <Eye size={12} /> View
          </button>
          <MoreMenu job={job} onAction={onAction} />
        </div>
      </td>
    </tr>
  );
}

// ── Table ─────────────────────────────────────────────────────────────────────

interface JobListViewProps {
  jobs: JobPosting[];
  onAction: (action: JobAction, job: JobPosting) => void;
}

export default function JobListView({ jobs, onAction }: JobListViewProps) {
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
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <tbody>
          {jobs.map((job) => (
            <JobTableRow key={job.id} job={job} onAction={onAction} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
