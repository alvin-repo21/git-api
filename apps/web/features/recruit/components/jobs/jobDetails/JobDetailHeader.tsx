'use client';

import {
  Avatar,
  AvatarFallback,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Separator,
  StatusBadge,
} from '@payezy/ui';
import {
  ArrowLeft,
  Clock,
  Eye,
  Globe,
  Loader2,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  Share2,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { differenceInDays } from 'date-fns';
import { ConfirmDialog } from '@/features/recruit/components/jobs/ConfirmDialog';
import { ReopenJobModal } from '@/features/recruit/components/jobs/ReopenJobModal';

import { useJob } from '@/features/recruit/hooks/useJob';
import { useJobActions } from '@/features/recruit/hooks/useJobActions';
import { useJobApplicantsCount } from '@/features/recruit/hooks/useJobApplicantsCount';
import { useDepartments } from '@/features/recruit/hooks/useRefData';
import { getInitials, deptGradient } from '@/features/recruit/lib/format';
import type { SalaryPeriod } from '@payezy/contracts';
import type { JobPosting, JobStatus } from '@/features/recruit/types';
import { useState } from 'react';

interface JobDetailHeaderProps {
  jobId: string;
}

const JOB_TYPE_LABELS: Record<JobPosting['type'], string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  TEMPORARY: 'Temporary',
  INTERNSHIP: 'Internship',
};

const WORK_MODEL_CONFIG: Record<string, { label: string; bg: string; color: string }> = {
  HYBRID: { label: 'Hybrid', bg: 'rgb(239, 246, 255)', color: 'rgb(29, 78, 216)' },
  REMOTE: { label: 'Remote', bg: 'rgb(240, 253, 244)', color: 'rgb(21, 128, 61)' },
  ON_SITE: { label: 'Onsite', bg: 'rgb(255, 251, 235)', color: 'rgb(180, 83, 9)' },
};

const EXPERIENCE_LEVEL_LABELS: Record<string, string> = {
  ENTRY: 'Entry-level',
  JUNIOR: 'Junior',
  MID_LEVEL: 'Mid-level',
  SENIOR: 'Senior',
  LEAD: 'Lead',
  EXECUTIVE: 'Executive',
};

const CURRENCY_SYMBOLS: Record<JobPosting['salaryCurrency'], string> = {
  GBP: '£',
  EUR: '€',
  USD: '$',
};

const SALARY_PERIOD_LABELS: Partial<Record<SalaryPeriod, string>> = {
  ANNUAL: 'Yearly',
  MONTHLY: 'Monthly',
  DAILY: 'Daily',
  HOURLY: 'Hourly',
};

function formatSalary(job: JobPosting): string | null {
  if (!job.salaryMin && !job.salaryMax) return null;
  const sym = CURRENCY_SYMBOLS[job.salaryCurrency];
  const fmt = (n: number) =>
    n >= 1000 ? `${sym}${Math.round(n / 1000)}K` : `${sym}${n.toLocaleString()}`;
  if (job.salaryMin && job.salaryMax) return `${fmt(job.salaryMin)} – ${fmt(job.salaryMax)}`;
  if (job.salaryMin) return `From ${fmt(job.salaryMin)}`;
  return `Up to ${fmt(job.salaryMax!)}`;
}

