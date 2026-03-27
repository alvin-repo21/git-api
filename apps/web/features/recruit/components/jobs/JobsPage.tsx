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
    id: '00000000-0000-0000-0000-000000000020',
    tenantId: '00000000-0000-0000-0000-000000000002',
    title: 'Senior Software Engineer',
    description: 'We are looking for an experienced backend engineer to join our team.',
    type: 'FULL_TIME',
    location: 'London, UK',
    salaryMin: 70000,
    salaryMax: 90000,
    salaryCurrency: 'GBP',
    status: 'ACTIVE',
    vacancies: 1,
    closingDate: '2026-04-24T09:02:54.075Z',
    hiringManagerId: '00000000-0000-0000-0000-000000000003',
    createdAt: '2026-03-25T09:02:54.090Z',
    updatedAt: '2026-03-25T09:02:54.090Z',
    applicationCount: 2,
    department: '',
  },
  {
    id: '00000000-0000-0000-0000-000000000021',
    tenantId: '00000000-0000-0000-0000-000000000002',
    title: 'Product Manager',
    description: 'Lead product discovery and delivery for our core platform features.',
    type: 'FULL_TIME',
    location: 'London, UK',
    salaryMin: 80000,
    salaryMax: 100000,
    salaryCurrency: 'GBP',
    status: 'ACTIVE',
    vacancies: 1,
    closingDate: '2026-04-15T09:02:54.075Z',
    hiringManagerId: '00000000-0000-0000-0000-000000000003',
    createdAt: '2026-03-25T09:02:54.090Z',
    updatedAt: '2026-03-25T09:02:54.090Z',
    applicationCount: 0,
    department: '',
  },
  {
    id: '00000000-0000-0000-0000-000000000022',
    tenantId: '00000000-0000-0000-0000-000000000002',
    title: 'UX Designer',
    description: 'Design intuitive experiences for our HR and payroll platform.',
    type: 'FULL_TIME',
    location: 'London, UK (Hybrid)',
    salaryMin: 55000,
    salaryMax: 70000,
    salaryCurrency: 'GBP',
    status: 'DRAFT',
    vacancies: 1,
    hiringManagerId: '00000000-0000-0000-0000-000000000003',
    createdAt: '2026-03-25T09:02:54.090Z',
    updatedAt: '2026-03-25T09:02:54.090Z',
    applicationCount: 0,
    department: '',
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
