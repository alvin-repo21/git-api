'use client';

import { useState } from 'react';
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs';
import { useRouter } from 'next/navigation';
import JobsHeader from './JobsHeader';
import JobStatsCards from './JobStatsCards';
import JobFilterBar from './JobFilterBar';
import JobListView, { type JobAction } from './JobListView';
import JobCardView from './JobCardView';
import PaginatedFooter from '../shared/PaginatedFooter';
import { ConfirmDialog } from './ConfirmDialog';
import { ReopenJobModal } from './ReopenJobModal';
import { useRecruitUIStore } from '../../stores/recruitUIStore';
import { useJobs } from '../../hooks/useJobs';
import { useJobStats } from '../../hooks/useJobStats';
import { useJobActions } from '../../hooks/useJobActions';
import { useDepartments, useLocations } from '../../hooks/useRefData';
import { useScrollableContainer } from '../../hooks/useScrollableContainer';
import type { JobPosting } from '../../types';

const PAGE_SIZE = 10;

// ─── Component ───────────────────────────────────────────────────────────────

export default function JobsPage() {
  const router = useRouter();
  const jobActions = useJobActions();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmCloseId, setConfirmCloseId] = useState<string | null>(null);
  const [reopenJobTarget, setReopenJobTarget] = useState<JobPosting | null>(null);

  const [search] = useQueryState('search', parseAsString.withDefault(''));
  const [status] = useQueryState('status', parseAsString.withDefault('ALL'));
  const [department] = useQueryState('dept', parseAsString.withDefault(''));
  const [location] = useQueryState('loc', parseAsString.withDefault(''));
  const [sort] = useQueryState('sort', parseAsString.withDefault('newest'));
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1));

  const { data, isLoading, isError } = useJobs({
    ...(search ? { search } : {}),
    ...(status && status !== 'ALL' ? { status } : {}),
    ...(department ? { departmentId: department } : {}),
    ...(location ? { location } : {}),
    ...(sort ? { sort } : {}),
    page,
    limit: PAGE_SIZE,
  });

  const { data: stats } = useJobStats();
  const { data: departments = [] } = useDepartments();
  const { data: locations = [] } = useLocations();

  const { jobsViewMode } = useRecruitUIStore();
  const { containerRef, maxHeight } = useScrollableContainer();
  const jobs = data?.data ?? [];
  const totalPages = data?.totalPages ?? 1;
  const total = data?.total ?? 0;
  function handleAction(action: JobAction, job: JobPosting) {
    switch (action) {
      case 'edit':
        router.push(`/recruit/jobs/${job.id}/edit`);
        break;
      case 'duplicate':
        jobActions.duplicate.mutate(job.id, {
          onSuccess: (newJob) => router.push(`/recruit/jobs/${newJob.id}/edit`),
        });
        break;
      case 'pause':
        jobActions.pause.mutate(job.id);
        break;
      case 'resume':
        jobActions.resume.mutate(job.id);
        break;
      case 'close':
        setConfirmCloseId(job.id);
        break;
      case 'delete':
        setConfirmDeleteId(job.id);
        break;
      case 'reopen':
        setReopenJobTarget(job);
        break;
    }
  }

  const statsData: Record<string, number | null> = stats
    ? {
        active: stats.activeJobs,
        draft: stats.draftJobs,
        applicants: stats.totalApplicants,
        avgDays: stats.avgDaysOpen,
      }
    : { active: null, draft: null, applicants: null, avgDays: null };

  return (
    <>
      <ConfirmDialog
        open={!!confirmDeleteId}
        title="Delete this job?"
        description="This cannot be undone."
        confirmLabel="Delete"
        variant="danger"
        isPending={jobActions.remove.isPending}
        onConfirm={() => jobActions.remove.mutate(confirmDeleteId!, {
          onSuccess: () => setConfirmDeleteId(null),
          onError: () => setConfirmDeleteId(null),
        })}
        onCancel={() => setConfirmDeleteId(null)}
      />
      <ConfirmDialog
        open={!!confirmCloseId}
        title="Close this job?"
        description="Applicants will no longer be able to apply. You can reopen it later."
        confirmLabel="Close Job"
        variant="warning"
        isPending={jobActions.close.isPending}
        onConfirm={() => jobActions.close.mutate(confirmCloseId!, {
          onSuccess: () => setConfirmCloseId(null),
          onError: () => setConfirmCloseId(null),
        })}
        onCancel={() => setConfirmCloseId(null)}
      />
      <ReopenJobModal
        open={!!reopenJobTarget}
        job={reopenJobTarget}
        isPending={jobActions.reopen.isPending}
        onConfirm={(headcount) => {
          if (!reopenJobTarget) return;
          jobActions.reopen.mutate(
            { jobId: reopenJobTarget.id, headcount },
            {
              onSuccess: () => setReopenJobTarget(null),
              onError: () => setReopenJobTarget(null),
            },
          );
        }}
        onClose={() => setReopenJobTarget(null)}
      />
      <JobsHeader totalPositions={total} activeCount={stats?.activeJobs ?? 0} />
      <JobStatsCards stats={statsData} />
      <div
        ref={containerRef}
        className="flex flex-col rounded-modal overflow-hidden"
        style={{ background: 'white', border: '1px solid #F1F5F9', maxHeight }}
      >
        <div className="shrink-0 px-6 py-4" style={{ borderBottom: '1px solid #F3F4F6' }}>
          <JobFilterBar departments={departments} locations={locations} />
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <p className="text-sm text-gray-400">Loading jobs…</p>
            </div>
          ) : isError ? (
            <div className="flex items-center justify-center py-20">
              <p className="text-sm text-red-500">Failed to load jobs. Please try again.</p>
            </div>
          ) : jobsViewMode === 'card' ? (
            <JobCardView jobs={jobs} onAction={handleAction} />
          ) : (
            <JobListView jobs={jobs} onAction={handleAction} />
          )}
        </div>
        {!isLoading && !isError && (
          <PaginatedFooter
            page={page}
            pageSize={PAGE_SIZE}
            total={total}
            totalPages={totalPages}
            onPageChange={setPage}
            itemLabel="jobs"
            className="shrink-0 px-5 py-4"
            style={{ borderTop: '1px solid #F3F4F6' }}
          />
        )}
      </div>
    </>
  );
}
