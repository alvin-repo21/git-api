'use client';

import { MapPin } from 'lucide-react';
import { formatDistanceToNow, parseISO, isValid } from 'date-fns';
import { useRouter } from 'next/navigation';

import type { ApplicantListItem } from '../../api/applicants';

import Pagination from '../jobs/Pagination';

// ── Avatar color generation (deterministic from name) ───────────────────────

const AVATAR_GRADIENTS: [string, string][] = [
  ['#818CF8', '#60A5FA'],
  ['#F472B6', '#F87171'],
  ['#34D399', '#06B6D4'],
  ['#FBBF24', '#A78BFA'],
  ['#FB923C', '#F87171'],
  ['#4ADE80', '#22D3EE'],
];

function nameToGradient(name: string): [string, string] {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length] ?? ['#818CF8', '#60A5FA'];
}

function initials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

// ── Stage badge styles ──────────────────────────────────────────────────────

const STAGE_STYLE: Record<string, { color: string; label: string }> = {
  APPLIED: { color: '#3B82F6', label: 'New' },
  SCREENING: { color: '#F59E0B', label: 'Screening' },
  ASSESSMENT: { color: '#8B5CF6', label: 'Assessment' },
  PANEL_INTERVIEW: { color: '#6366F1', label: 'Panel Interview' },
  STAKEHOLDER_REVIEW: { color: '#8B5CF6', label: 'Stakeholder Review' },
  REFERENCE_CHECK: { color: '#EC4899', label: 'Reference Check' },
  OFFER: { color: '#0EA5E9', label: 'Offer' },
  HIRED: { color: '#10B981', label: 'Hired' },
  REJECTED: { color: '#EF4444', label: 'Rejected' },
};

// ── Props ───────────────────────────────────────────────────────────────────

const SORT_OPTIONS = [
  { value: 'newest', label: 'Creation date: Newest first' },
  { value: 'oldest', label: 'Creation date: Oldest first' },
  { value: 'name_asc', label: 'Name: A → Z' },
  { value: 'name_desc', label: 'Name: Z → A' },
];

interface ApplicantsListViewProps {
  applicants: ApplicantListItem[];
  total: number;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  limit: number;
  sort: string;
  onSortChange: (value: string) => void;
}

// ── Component ───────────────────────────────────────────────────────────────

export default function ApplicantsListView({
  applicants,
  total,
  page,
  totalPages,
  onPageChange,
  limit,
  sort,
  onSortChange,
}: ApplicantsListViewProps) {
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div
      className="bg-white rounded-2xl shadow-card overflow-hidden"
      style={{ border: '1px solid #F3F4F6' }}
    >
      {/* Results header */}
      <div
        className="flex items-center justify-between px-6 py-3"
        style={{ borderBottom: '1px solid #F3F4F6' }}
      >
        <div className="flex items-center gap-3">
          <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary" />
          <span className="text-[13px] font-semibold text-gray-500 tracking-wide uppercase">
            {total} {total === 1 ? 'Candidate' : 'Candidates'}
          </span>
        </div>
        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          className="text-[13px] text-gray-500 bg-transparent border-none cursor-pointer focus:outline-none"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-2 px-6 py-2" style={{ borderBottom: '1px solid #F3F4F6' }}>
        <span className="text-[11px] font-semibold text-gray-400 tracking-wider uppercase pl-10">
          Candidate Information
        </span>
        <span className="text-[11px] font-semibold text-gray-400 tracking-wider uppercase">
          Job Status
        </span>
      </div>

      {/* Rows */}
      {applicants.length === 0 ? (
        <div className="flex items-center justify-center py-16 text-[14px] text-gray-400">
          No applicants found
        </div>
      ) : (
        applicants.map((a) => <ApplicantRow key={a.applicationId} applicant={a} />)
      )}

      {/* Pagination footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6">
          <span className="text-[13px] text-gray-400">
            Showing {start}-{end} of {total}
          </span>
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={onPageChange} />
        </div>
      )}
    </div>
  );
}

// ── Row component ───────────────────────────────────────────────────────────

function ApplicantRow({ applicant }: { applicant: ApplicantListItem }) {
  const router = useRouter();
  const fullName = `${applicant.firstName} ${applicant.lastName}`;
  const [g1, g2] = nameToGradient(fullName);
  const stageKey = applicant.stage ?? '';
  const stage = STAGE_STYLE[stageKey] ?? { color: '#6B7280', label: stageKey };

  const relTime = (() => {
    if (!applicant.appliedAt) return '';
    const d = parseISO(applicant.appliedAt);
    if (!isValid(d)) return '';
    return formatDistanceToNow(d, { addSuffix: true });
  })();

  return (
    <div
      className="grid grid-cols-2 px-6 py-4 items-start hover:bg-gray-50/50 transition-colors cursor-pointer"
      style={{ borderBottom: '1px solid #F9FAFB' }}
      onClick={() => router.push(`/recruit/applicants/${applicant.applicationId}`)}
    >
      {/* Left: Candidate info */}
      <div className="flex items-start gap-3">
        <input type="checkbox" className="mt-3 w-4 h-4 rounded border-gray-300 text-primary" />
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-[13px] font-bold shrink-0"
          style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}
        >
          {initials(applicant.firstName, applicant.lastName)}
        </div>
        <div className="min-w-0">
          <p className="text-[14px] font-semibold text-foreground leading-tight">{fullName}</p>
          {applicant.title && (
            <p className="text-[13px] text-foreground-muted mt-0.5">{applicant.title}</p>
          )}
          {applicant.education && (
            <p className="text-[12px] text-gray-400 mt-0.5">{applicant.education}</p>
          )}
          {applicant.location && (
            <p className="text-[12px] text-gray-400 mt-0.5 flex items-center gap-1">
              <MapPin size={11} />
              {applicant.location}
            </p>
          )}
          {applicant.tags.length > 0 && (
            <div className="flex items-center gap-1 mt-1.5 flex-wrap">
              {applicant.tags.map((tag: (typeof applicant.tags)[number]) => (
                <span
                  key={tag.id}
                  className="text-[11px] font-medium px-2 py-0.5 rounded-md"
                  style={{
                    background: tag.color ? `${tag.color}18` : '#EEF2FF',
                    color: tag.color ?? '#6366F1',
                  }}
                >
                  #{tag.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Job status */}
      <div className="min-w-0">
        <p className="text-[14px] font-semibold text-foreground leading-tight">
          {applicant.jobTitle}
        </p>
        {applicant.location && (
          <p className="text-[13px] text-foreground-muted mt-0.5">{applicant.location}</p>
        )}
        <p className="text-[13px] font-semibold mt-1" style={{ color: stage.color }}>
          At {stage.label} stage
        </p>
        <p className="text-[12px] text-gray-400 mt-0.5">
          {applicant.source ? `via ${applicant.source}` : ''}
          {applicant.source && relTime ? ' · ' : ''}
          {relTime}
        </p>
      </div>
    </div>
  );
}
