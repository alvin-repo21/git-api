'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, FileText, AlertTriangle, AlertCircle } from 'lucide-react';
import { format, isValid, parse, parseISO } from 'date-fns';
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  DatePicker,
  SELECT_NONE,
  toSelectValue,
  fromSelectValue,
} from '@payezy/ui';

import { useJobs } from '../../hooks/useJobs';
import { useCandidatesForOffer } from '../../hooks/useCandidatesForOffer';
import { useCreateOffer } from '../../hooks/useCreateOffer';
import { useLocations } from '../../hooks/useRefData';
import { useUiStore } from '../../stores/uiStore';
import {
  createOfferSchema,
  createOfferDefaults,
  type CreateOfferFormValues,
} from '../../schemas/create-offer.schema';
import { SalaryPeriodSchema } from '@payezy/contracts';
import type {
  CandidatePickerItem,
  OfferLetterResponse,
  UpdateOfferLetter,
} from '@payezy/contracts';

// ── Constants ─────────────────────────────────────────────────────────────────

const EMPLOYMENT_TYPE_OPTIONS = [
  { value: 'PERMANENT', label: 'Permanent' },
  { value: 'FIXED_TERM', label: 'Fixed Term' },
  { value: 'CONTRACT', label: 'Contract' },
] as const;

const OFFER_TYPE_OPTIONS = [
  { value: 'FULL_TIME', label: 'Full Time' },
  { value: 'PART_TIME', label: 'Part Time' },
] as const;

const SALARY_PERIOD_OPTIONS = SalaryPeriodSchema.options.map((value) => ({
  value,
  label: { ANNUAL: 'per year', MONTHLY: 'per month', DAILY: 'per day', HOURLY: 'per hour' }[value],
}));

const WORK_MODEL_OPTIONS = [
  { value: 'ON_SITE', label: 'On-site' },
  { value: 'HYBRID', label: 'Hybrid' },
  { value: 'REMOTE', label: 'Remote' },
] as const;

// ── Props ─────────────────────────────────────────────────────────────────────

