'use client';

import { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDateTimeFormat } from '@/features/recruit/hooks/useDateTimeFormat';
import {
  type LucideIcon,
  Search,
  Phone,
  Video,
  UserRound,
  Code2,
  Users,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Clock,
  AlertCircle,
  MoreHorizontal,
} from 'lucide-react';
import {
  Button,
  Input,
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@payezy/ui';
import type { InterviewScheduleResponse } from '@payezy/contracts';
import { fetchInterviewsPage } from '../../../../api/interviews';
import PaginatedFooter from '../../../shared/PaginatedFooter';
import { fetchJobs } from '../../../../api/jobs';
import { useAuthStore } from '../../../../stores/authStore';
import { useCompleteInterview } from '../../../../hooks/useCompleteInterview';
import ConfirmDialog from '../../../settings/settingsDetails/Team/ConfirmDialog';
import { InterviewDetailPanel } from './InterviewDetailPanel';
import ScorecardPanel from '../PendingFeedback/ScorecardPanel';

// PE-206: Calendar entries (TASK / REMINDER) cannot be marked completed.
const NON_INTERVIEW_TYPES: ReadonlySet<string> = new Set(['TASK', 'REMINDER']);

// ── Config maps ───────────────────────────────────────────────────────────────

type Conf = { bg: string; color: string; label: string; Icon: LucideIcon };

const TYPE_CONFIG: Record<string, Conf> = {
  PHONE: { bg: '#FEF9C3', color: '#854D0E', label: 'Phone', Icon: Phone },
  VIDEO: { bg: '#DBEAFE', color: '#1D4ED8', label: 'Video', Icon: Video },
  IN_PERSON: { bg: '#DCFCE7', color: '#166534', label: 'In Person', Icon: UserRound },
  TECHNICAL: { bg: '#EDE9FE', color: '#5B21B6', label: 'Technical', Icon: Code2 },
  PANEL: { bg: '#FCE7F3', color: '#9D174D', label: 'Panel', Icon: Users },
};

const STATUS_CONFIG: Record<string, Conf> = {
  SCHEDULED: { bg: '#EFF6FF', color: '#3B82F6', label: 'Scheduled', Icon: Clock },
  COMPLETED: { bg: '#F3F4F6', color: '#374151', label: 'Completed', Icon: CheckCircle2 },
  CANCELLED: { bg: '#FEF2F2', color: '#DC2626', label: 'Cancelled', Icon: XCircle },
  NO_SHOW: { bg: '#F9FAFB', color: '#6B7280', label: 'No Show', Icon: MinusCircle },
};

const AVATAR_COLORS = [
  '#6366F1',
  '#8B5CF6',
  '#EC4899',
  '#F59E0B',
  '#10B981',
  '#3B82F6',
  '#14B8A6',
  '#F97316',
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function getAvatarColor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length] ?? '#6366F1';
}

// ── Date range helper ─────────────────────────────────────────────────────────

function dateRangeFor(filter: string): { scheduledFrom?: string; scheduledTo?: string } {
  const now = new Date();
  if (filter === 'today') {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    return { scheduledFrom: start.toISOString(), scheduledTo: end.toISOString() };
  }
  if (filter === 'week') {
    const start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const end = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return { scheduledFrom: start.toISOString(), scheduledTo: end.toISOString() };
  }
  if (filter === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    return { scheduledFrom: start.toISOString(), scheduledTo: end.toISOString() };
  }
  return {};
}

// ── Main component ────────────────────────────────────────────────────────────

