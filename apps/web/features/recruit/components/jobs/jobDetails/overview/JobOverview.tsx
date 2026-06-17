'use client';

import { useJob } from '@/features/recruit/hooks/useJob';
import { useDateTimeFormat } from '@/features/recruit/hooks/useDateTimeFormat';
import { Avatar, AvatarFallback, Badge, Card, CardContent, CardHeader } from '@payezy/ui';
import type { HiringTeamRole, JobPosting } from '@/features/recruit/types';
import { getInitials } from '@/features/recruit/lib/format';

import { isLinkedInUrn, PostedToLinkedInBadge } from './PostedToLinkedInBadge';

const HIRING_TEAM_ROLE_LABELS: Record<HiringTeamRole, string> = {
  HIRING_MANAGER: 'Hiring Manager',
  RECRUITER: 'Recruiter',
  INTERVIEWER: 'Interviewer',
  OBSERVER: 'Observer',
};

const AVATAR_BG_PALETTE = ['#14b8a6', '#6366f1', '#f97316', '#8b5cf6', '#ec4899'] as const;

function avatarBg(userId: string): string {
  let h = 0;
  for (let i = 0; i < userId.length; i++) h = (h * 31 + userId.charCodeAt(i)) >>> 0;
  return AVATAR_BG_PALETTE[h % AVATAR_BG_PALETTE.length] ?? '#14b8a6';
}

const JOB_TYPE_LABELS: Record<JobPosting['type'], string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  TEMPORARY: 'Temporary',
  INTERNSHIP: 'Internship',
};