interface CreateOfferSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode?: 'create' | 'edit';
  offer?: OfferLetterResponse;
  onSave?: (body: UpdateOfferLetter) => Promise<void>;
  onUpdate?: () => void;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function CreateOfferSheet({
  open,
  onOpenChange,
  mode = 'create',
  offer,
  onSave,
  onUpdate,
}: CreateOfferSheetProps) {
  // ── Candidate picker state ───────────────────────────────────────────────────
  const [candidateSearch, setCandidateSearch] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<CandidatePickerItem | null>(null);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const addToast = useUiStore((s) => s.addToast);

  // ── Form ─────────────────────────────────────────────────────────────────────
  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateOfferFormValues>({
    resolver: zodResolver(createOfferSchema),
    defaultValues: createOfferDefaults as CreateOfferFormValues,
  });

  // Watch pension % to show BR-016 amber banner
  const employerPct = watch('employerPensionPct');
  const employeePct = watch('employeePensionPct');
  const showPensionWarning =
    (typeof employerPct === 'number' && employerPct < 3) ||
    (typeof employeePct === 'number' && employeePct < 5);

  // ── Data fetching ────────────────────────────────────────────────────────────
  const { data: jobsData } = useJobs({ enabled: open });
  const openJobs = (jobsData?.data ?? []).filter((j) => j.status === 'ACTIVE');
  const { data: locationsData } = useLocations();
  const activeLocations = (locationsData ?? []).filter((l) => l.isActive);

  const { data: candidateResults, isFetching: candidatesLoading } = useCandidatesForOffer(
    debouncedSearch,
    open,
  );

  // ── Mutation ─────────────────────────────────────────────────────────────────
  const {
    mutateAsync,
    error: mutationError,
    reset: resetMutation,
  } = useCreateOffer({
    onCleanSuccess: () => {
      addToast({ type: 'success', title: 'Offer saved successfully' });
      handleClose();
    },
    onWarnings: (offer) => {
      const warnings = offer.warnings ?? [];
      addToast({
        type: 'warning',
        title: 'Offer saved with compliance warnings',
        description: warnings.map((w) => w.message).join(' · '),
      });
      handleClose();
    },
  });

  // ── Effects ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!open) {
      reset(createOfferDefaults as CreateOfferFormValues);
      setCandidateSearch('');
      setDebouncedSearch('');
      setSelectedCandidate(null);
      setPickerOpen(false);
      resetMutation();
    }
  }, [open, reset, resetMutation]);

  // Pre-populate form when opening in edit mode
  useEffect(() => {
    if (!open || mode !== 'edit' || !offer) return;
    reset({
      applicationId: offer.applicationId as CreateOfferFormValues['applicationId'],
      jobPostingId: '',
      jobTitleOffered: offer.jobTitleOffered,
      salary: offer.salary,
      currency: offer.currency,
      salaryPeriod: offer.salaryPeriod ?? 'ANNUAL',
      bonusAmount: offer.bonusAmount ?? '',
      bonusDescription: offer.bonusDescription ?? '',
      workLocation: offer.workLocation ?? '',
      workModel: offer.workModel ?? undefined,
      employmentType: offer.employmentType ?? 'PERMANENT',
      offerType: offer.offerType ?? 'FULL_TIME',
      startDate: offer.startDate ? format(parseISO(offer.startDate), 'dd/MM/yyyy') : '',
      hoursPerWeek: offer.hoursPerWeek ? parseFloat(offer.hoursPerWeek) : 37.5,
      probationMonths: offer.probationMonths ?? 3,
      noticeEmployer: offer.noticeEmployer ?? '1 month',
      noticeEmployee: offer.noticeEmployee ?? '1 month',
      annualLeaveDays: offer.annualLeaveDays ?? 28,
      employerPensionPct: offer.employerPensionPct ? parseFloat(offer.employerPensionPct) : 3,
      employeePensionPct: offer.employeePensionPct ? parseFloat(offer.employeePensionPct) : 5,
      notes: offer.notes ?? '',
    });
  }, [open, mode, offer, reset]);

  // Debounce candidate search 300ms
  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      setDebouncedSearch(candidateSearch);
    }, 300);
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [candidateSearch]);

  // ── Handlers ─────────────────────────────────────────────────────────────────
  function handleClose() {
    reset(createOfferDefaults as CreateOfferFormValues);
    setCandidateSearch('');
    setDebouncedSearch('');
    setSelectedCandidate(null);
    setPickerOpen(false);
    resetMutation();
    onOpenChange(false);
  }

  function handleCandidateSelect(candidate: CandidatePickerItem) {
    setSelectedCandidate(candidate);
    setValue('applicationId', candidate.applicationId, { shouldValidate: true });
    setCandidateSearch([candidate.firstName, candidate.middleName, candidate.lastName].filter(Boolean).join(' '));
    setPickerOpen(false);
  }

  async function onSubmit(values: CreateOfferFormValues, action: 'draft' | 'submit') {
    if (mode === 'edit' && onSave) {
      const parsedDate = parse(values.startDate, 'dd/MM/yyyy', new Date());
      if (!isValid(parsedDate)) return;
      await onSave({
        jobTitleOffered: values.jobTitleOffered,
        salary: values.salary,
        currency: values.currency,
        salaryPeriod: values.salaryPeriod,
        bonusAmount: values.bonusAmount || undefined,
        bonusDescription: values.bonusDescription || undefined,
        workLocation: values.workLocation || undefined,
        workModel: values.workModel ?? undefined,
        employmentType: values.employmentType,
        offerType: values.offerType,
        startDate: format(parsedDate, 'yyyy-MM-dd'),
        hoursPerWeek: values.hoursPerWeek,
        probationMonths: values.probationMonths,
        noticeEmployer: values.noticeEmployer,
        noticeEmployee: values.noticeEmployee,
        annualLeaveDays: values.annualLeaveDays,
        employerPensionPct: values.employerPensionPct,
        employeePensionPct: values.employeePensionPct,
        notes: values.notes || undefined,
      } as UpdateOfferLetter);
      onUpdate?.();
      handleClose();
      return;
    }
    await mutateAsync({ values, action });
  }

  if (!open) return null;

  // ── API error ─────────────────────────────────────────────────────────────────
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

  const rtwNotConfirmed =
    selectedCandidate !== null && selectedCandidate.rightToWork !== 'CONFIRMED';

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
        className="fixed top-0 right-0 z-60 flex flex-col h-screen bg-white shadow-2xl"
        style={{ width: 520, maxWidth: 'calc(100vw - 32px)' }}
      >
        {/* ── Header ────────────────────────────────────────────────────────── */}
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
              <FileText size={15} color="white" />
            </div>
            <span className="text-[15px] font-semibold text-slate-800">
              {mode === 'edit' ? 'Edit Offer' : 'Create Offer'}
            </span>
          </div>
          <Button
            variant="ghost"
            onClick={handleClose}
            className="flex items-center justify-center rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors h-7 w-7 p-0"
            aria-label="Close"
          >
            <X size={15} />
          </Button>
        </div>

        {/* ── Body ──────────────────────────────────────────────────────────── */}
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* API error banner */}
          {apiError && (
            <div
              className="mx-6 mt-4 rounded-[8px] px-3 py-2.5"
              style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}
            >
              <p className="text-[12px] text-red-700">{apiError}</p>
            </div>
          )}

          {/* Re-approval warning — editing an already-approved offer resets it to pending */}
          {mode === 'edit' && offer?.status === 'APPROVED' && (
            <div
              className="mx-6 mt-4 rounded-[8px] px-3 py-2.5 flex items-start gap-2"
              style={{ background: '#FFFBEB', border: '1px solid #FDE68A' }}
            >
              <AlertTriangle size={13} className="text-amber-600 mt-0.5 shrink-0" />
              <p className="text-[12px] text-amber-700">
                Saving will move this offer back to <strong>Pending Approval</strong>.
              </p>
            </div>
          )}

          <div className="flex flex-col gap-5 px-6 py-5">
            {/* ── Section 1: Candidate & Job ─────────────────────────────────── */}
            {mode !== 'edit' && (
              <Section title="Candidate & Job">
                {/* Candidate picker */}
                <Field label="Candidate" required error={errors.applicationId?.message}>
                  {/* Hidden field for applicationId */}
                  <Input type="hidden" {...register('applicationId')} />
                  <div className="relative">
                    <Input
                      value={candidateSearch}
                      onChange={(e) => {
                        setCandidateSearch(e.target.value);
                        setPickerOpen(true);
                        if (!e.target.value) {
                          setSelectedCandidate(null);
                          setValue(
                            'applicationId',
                            '' as string as `${string}-${string}-${string}-${string}-${string}`,
                            { shouldValidate: false },
                          );
                        }
                      }}
                      onFocus={() => setPickerOpen(true)}
                      placeholder="Search candidates in Offer stage…"
                      className={`${inputClass(!!errors.applicationId)} h-9.5! rounded-xl`}
                      autoComplete="off"
                    />
                    {candidatesLoading && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400">
                        Searching…
                      </span>
                    )}
                    {/* Dropdown */}
                    {pickerOpen && (
                      <div
                        className="absolute left-0 right-0 top-full mt-1 rounded-[8px] bg-white shadow-lg z-10 overflow-hidden"
                        style={{ border: '1px solid #E5E7EB', maxHeight: 240 }}
                      >
                        {!candidatesLoading &&
                        (!candidateResults || candidateResults.length === 0) ? (
                          <div className="px-3 py-2.5 text-[12px] text-slate-400">
                            No candidates in Offer stage
                          </div>
                        ) : (
                          <div className="overflow-y-auto" style={{ maxHeight: 240 }}>
                            {(candidateResults ?? []).map((c) => (
                              <button
                                key={c.applicationId}
                                type="button"
                                onClick={() => handleCandidateSelect(c)}
                                className="w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div>
                                    <span className="text-[13px] font-medium text-slate-800">
                                      {[c.firstName, c.middleName, c.lastName].filter(Boolean).join(' ')}
                                    </span>
                                    <span className="text-[12px] text-slate-400 ml-2">
                                      {c.email}
                                    </span>
                                  </div>
                                  <span
                                    className="text-[10px] font-medium px-1.5 py-0.5 rounded-full shrink-0"
                                    style={{
                                      background: '#EEF2FF',
                                      color: '#6366F1',
                                    }}
                                  >
                                    {c.stage.replace(/_/g, ' ')}
                                  </span>
                                </div>
                                {c.rightToWork !== 'CONFIRMED' && (
                                  <div className="flex items-center gap-1 mt-0.5">
                                    <AlertTriangle size={10} className="text-amber-500" />
                                    <span className="text-[10px] text-amber-600">
                                      RTW not confirmed
                                    </span>
                                  </div>
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  {/* Inline BR-013 RTW warning for selected candidate */}
                  {rtwNotConfirmed && (
                    <div
                      className="mt-1.5 flex items-start gap-1.5 rounded-[6px] px-2.5 py-1.5"
                      style={{ background: '#FFFBEB', border: '1px solid #FDE68A' }}
                    >
                      <AlertCircle size={12} className="text-amber-600 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-amber-700">
                        Right to Work has not been confirmed for this candidate. Verify before
                        issuing an offer (BR-013).
                      </p>
                    </div>
                  )}
                </Field>

                {/* Job dropdown */}
                <Field label="Job" error={errors.jobPostingId?.message}>
                  <Controller
                    name="jobPostingId"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value ?? ''} onValueChange={field.onChange}>
                        <SelectTrigger
                          className={`${triggerClass(!!errors.jobPostingId)} h-9.5! rounded-xl w-full`}
                        >
                          <SelectValue placeholder="Select an open job (optional)…" />
                        </SelectTrigger>
                        <SelectContent>
                          {openJobs.map((job) => (
                            <SelectItem key={job.id} value={job.id}>
                              {job.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
              </Section>
            )}

            {/* ── Section 2: Role Details ────────────────────────────────────── */}
            <Section title="Role Details">
              <Field label="Job Title Offered" required error={errors.jobTitleOffered?.message}>
                <Input
                  {...register('jobTitleOffered')}
                  placeholder="e.g. Senior HR Advisor"
                  className={`${inputClass(!!errors.jobTitleOffered)} h-9.5! rounded-xl`}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Employment Type" required error={errors.employmentType?.message}>
                  <Controller
                    name="employmentType"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value ?? ''} onValueChange={field.onChange}>
                        <SelectTrigger
                          className={`${triggerClass(!!errors.employmentType)} h-9.5! rounded-xl w-full`}
                        >
                          <SelectValue placeholder="Select Employment Type" />
                        </SelectTrigger>
                        <SelectContent>
                          {EMPLOYMENT_TYPE_OPTIONS.map((o) => (
                            <SelectItem key={o.value} value={o.value}>
                              {o.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
                <Field label="Offer Type" required error={errors.offerType?.message}>
                  <Controller
                    name="offerType"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value ?? ''} onValueChange={field.onChange}>
                        <SelectTrigger
                          className={`${triggerClass(!!errors.offerType)} h-9.5! rounded-xl w-full`}
                        >
                          <SelectValue placeholder="Select Offer Type" />
                        </SelectTrigger>
                        <SelectContent>
                          {OFFER_TYPE_OPTIONS.map((o) => (
                            <SelectItem key={o.value} value={o.value}>
                              {o.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
              </div>
            </Section>

            {/* ── Section 3: Compensation ────────────────────────────────────── */}
            <Section title="Compensation">
              {/* Salary + Period inline */}
              <div className="grid grid-cols-[1fr_auto] gap-2 items-start">
                <Field label="Salary (£)" required error={errors.salary?.message}>
                  <Input
                    {...register('salary')}
                    placeholder="e.g. 45000"
                    className={`${inputClass(!!errors.salary)} h-9.5! rounded-xl`}
                  />
                </Field>
                <Field label="Period" error={errors.salaryPeriod?.message}>
                  <Controller
                    name="salaryPeriod"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value ?? ''} onValueChange={field.onChange}>
                        <SelectTrigger
                          className={`${triggerClass(!!errors.salaryPeriod)} h-9.5! rounded-xl`}
                          style={{ minWidth: 110 }}
                        >
                          <SelectValue placeholder="Select Period" />
                        </SelectTrigger>
                        <SelectContent>
                          {SALARY_PERIOD_OPTIONS.map((o) => (
                            <SelectItem key={o.value} value={o.value}>
                              {o.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
              </div>

              {/* Bonus Amount + Description */}
              <div className="grid grid-cols-2 gap-3">
                <Field label="Bonus Amount (£)" error={errors.bonusAmount?.message}>
                  <Input
                    {...register('bonusAmount')}
                    placeholder="Optional"
                    className={`${inputClass(!!errors.bonusAmount)} h-9.5! rounded-xl`}
                  />
                </Field>
                <Field label="Bonus Description" error={errors.bonusDescription?.message}>
                  <Input
                    {...register('bonusDescription')}
                    placeholder="e.g. Performance bonus"
                    className={`${inputClass(!!errors.bonusDescription)} h-9.5! rounded-xl`}
                  />
                </Field>
              </div>
            </Section>

            {/* ── Section 4: Work & Terms ────────────────────────────────────── */}
            <Section title="Work & Terms">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Work Location" error={errors.workLocation?.message}>
                  <Controller
                    name="workLocation"
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={toSelectValue(field.value)}
                        onValueChange={(v) => field.onChange(fromSelectValue(v))}
                      >
                        <SelectTrigger className="w-full h-9.5! rounded-xl">
                          <SelectValue placeholder="Select location" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={SELECT_NONE}>Select location</SelectItem>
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
                <Field label="Work Model" error={errors.workModel?.message}>
                  <Controller
                    name="workModel"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value ?? ''} onValueChange={field.onChange}>
                        <SelectTrigger
                          className={`${triggerClass(!!errors.workModel)} h-9.5! rounded-xl w-full`}
                        >
                          <SelectValue placeholder="Select Work Model" />
                        </SelectTrigger>
                        <SelectContent>
                          {WORK_MODEL_OPTIONS.map((o) => (
                            <SelectItem key={o.value} value={o.value}>
                              {o.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
              </div>

              <Field label="Start Date" required error={errors.startDate?.message}>
                <Controller
                  name="startDate"
                  control={control}
                  render={({ field }) => {
                    const iso = (() => {
                      if (!field.value) return undefined;
                      const p = field.value.split('/');
                      if (p.length !== 3 || !p[2] || p[2].length !== 4) return undefined;
                      return `${p[2]}-${(p[1] ?? '').padStart(2, '0')}-${(p[0] ?? '').padStart(2, '0')}`;
                    })();
                    return (
                      <DatePicker
                        value={iso}
                        onChange={(v) => {
                          if (!v) {
                            field.onChange('');
                            return;
                          }
                          const p = v.split('-');
                          if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return;
                          field.onChange(`${p[2]}/${p[1]}/${p[0]}`);
                        }}
                        placeholder="Pick a start date"
                        disablePast
                        className="h-9.5! rounded-xl"
                      />
                    );
                  }}
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Hours per Week" error={errors.hoursPerWeek?.message}>
                  <Input
                    {...register('hoursPerWeek')}
                    type="number"
                    step="0.5"
                    min={1}
                    max={168}
                    placeholder="37.5"
                    className={`${inputClass(!!errors.hoursPerWeek)} h-9.5! rounded-xl`}
                  />
                </Field>
                <Field label="Probation (months)" error={errors.probationMonths?.message}>
                  <Input
                    {...register('probationMonths')}
                    type="number"
                    min={0}
                    max={24}
                    placeholder="3"
                    className={`${inputClass(!!errors.probationMonths)} h-9.5! rounded-xl`}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Notice — Employer" error={errors.noticeEmployer?.message}>
                  <Input
                    {...register('noticeEmployer')}
                    placeholder="e.g. 1 month"
                    className={`${inputClass(!!errors.noticeEmployer)} h-9.5! rounded-xl`}
                  />
                </Field>
                <Field label="Notice — Employee" error={errors.noticeEmployee?.message}>
                  <Input
                    {...register('noticeEmployee')}
                    placeholder="e.g. 1 month"
                    className={`${inputClass(!!errors.noticeEmployee)} h-9.5! rounded-xl`}
                  />
                </Field>
              </div>

              {/* BR-015: ≥28 day minimum enforced in schema */}
              <Field
                label="Annual Leave (days)"
                required
                error={errors.annualLeaveDays?.message}
                hint="UK minimum: 28 days (Working Time Regulations 1998)"
              >
                <Input
                  {...register('annualLeaveDays')}
                  type="number"
                  min={28}
                  max={365}
                  placeholder="28"
                  className={`${inputClass(!!errors.annualLeaveDays)} h-9.5! rounded-xl`}
                />
              </Field>

              <Field label="Additional Notes" error={errors.notes?.message}>
                <Textarea
                  {...register('notes')}
                  placeholder="Any additional terms or conditions…"
                  rows={3}
                  className={`${textareaClass(!!errors.notes)} min-h-25! rounded-xl`}
                />
              </Field>
            </Section>

            {/* ── Section 5: Pension ─────────────────────────────────────────── */}
            <Section title="Pension (Auto-enrolment)">
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Employer Contribution (%)"
                  required
                  error={errors.employerPensionPct?.message}
                >
                  <Input
                    {...register('employerPensionPct')}
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    placeholder="3"
                    className={`${inputClass(!!errors.employerPensionPct)} h-9.5! rounded-xl`}
                  />
                </Field>
                <Field
                  label="Employee Contribution (%)"
                  required
                  error={errors.employeePensionPct?.message}
                >
                  <Input
                    {...register('employeePensionPct')}
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    placeholder="5"
                    className={`${inputClass(!!errors.employeePensionPct)} h-9.5! rounded-xl`}
                  />
                </Field>
              </div>

              {/* BR-016 amber banner — non-blocking, shows in real-time */}
              {showPensionWarning && (
                <div
                  className="flex items-start gap-2 rounded-[8px] px-3 py-2.5"
                  style={{ background: '#FFFBEB', border: '1px solid #FDE68A' }}
                >
                  <AlertTriangle size={13} className="text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[12px] font-semibold text-amber-800 mb-0.5">
                      Pension below auto-enrolment minimums (BR-016)
                    </p>
                    <ul className="text-[11px] text-amber-700 space-y-0.5">
                      {typeof employerPct === 'number' && employerPct < 3 && (
                        <li>Employer contribution is below the 3% UK minimum</li>
                      )}
                      {typeof employeePct === 'number' && employeePct < 5 && (
                        <li>Employee contribution is below the 5% UK minimum</li>
                      )}
                    </ul>
                    <p className="text-[10px] text-amber-600 mt-1">
                      You can still submit — this is a warning, not a block.
                    </p>
                  </div>
                </div>
              )}
            </Section>
          </div>
        </div>

        {/* ── Footer ────────────────────────────────────────────────────────── */}
        <div
          className="flex items-center justify-between shrink-0 px-6 py-4"
          style={{ borderTop: '1px solid #F1F5F9' }}
        >
          <Button
            variant="outline"
            onClick={handleClose}
            className="text-[13px] font-medium text-slate-600 hover:text-slate-800 rounded-[8px] px-4 transition-colors h-10!"
          >
            Cancel
          </Button>

          {mode === 'edit' ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmit((v) => onSubmit(v, 'draft'))}
              className="text-[13px] font-semibold text-white rounded-xl px-5 transition-opacity disabled:opacity-60"
              style={{ height: 36, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
            >
              {isSubmitting ? 'Saving…' : 'Save Changes'}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit((v) => onSubmit(v, 'draft'))}
                className="text-[13px] font-medium text-slate-700 border border-slate-200 bg-white hover:bg-slate-50 rounded-xl px-4 transition-colors disabled:opacity-60"
                style={{ height: 36 }}
              >
                {isSubmitting ? 'Saving…' : 'Save as Draft'}
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit((v) => onSubmit(v, 'submit'))}
                className="text-[13px] font-semibold text-white rounded-xl px-5 transition-opacity disabled:opacity-60"
                style={{ height: 36, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
              >
                {isSubmitting ? 'Submitting…' : 'Submit for Approval'}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ── Helper components ─────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3
        className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3"
        style={{ letterSpacing: '0.06em' }}
      >
        {title}
      </h3>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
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
  hint?: string;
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
    'w-full h-[34px] rounded-[8px] text-[13px] font-medium text-slate-700 outline-none bg-[#FAFAFA] px-3 transition-colors';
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
