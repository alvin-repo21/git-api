'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { X, FileText, AlertTriangle, AlertCircle } from 'lucide-react';
import { Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@payezy/ui';
import { useUiStore } from '../../stores/uiStore';

// ── Dummy data ────────────────────────────────────────────────────────────────

const DUMMY_JOBS = [
  { id: 'job-001', title: 'Senior Software Engineer' },
  { id: 'job-002', title: 'Product Manager' },
  { id: 'job-003', title: 'UX Designer' },
  { id: 'job-004', title: 'DevOps Engineer' },
  { id: 'job-005', title: 'Data Analyst' },
];

const DUMMY_CANDIDATES = [
  {
    applicationId: 'app-001',
    firstName: 'Sarah',
    lastName: 'Mitchell',
    email: 'sarah.mitchell@example.com',
    stage: 'OFFER',
    rightToWork: 'CONFIRMED' as const,
  },
  {
    applicationId: 'app-002',
    firstName: 'Marcus',
    lastName: 'Thompson',
    email: 'marcus.t@example.com',
    stage: 'OFFER',
    rightToWork: 'CONFIRMED' as const,
  },
  {
    applicationId: 'app-003',
    firstName: 'Priya',
    lastName: 'Sharma',
    email: 'priya.sharma@example.com',
    stage: 'SCREENING',
    rightToWork: 'PENDING' as const,
  },
  {
    applicationId: 'app-004',
    firstName: 'Daniel',
    lastName: 'Foster',
    email: 'd.foster@example.com',
    stage: 'OFFER',
    rightToWork: 'CONFIRMED' as const,
  },
  {
    applicationId: 'app-005',
    firstName: 'Olivia',
    lastName: 'Patel',
    email: 'olivia.p@example.com',
    stage: 'ASSESSMENT',
    rightToWork: 'CONFIRMED' as const,
  },
];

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

const SALARY_PERIOD_OPTIONS = [
  { value: 'ANNUAL', label: 'per year' },
  { value: 'MONTHLY', label: 'per month' },
  { value: 'HOURLY', label: 'per hour' },
] as const;

const WORK_MODEL_OPTIONS = [
  { value: 'ON_SITE', label: 'On-site' },
  { value: 'HYBRID', label: 'Hybrid' },
  { value: 'REMOTE', label: 'Remote' },
] as const;

// ── Types ─────────────────────────────────────────────────────────────────────

interface FormValues {
  applicationId: string;
  jobPostingId: string;
  jobTitleOffered: string;
  employmentType: string;
  offerType: string;
  salary: string;
  salaryPeriod: string;
  bonusAmount: string;
  bonusDescription: string;
  workLocation: string;
  workModel: string;
  startDate: string;
  hoursPerWeek: string;
  probationMonths: string;
  noticeEmployer: string;
  noticeEmployee: string;
  annualLeaveDays: string;
  notes: string;
  employerPensionPct: string;
  employeePensionPct: string;
}

const DEFAULTS: FormValues = {
  applicationId: '',
  jobPostingId: '',
  jobTitleOffered: '',
  employmentType: '',
  offerType: '',
  salary: '',
  salaryPeriod: 'ANNUAL',
  bonusAmount: '',
  bonusDescription: '',
  workLocation: '',
  workModel: '',
  startDate: '',
  hoursPerWeek: '',
  probationMonths: '',
  noticeEmployer: '',
  noticeEmployee: '',
  annualLeaveDays: '',
  notes: '',
  employerPensionPct: '',
  employeePensionPct: '',
};

interface CreateOfferSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function CreateOfferSheet({ open, onOpenChange }: CreateOfferSheetProps) {
  const [candidateSearch, setCandidateSearch] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<
    (typeof DUMMY_CANDIDATES)[number] | null
  >(null);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addToast = useUiStore((s) => s.addToast);

  const { register, handleSubmit, control, reset, watch, setValue } = useForm<FormValues>({
    defaultValues: DEFAULTS,
  });

  const employerPct = watch('employerPensionPct');
  const employeePct = watch('employeePensionPct');
  const showPensionWarning =
    (employerPct !== '' && Number(employerPct) < 3) ||
    (employeePct !== '' && Number(employeePct) < 5);

  const candidateResults = debouncedSearch
    ? DUMMY_CANDIDATES.filter((c) =>
        `${c.firstName} ${c.lastName} ${c.email}`
          .toLowerCase()
          .includes(debouncedSearch.toLowerCase()),
      )
    : DUMMY_CANDIDATES;

  useEffect(() => {
    if (!open) {
      reset(DEFAULTS);
      setCandidateSearch('');
      setDebouncedSearch('');
      setSelectedCandidate(null);
      setPickerOpen(false);
    }
  }, [open, reset]);

  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => setDebouncedSearch(candidateSearch), 300);
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [candidateSearch]);

  function handleClose() {
    reset(DEFAULTS);
    setCandidateSearch('');
    setDebouncedSearch('');
    setSelectedCandidate(null);
    setPickerOpen(false);
    onOpenChange(false);
  }

  function handleCandidateSelect(candidate: (typeof DUMMY_CANDIDATES)[number]) {
    setSelectedCandidate(candidate);
    setValue('applicationId', candidate.applicationId);
    setCandidateSearch(`${candidate.firstName} ${candidate.lastName}`);
    setPickerOpen(false);
  }

  async function onSubmit(_values: FormValues, action: 'draft' | 'submit') {
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 800));
    setIsSubmitting(false);
    addToast({
      type: 'success',
      title: action === 'draft' ? 'Draft saved successfully' : 'Offer submitted for approval',
    });
    handleClose();
  }

  if (!open) return null;

  const rtwNotConfirmed =
    selectedCandidate !== null && selectedCandidate.rightToWork !== 'CONFIRMED';

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        style={{ background: 'rgba(15,23,42,0.35)', backdropFilter: 'blur(2px)' }}
        onClick={handleClose}
      />
      <div
        className="fixed top-0 right-0 z-50 flex flex-col h-screen bg-white shadow-2xl"
        style={{ width: 560, maxWidth: 'calc(100vw - 32px)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between shrink-0 px-6 py-4"
          style={{ borderBottom: '1px solid #F1F5F9' }}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-[16px] font-black text-gray-900">Create New Offer</span>
          </div>
          <button
            onClick={handleClose}
            className="flex items-center justify-center rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            style={{ width: 28, height: 28 }}
            aria-label="Close"
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-col flex-1 overflow-y-auto">
          <div className="flex flex-col gap-5 px-6 py-5">
            {/* Section 1: Candidate & Job */}
            <div className="flex-1 space-y-3">
              <div className="text-[11px] font-black text-gray-400 uppercase tracking-wide pt-4 pb-1 mb-1">
                Candidate & Role
              </div>
              <Field label="Candidate" required>
                <input type="hidden" {...register('applicationId')} />
                <div className="relative">
                  <input
                    value={candidateSearch}
                    onChange={(e) => {
                      setCandidateSearch(e.target.value);
                      setPickerOpen(true);
                      if (!e.target.value) {
                        setSelectedCandidate(null);
                        setValue('applicationId', '');
                      }
                    }}
                    onFocus={() => setPickerOpen(true)}
                    placeholder="Search by name or email…"
                    className={inputClass(false)}
                    autoComplete="off"
                  />
                  {pickerOpen && (
                    <div
                      className="absolute left-0 right-0 top-full mt-1 rounded-[8px] bg-white shadow-lg z-10 overflow-hidden"
                      style={{ border: '1px solid #E5E7EB', maxHeight: 240 }}
                    >
                      {candidateResults.length === 0 ? (
                        <div className="px-3 py-2.5 text-[12px] text-slate-400">
                          No candidates found
                        </div>
                      ) : (
                        <div className="overflow-y-auto" style={{ maxHeight: 240 }}>
                          {candidateResults.map((c) => (
                            <button
                              key={c.applicationId}
                              type="button"
                              onClick={() => handleCandidateSelect(c)}
                              className="w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div>
                                  <span className="text-[13px] font-medium text-slate-800">
                                    {c.firstName} {c.lastName}
                                  </span>
                                  <span className="text-[12px] text-slate-400 ml-2">{c.email}</span>
                                </div>
                                <span
                                  className="text-[10px] font-medium px-1.5 py-0.5 rounded-full shrink-0"
                                  style={{ background: '#EEF2FF', color: '#6366F1' }}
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
                {rtwNotConfirmed && (
                  <div
                    className="mt-1.5 flex items-start gap-1.5 rounded-md px-2.5 py-1.5"
                    style={{ background: '#FFFBEB', border: '1px solid #FDE68A' }}
                  >
                    <AlertCircle size={12} className="text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-amber-700">
                      Right to Work has not been confirmed for this candidate. Verify before issuing
                      an offer (BR-013).
                    </p>
                  </div>
                )}
              </Field>

              <Field label="Job">
                <Controller
                  name="jobPostingId"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={triggerClass(false)}>
                        <SelectValue placeholder="Select an open job (optional)…" />
                      </SelectTrigger>
                      <SelectContent>
                        {DUMMY_JOBS.map((job) => (
                          <SelectItem key={job.id} value={job.id}>
                            {job.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            </div>

            {/* Section 2: Role Details */}
            <Section title="Role Details">
              <Field label="Job Title Offered" required>
                <input
                  {...register('jobTitleOffered')}
                  placeholder="e.g. Senior HR Advisor"
                  className={inputClass(false)}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Employment Type" required>
                  <Controller
                    name="employmentType"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className={triggerClass(false)}>
                          <SelectValue placeholder="Select…" />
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
                <Field label="Offer Type" required>
                  <Controller
                    name="offerType"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className={triggerClass(false)}>
                          <SelectValue placeholder="Select…" />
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

            {/* Section 3: Compensation */}
            <Section title="Compensation">
              <div className="grid grid-cols-[1fr_auto] gap-2 items-start">
                <Field label="Salary (£)" required>
                  <input
                    {...register('salary')}
                    placeholder="e.g. 45000"
                    className={inputClass(false)}
                  />
                </Field>
                <Field label="Period">
                  <Controller
                    name="salaryPeriod"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className={triggerClass(false)} style={{ minWidth: 110 }}>
                          <SelectValue />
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
              <div className="grid grid-cols-2 gap-3">
                <Field label="Bonus Amount (£)">
                  <input
                    {...register('bonusAmount')}
                    placeholder="Optional"
                    className={inputClass(false)}
                  />
                </Field>
                <Field label="Bonus Description">
                  <input
                    {...register('bonusDescription')}
                    placeholder="e.g. Performance bonus"
                    className={inputClass(false)}
                  />
                </Field>
              </div>
            </Section>

            {/* Section 4: Work & Terms */}
            <Section title="Work & Terms">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Work Location">
                  <input
                    {...register('workLocation')}
                    placeholder="e.g. London, EC1A"
                    className={inputClass(false)}
                  />
                </Field>
                <Field label="Work Model">
                  <Controller
                    name="workModel"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className={triggerClass(false)}>
                          <SelectValue placeholder="Select…" />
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
              <Field label="Start Date (DD/MM/YYYY)" required>
                <input
                  {...register('startDate')}
                  placeholder="e.g. 01/09/2026"
                  className={inputClass(false)}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Hours per Week">
                  <input
                    {...register('hoursPerWeek')}
                    type="number"
                    step="0.5"
                    min={1}
                    max={168}
                    placeholder="37.5"
                    className={inputClass(false)}
                  />
                </Field>
                <Field label="Probation (months)">
                  <input
                    {...register('probationMonths')}
                    type="number"
                    min={0}
                    max={24}
                    placeholder="3"
                    className={inputClass(false)}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Notice — Employer">
                  <input
                    {...register('noticeEmployer')}
                    placeholder="e.g. 1 month"
                    className={inputClass(false)}
                  />
                </Field>
                <Field label="Notice — Employee">
                  <input
                    {...register('noticeEmployee')}
                    placeholder="e.g. 1 month"
                    className={inputClass(false)}
                  />
                </Field>
              </div>
              <Field
                label="Annual Leave (days)"
                required
                hint="UK minimum: 28 days (Working Time Regulations 1998)"
              >
                <input
                  {...register('annualLeaveDays')}
                  type="number"
                  min={28}
                  max={365}
                  placeholder="28"
                  className={inputClass(false)}
                />
              </Field>
              <Field label="Additional Notes">
                <textarea
                  {...register('notes')}
                  placeholder="Any additional terms or conditions…"
                  rows={3}
                  className={textareaClass(false)}
                />
              </Field>
            </Section>

            {/* Section 5: Pension */}
            <Section title="Pension (Auto-enrolment)">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Employer Contribution (%)" required>
                  <input
                    {...register('employerPensionPct')}
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    placeholder="3"
                    className={inputClass(false)}
                  />
                </Field>
                <Field label="Employee Contribution (%)" required>
                  <input
                    {...register('employeePensionPct')}
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    placeholder="5"
                    className={inputClass(false)}
                  />
                </Field>
              </div>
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
                      {employerPct !== '' && Number(employerPct) < 3 && (
                        <li>Employer contribution is below the 3% UK minimum</li>
                      )}
                      {employeePct !== '' && Number(employeePct) < 5 && (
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

        {/* Footer */}
        <div
          className="flex items-center justify-between shrink-0 px-6 py-4"
          style={{ borderTop: '1px solid #F1F5F9' }}
        >
          <Button
            variant="ghost"
            onClick={handleClose}
            className="text-[13px] font-medium text-slate-600 hover:text-slate-800 rounded-[8px] px-4 transition-colors h-8.5"
          >
            Cancel
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              disabled={isSubmitting}
              onClick={handleSubmit((v) => onSubmit(v, 'draft'))}
              className="text-[13px] font-medium text-slate-700 border border-slate-200 bg-white hover:bg-slate-50 rounded-xl px-4 transition-colors disabled:opacity-60 h-8.5"
            >
              {isSubmitting ? 'Saving…' : 'Save as Draft'}
            </Button>
            <Button
              variant="primary"
              disabled={isSubmitting}
              onClick={handleSubmit((v) => onSubmit(v, 'submit'))}
              className="text-[13px] font-semibold text-white rounded-xl px-5 transition-opacity disabled:opacity-60 h-8.5"
            >
              {isSubmitting ? 'Submitting…' : 'Save & Submit for Approval'}
            </Button>
          </div>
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
  error?: string;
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
