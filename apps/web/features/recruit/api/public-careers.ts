/**
 * PE-263 — Public careers / apply API.
 *
 * Two transport flavors:
 *   - `fetchPublicJobs` / `fetchPublicJobDetail` use raw `fetch` because they
 *     run in server components (`app/.../page.tsx`). The standard `apiClient`
 *     touches `useAuthStore`, which is client-only — calling it from a server
 *     component throws at render time.
 *   - `submitPublicApplication` runs in a `'use client'` component and uses
 *     `apiClient` so we inherit the recruit-service envelope unwrapping and
 *     typed `ApiError` handling for free. The endpoint is unauthenticated and
 *     `apiClient` already omits the `Authorization` header when no token is
 *     present in the auth store.
 */

import type {
  PublicApplyResponse,
  PublicJobDetailResponse,
  PublicJobListResponse,
} from '@payezy/contracts'
import { notFound } from 'next/navigation'

import { apiClient } from './client'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1'

// 1-minute ISR — fresh enough for newly posted jobs, cheap enough that
// crawlers don't hammer the backend.
const REVALIDATE_SECONDS = 60

/**
 * Server-side fetch for the public job list. 404 trips Next's `notFound()` so
 * the `(public)/careers/[tenantSlug]/not-found.tsx` boundary renders the
 * branded "tenant not found" view.
 */
export async function fetchPublicJobs(tenantSlug: string): Promise<PublicJobListResponse> {
  const res = await fetch(`${API_BASE_URL}/public/${encodeURIComponent(tenantSlug)}/jobs`, {
    next: { revalidate: REVALIDATE_SECONDS },
  })
  if (res.status === 404) notFound()
  if (!res.ok) {
    throw new Error(`Failed to load careers page: HTTP ${res.status}`)
  }
  const json = (await res.json()) as { success: boolean; data: PublicJobListResponse }
  return json.data
}

export async function fetchPublicJobDetail(
  tenantSlug: string,
  jobId: string,
): Promise<PublicJobDetailResponse> {
  const res = await fetch(
    `${API_BASE_URL}/public/${encodeURIComponent(tenantSlug)}/jobs/${encodeURIComponent(jobId)}`,
    { next: { revalidate: REVALIDATE_SECONDS } },
  )
  if (res.status === 404) notFound()
  if (!res.ok) {
    throw new Error(`Failed to load job detail: HTTP ${res.status}`)
  }
  const json = (await res.json()) as { success: boolean; data: PublicJobDetailResponse }
  return json.data
}

// ── Apply submission (client-side) ───────────────────────────────────────────

/**
 * Plain shape collected from the apply form. Booleans + optional strings are
 * coerced to multipart string fields ("true"/"false") here so the FormData
 * builder stays trivial.
 */
export interface PublicApplySubmission {
  firstName: string
  lastName: string
  email: string
  phone?: string
  coverLetterText?: string
  rightToWorkConfirmed: boolean
  gdprConsent: true
  source?: string
  utmSource?: string
  turnstileToken: string
  cv: File
}

export async function submitPublicApplication(
  tenantSlug: string,
  jobId: string,
  data: PublicApplySubmission,
): Promise<PublicApplyResponse> {
  const formData = new FormData()
  formData.append('firstName', data.firstName)
  formData.append('lastName', data.lastName)
  formData.append('email', data.email)
  if (data.phone) formData.append('phone', data.phone)
  if (data.coverLetterText) formData.append('coverLetterText', data.coverLetterText)
  formData.append('rightToWorkConfirmed', String(data.rightToWorkConfirmed))
  formData.append('gdprConsent', 'true')
  if (data.source) formData.append('source', data.source)
  if (data.utmSource) formData.append('utmSource', data.utmSource)
  formData.append('turnstileToken', data.turnstileToken)
  formData.append('cv', data.cv)

  return apiClient<PublicApplyResponse>(
    `/public/${encodeURIComponent(tenantSlug)}/jobs/${encodeURIComponent(jobId)}/apply`,
    {
      method: 'POST',
      formData,
    },
  )
}
