import { fetchPublicJobs } from '@/features/recruit/api/public-careers'
import { PublicCareersLayout } from '@/features/recruit/components/careers-public/PublicCareersLayout'

interface Props {
  params: Promise<{ tenantSlug: string }>
  children: React.ReactNode
}

/**
 * Resolves the tenant name once at the layout level — the listing page and the
 * detail page both render under the same chrome. Backend returns 404 (→
 * `not-found.tsx`) when the slug doesn't exist; the layout never renders for a
 * bad slug.
 *
 * Reuses the `fetchPublicJobs` ISR cache key, so the layout shares its 60-second
 * revalidation window with the listing page — no extra round trip for the
 * detail page chrome.
 */
export default async function Layout({ params, children }: Props) {
  const { tenantSlug } = await params
  const { tenant } = await fetchPublicJobs(tenantSlug)
  return <PublicCareersLayout tenantName={tenant.name}>{children}</PublicCareersLayout>
}
