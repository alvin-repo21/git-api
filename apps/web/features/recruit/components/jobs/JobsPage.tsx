'use client';

import { useQueryState, parseAsString } from 'nuqs';
import JobsHeader from './JobsHeader';
import JobStatsCards from './JobStatsCards';
import JobFilterBar from './JobFilterBar';
import JobListView, { type JobAction } from './JobListView';
import JobCardView from './JobCardView';
import { useRecruitUIStore } from '../../stores/recruitUIStore';
import type { JobPosting } from '../../types';

// ─── Placeholder data ────────────────────────────────────────────────────────

const PLACEHOLDER_STATS: Record<string, number> = {
  active: 12,
  draft: 4,
  applicants: 87,
  avgDays: 18,
};

const PLACEHOLDER_DEPARTMENTS = [
  { id: 'Engineering', name: 'Engineering' },
  { id: 'Design',      name: 'Design'      },
  { id: 'Operations',  name: 'Operations'  },
  { id: 'Sales',       name: 'Sales'       },
];

const PLACEHOLDER_LOCATIONS = [
  { id: 'London',     city: 'London'     },
  { id: 'Manchester', city: 'Manchester' },
  { id: 'Remote',     city: 'Remote'     },
];

const PLACEHOLDER_JOBS: JobPosting[] = [
  {
    id: '1', tenantId: 't1', title: 'Frontend Engineer',
    department: 'Engineering', location: 'London',
    type: 'FULL_TIME', status: 'ACTIVE',
    description: '', requirements: [],
    salaryMin: 60000, salaryMax: 80000, salaryCurrency: 'GBP',
    applicationCount: 14,
    createdAt: '2025-02-08T00:00:00Z', updatedAt: '2025-02-08T00:00:00Z',
    hiringManagerId: 'u1',
  },
  {
    id: '2', tenantId: 't1', title: 'Product Designer',
    department: 'Design', location: 'Remote',
    type: 'FULL_TIME', status: 'ACTIVE',
    description: '', requirements: [],
    salaryMin: 55000, salaryMax: 75000, salaryCurrency: 'GBP',
    applicationCount: 9,
    createdAt: '2025-02-18T00:00:00Z', updatedAt: '2025-02-18T00:00:00Z',
    hiringManagerId: 'u1',
  },
  {
    id: '3', tenantId: 't1', title: 'Sales Manager',
    department: 'Sales', location: 'Manchester',
    type: 'FULL_TIME', status: 'DRAFT',
    description: '', requirements: [],
    salaryMin: 50000, salaryMax: 70000, salaryCurrency: 'GBP',
    applicationCount: 0,
    createdAt: '2025-03-01T00:00:00Z', updatedAt: '2025-03-01T00:00:00Z',
    hiringManagerId: 'u2',
  },
  {
    id: '4', tenantId: 't1', title: 'DevOps Engineer',
    department: 'Engineering', location: 'Remote',
    type: 'CONTRACT', status: 'PAUSED',
    description: '', requirements: [],
    salaryMin: 65000, salaryMax: 85000, salaryCurrency: 'GBP',
    applicationCount: 6,
    createdAt: '2025-01-12T00:00:00Z', updatedAt: '2025-01-12T00:00:00Z',
    hiringManagerId: 'u1',
  },
  {
    id: '5', tenantId: 't1', title: 'Operations Analyst',
    department: 'Operations', location: 'London',
    type: 'PART_TIME', status: 'CLOSED',
    description: '', requirements: [],
    salaryMin: 40000, salaryMax: 55000, salaryCurrency: 'GBP',
    applicationCount: 22,
    createdAt: '2024-11-28T00:00:00Z', updatedAt: '2024-11-28T00:00:00Z',
    hiringManagerId: 'u2',
  },
];

// ─── Component ───────────────────────────────────────────────────────────────

export default function JobsPage() {
  const [search]     = useQueryState('search', parseAsString.withDefault(''));
  const [status]     = useQueryState('status', parseAsString.withDefault('ALL'));
  const [department] = useQueryState('dept',   parseAsString.withDefault(''));
  const [location]   = useQueryState('loc',    parseAsString.withDefault(''));

  const filtered = PLACEHOLDER_JOBS.filter(job => {
    if (status !== 'ALL' && job.status !== status) return false;
    if (search && !job.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (department && job.department !== department) return false;
    if (location && job.location !== location) return false;
    return true;
  });

  const { jobsViewMode } = useRecruitUIStore();

  function handleAction(action: JobAction, job: JobPosting) {
    console.log('action:', action, 'jobId:', job.id);
  }

  return (
    <>
      <JobsHeader totalPositions={5} activeCount={2} />
      <JobStatsCards stats={PLACEHOLDER_STATS} />
      <div
        className="rounded-modal overflow-hidden"
        style={{ background: 'white', border: '1px solid #F1F5F9' }}
      >
        <div className="px-6 py-4" style={{ borderBottom: '1px solid #F3F4F6' }}>
          <JobFilterBar
            departments={PLACEHOLDER_DEPARTMENTS}
            locations={PLACEHOLDER_LOCATIONS}
          />
        </div>
        {jobsViewMode === 'card'
          ? <JobCardView jobs={filtered} onAction={handleAction} />
          : <JobListView jobs={filtered} onAction={handleAction} />
        }
      </div>
    </>
  );
}
