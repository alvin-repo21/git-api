'use client';

import { useEffect, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, UserPlus, FileText, Upload } from 'lucide-react';
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from '@payezy/ui';

import { useJobs } from '../../hooks/useJobs';
import { useAddApplicant } from '../../hooks/useAddApplicant';
import { useLocations } from '../../hooks/useRefData';
import {
  ACCEPTED_CV_EXTENSIONS,
  ACCEPTED_CV_MIME_TYPES,
  addApplicantSchema,
  type AddApplicantFormValues,
} from '../../schemas/add-applicant.schema';

const STAGE_OPTIONS = [
  { value: 'APPLIED', label: 'Applied' },
  { value: 'SCREENING', label: 'Screening' },
  { value: 'ASSESSMENT', label: 'Assessment' },
  { value: 'PANEL_INTERVIEW', label: 'Panel Interview' },
  { value: 'STAKEHOLDER_REVIEW', label: 'Stakeholder Review' },
  { value: 'REFERENCE_CHECK', label: 'Reference Check' },
  { value: 'OFFER', label: 'Offer' },
];

const SOURCE_OPTIONS = [
  { value: 'LINKEDIN', label: 'LinkedIn' },
  { value: 'REED', label: 'Reed' },
  { value: 'INDEED', label: 'Indeed' },
  { value: 'DIRECT', label: 'Direct' },
  { value: 'REFERRAL', label: 'Referral' },
  { value: 'CV_LIBRARY', label: 'CV-Library' },
  { value: 'AGENCY', label: 'Agency' },
  { value: 'OTHER', label: 'Other' },
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AddApplicantSheet({ open, onOpenChange }: Props) {
  const { data: jobsData } = useJobs({ enabled: open });
  const activeJobs = (jobsData?.data ?? []).filter(
    (j) => j.status === 'ACTIVE' || j.status === 'PAUSED',
  );
  const { data: locationsData } = useLocations();
  const activeLocations = (locationsData ?? []).filter((l) => l.isActive);

  const cvInputRef = useRef<HTMLInputElement | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AddApplicantFormValues>({
    resolver: zodResolver(addApplicantSchema),
    defaultValues: {
      stage: 'APPLIED',
      gdprConsent: undefined as unknown as true,
    },
  });

  const selectedCv = watch('cv');

  const { mutateAsync, error: mutationError } = useAddApplicant();

  useEffect(() => {
    if (!open) reset();
  }, [open, reset]);

  const apiError = (() => {
    if (!mutationError) return null;
    const raw: unknown = mutationError;
    if (raw !== null && typeof raw === 'object') {
      const env = raw as Record<string, unknown>;
      if (env['error'] !== null && typeof env['error'] === 'object') {
        const msg = (env['error'] as Record<string, unknown>)['message'];
        if (typeof msg === 'string') return msg;
      }
      if (typeof env['message'] === 'string') return env['message'];
    }
    return String(mutationError);
  })();

  async function onSubmit(values: AddApplicantFormValues) {
    await mutateAsync(values);
    reset();
    onOpenChange(false);
  }

  function handleClose() {
    reset();
    onOpenChange(false);
  }

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-60 h-full"
        style={{ background: 'rgba(15,23,42,0.35)', backdropFilter: 'blur(2px)' }}
        onClick={handleClose}
      />

      {/* Sheet panel */}
      <div
        className="fixed top-0 right-0 z-60 flex flex-col h-full bg-white shadow-2xl"
        style={{ width: 480, maxWidth: 'calc(100vw - 32px)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between shrink-0 px-6 py-4"
          style={{ borderBottom: '1px solid #F1F5F9' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="flex items-center justify-center rounded-lg"
              style={{
                width: 32,
                height: 32,
                background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
              }}
            >
              <UserPlus size={15} color="white" />
            </div>
            <span className="text-[15px] font-semibold text-slate-800">Add Applicant</span>
          </div>
          <Button
            variant="ghost"
            onClick={handleClose}
            className="flex items-center justify-center rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors p-0 w-6! h-6!"
            aria-label="Close"
          >
            <X size={15} />
          </Button>
        </div>

        {/* Body */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col flex-1 overflow-y-auto"
          noValidate
        >
          <div className="flex flex-col gap-4 px-6 py-5">
            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="First Name" required error={errors.firstName?.message}>
                <Input
                  {...register('firstName')}
                  placeholder="e.g. Jane"
                  className={`${inputClass(!!errors.firstName)} h-9.5! rounded-xl`}
                />
              </Field>
              <Field label="Last Name" required error={errors.lastName?.message}>
                <Input
                  {...register('lastName')}
                  placeholder="e.g. Smith"
                  className={`${inputClass(!!errors.lastName)} h-9.5! rounded-xl`}
                />
              </Field>
            </div>

            {/* Email */}
            <Field label="Email Address" required error={errors.email?.message}>
              <Input
                {...register('email')}
                type="email"
                placeholder="jane.smith@example.com"
                className={`${inputClass(!!errors.email)} h-9.5! rounded-xl`}
              />
            </Field>

            {/* Phone + Current Title row */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Phone Number" error={errors.phone?.message}>
                <Input
                  {...register('phone')}
                  type="tel"
                  placeholder="+447700900000"
                  className={`${inputClass(!!errors.phone)} h-9.5! rounded-xl`}
                />
              </Field>
              <Field label="Current Title" error={errors.currentTitle?.message}>
                <Input
                  {...register('currentTitle')}
                  placeholder="e.g. Senior HR Advisor"
                  className={`${inputClass(!!errors.currentTitle)} h-9.5! rounded-xl`}
                />
              </Field>
            </div>

            {/* Job */}
            <Field label="Job" required error={errors.jobPostingId?.message}>
              <Controller
                name="jobPostingId"
                control={control}
                render={({ field }) => (
                  <Select value={field.value ?? ''} onValueChange={field.onChange}>
                    <SelectTrigger
                      className={`${triggerClass(!!errors.jobPostingId)} h-9.5! rounded-xl w-full`}
                    >
                      <SelectValue placeholder="Select a job…" />
                    </SelectTrigger>
                    <SelectContent>
                      {activeJobs.map((job) => (
                        <SelectItem key={job.id} value={job.id}>
                          {job.title}
                          {job.status === 'PAUSED' ? ' (Paused)' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            {/* Source + Stage row */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Source" error={errors.source?.message}>
                <Controller
                  name="source"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value ?? ''} onValueChange={field.onChange}>
                      <SelectTrigger
                        className={`${triggerClass(!!errors.source)} h-9.5! rounded-xl w-full`}
                      >
                        <SelectValue placeholder="Select source…" />
                      </SelectTrigger>
                      <SelectContent>
                        {SOURCE_OPTIONS.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
              <Field label="Stage" error={errors.stage?.message}>
                <Controller
                  name="stage"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value ?? ''} onValueChange={field.onChange}>
                      <SelectTrigger
                        className={`${triggerClass(!!errors.stage)} h-9.5! rounded-xl w-full`}
                      >
                        <SelectValue placeholder="Select stage…" />
                      </SelectTrigger>
                      <SelectContent>
                        {STAGE_OPTIONS.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            </div>

            {/* Location */}
            <Field label="Location" error={errors.location?.message}>
              <Controller
                name="location"
                control={control}
                render={({ field }) => (
                  <Select value={field.value ?? ''} onValueChange={field.onChange}>
                    <SelectTrigger
                      className={`${triggerClass(!!errors.location)} h-9.5! rounded-xl w-full`}
                    >
                      <SelectValue placeholder="Select location…" />
                    </SelectTrigger>
                    <SelectContent>
                      {activeLocations.map((l) => (
                        <SelectItem key={l.id} value={l.name}>
                          {l.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            {/* CV Upload (PE-191) */}
            <Field
              label="CV"
              error={errors.cv?.message as string | undefined}
              hint="Accepted formats: PDF, DOC, DOCX. Max size: 10MB"
            >
              <Input
                ref={cvInputRef}
                type="file"
                accept={`${ACCEPTED_CV_EXTENSIONS},${ACCEPTED_CV_MIME_TYPES.join(',')}`}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  setValue('cv', file ?? undefined, { shouldValidate: true });
                }}
              />
              {selectedCv instanceof File ? (
                <div
                  className="flex items-center justify-between rounded-[8px] px-3"
                  style={{
                    height: 38,
                    background: '#F5F3FF',
                    border: '1.5px solid #DDD6FE',
                  }}
                >
                  <div className="flex items-center gap-2 text-[12px] font-medium text-slate-700 truncate">
                    <FileText size={13} className="text-indigo-500 shrink-0" />
                    <span className="truncate">{selectedCv.name}</span>
                    <span className="text-slate-400 shrink-0">
                      ({Math.max(1, Math.round(selectedCv.size / 1024))} KB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setValue('cv', undefined, { shouldValidate: true });
                      if (cvInputRef.current) cvInputRef.current.value = '';
                    }}
                    className="ml-2 text-slate-400 hover:text-slate-600 shrink-0"
                    aria-label="Remove CV"
                  >
                    <X size={13} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => cvInputRef.current?.click()}
                  className={`${inputClass(!!errors.cv)} flex items-center gap-2 text-left`}
                >
                  <Upload size={13} className="text-slate-400 shrink-0" />
                  <span className="text-slate-400">Choose a file…</span>
                </button>
              )}
            </Field>

            {/* Cover Letter */}
            <Field label="Cover Letter" error={errors.coverLetter?.message}>
              <Textarea
                {...register('coverLetter')}
                placeholder="Optional cover letter text…"
                rows={6}
                maxLength={5000}
                className={`${textareaClass(!!errors.coverLetter)} min-h-27.5 rounded-xl`}
              />
            </Field>

            {/* GDPR Consent */}
            <div
              className="rounded-[8px] p-3"
              style={{ background: '#FFFBEB', border: '1px solid #FDE68A' }}
            >
              <Label className="flex items-start gap-2.5 cursor-pointer">
                <Input
                  type="checkbox"
                  {...register('gdprConsent')}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 cursor-pointer shrink-0"
                />
                <span className="text-[12px] text-slate-700 leading-relaxed">
                  <span className="font-semibold text-amber-700">GDPR Consent Required: </span>
                  Applicant has given explicit consent for their personal data to be collected and
                  processed in connection with this recruitment process in accordance with GDPR
                  requirements.
                </span>
              </Label>
              {errors.gdprConsent && (
                <p className="mt-1.5 text-[11px] text-red-500 pl-6">{errors.gdprConsent.message}</p>
              )}
            </div>
          </div>

          {/* API error banner */}
          {apiError && (
            <div
              className="mx-6 mb-2 rounded-[8px] px-3 py-2.5 text-[12px] text-red-700"
              style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}
            >
              {apiError}
            </div>
          )}

          {/* Footer */}
          <div
            className="flex items-center justify-between shrink-0 px-6 py-4 mt-auto"
            style={{ borderTop: '1px solid #F1F5F9' }}
          >
            <Button
              variant="outline"
              onClick={handleClose}
              className="text-[13px] font-medium text-slate-600 hover:text-slate-800 rounded-[8px] px-4 transition-colors h-9.5"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={isSubmitting}
              className="text-[13px] font-semibold text-white rounded-xl px-5 transition-opacity disabled:opacity-60 h-9.5"
            >
              {isSubmitting ? 'Adding…' : 'Add Applicant'}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}

function Field({
  label,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string | null | undefined;
  hint?: string | null | undefined;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-[12px] font-medium text-slate-600 mb-1">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-[11px] text-slate-400">{hint}</p>}
      {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
    </div>
  );
}

function inputClass(hasError: boolean) {
  const base =
    'w-full h-[38px] rounded-[8px] text-[13px] font-medium text-slate-700 outline-none bg-[#FAFAFA] px-3 transition-colors';
  const border = hasError
    ? 'border-[1.5px] border-red-400 focus:border-red-500'
    : 'border-[1.5px] border-[#E5E7EB] focus:border-indigo-400';
  return `${base} ${border}`;
}

function triggerClass(hasError: boolean) {
  const base = 'w-full h-[34px] rounded-[8px] text-[13px] font-medium bg-[#FAFAFA] px-3';
  const border = hasError ? 'border-red-400' : 'border-[#E5E7EB]';
  return `${base} ${border}`;
}

function textareaClass(hasError: boolean) {
  const base =
    'w-full rounded-[8px] text-[13px] font-medium text-slate-700 outline-none bg-[#FAFAFA] px-3 py-2 transition-colors resize-none';
  const border = hasError
    ? 'border-[1.5px] border-red-400 focus:border-red-500'
    : 'border-[1.5px] border-[#E5E7EB] focus:border-indigo-400';
  return `${base} ${border}`;
}
