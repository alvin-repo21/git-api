import type { Metadata } from 'next'

import { fetchPublicJobDetail } from '@/features/recruit/api/public-careers'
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
          // The real `<ApplyForm>` lands in the next commit — until then,
          // a static placeholder keeps the route renderable end-to-end.
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-[13px] text-slate-500">
            Application form coming online shortly.
          </div>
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