export function JobDetailHeaderContent({
  job,
  applicantCount,
}: {
  job: JobPosting;
  applicantCount: number;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [showReopen, setShowReopen] = useState(false);
  const router = useRouter();
  const { pause, resume, duplicate, close, remove, reopen } = useJobActions();
  const isPending = pause.isPending || resume.isPending;

  const { data: departments = [] } = useDepartments();
  const deptName = departments.find((d) => d.id === job.departmentId)?.name;

  const salary = formatSalary(job);
  const daysOpen = job.createdAt ? differenceInDays(new Date(), new Date(job.createdAt)) : 0;
  const [g1, g2] = deptGradient(deptName || job.title);

  const nextStatus: JobStatus | null =
    job.status === 'ACTIVE' ? 'PAUSED' : job.status === 'PAUSED' ? 'ACTIVE' : null;

  type MetaItem =
    | { type: 'text'; value: string }
    | { type: 'badge'; value: string; color: string; bg: string };

  const metaItems: MetaItem[] = [
    job.department ? { type: 'text', value: job.department } : null,
    job.location ? { type: 'text', value: job.location } : null,
    job.workModel
      ? {
          type: 'badge' as const,
          value: WORK_MODEL_CONFIG[job.workModel]?.label ?? job.workModel,
          color: WORK_MODEL_CONFIG[job.workModel]?.color ?? '#6b7280',
          bg: WORK_MODEL_CONFIG[job.workModel]?.bg ?? '#f3f4f6',
        }
      : null,
    job.type ? { type: 'text', value: JOB_TYPE_LABELS[job.type] } : null,
    job.experienceLevel
      ? { type: 'text', value: EXPERIENCE_LEVEL_LABELS[job.experienceLevel] ?? job.experienceLevel }
      : null,
    salary ? { type: 'text', value: salary } : null,
    job.salaryPeriod ? { type: 'text', value: SALARY_PERIOD_LABELS[job.salaryPeriod] ?? job.salaryPeriod } : null,
  ].filter(Boolean) as MetaItem[];

  return (
    <>
    <ConfirmDialog
      open={confirmDelete}
      title="Delete this job?"
      description="This cannot be undone."
      confirmLabel="Delete"
      variant="danger"
      isPending={remove.isPending}
      onConfirm={() => remove.mutate(job.id, {
        onSuccess: () => { setConfirmDelete(false); router.push('/recruit/jobs'); },
        onError: () => setConfirmDelete(false),
      })}
      onCancel={() => setConfirmDelete(false)}
    />
    <ConfirmDialog
      open={confirmClose}
      title="Close this job?"
      description="Applicants will no longer be able to apply."
      confirmLabel="Close Job"
      variant="warning"
      isPending={close.isPending}
      onConfirm={() => close.mutate(job.id, {
        onSuccess: () => setConfirmClose(false),
        onError: () => setConfirmClose(false),
      })}
      onCancel={() => setConfirmClose(false)}
    />
    <ReopenJobModal
      open={showReopen}
      job={job}
      isPending={reopen.isPending}
      onConfirm={(headcount) =>
        reopen.mutate(
          { jobId: job.id, headcount },
          {
            onSuccess: () => setShowReopen(false),
            onError: () => setShowReopen(false),
          },
        )
      }
      onClose={() => setShowReopen(false)}
    />
    <div className="bg-white px-6 py-5 shadow-card rounded-modal">
      {/* Back nav */}
      <div className="mb-4">
        <Link
          href="/recruit/jobs"
          className="inline-flex items-center gap-1.5 text-sm text-[#9ca3af] hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          All Jobs
        </Link>
      </div>

      {/* Main row */}
      <div className="flex items-start justify-between gap-4">
        {/* Left — avatar + info */}
        <div className="flex items-start gap-4">
          <Avatar className="h-14 w-14 rounded-2xl shadow-md">
            <AvatarFallback
              className="rounded-2xl bg-transparent text-lg font-extrabold text-white"
              style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}
            >
              {getInitials(job.title)}
            </AvatarFallback>
          </Avatar>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-foreground">{job.title}</h1>
              <StatusBadge status={job.status} />
            </div>

            <div className="flex flex-wrap items-center text-sm text-[#6b7280]">
              {metaItems.map((item, i) => (
                <span key={`${item.type}-${item.value}`} className="flex items-center">
                  {i > 0 && <span className="mx-2 text-[#d1d5db] select-none">·</span>}
                  {item.type === 'badge' ? (
                    <span
                      className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold"
                      style={{ backgroundColor: item.bg, color: item.color }}
                    >
                      {item.value}
                    </span>
                  ) : (
                    <span>{item.value}</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right — actions */}
        <div className="flex shrink-0 items-stretch gap-2">
          {job.status !== 'CLOSED' && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/recruit/jobs/${job.id}/edit`}>
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Link>
            </Button>
          )}
          {job.status === 'CLOSED' && (
            <Button
              size="sm"
              disabled={reopen.isPending}
              onClick={() => setShowReopen(true)}
              className="bg-[#6366F1] text-white hover:bg-[#4F46E5]"
            >
              {reopen.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Reopen Job
            </Button>
          )}

          {nextStatus && (
            <Button
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={() =>
                nextStatus === 'PAUSED' ? pause.mutate(job.id) : resume.mutate(job.id)
              }
              className={
                nextStatus === 'PAUSED'
                  ? 'border-warning text-[#d97706] hover:bg-amber-50'
                  : 'bg-primary-hover text-white border-primary-hover hover:bg-[#4338ca]'
              }
            >
              {isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : nextStatus === 'PAUSED' ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Resume
                </>
              )}
            </Button>
          )}

          <Button variant="outline" size="sm" aria-label="Share" className="w-8 px-0">
            <Share2 className="h-4 w-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" aria-label="More options" className="w-8 px-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => duplicate.mutate(job.id, {
                  onSuccess: (newJob) => router.push(`/recruit/jobs/${newJob.id}/edit`),
                })}
              >
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setConfirmClose(true)}
                disabled={job.status === 'CLOSED' || job.status === 'ARCHIVED'}
              >
                Close Job
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setConfirmDelete(true)}
                disabled={job.status !== 'DRAFT' && job.status !== 'ARCHIVED'}
              >
                Delete Job
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Separator className="mt-5 bg-[rgb(243,244,246)]" />

      {/* Stats row */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-lg bg-[rgb(249,250,251)] px-3 py-1.5 text-sm text-[#6b7280]">
          <Users className="h-4 w-4" />
          <strong className="text-base font-extrabold text-[#111827]">{applicantCount}</strong>
          Applicants
        </span>
        <span className="inline-flex items-center gap-2 rounded-lg bg-[rgb(249,250,251)] px-3 py-1.5 text-sm text-[#6b7280]">
          <Eye className="h-4 w-4" />
          <strong className="text-base font-extrabold text-[#111827]">{job.viewCount ?? 0}</strong>
          Views
        </span>

        <span className="inline-flex items-center gap-2 rounded-lg bg-[rgb(249,250,251)] px-3 py-1.5 text-sm text-[#6b7280]">
          <Globe className="h-4 w-4" />
          <strong className="text-base font-extrabold text-[#111827]">
            {job.boardsCount ?? 0}
          </strong>
          Boards
        </span>
        <span className="inline-flex items-center gap-2 rounded-lg bg-[rgb(249,250,251)] px-3 py-1.5 text-sm text-[#6b7280]">
          <Clock className="h-4 w-4" />
          <strong className="text-base font-extrabold text-[#111827]">{daysOpen}</strong>
          Days Open
        </span>
      </div>
    </div>
    </>
  );
}

export function JobDetailHeader({ jobId }: JobDetailHeaderProps) {
  const { data: job, isLoading, isError } = useJob(jobId);
  const { data: applicantCount = 0 } = useJobApplicantsCount(jobId);
  if (isLoading) {
    return <div className="h-40 animate-pulse rounded-modal bg-white shadow-card" />;
  }

  if (isError || !job) {
    return (
      <div className="flex h-40 items-center justify-center rounded-modal bg-white shadow-card">
        <span className="text-sm text-danger">Failed to load job details.</span>
      </div>
    );
  }

  return <JobDetailHeaderContent job={job} applicantCount={applicantCount} />;
}
