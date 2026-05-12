import sanitizeHtml from 'sanitize-html'
import type { PublicJobDetailResponse, PublicJobDetail } from '@payezy/contracts'
import Link from 'next/link'

import { formatSalaryRange } from './formatters'

/**
 * Allowlist for sanitized recruiter HTML (job description / requirements /
 * benefits / EEO statement). Keeps basic typography, lists, and links, drops
 * everything else. `sanitize-html` is pure JS — no jsdom — so it bundles
 * cleanly into Next's standalone runtime (the prior `isomorphic-dompurify`
 * choice failed at runtime on Vercel because jsdom's relative file requires
 * don't survive the standalone bundle layout).
 */
const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    'p',
    'br',
    'b',
    'i',
    'em',
    'strong',
    'u',
    'ul',
    'ol',
    'li',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'a',
    'span',
    'blockquote',
    'code',
    'pre',
  ],
  allowedAttributes: {
    a: ['href', 'name', 'target', 'rel'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  // Ensure outbound recruiter-supplied links open safely.
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer', target: '_blank' }),
  },
}

interface Props {
  data: PublicJobDetailResponse
  applyForm: React.ReactNode
}

const JOB_TYPE_LABEL: Record<PublicJobDetail['jobType'], string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  TEMPORARY: 'Temporary',
  INTERNSHIP: 'Internship',
}

const WORK_MODEL_LABEL: Record<NonNullable<PublicJobDetail['workModel']>, string> = {
  ON_SITE: 'On-site',
  HYBRID: 'Hybrid',
  REMOTE: 'Remote',
}

/**
 * Server-rendered job detail layout. The apply form is passed in as a slot
 * (client component island) so this stays a server component and can ship its
 * sanitized HTML + JSON-LD inline with the initial response.
 */
export function JobDetail({ data, applyForm }: Props) {
  const { tenant, job } = data
  const salary = formatSalaryRange(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod)

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <Link
        href={`/careers/${encodeURIComponent(tenant.slug)}`}
        className="inline-flex items-center text-[13px] text-indigo-600 hover:text-indigo-700"
      >
        ← All open roles
      </Link>

      <header className="mt-4">
        <h1 className="text-[28px] font-bold text-slate-900">{job.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-slate-600">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700">
            {JOB_TYPE_LABEL[job.jobType]}
          </span>
          {job.location && <span>📍 {job.location}</span>}
          {job.workModel && <span>{WORK_MODEL_LABEL[job.workModel]}</span>}
          {salary && <span className="font-medium text-slate-700">{salary}</span>}
          {job.closingDate && (
            <span className="text-slate-500">Closes {formatLongDate(job.closingDate)}</span>
          )}
        </div>
      </header>

      <Section title="About the role" html={job.description} />
      {job.requirements && <Section title="What we're looking for" html={job.requirements} />}
      {job.benefits && <Section title="Benefits" html={job.benefits} />}
      {job.equalOpportunityStatement && (
        <Section title="Equal opportunity" html={job.equalOpportunityStatement} />
      )}

      <div id="apply" className="mt-12 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-[20px] font-semibold text-slate-900">Apply for this role</h2>
        <p className="mt-1 text-[13px] text-slate-600">
          Your application goes directly to the {tenant.name} recruiting team.
        </p>
        <div className="mt-6">{applyForm}</div>
      </div>
    </div>
  )
}

function Section({ title, html }: { title: string; html: string }) {
  // `sanitize-html` runs in plain Node (no jsdom), so this works under Next's
  // standalone bundle on Vercel where `isomorphic-dompurify` 500'd. Output is
  // strictly the tag/attr allowlist above — scripts, event handlers, exotic
  // protocols, etc. are stripped.
  const safe = sanitizeHtml(html, SANITIZE_OPTIONS)
  return (
    <section className="mt-8">
      <h2 className="text-[16px] font-semibold text-slate-800">{title}</h2>
      <div
        className="prose prose-sm prose-slate mt-2 max-w-none"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: safe }}
      />
    </section>
  )
}

function formatLongDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
