'use client'

import { CheckCircle2 } from 'lucide-react'

interface Props {
  referenceNumber: string
  tenantName: string
}

export function ApplySuccess({ referenceNumber, tenantName }: Props) {
  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-8 text-center">
      <div className="mx-auto h-14 w-14 rounded-full bg-emerald-100 grid place-items-center text-emerald-600">
        <CheckCircle2 className="h-8 w-8" />
      </div>
      <h3 className="mt-4 text-[20px] font-semibold text-slate-900">Application received</h3>
      <p className="mt-2 text-[14px] text-slate-600">
        Thanks for applying. The {tenantName} recruiting team will be in touch by email.
      </p>
      <div className="mt-6 inline-flex flex-col items-center rounded-lg border border-slate-200 bg-white px-5 py-3">
        <span className="text-[11px] uppercase tracking-wide text-slate-500">Your reference</span>
        <span className="mt-0.5 font-mono text-[15px] font-semibold text-slate-800">
          {referenceNumber}
        </span>
      </div>
      <p className="mt-4 text-[12px] text-slate-500">
        Save this reference — you may need it if you contact us about your application.
      </p>
    </div>
  )
}
