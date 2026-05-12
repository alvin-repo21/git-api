import type { PublicJobListResponse } from '@payezy/contracts'

import { JobCard } from './JobCard'

interface Props {
  data: PublicJobListResponse
}

export function CareersListing({ data }: Props) {
  const { tenant, jobs } = data

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-[26px] font-bold text-slate-900">Open roles at {tenant.name}</h1>
        <p className="mt-1.5 text-[14px] text-slate-600">
          {jobs.length === 0
            ? 'No open positions right now — please check back soon.'
            : `${jobs.length} ${jobs.length === 1 ? 'role' : 'roles'} currently hiring.`}
        </p>
      </div>

      {jobs.length > 0 && (
        <ul className="space-y-3">
          {jobs.map((job) => (
            <li key={job.id}>
              <JobCard job={job} tenantSlug={tenant.slug} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
