/**
 * PE-263 — Public-careers chrome.
 *
 * Server component. Minimal PayEzy-neutral header showing the tenant name + a
 * footer "Powered by PayEzy". Per-tenant theming is out of scope for v1
 * (called out in PE-263 "Out of Scope"). Used by both the listing and detail
 * pages.
 */

interface Props {
  tenantName: string
  children: React.ReactNode
}

export function PublicCareersLayout({ tenantName, children }: Props) {
  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-50 via-white to-purple-50 flex flex-col">
      <header className="border-b border-slate-200 bg-white/70 backdrop-blur-sm">
        <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-linear-to-br from-indigo-500 to-purple-600 grid place-items-center text-white font-bold text-sm">
              {initials(tenantName)}
            </div>
            <div>
              <div className="text-[15px] font-semibold text-slate-800">{tenantName}</div>
              <div className="text-[11px] text-slate-500 -mt-0.5">Open positions</div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white/50">
        <div className="mx-auto max-w-5xl px-6 py-5 flex items-center justify-between text-[12px] text-slate-500">
          <span>© {new Date().getFullYear()} {tenantName}</span>
          <span>
            Powered by <span className="font-medium text-slate-700">PayEzy Recruit</span>
          </span>
        </div>
      </footer>
    </div>
  )
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0) return '·'
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase()
}
