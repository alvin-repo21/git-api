import Link from 'next/link'

/**
 * 404 boundary for the `[tenantSlug]` segment — triggered when
 * `fetchPublicJobs` calls Next's `notFound()` after the backend returns 404
 * for an unknown slug, a suspended tenant, or a non-existent job id.
 *
 * Renders WITHOUT the tenant-aware chrome (we have no tenant name) — generic
 * PayEzy gradient + a "back to PayEzy" link. Keeps the public surface tidy.
 */
export default function NotFound() {
  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto h-12 w-12 rounded-full bg-indigo-50 grid place-items-center text-indigo-600 text-xl">
          ?
        </div>
        <h1 className="mt-4 text-[20px] font-semibold text-slate-800">
          We couldn't find this careers page
        </h1>
        <p className="mt-2 text-[14px] text-slate-600">
          The link may be out of date, or the role has been closed. Try the company's website for
          the latest openings.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-[13px] font-medium text-white hover:bg-indigo-700"
        >
          Go to PayEzy
        </Link>
      </div>
    </div>
  )
}
