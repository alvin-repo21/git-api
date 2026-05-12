import type { PublicJobDetail, PublicTenantInfo } from '@payezy/contracts'

/**
 * Build a schema.org `JobPosting` object suitable for inline JSON-LD.
 *
 * Maps the public job detail + tenant info to the fields Google's Rich Results
 * checker looks for. Description is stripped of HTML — schema.org tolerates a
 * plain-text description and we don't want our markup to influence search
 * snippets.
 *
 * Returned shape is a plain object (not stringified) — caller stringifies and
 * dangerouslySetInnerHTML's it. Easier to unit-test that way.
 */
export function buildJobPostingJsonLd(job: PublicJobDetail, tenant: PublicTenantInfo): object {
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: stripHtml(job.description),
    employmentType: toSchemaEmploymentType(job.jobType),
    hiringOrganization: {
      '@type': 'Organization',
      name: tenant.name,
    },
  }

  if (job.publishedAt) ld.datePosted = job.publishedAt
  if (job.closingDate) ld.validThrough = job.closingDate

  if (job.location) {
    ld.jobLocation = {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.location,
        addressCountry: 'GB',
      },
    }
  }

  if (job.workModel === 'REMOTE') {
    ld.jobLocationType = 'TELECOMMUTE'
  }

  if (job.salaryMin !== null || job.salaryMax !== null) {
    ld.baseSalary = buildBaseSalary(job)
  }

  return ld
}

function buildBaseSalary(job: PublicJobDetail): object {
  const value: Record<string, unknown> = {
    '@type': 'QuantitativeValue',
    unitText: toSchemaSalaryUnit(job.salaryPeriod),
  }
  if (job.salaryMin !== null && job.salaryMax !== null) {
    value.minValue = Number.parseFloat(job.salaryMin)
    value.maxValue = Number.parseFloat(job.salaryMax)
  } else if (job.salaryMin !== null) {
    value.minValue = Number.parseFloat(job.salaryMin)
  } else if (job.salaryMax !== null) {
    value.maxValue = Number.parseFloat(job.salaryMax)
  }
  return {
    '@type': 'MonetaryAmount',
    currency: job.salaryCurrency,
    value,
  }
}

function toSchemaEmploymentType(t: PublicJobDetail['jobType']): string {
  // schema.org enum values are upper-snake (FULL_TIME / PART_TIME / etc.) —
  // they happen to line up with our contracts enum 1:1 except INTERNSHIP which
  // schema.org also supports.
  return t
}

function toSchemaSalaryUnit(p: PublicJobDetail['salaryPeriod']): string {
  switch (p) {
    case 'ANNUAL':
      return 'YEAR'
    case 'MONTHLY':
      return 'MONTH'
    case 'DAILY':
      return 'DAY'
    case 'HOURLY':
      return 'HOUR'
    default:
      return 'YEAR'
  }
}

/**
 * Plain-text fallback for JSON-LD's `description` — strips tags, decodes the
 * handful of HTML entities Drizzle/Postgres round-trips through, collapses
 * whitespace.
 */
function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}