// Renders HTML from the API (rich-text editor output) with proper formatting.
// Preserves bold, italic, headings, lists etc. — never shows raw tags.
function RichTextContent({ html, className = '' }: { html: string; className?: string }) {
  return (
    <div
      className={`rich-text ${className}`}
      style={{ fontSize: '14px', lineHeight: '1.75', color: '#374151' }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

// Teal section label style used throughout
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-3 text-[11px] font-black uppercase tracking-widest text-[#9ca3af]">
      {children}
    </p>
  );
}

// ── Hiring Progress Card ──────────────────────────────────────────────────────

type HiringState = 'empty' | 'in-progress' | 'nearly-full' | 'filled' | 'over';

const STATE_COLORS: Record<HiringState, string> = {
  empty:           '#9ca3af',
  'in-progress':   '#3b82f6',
  'nearly-full':   '#f59e0b',
  filled:          '#10b981',
  over:            '#ef4444',
};

function getHiringState(hiredCount: number, headcount: number, pct: number): HiringState {
  if (headcount === 0 || pct === 0) return 'empty';
  if (hiredCount > headcount)       return 'over';
  if (hiredCount >= headcount)      return 'filled';
  if (pct >= 80)                    return 'nearly-full';
  return 'in-progress';
}

function HiringProgressCard({ headcount, hiredCount }: { headcount: number; hiredCount: number }) {
  const pct      = headcount > 0 ? Math.round((hiredCount / headcount) * 100) : 0;
  const barWidth = Math.min(pct, 100);
  const state    = getHiringState(hiredCount, headcount, pct);
  const color    = STATE_COLORS[state];
  const remaining = Math.max(headcount - hiredCount, 0);
  const overBy    = hiredCount - headcount;

  const stateLabel =
    state === 'filled'  ? '✓ All Filled'
    : state === 'over'  ? `+${overBy} Over Target`
    : state === 'empty' ? 'No hires yet'
    : `${remaining} Remaining`;

  return (
    <Card className="rounded-xl border-subtle shadow-none gap-0 p-2">
      <CardHeader className="px-4 pb-0 pt-4">
        <p className="text-[11px] font-black uppercase tracking-widest text-[#9ca3af]">
          Hiring Progress
        </p>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-3 space-y-3">
        {/* Ratio + percentage */}
        <div className="flex items-center justify-between">
          <span className="text-[15px] font-extrabold text-[#111827]">
            {hiredCount} / {headcount}
          </span>
          <span className="text-[13px] font-bold" style={{ color }}>
            {pct}%
          </span>
        </div>

        {/* Progress bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-subtle">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${barWidth}%`, background: color }}
          />
        </div>

        {/* State label */}
        <p className="text-[12px] font-semibold" style={{ color }}>
          {stateLabel}
        </p>

        {/* Mini stat cards */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-subtle bg-white px-3 py-2.5">
            <p className="text-[10px] text-[#9ca3af]">Hired count</p>
            <p className="mt-0.5 text-[20px] font-extrabold leading-none text-[#111827]">
              {hiredCount}
            </p>
          </div>
          <div className="rounded-lg border border-subtle bg-white px-3 py-2.5">
            <p className="text-[10px] text-[#9ca3af]">Headcount</p>
            <p className="mt-0.5 text-[20px] font-extrabold leading-none text-[#111827]">
              {headcount}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Right panel: simple label + value row
function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-0">
      <span className="text-[12px] text-[#9ca3af]">{label}</span>
      <span className="text-[12px] font-semibold text-[#111827]">{value}</span>
    </div>
  );
}

function JobOverviewContent({ job }: { job: JobPosting }) {
  const { formatDate } = useDateTimeFormat();
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 p-6">
      {/* ── Left — description + requirements ──────────────────────── */}
      <div className="lg:col-span-2 space-y-8">
        {/* Description */}
        <div>
          <SectionLabel>Description</SectionLabel>
          {job.description ? (
            <RichTextContent html={job.description} />
          ) : (
            <p className="text-sm text-[#9ca3af]">No description provided.</p>
          )}
        </div>

        {/* Requirements */}
        {job.requirements && (
          <div>
            <SectionLabel>Requirements</SectionLabel>
            <RichTextContent html={job.requirements} />
          </div>
        )}
      </div>

      {/* ── Right — hiring progress + job details + hiring team + published on ─ */}
      <div className="space-y-7">
        {/* HIRING PROGRESS */}
        <HiringProgressCard
          headcount={job.headcount ?? job.vacancies ?? 1}
          hiredCount={job.hiredCount ?? 0}
        />

        {/* JOB DETAILS */}
        <Card className="rounded-xl border-subtle bg-[#f8f9fb] shadow-none gap-0 p-2">
          <CardHeader className="px-4 pb-0 pt-4">
            <p className="text-[11px] font-black uppercase tracking-widest text-[#9ca3af]">
              Job Details
            </p>
          </CardHeader>
          <CardContent className="space-y-1.5 px-4 pb-4 pt-3">
            <DetailRow label="Type" value={JOB_TYPE_LABELS[job.type] ?? job.type} />
            {job.experienceLevel && (
              <DetailRow
                label="Level"
                value={job.experienceLevel.charAt(0) + job.experienceLevel.slice(1).toLowerCase()}
              />
            )}
            {job.workModel && (
              <DetailRow
                label="Model"
                value={
                  job.workModel === 'ON_SITE'
                    ? 'On-site'
                    : job.workModel.charAt(0) + job.workModel.slice(1).toLowerCase()
                }
              />
            )}
            <DetailRow label="Headcount" value={String(job.headcount ?? job.vacancies ?? 1)} />
            {job.closingDate && (
              <DetailRow label="Closing" value={formatDate(job.closingDate)} />
            )}
          </CardContent>
        </Card>

        {/* HIRING TEAM */}
        <Card className="rounded-xl border-subtle shadow-none gap-0 p-2">
          <CardHeader className="px-4 pb-0 pt-4">
            <p className="text-[11px] font-black uppercase tracking-widest text-[#9ca3af]">
              Hiring Team
            </p>
          </CardHeader>
          <CardContent className="space-y-3 px-4 pb-4 pt-3">
            {(job.hiringTeam ?? []).length === 0 ? (
              <p className="text-[12px] text-[#9ca3af]">No hiring team assigned.</p>
            ) : (
              (job.hiringTeam ?? []).map((member) => (
                <div key={`${member.userId}-${member.role}`} className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback
                      className="text-[11px] font-bold text-white"
                      style={{ backgroundColor: avatarBg(member.userId) }}
                    >
                      {getInitials(member.fullName) || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-[13px] font-bold text-[#111827]">
                      {member.fullName ?? 'Unknown'}
                    </p>
                    <p className="text-[11px] text-[#9ca3af]">
                      {HIRING_TEAM_ROLE_LABELS[member.role]}
                    </p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* PUBLISHED ON */}
        <Card className="rounded-xl border-subtle shadow-none gap-0 p-2">
          <CardHeader className="px-4 pb-0 pt-4">
            <p className="text-[11px] font-black uppercase tracking-widest text-[#9ca3af]">
              Published On
            </p>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 px-4 pb-4 pt-3">
            {(job.publishedOn ?? []).length > 0 ? (
              (job.publishedOn ?? []).map((entry) =>
                // PE-264 — LinkedIn URNs render as a clickable "Posted to LinkedIn"
                // badge linking to the live share; other entries are plain board labels.
                isLinkedInUrn(entry) ? (
                  <PostedToLinkedInBadge key={entry} urn={entry} />
                ) : (
                  <Badge
                    key={entry}
                    className="rounded-full bg-[#eff6ff] px-3 py-1 text-[12px] font-medium text-primary hover:bg-[#eff6ff]"
                  >
                    {entry}
                  </Badge>
                ),
              )
            ) : (
              <p className="text-[12px] text-[#9ca3af]">Not published yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function JobOverview({ jobId }: { jobId: string }) {
  const { data: job, isLoading, isError } = useJob(jobId);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 p-6">
        <div className="lg:col-span-2 space-y-3">
          <div className="h-3 w-24 animate-pulse rounded bg-subtle" />
          <div className="h-3 w-full animate-pulse rounded bg-subtle" />
          <div className="h-3 w-4/5 animate-pulse rounded bg-subtle" />
          <div className="h-3 w-3/5 animate-pulse rounded bg-subtle" />
        </div>
        <div className="space-y-3">
          <div className="h-3 w-20 animate-pulse rounded bg-subtle" />
          <div className="h-36 animate-pulse rounded-xl bg-subtle" />
        </div>
      </div>
    );
  }

  if (isError || !job) {
    return <p className="text-sm text-danger">Failed to load job details.</p>;
  }

  return <JobOverviewContent job={job} />;
}
