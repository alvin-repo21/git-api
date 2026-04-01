'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, MoreHorizontal, Users, FileEdit, MapPin, ArrowUpDown } from 'lucide-react';
import type { JobPosting } from '../../types';

// ── Types ─────────────────────────────────────────────────────────────────────

export type JobAction = 'edit' | 'duplicate' | 'pause' | 'resume' | 'close' | 'delete';

// ── Helpers ───────────────────────────────────────────────────────────────────

function deptGradient(name: string): [string, string] {
  const palettes: [string, string][] = [
    ['#6366f1', '#8b5cf6'],
    ['#cc9b1d', '#6366f1'],
    ['#10b981', '#059669'],
    ['#fbbf24', '#a78bfa'],
    ['#2ebd89', '#06b6d4'],
    ['#8b5cf6', '#7c3aed'],
    ['#06b6d4', '#0891b2'],
    ['#f97316', '#ea580c'],
  ];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff;
  return palettes[h % palettes.length] ?? ['#6366f1', '#8b5cf6'];
}

function initials(title: string): string {
  return title
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase();
}

function formatSalary(min?: number, max?: number, currency = 'GBP'): string {
  if (!min && !max) return '—';
  const sym = currency === 'GBP' ? '£' : currency === 'EUR' ? '€' : '$';
  const fmt = (n: number) => (n >= 1000 ? `${sym}${(n / 1000).toFixed(0)}k` : `${sym}${n}`);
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

const STATUS_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  ACTIVE: { bg: '#DCFCE7', color: '#15803D', label: 'Active' },
  PAUSED: { bg: '#FEF9C3', color: '#A16207', label: 'Paused' },
  DRAFT: { bg: '#F3F4F6', color: '#6B7280', label: 'Draft' },
  CLOSED: { bg: '#FEE2E2', color: '#B91C1C', label: 'Closed' },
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

  const items: { label: string; action: JobAction; danger?: boolean }[] = [
    { label: 'Edit', action: 'edit' },
    { label: 'Duplicate', action: 'duplicate' },
    ...(job.status === 'ACTIVE' ? [{ label: 'Pause Job', action: 'pause' as JobAction }] : []),
    ...(job.status === 'PAUSED' ? [{ label: 'Resume Job', action: 'resume' as JobAction }] : []),
    { label: 'Close Job', action: 'close' },
    { label: 'Delete Job', action: 'delete', danger: true },
  ];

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

  const [g1, g2] = deptGradient(job.department);
  const st = STATUS_STYLE[job.status] ?? STATUS_STYLE['DRAFT']!;
  const salary = formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency);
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
      {/* Role */}
      <td className="px-5 py-3.5" style={{ borderBottom: '1px solid #F3F4F6' }}>
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-modal flex items-center justify-center text-white text-[12px] font-black shrink-0"
            style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}
          >
            {initials(job.title)}
          </div>
          <div>
            <div className="text-[14px] font-bold text-gray-900 leading-snug">{job.title}</div>
            <div className="text-[12px] text-gray-400 font-medium">{job.department}</div>
          </div>
        </div>
      </td>

      {/* Location */}
      <td
        className="px-5 py-3.5 hidden md:table-cell"
        style={{ borderBottom: '1px solid #F3F4F6' }}
      >
        <div className="flex items-center gap-1.5 text-[13px] text-gray-500">
          <MapPin size={11} className="text-gray-300 shrink-0" />
          {job.location}
        </div>
      </td>

      {/* Type */}
      <td
        className="px-5 py-3.5 hidden lg:table-cell"
        style={{ borderBottom: '1px solid #F3F4F6' }}
      >
        <span className="text-[12px] text-gray-500 font-medium">{formatType(job.type)}</span>
      </td>

      {/* Status */}
      <td className="px-5 py-3.5" style={{ borderBottom: '1px solid #F3F4F6' }}>
        <span
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap"
          style={{ background: st.bg, color: st.color }}
        >
          {job.status === 'ACTIVE' && <span className="w-1.5 h-1.5 rounded-full bg-green-500" />}
          {job.status === 'DRAFT' && <FileEdit size={12} />}
          {st.label}
        </span>
      </td>

      {/* Applicants */}
      <td
        className="px-5 py-3.5 hidden lg:table-cell"
        style={{ borderBottom: '1px solid #F3F4F6' }}
      >
        <div className="flex items-center gap-1 text-[13px] text-gray-500">
          <Users size={11} className="text-gray-300" />
          {job.applicationCount}
        </div>
      </td>

      {/* Salary */}
      <td
        className="px-5 py-3.5 hidden xl:table-cell"
        style={{ borderBottom: '1px solid #F3F4F6' }}
      >
        <span className="text-[12px] font-semibold text-gray-600">{salary}</span>
      </td>

      {/* Posted */}
      <td
        className="px-5 py-3.5 hidden xl:table-cell"
        style={{ borderBottom: '1px solid #F3F4F6' }}
      >
        <span className="text-[12px] text-gray-400">{relativeTime(job.createdAt)}</span>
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

const COLUMNS = [
  { label: 'Role', className: '' },
  { label: 'Location', className: 'hidden md:table-cell' },
  { label: 'Type', className: 'hidden lg:table-cell' },
  { label: 'Status', className: '' },
  { label: 'Applicants', className: 'hidden lg:table-cell' },
  { label: 'Salary', className: 'hidden xl:table-cell' },
  { label: 'Posted', className: 'hidden xl:table-cell' },
  { label: '', className: '' },
];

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