export default function InterviewsAllInterviews() {
  const tenantId = useAuthStore((s) => s.activeTenantId);

  const [selectedInterview, setSelectedInterview] = useState<InterviewScheduleResponse | null>(
    null,
  );
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [jobFilter, setJobFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [page, setPage] = useState(1);

  const PAGE_SIZE = 10;

  useEffect(() => {
    if (search.length < 2) {
      setDebouncedSearch('');
      return;
    }
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const apiParams = useMemo(
    () => ({
      ...(debouncedSearch.length >= 2 && { search: debouncedSearch }),
      ...(jobFilter !== 'all' && { jobPostingId: jobFilter }),
      ...(statusFilter !== 'all' && { status: statusFilter }),
      ...(typeFilter !== 'all' && { interviewType: typeFilter }),
      ...dateRangeFor(dateFilter),
    }),
    [debouncedSearch, jobFilter, statusFilter, typeFilter, dateFilter],
  );

  const { data, isLoading, isError } = useQuery({
    queryKey: ['all-interviews', tenantId, apiParams, page],
    queryFn: () =>
      fetchInterviewsPage(tenantId!, { ...apiParams, page, limit: PAGE_SIZE } as Parameters<
        typeof fetchInterviewsPage
      >[1]),
    enabled: !!tenantId,
    staleTime: 30_000,
  });

  const { data: jobsData } = useQuery({
    queryKey: ['jobs-list-filter', tenantId],
    // TODO: switch to a searchable dropdown once a tenant may have more than 100 jobs
    queryFn: () => fetchJobs(tenantId!, { limit: 100 }),
    enabled: !!tenantId,
    staleTime: 30_000,
  });

  const jobOptions = jobsData?.data ?? [];
  const allItems: InterviewScheduleResponse[] = data?.data ?? [];
  const total = data?.meta.total ?? 0;
  const totalPages = data?.meta.totalPages ?? 1;

  const hasActiveFilter =
    search !== '' ||
    jobFilter !== 'all' ||
    statusFilter !== 'all' ||
    typeFilter !== 'all' ||
    dateFilter !== 'all';

  function clearFilters() {
    setSearch('');
    setJobFilter('all');
    setStatusFilter('all');
    setTypeFilter('all');
    setDateFilter('all');
    setPage(1);
  }

  return (
    <div className="">
      {/* ── Table + Toolbar ──────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl shadow-card overflow-hidden border-gray-100 gap-0 py-0">
        {/* Toolbar */}
        <div className="flex flex-wrap px-5 py-3 border-b border-gray-100 items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-semibold text-gray-500 tracking-wide uppercase whitespace-nowrap">
              {total} {total === 1 ? 'Interview' : 'Interviews'}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
              <Input
                placeholder="Search interviews (min. 2 chars)"
                className="pl-9 h-9 text-sm w-82 rounded-xl"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <Select
              value={jobFilter}
              onValueChange={(v) => {
                setJobFilter(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 text-sm w-36 rounded-xl">
                <SelectValue placeholder="All Jobs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Jobs</SelectItem>
                {jobOptions.map((job) => (
                  <SelectItem key={job.id} value={job.id}>
                    {job.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 text-sm w-33 rounded-xl">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="SCHEDULED">Scheduled</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
                <SelectItem value="NO_SHOW">No Show</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={typeFilter}
              onValueChange={(v) => {
                setTypeFilter(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 text-sm w-30 rounded-xl">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="PHONE">Phone</SelectItem>
                <SelectItem value="VIDEO">Video</SelectItem>
                <SelectItem value="IN_PERSON">In Person</SelectItem>
                <SelectItem value="TECHNICAL">Technical</SelectItem>
                <SelectItem value="PANEL">Panel</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={dateFilter}
              onValueChange={(v) => {
                setDateFilter(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 text-sm w-30 rounded-xl">
                <SelectValue placeholder="Any Date" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any Date</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full table-fixed text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-600">
                  Applicants
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-600">
                  Job
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-600">
                  Date/Time
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-600">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-600 w-35">
                  Round
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-600">
                  Interviewer
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-600">
                  Status
                </th>
                <th className="w-25" />
              </tr>
            </thead>
            <tbody>
              {isLoading && <SkeletonRows />}

              {!isLoading && isError && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-red-500">
                    Failed to load interviews. Please try again.
                  </td>
                </tr>
              )}

              {!isLoading && !isError && allItems.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Search size={28} className="text-gray-300" />
                      <p className="text-sm font-medium text-gray-500">No interviews found</p>
                      <p className="text-xs text-gray-400">Try adjusting your filters</p>
                      {hasActiveFilter && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={clearFilters}
                          className="mt-1 text-indigo-600 hover:text-indigo-700"
                        >
                          Clear filters
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading &&
                !isError &&
                allItems.map((item, idx) => (
                  <InterviewRow key={item.id ?? idx} item={item} onSelect={setSelectedInterview} />
                ))}
            </tbody>
          </table>
        </div>
        <PaginatedFooter
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          totalPages={totalPages}
          onPageChange={setPage}
          itemLabel="interviews"
          style={{ borderTop: '1px solid #F3F4F6' }}
        />
      </div>

      <InterviewDetailPanel
        interview={selectedInterview}
        onClose={() => setSelectedInterview(null)}
      />
    </div>
  );
}

// ── InterviewRow ──────────────────────────────────────────────────────────────

function InterviewRow({
  item,
  onSelect,
}: {
  item: InterviewScheduleResponse;
  onSelect: (item: InterviewScheduleResponse) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [completeConfirmOpen, setCompleteConfirmOpen] = useState(false);
  const [scorecardOpen, setScorecardOpen] = useState(false);
  const completeMutation = useCompleteInterview();
  const { formatTime, formatDate } = useDateTimeFormat();

  const scheduledDate = new Date(item.scheduledAt);
  const dateStr = formatDate(scheduledDate);
  const timeStr = formatTime(scheduledDate);

  // PE-206: only past-time SCHEDULED interviews of a real type can be marked completed.
  const canMarkCompleted =
    item.status === 'SCHEDULED' &&
    !NON_INTERVIEW_TYPES.has(item.interviewType) &&
    scheduledDate < new Date();

  const typeConf = TYPE_CONFIG[item.interviewType] ?? {
    bg: '#F9FAFB',
    color: '#6B7280',
    label: item.interviewType,
    Icon: Clock,
  };
  const statusConf = STATUS_CONFIG[item.status] ?? {
    bg: '#F9FAFB',
    color: '#6B7280',
    label: item.status,
    Icon: MinusCircle,
  };

  const avatarColor = getAvatarColor(item.id);
  const interviewerCount = item.interviewerIds?.length ?? 0;

  const r = item as Record<string, unknown>;
  const firstName = (r['candidateFirstName'] as string | undefined) ?? '';
  const lastName = (r['candidateLastName'] as string | undefined) ?? '';
  const middleName = (r['candidateMiddleName'] as string | null | undefined) ?? null;
  const candidateName = firstName || lastName ? [firstName, middleName, lastName].filter(Boolean).join(' ') : '—';
  const initials =
    firstName || lastName ? `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase() : '?';
  const jobTitle = (r['jobTitle'] as string | undefined) ?? '—';
  const interviewerNames = (r['interviewerNames'] as string[] | undefined) ?? [];
  const hasScorecard = !!item.feedback || r['scorecard'] != null || r['scorecardId'] != null;

  const scorecardInterview = {
    id: item.id,
    title: (r['title'] as string | undefined) ?? typeConf.label,
    interview_type: item.interviewType,
    scheduled_at: item.scheduledAt,
    applicants: firstName || lastName
      ? { first_name: firstName, middle_name: middleName ?? undefined, last_name: lastName }
      : null,
  };

  const TypeIcon = typeConf.Icon;

  return (
    <tr
      className="border-t border-gray-100 cursor-pointer transition-all"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onSelect(item)}
      style={{
        background: hovered ? '#FAFAFA' : 'white',
        borderLeft: hovered ? '3px solid #BFDBFE' : '3px solid transparent',
        boxShadow: hovered ? '0 4px 20px rgba(0,0,0,0.08)' : 'none',
      }}
    >
      {/* CANDIDATE */}
      <td className="px-4 py-3.5 align-middle">
        <div className="flex items-center gap-2.5">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-white text-[12px] font-black shrink-0"
            style={{ background: avatarColor }}
          >
            {initials}
          </div>
          <span className="text-[14px] font-semibold text-foreground leading-tight truncate">
            {candidateName}
          </span>
        </div>
      </td>

      {/* JOB */}
      <td className="px-4 py-3.5 align-middle">
        <span className="text-[14px] font-medium text-gray-700 leading-tight truncate">
          {jobTitle}
        </span>
      </td>
      {/* DATE/TIME */}
      <td className="px-4 py-3.5 align-middle">
        <div className="text-[14px] font-medium text-gray-700 leading-tight truncate">
          {dateStr}
        </div>
        <div className="text-[13px] text-foreground-muted mt-0.5 truncate">{timeStr}</div>
      </td>
      {/* TYPE */}
      <td className="px-4 py-3.5 align-middle">
        <span
          className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold"
          style={{ background: typeConf.bg, color: typeConf.color }}
        >
          <TypeIcon size={11} />
          {typeConf.label}
        </span>
      </td>

      {/* ROUND */}
      <td className="px-4 py-3.5 align-middle">
        <span className="text-[14px] font-medium text-gray-700 leading-tight truncate">
          {item.round}
        </span>
      </td>

      {/* INTERVIEWER */}
      <td className="px-4 py-3.5 align-middle">
        {interviewerNames.length > 0 ? (
          <div className="flex items-center gap-1.5">
            <span className="text-[14px] font-medium text-gray-700 leading-tight truncate">
              {interviewerNames[0]}
            </span>
            {interviewerNames.length > 1 && (
              <span
                className="text-[10px] font-bold rounded-full px-1.5 py-0.5 shrink-0"
                style={{ background: '#EEF2FF', color: '#4F46E5' }}
              >
                +{interviewerNames.length - 1}
              </span>
            )}
          </div>
        ) : (
          <span className="text-[14px] font-medium text-gray-700 leading-tight truncate">
            {interviewerCount === 0
              ? '—'
              : `${interviewerCount} interviewer${interviewerCount > 1 ? 's' : ''}`}
          </span>
        )}
      </td>

      {/* STATUS */}
      <td className="px-4 py-3.5 align-middle">
        <div className="inline-flex items-center gap-1.5">
          <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
            style={{ background: statusConf.bg, color: statusConf.color }}
          >
            {statusConf.label}
          </span>
          {item.status === 'COMPLETED' &&
            (hasScorecard ? (
              <CheckCircle2 size={14} style={{ color: '#22C55E' }} />
            ) : (
              <AlertCircle size={14} style={{ color: '#F59E0B' }} />
            ))}
        </div>
      </td>

      {/* ACTIONS */}
      <td className="px-4 py-3.5 align-middle">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full">
              <MoreHorizontal size={15} className="text-gray-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                onSelect(item);
              }}
            >
              View Details
            </DropdownMenuItem>
            {canMarkCompleted && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  setCompleteConfirmOpen(true);
                }}
              >
                Mark Completed
              </DropdownMenuItem>
            )}
            {item.status === 'COMPLETED' && !hasScorecard && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  setScorecardOpen(true);
                }}
              >
                Submit Scorecard
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        <ConfirmDialog
          open={completeConfirmOpen}
          title="Mark this interview as completed?"
          description="Interviewers will be reminded to submit their scorecards."
          confirmLabel="Mark Completed"
          isPending={completeMutation.isPending}
          onConfirm={() =>
            completeMutation.mutate(item.id, {
              onSuccess: () => setCompleteConfirmOpen(false),
            })
          }
          onClose={() => setCompleteConfirmOpen(false)}
        />
        <ScorecardPanel
          open={scorecardOpen}
          onClose={() => setScorecardOpen(false)}
          interview={scorecardInterview}
          onSubmitted={() => setScorecardOpen(false)}
        />
      </td>
    </tr>
  );
}

// ── SkeletonRows ──────────────────────────────────────────────────────────────

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <tr key={i} className="border-b border-gray-50">
          <td className="px-4 py-3.5">
            <div className="animate-pulse space-y-1.5">
              <div className="h-3 w-12 rounded bg-gray-200" />
              <div className="h-2.5 w-8 rounded bg-gray-100" />
            </div>
          </td>
          <td className="px-4 py-3.5">
            <div className="animate-pulse flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-full bg-gray-200 shrink-0" />
              <div className="h-3 w-28 rounded bg-gray-200" />
            </div>
          </td>
          <td className="px-4 py-3.5">
            <div className="animate-pulse h-3 w-32 rounded bg-gray-200" />
          </td>
          <td className="px-4 py-3.5">
            <div className="animate-pulse h-5 w-20 rounded-md bg-gray-200" />
          </td>
          <td className="px-4 py-3.5">
            <div className="animate-pulse h-3 w-6 rounded bg-gray-200" />
          </td>
          <td className="px-4 py-3.5">
            <div className="animate-pulse h-3 w-20 rounded bg-gray-200" />
          </td>
          <td className="px-4 py-3.5">
            <div className="animate-pulse h-5 w-20 rounded-md bg-gray-200" />
          </td>
          <td className="pr-3 py-3.5">
            <div className="animate-pulse h-6 w-6 rounded-full bg-gray-200 ml-auto" />
          </td>
        </tr>
      ))}
    </>
  );
}
