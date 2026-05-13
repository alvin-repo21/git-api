import type { PublicJobDetail, PublicTenantInfo } from '@payezy/contracts'

import { buildJobPostingJsonLd } from './buildJobPostingJsonLd'

interface Props {
  job: PublicJobDetail
  tenant: PublicTenantInfo
}

/**
 * Emits a `<script type="application/ld+json">` element with a schema.org
 * JobPosting payload. Server-component only — the markup is part of the SSR
 * HTML so crawlers see it on first paint.
 */
export function JobPostingJsonLd({ job, tenant }: Props) {
  const ld = buildJobPostingJsonLd(job, tenant)
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
    />
  )
}
