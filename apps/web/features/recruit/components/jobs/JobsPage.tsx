'use client';

import { useState } from 'react';
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs';
import { useRouter } from 'next/navigation';
import JobsHeader from './JobsHeader';
import JobStatsCards from './JobStatsCards';
import JobFilterBar from './JobFilterBar';
import JobListView, { type JobAction } from './JobListView';
import JobCardView from './JobCardView';
import Pagination from './Pagination';
import { useRecruitUIStore } from '../../stores/recruitUIStore';
import { useJobs } from '../../hooks/useJobs';
import { useJobStats } from '../../hooks/useJobStats';
import { useJobActions } from '../../hooks/useJobActions';
import { useDepartments, useLocations } from '../../hooks/useRefData';
import type { JobPosting } from '../../types';

const PAGE_SIZE = 20;

// ─── Component ───────────────────────────────────────────────────────────────

export default function JobsPage() {
  const router = useRouter();
  const jobActions = useJobActions();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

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
  const jobs = data?.data ?? [];
  const totalPages = data?.totalPages ?? 1;
  const total = data?.total ?? 0;

  function handleAction(action: JobAction, job: JobPosting) {
    switch (action) {
      case 'edit':
        router.push(`/recruit/jobs/${job.id}/edit`);
        break;
      case 'duplicate':
        jobActions.duplicate.mutate(job.id);
        break;
      case 'pause':
        jobActions.pause.mutate(job.id);
        break;
      case 'resume':
        jobActions.resume.mutate(job.id);
        break;
      case 'close':
        jobActions.close.mutate(job.id);
        break;
      case 'delete':
        setConfirmDeleteId(job.id);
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
      {confirmDeleteId && (
        <>
          <div
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(15,23,42,0.35)', backdropFilter: 'blur(2px)' }}
            onClick={() => setConfirmDeleteId(null)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="bg-white rounded-2xl p-6 shadow-2xl w-80 space-y-4">
              <p className="text-[14px] font-semibold text-gray-900">Delete this job?</p>
              <p className="text-[13px] text-gray-500">This cannot be undone.</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { jobActions.remove.mutate(confirmDeleteId); setConfirmDeleteId(null); }}
                  disabled={jobActions.remove.isPending}
                  className="flex-1 text-[13px] font-bold text-white rounded-xl py-2 disabled:opacity-60"
                  style={{ background: '#EF4444' }}
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(null)}
                  className="flex-1 text-[13px] font-medium text-gray-600 rounded-xl py-2 border border-gray-200 hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </>
      )}
      <JobsHeader totalPositions={total} activeCount={stats?.activeJobs ?? 0} />
      <JobStatsCards stats={statsData} />
      <div
        className="rounded-modal overflow-hidden"
        style={{ background: 'white', border: '1px solid #F1F5F9' }}
      >
        <div className="px-6 py-4" style={{ borderBottom: '1px solid #F3F4F6' }}>
          <JobFilterBar departments={departments} locations={locations} />
        </div>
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

        {/* Pagination */}
        {!isLoading && !isError && totalPages > 1 && (
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        )}
      </div>
    </>
  );
}
