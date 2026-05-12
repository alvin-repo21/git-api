'use client'

import { Turnstile } from '@marsidev/react-turnstile'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Paperclip, X } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useMemo, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'

import {
  submitPublicApplication,
  type PublicApplySubmission,
} from '../../api/public-careers'
import {
  ACCEPTED_CV_EXTENSIONS,
  ACCEPTED_CV_MIME_TYPES,
} from '../../schemas/add-candidate.schema'
import {
  applySchemaForJob,
  type PublicApplyFormValues,
} from '../../schemas/public-apply.schema'

import { ApplySuccess } from './ApplySuccess'
import {
  TURNSTILE_DEV_SKIP_TOKEN,
  TURNSTILE_SITE_KEY,
  isTurnstileEnabled,
} from './turnstile-config'

interface Props {
  tenantSlug: string
  tenantName: string
  jobId: string
  requireCoverLetter: boolean
  rightToWorkCheck: boolean
  gdprConsent: boolean
  equalOpportunityStatement: string | null
}

interface SuccessState {
  referenceNumber: string
}

export function ApplyForm({
  tenantSlug,
  tenantName,
  jobId,
  requireCoverLetter,
  rightToWorkCheck,
  gdprConsent,
  equalOpportunityStatement,
}: Props) {
  const searchParams = useSearchParams()
  const cvInputRef = useRef<HTMLInputElement | null>(null)
  const [success, setSuccess] = useState<SuccessState | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [turnstileToken, setTurnstileToken] = useState<string>(
    isTurnstileEnabled ? '' : TURNSTILE_DEV_SKIP_TOKEN,
  )

  // Per-job schema (cover letter + RTW gates are flag-driven).
  const schema = useMemo(
    () => applySchemaForJob({ requireCoverLetter, rightToWorkCheck }),
    [requireCoverLetter, rightToWorkCheck],
  )

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PublicApplyFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      coverLetterText: '',
      rightToWorkConfirmed: false,
      // Force user to actively tick — `undefined` triggers Zod's literal-true
      // rejection until they consent.
      gdprConsent: undefined as unknown as true,
    },
  })

  const selectedCv = watch('cv') as File | undefined

  async function onSubmit(values: PublicApplyFormValues) {
    setSubmitError(null)
    if (!turnstileToken) {
      setSubmitError('Please complete the bot check before submitting.')
      return
    }
    const submission: PublicApplySubmission = {
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      ...(values.phone ? { phone: values.phone } : {}),
      ...(values.coverLetterText ? { coverLetterText: values.coverLetterText } : {}),
      rightToWorkConfirmed: values.rightToWorkConfirmed === true,
      gdprConsent: true as const,
      ...readSourceFromQuery(searchParams),
      turnstileToken,
      cv: values.cv,
    }
    try {
      const res = await submitPublicApplication(tenantSlug, jobId, submission)
      setSuccess({ referenceNumber: res.referenceNumber })
    } catch (err) {
      setSubmitError(extractMessage(err))
    }
  }

  if (success) {
    return <ApplySuccess referenceNumber={success.referenceNumber} tenantName={tenantName} />
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="First name" required error={errors.firstName?.message}>
          <input
            {...register('firstName')}
            placeholder="Jane"
            className={inputClass(!!errors.firstName)}
          />
        </Field>
        <Field label="Last name" required error={errors.lastName?.message}>
          <input
            {...register('lastName')}
            placeholder="Doe"
            className={inputClass(!!errors.lastName)}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Email" required error={errors.email?.message}>
          <input
            type="email"
            {...register('email')}
            placeholder="jane@example.com"
            className={inputClass(!!errors.email)}
          />
        </Field>
        <Field label="Phone" error={errors.phone?.message}>
          <input
            type="tel"
            {...register('phone')}
            placeholder="+44 7000 000000"
            className={inputClass(!!errors.phone)}
          />
        </Field>
      </div>

      <Field
        label="CV"
        required
        error={errors.cv?.message as string | undefined}
        hint="PDF, DOC, or DOCX. Max 10 MB."
      >
        <input
          ref={cvInputRef}
          type="file"
          accept={`${ACCEPTED_CV_EXTENSIONS},${ACCEPTED_CV_MIME_TYPES.join(',')}`}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            setValue('cv', file as File, { shouldValidate: true })
          }}
        />
        {selectedCv ? (
          <div className="flex items-center justify-between rounded-lg border border-indigo-200 bg-indigo-50/50 px-3 py-2 text-[13px]">
            <span className="flex items-center gap-2 truncate text-slate-700">
              <Paperclip className="h-4 w-4 text-indigo-500" />
              <span className="truncate">{selectedCv.name}</span>
              <span className="shrink-0 text-slate-400">
                {Math.round(selectedCv.size / 1024)} KB
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                setValue('cv', undefined as unknown as File, { shouldValidate: false })
                if (cvInputRef.current) cvInputRef.current.value = ''
              }}
              className="ml-2 text-slate-400 hover:text-slate-600"
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => cvInputRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-3 text-[13px] font-medium text-slate-600 hover:border-indigo-400 hover:text-indigo-600"
          >
            <Paperclip className="h-4 w-4" />
            Attach CV
          </button>
        )}
      </Field>

      <Field
        label={requireCoverLetter ? 'Cover letter' : 'Cover letter (optional)'}
        required={requireCoverLetter}
        error={errors.coverLetterText?.message}
      >
        <textarea
          {...register('coverLetterText')}
          rows={5}
          placeholder="Why are you interested in this role?"
          className={`${inputClass(!!errors.coverLetterText)} min-h-[110px] resize-y py-2`}
        />
      </Field>

      {rightToWorkCheck && (
        <Field error={errors.rightToWorkConfirmed?.message as string | undefined}>
          <label className="flex items-start gap-2.5 text-[13px] text-slate-700">
            <input
              type="checkbox"
              {...register('rightToWorkConfirmed')}
              className="mt-0.5 h-4 w-4"
            />
            <span>
              I confirm I have the right to work in the United Kingdom (or will have one in place
              before starting).
            </span>
          </label>
        </Field>
      )}

      <Field error={errors.gdprConsent?.message as string | undefined}>
        <label className="flex items-start gap-2.5 text-[13px] text-slate-700">
          <input type="checkbox" {...register('gdprConsent')} className="mt-0.5 h-4 w-4" />
          <span>
            I consent to {tenantName} processing my personal data for the purpose of this
            application. I can request deletion at any time.
            {gdprConsent && equalOpportunityStatement && (
              <span className="mt-1 block text-[11px] text-slate-500">
                {equalOpportunityStatement}
              </span>
            )}
          </span>
        </label>
      </Field>

      {isTurnstileEnabled && (
        <div className="flex justify-start">
          <Turnstile
            siteKey={TURNSTILE_SITE_KEY}
            onSuccess={(token) => setTurnstileToken(token)}
            onExpire={() => setTurnstileToken('')}
            onError={() => setTurnstileToken('')}
            options={{ theme: 'light', size: 'normal' }}
          />
        </div>
      )}

      {submitError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">
          {submitError}
        </div>
      )}

      <div className="flex items-center justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-[14px] font-medium text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSubmitting ? 'Submitting…' : 'Submit application'}
        </button>
      </div>
    </form>
  )
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function readSourceFromQuery(
  params: URLSearchParams,
): Pick<PublicApplySubmission, 'source' | 'utmSource'> {
  const explicit = params.get('source')
  const utm = params.get('utm_source')
  return {
    ...(explicit ? { source: explicit.toUpperCase() } : {}),
    ...(utm ? { utmSource: utm } : {}),
  }
}

function extractMessage(err: unknown): string {
  if (err === null || typeof err !== 'object') return 'Something went wrong. Please try again.'
  const e = err as Record<string, unknown>
  if (typeof e.message === 'string' && e.message.length > 0) return e.message
  return 'Something went wrong. Please try again.'
}

function inputClass(hasError: boolean): string {
  const base =
    'w-full h-[36px] rounded-lg text-[13px] font-medium text-slate-700 outline-none bg-white px-3 transition-colors placeholder:text-slate-400'
  const border = hasError
    ? 'border-[1.5px] border-red-400 focus:border-red-500'
    : 'border-[1.5px] border-slate-200 focus:border-indigo-400'
  return `${base} ${border}`
}

function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label?: string | undefined
  required?: boolean | undefined
  hint?: string | undefined
  error?: string | undefined
  children: React.ReactNode
}) {
  return (
    <div>
      {label && (
        <label className="mb-1.5 inline-flex items-center gap-1 text-[12px] font-medium text-slate-700">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}
      {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
    </div>
  )
}
