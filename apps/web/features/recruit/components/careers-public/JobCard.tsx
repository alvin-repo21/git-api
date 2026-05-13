import type { PublicJobListItem } from '@payezy/contracts'
import Link from 'next/link'

import { formatSalaryRange } from './formatters'

interface Props {
  job: PublicJobListItem
  tenantSlug: string
}

const JOB_TYPE_LABEL: Record<PublicJobListItem['jobType'], string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  TEMPORARY: 'Temporary',
  INTERNSHIP: 'Internship',
}

const WORK_MODEL_LABEL: Record<NonNullable<PublicJobListItem['workModel']>, string> = {
  ON_SITE: 'On-site',
  HYBRID: 'Hybrid',
  REMOTE: 'Remote',
}

export function JobCard({ job, tenantSlug }: Props) {
  const salary = formatSalaryRange(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod)

  return (
    <Link
      href={`/careers/${encodeURIComponent(tenantSlug)}/${job.id}`}
      className="block rounded-xl border border-slate-200 bg-white p-5 transition hover:border-indigo-400 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-[16px] font-semibold text-slate-800">{job.title}</h2>
        <span className="shrink-0 inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700">
          {JOB_TYPE_LABEL[job.jobType]}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-slate-600">
        {job.location && <span>📍 {job.location}</span>}
        {job.workModel && <span className="text-slate-500">{WORK_MODEL_LABEL[job.workModel]}</span>}
        {salary && <span className="font-medium text-slate-700">{salary}</span>}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-[12px] text-slate-400">
          {job.publishedAt ? `Posted ${formatRelativeDate(job.publishedAt)}` : 'Recently posted'}
          {job.closingDate ? ` · Closes ${formatShortDate(job.closingDate)}` : ''}
        </span>
        <span className="text-[12px] font-medium text-indigo-600">View role →</span>
      </div>
    </Link>
  )
}

function formatRelativeDate(iso: string): string {
  const then = new Date(iso).getTime()
  const days = Math.round((Date.now() - then) / 86_400_000)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  const months = Math.round(days / 30)
  if (months === 1) return 'a month ago'
  return `${months} months ago`
}

function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
}
