import type { Metadata } from 'next'

import { fetchPublicJobDetail } from '@/features/recruit/api/public-careers'
import { ApplyForm } from '@/features/recruit/components/careers-public/ApplyForm'
import { JobDetail } from '@/features/recruit/components/careers-public/JobDetail'
import { JobPostingJsonLd } from '@/features/recruit/components/careers-public/JobPostingJsonLd'

interface Props {
  params: Promise<{ tenantSlug: string; jobId: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tenantSlug, jobId } = await params
  const { tenant, job } = await fetchPublicJobDetail(tenantSlug, jobId)
  return {
    title: `${job.title} — ${tenant.name}`,
    description: truncate(stripHtml(job.description), 160),
  }
}

export default async function Page({ params }: Props) {
  const { tenantSlug, jobId } = await params
  const data = await fetchPublicJobDetail(tenantSlug, jobId)
  return (
    <>
      <JobPostingJsonLd job={data.job} tenant={data.tenant} />
      <JobDetail
        data={data}
        applyForm={
          <ApplyForm
            tenantSlug={data.tenant.slug}
            tenantName={data.tenant.name}
            jobId={data.job.id}
            requireCoverLetter={data.job.requireCoverLetter}
            rightToWorkCheck={data.job.rightToWorkCheck}
            gdprConsent={data.job.gdprConsent}
            equalOpportunityStatement={data.job.equalOpportunityStatement}
          />
        }
      />
    </>
  )
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function truncate(s: string, max: number): string {
  if (s.length <= max) return s
  return s.slice(0, max - 1).trimEnd() + '…'
}
