'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@payezy/ui';

import JobsHeader from './JobsHeader';
import JobStatsCards from './JobStatsCards';
import JobFilterBar from './JobFilterBar';
import JobListView, { type JobAction } from './JobListView';
import JobCardView from './JobCardView';
import { useRecruitUIStore } from '../../stores/recruitUIStore';
import { useJobs } from '../../hooks/useJobs';
import { useJobStats } from '../../hooks/useJobStats';
import { useJobActions } from '../../hooks/useJobActions';
import type { JobPosting } from '../../types';

export default function JobsPage() {
  const router = useRouter();

  const [search] = useQueryState('search', parseAsString.withDefault(''));
  const [status] = useQueryState('status', parseAsString.withDefault('ALL'));
  const [department] = useQueryState('dept', parseAsString.withDefault(''));
  const [location] = useQueryState('loc', parseAsString.withDefault(''));
  const [sort] = useQueryState('sort', parseAsString.withDefault('newest'));
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1));

  const { jobsViewMode } = useRecruitUIStore();

  const { data: stats } = useJobStats();
  const { data: jobsData, isLoading } = useJobs({
    search: search || undefined,
    status: status !== 'ALL' ? status : undefined,
    departmentId: department || undefined,
    location: location || undefined,
    sort,
    page,
    limit: 25,
  });
  const { pause, resume, duplicate, close, remove } = useJobActions();

  const jobs = jobsData?.data ?? [];

  const departments = useMemo(() => {
    const map = new Map<string, string>();
    for (const j of jobs) {
      if (j.departmentId && j.department) map.set(j.departmentId, j.department);
    }
    return Array.from(map, ([id, name]) => ({ id, name }));
  }, [jobs]);

  const locations = useMemo(() => {
    const set = new Set(jobs.map((j) => j.location).filter(Boolean));
    return Array.from(set, (city) => ({ id: city, city }));
  }, [jobs]);

  function handleAction(action: JobAction, job: JobPosting): void {
    switch (action) {
      case 'edit':
        router.push(`/recruit/jobs/${job.id}`);
        break;
      case 'duplicate':
        duplicate.mutate(job.id);
        break;
      case 'pause':
        pause.mutate(job.id);
        break;
      case 'resume':
        resume.mutate(job.id);
        break;
      case 'close':
        close.mutate(job.id);
        break;
      case 'delete':
        remove.mutate(job.id);
        break;
    }
  }

  const totalPages = jobsData?.totalPages ?? 0;

  return (
    <>
      <JobsHeader
        totalPositions={jobsData?.total ?? 0}
        activeCount={stats?.activeJobs ?? 0}
      />

      <JobStatsCards
        stats={{
          active: stats?.activeJobs ?? null,
          draft: stats?.draftJobs ?? null,
          applicants: stats?.totalApplicants ?? null,
          avgDays: stats?.avgDaysOpen ?? null,
        }}
      />

      <div
        className="rounded-modal overflow-hidden"
        style={{ background: 'white', border: '1px solid #F1F5F9' }}
      >
        <div className="px-6 py-4" style={{ borderBottom: '1px solid #F3F4F6' }}>
          <JobFilterBar departments={departments} locations={locations} />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <span className="text-sm text-gray-400">Loading jobs...</span>
          </div>
        ) : jobsViewMode === 'card' ? (
          <JobCardView jobs={jobs} onAction={handleAction} />
        ) : (
          <JobListView jobs={jobs} onAction={handleAction} />
        )}

        {totalPages > 1 && (
          <div
            className="flex items-center justify-between px-6 py-3"
            style={{ borderTop: '1px solid #F3F4F6' }}
          >
            <span className="text-[13px] text-gray-400">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft size={14} /> Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next <ChevronRight size={14} />
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
