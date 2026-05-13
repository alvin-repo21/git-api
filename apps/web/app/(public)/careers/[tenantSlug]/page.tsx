import type { Metadata } from 'next'

import { fetchPublicJobs } from '@/features/recruit/api/public-careers'
import { CareersListing } from '@/features/recruit/components/careers-public/CareersListing'

interface Props {
  params: Promise<{ tenantSlug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tenantSlug } = await params
  const { tenant } = await fetchPublicJobs(tenantSlug)
  return {
    title: `Careers at ${tenant.name}`,
    description: `Open positions at ${tenant.name}.`,
  }
}

export default async function Page({ params }: Props) {
  const { tenantSlug } = await params
  const data = await fetchPublicJobs(tenantSlug)
  return <CareersListing data={data} />
}
