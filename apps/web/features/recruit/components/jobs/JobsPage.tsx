'use client';

import { useQueryState, parseAsString, parseAsInteger } from 'nuqs';
import { useRouter } from 'next/navigation';
import JobsHeader from './JobsHeader';
import JobStatsCards from './JobStatsCards';
import JobFilterBar from './JobFilterBar';
import JobListView, { type JobAction } from './JobListView';
import JobCardView from './JobCardView';
import PaginatedFooter from '../shared/PaginatedFooter';
import { useRecruitUIStore } from '../../stores/recruitUIStore';
import { useJobs } from '../../hooks/useJobs';
import { useJobStats } from '../../hooks/useJobStats';
import { useDepartments, useLocations } from '../../hooks/useRefData';
import type { JobPosting } from '../../types';

const PAGE_SIZE = 10;

// ─── Component ───────────────────────────────────────────────────────────────

export default function JobsPage() {
  const router = useRouter();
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
    if (action === 'edit') router.push(`/recruit/jobs/${job.id}/edit`);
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

        {!isLoading && !isError && (
          <PaginatedFooter
            page={page}
            pageSize={PAGE_SIZE}
            total={total}
            totalPages={totalPages}
            onPageChange={setPage}
            itemLabel="jobs"
            style={{ borderTop: '1px solid #F3F4F6' }}
          />
        )}
      </div>
    </>
  );
}
