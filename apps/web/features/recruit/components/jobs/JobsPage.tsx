'use client';

import { useQueryState, parseAsString } from 'nuqs';
import { useRouter } from 'next/navigation';
import JobsHeader from './JobsHeader';
import JobStatsCards from './JobStatsCards';
import JobFilterBar from './JobFilterBar';
import JobListView, { type JobAction } from './JobListView';
import JobCardView from './JobCardView';
import { useRecruitUIStore } from '../../stores/recruitUIStore';
import { useJobs } from '../../hooks/useJobs';
import type { JobPosting } from '../../types';

// ─── Placeholder data (stats not yet in API) ─────────────────────────────────

const PLACEHOLDER_STATS: Record<string, number> = {
  active: 12,
  draft: 4,
  applicants: 87,
  avgDays: 18,
};

const PLACEHOLDER_DEPARTMENTS = [
  { id: 'Engineering', name: 'Engineering' },
  { id: 'Design', name: 'Design' },
  { id: 'Operations', name: 'Operations' },
  { id: 'Sales', name: 'Sales' },
];

const PLACEHOLDER_LOCATIONS = [
  { id: 'London', city: 'London' },
  { id: 'Manchester', city: 'Manchester' },
  { id: 'Remote', city: 'Remote' },
];

// ─── Component ───────────────────────────────────────────────────────────────

export default function JobsPage() {
  const router = useRouter();
  const [search] = useQueryState('search', parseAsString.withDefault(''));
  const [status] = useQueryState('status', parseAsString.withDefault('ALL'));
  const [department] = useQueryState('dept', parseAsString.withDefault(''));

  const { data, isLoading, isError } = useJobs({
    ...(search ? { search } : {}),
    ...(status && status !== 'ALL' ? { status } : {}),
    ...(department ? { departmentId: department } : {}),
  });

  const { jobsViewMode } = useRecruitUIStore();
  const jobs = data?.data ?? [];

  function handleAction(action: JobAction, job: JobPosting) {
    if (action === 'edit') router.push(`/recruit/jobs/${job.id}/edit`);
  }

  return (
    <>
      <JobsHeader
        totalPositions={data?.total ?? 0}
        activeCount={jobs.filter((j) => j.status === 'ACTIVE').length}
      />
      <JobStatsCards stats={PLACEHOLDER_STATS} />
      <div
        className="rounded-modal overflow-hidden"
        style={{ background: 'white', border: '1px solid #F1F5F9' }}
      >
        <div className="px-6 py-4" style={{ borderBottom: '1px solid #F3F4F6' }}>
          <JobFilterBar departments={PLACEHOLDER_DEPARTMENTS} locations={PLACEHOLDER_LOCATIONS} />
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
      </div>
    </>
  );
}
