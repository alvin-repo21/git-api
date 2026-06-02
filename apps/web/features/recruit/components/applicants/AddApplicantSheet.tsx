'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { X, UserPlus, Pencil, FileText, Upload, Lock, Plus, Search } from 'lucide-react';
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Textarea,
} from '@payezy/ui';

import { useJobs } from '../../hooks/useJobs';
import { useAddApplicant } from '../../hooks/useAddApplicant';
import { useTags } from '../../hooks/useTags';
import { useCreateTag } from '../../hooks/useCreateTag';
import { useApplicantDetail } from '../../hooks/useApplicantDetail';
import { useAuthStore } from '../../stores/authStore';
import { useUiStore } from '../../stores/uiStore';
import {
  lookupCandidatesByEmail,
  updateCandidate,
  uploadCandidateCv,
  fetchCandidateCvUrl,
  parseCvForFields,
  type CandidateEmailLookupResult,
  type ParsedCvFields,
} from '../../api/candidates';
import { fetchApplicants } from '../../api/applicants';
import {
  ACCEPTED_CV_EXTENSIONS,
  ACCEPTED_CV_MIME_TYPES,
  MAX_CV_SIZE_BYTES,
  addApplicantSchema,
  type AddApplicantFormValues,
} from '../../schemas/add-applicant.schema';
import type { TagResponse } from '../../api/applicants';
import EmploymentPreferenceSegmentedControl from './EmploymentPreferenceSegmentedControl';

// Explicit empty state for every form field. Passed to reset() on close so that
// RHF's _defaultValues is also overwritten — preventing the pre-fill reset() call
// from leaving stale edit data as the "defaults" that no-arg reset() would restore.
const FORM_EMPTY_VALUES = {
  firstName: '',
  middleName: '',
  lastName: '',
  email: '',
  phone: '',
  currentTitle: '',
  jobPostingId: '' as AddApplicantFormValues['jobPostingId'],
  stage: 'APPLIED' as AddApplicantFormValues['stage'],
  source: undefined as AddApplicantFormValues['source'],
  employmentPreference: undefined as unknown as AddApplicantFormValues['employmentPreference'],
  addressLine1: '',
  addressLine2: '',
  town: '',
  county: '',
  postcode: '',
  coverLetter: '',
  cv: undefined as AddApplicantFormValues['cv'],
  tagIds: [] as AddApplicantFormValues['tagIds'],
  gdprConsent: undefined as unknown as true,
};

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

function useDebouncedValue<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  applicantId?: string;
}

export default function AddApplicantSheet({ open, onOpenChange, applicantId }: Props) {
  const tenantId = useAuthStore((s) => s.activeTenantId) ?? '';
  const isEditMode = !!applicantId;
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  const { data: jobsData } = useJobs({ enabled: open, limit: 100 });

  const cvInputRef = useRef<HTMLInputElement | null>(null);

  // ── Email lookup state ────────────────────────────────────────────────────
  const [emailQuery, setEmailQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set());
  const [lockedFields, setLockedFields] = useState<Set<keyof AddApplicantFormValues>>(new Set());
  const [prefillCandidateId, setPrefillCandidateId] = useState<string | null>(null);

  // ── PE-336: CV parse-preview state ────────────────────────────────────────
  const [cvParseStatus, setCvParseStatus] = useState<'idle' | 'parsing' | 'done' | 'error'>('idle');
  // Fields most recently auto-filled from the CV — drives the "from CV" marker.
  // A field is removed from the set as soon as the user edits it.
  const [cvFilledFields, setCvFilledFields] = useState<Set<keyof AddApplicantFormValues>>(
    new Set(),
  );

  // ── Edit-mode: fetch full applicant detail (candidate + application + tags) ──
  const { data: editDetail } = useApplicantDetail(
    isEditMode && open ? (applicantId ?? null) : null,
  );

  const editCandidateId = editDetail?.candidate.id ?? null;

  // Fetch presigned CV URL — covers both edit mode (editCandidateId) and email-match prefill
  // (prefillCandidateId). Valid for 1 h; stale at 50 min.
  const activeCvCandidateId = editCandidateId ?? prefillCandidateId;
  const { data: existingCvUrl } = useQuery({
    queryKey: ['candidate-cv', tenantId, activeCvCandidateId],
    queryFn: () => fetchCandidateCvUrl(tenantId, activeCvCandidateId!),
    enabled:
      !!tenantId &&
      !!activeCvCandidateId &&
      (!!editDetail?.candidate.cvS3Key || !!prefillCandidateId),
    staleTime: 50 * 60 * 1000,
    gcTime: 55 * 60 * 1000,
  });

  // ── Email lookup via TanStack Query (replaces useEffect+fetch) ────────────
  const debouncedEmail = useDebouncedValue(emailQuery, 350);
  const isValidEmailQuery = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(debouncedEmail);

  const { data: suggestionData, isFetching: loadingSuggestions } = useQuery({
    queryKey: ['email-lookup', tenantId, debouncedEmail],
    queryFn: () => lookupCandidatesByEmail(tenantId!, debouncedEmail),
    enabled: !isEditMode && debouncedEmail.length >= 3 && !!tenantId,
    staleTime: 10_000,
  });
  const suggestions = useMemo(() => suggestionData?.results ?? [], [suggestionData]);

  const { data: appliedJobsQueryData } = useQuery({
    queryKey: ['applied-jobs-lookup', tenantId, debouncedEmail],
    queryFn: () => fetchApplicants(tenantId!, { search: debouncedEmail, limit: 100 }),
    enabled: !isEditMode && isValidEmailQuery && !!tenantId,
    staleTime: 10_000,
  });

  // Sync query result into state so handleSelectSuggestion can also write to it
  useEffect(() => {
    if (!appliedJobsQueryData) return;
    const lower = debouncedEmail.toLowerCase();
    setAppliedJobIds(
      new Set(
        appliedJobsQueryData.data
          .filter((item) => item.email.toLowerCase() === lower)
          .map((item) => item.jobPostingId),
      ),
    );
  }, [appliedJobsQueryData, debouncedEmail]);

  const editJobAbsent =
    isEditMode &&
    !!editDetail &&
    !(jobsData?.data ?? []).some((j) => j.id === editDetail.application.jobPostingId);

  const activeJobs = [
    ...(editJobAbsent
      ? [
          {
            id: editDetail!.application.jobPostingId,
            title: editDetail!.application.jobTitle,
            status: 'ACTIVE',
          },
        ]
      : []),
    ...(jobsData?.data ?? []).filter((j) => {
      if (isEditMode && j.id === editDetail?.application.jobPostingId) return true;
      return (j.status === 'ACTIVE' || j.status === 'PAUSED') && !appliedJobIds.has(j.id);
    }),
  ];

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    getValues,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<AddApplicantFormValues>({
    resolver: zodResolver(addApplicantSchema),
    mode: 'onBlur',
    defaultValues: {
      firstName: '',
      middleName: '',
      lastName: '',
      email: '',
      phone: '',
      currentTitle: '',
      addressLine1: '',
      addressLine2: '',
      town: '',
      county: '',
      postcode: '',
      coverLetter: '',
      tagIds: [],
      gdprConsent: undefined as unknown as true,
    },
  });

  const selectedCv = watch('cv');
  const watchedEmploymentPreference = watch('employmentPreference');
  const watchedJobPostingId = watch('jobPostingId');

  // PE-297 edge case: warn (non-blocking) when a "Both" candidate is applied to a
  // permanent-only role (FULL_TIME or PART_TIME). Bonnie's healthcare flow: Both
  // candidates are dual-track, recruiters should confirm they meant the perm channel.
  const selectedJob = (jobsData?.data ?? []).find((j) => j.id === watchedJobPostingId);
  const showBothPermOnlyWarning =
    watchedEmploymentPreference === 'BOTH' &&
    !!selectedJob &&
    (selectedJob.type === 'FULL_TIME' || selectedJob.type === 'PART_TIME');

  const { mutateAsync, error: mutationError, reset: resetMutation } = useAddApplicant();

  // ── Reset on close ────────────────────────────────────────────────────────
  // useLayoutEffect fires synchronously after DOM commit (before paint), eliminating
  // the timing window where a rapid Edit→Add open could skip the close-reset entirely.
  useLayoutEffect(() => {
    if (!open) {
      reset(FORM_EMPTY_VALUES);
      resetMutation();
      if (cvInputRef.current) cvInputRef.current.value = '';
      setEmailQuery('');
      setAppliedJobIds(new Set());
      setShowSuggestions(false);
      setLockedFields(new Set());
      setPrefillCandidateId(null);
      setCvParseStatus('idle');
      setCvFilledFields(new Set());
    } else {
      clearErrors();
    }
  }, [open, reset, resetMutation, clearErrors]);

  useEffect(() => {
    if (!mutationError) return;
    const err = mutationError as { code?: string; message?: string };
    const isDuplicateEmail =
      err.code === 'CANDIDATE_EMAIL_EXISTS' ||
      (typeof err.message === 'string' && err.message.toLowerCase().includes('email'));
    if (isDuplicateEmail) {
      setError('email', { message: 'An applicant with this email address already exists' });
    }
  }, [mutationError, setError]);

  // ── Pre-fill form when edit-mode detail arrives ───────────────────────────
  // useLayoutEffect (not useEffect) so reset() fires before the first paint.
  // reset() notifies Controller subscriptions via a React setState chain; if that
  // chain runs inside useEffect (post-paint), the browser has already rendered the
  // empty Select trigger once before Controllers update. useLayoutEffect runs
  // synchronously after DOM commit, and React flushes any setState calls triggered
  // within it before painting — so Controllers show the correct value on the very
  // first frame. Text inputs are unaffected (reset() directly mutates their DOM refs
  // regardless of effect type).
  useLayoutEffect(() => {
    if (!open || !isEditMode || !editDetail) return;
    reset({
      firstName: editDetail.candidate.firstName,
      middleName: editDetail.candidate.middleName ?? '',
      lastName: editDetail.candidate.lastName,
      email: editDetail.candidate.email,
      phone: editDetail.candidate.phone ?? '',
      currentTitle: editDetail.candidate.currentTitle ?? '',
      jobPostingId: editDetail.application.jobPostingId as AddApplicantFormValues['jobPostingId'],
      source: (editDetail.candidate.source || undefined) as AddApplicantFormValues['source'],
      employmentPreference: (editDetail.candidate.employmentPreference ??
        undefined) as AddApplicantFormValues['employmentPreference'],
      addressLine1: editDetail.candidate.addressLine1 ?? '',
      addressLine2: editDetail.candidate.addressLine2 ?? '',
      town: editDetail.candidate.town ?? '',
      county: editDetail.candidate.county ?? '',
      postcode: editDetail.candidate.postcode ?? '',
      coverLetter: editDetail.candidate.coverLetterText ?? '',
      gdprConsent: true,
      stage: 'APPLIED',
      tagIds: editDetail.candidate.tags?.map((t) => t.id) ?? [],
    });
    setLockedFields(new Set<keyof AddApplicantFormValues>(['email']));
  }, [editDetail, open, isEditMode]);

  // ── Autofill on suggestion select ─────────────────────────────────────────
  function handleSelectSuggestion(c: CandidateEmailLookupResult) {
    setShowSuggestions(false);

    setValue('email', c.email);
    setValue('firstName', c.firstName);
    setValue('middleName', c.middleName ?? '');
    setValue('lastName', c.lastName);
    setValue('phone', c.phone ?? '');
    setValue('currentTitle', c.title ?? '');
    setValue('addressLine1', c.addressLine1 ?? '');
    setValue('addressLine2', c.addressLine2 ?? '');
    setValue('town', c.town ?? '');
    setValue('county', c.county ?? '');
    setValue('postcode', c.postcode ?? '');

    // Lock only fields where the API returned a non-null value (source excluded — always manual)
    const locked = new Set<keyof AddApplicantFormValues>();
    locked.add('firstName');
    locked.add('lastName');
    if (c.middleName != null) locked.add('middleName');
    if (c.phone != null) locked.add('phone');
    if (c.title != null) locked.add('currentTitle');
    if (c.addressLine1 != null) locked.add('addressLine1');
    if (c.addressLine2 != null) locked.add('addressLine2');
    if (c.town != null) locked.add('town');
    if (c.county != null) locked.add('county');
    if (c.postcode != null) locked.add('postcode');
    if (c.employmentPreference != null) {
      setValue(
        'employmentPreference',
        c.employmentPreference as AddApplicantFormValues['employmentPreference'],
      );
      locked.add('employmentPreference');
    }
    if (c.coverLetterText != null) {
      setValue('coverLetter', c.coverLetterText);
      locked.add('coverLetter');
    }
    setPrefillCandidateId(c.cvS3Key != null ? c.id : null);
    setLockedFields(locked);

    // Fetch job exclusions immediately with the selected candidate's exact email
    fetchApplicants(tenantId, { search: c.email, limit: 100 })
      .then((res) => {
        const lower = c.email.toLowerCase();
        const ids = new Set(
          res.data
            .filter((item) => item.email.toLowerCase() === lower)
            .map((item) => item.jobPostingId),
        );
        setAppliedJobIds(ids);
        const selectedJob = getValues('jobPostingId');
        if (selectedJob && ids.has(selectedJob)) {
          setValue('jobPostingId', '' as AddApplicantFormValues['jobPostingId']);
        }
      })
      .catch(() => {});
  }

  // ── PE-336: parse an uploaded CV and pre-fill the form ────────────────────
  // Only fields the CV yields are set; the backend already drops anything that
  // would fail this form's rules, so autofill can't push the form into an error
  // state. Email is skipped in edit mode (it's non-editable there). GDPR consent,
  // job, source and employment preference are never auto-set.
  function applyParsedFields(fields: ParsedCvFields) {
    const filled = new Set<keyof AddApplicantFormValues>();
    const fill = (key: keyof AddApplicantFormValues, value: string | undefined) => {
      if (!value) return;
      setValue(key, value, { shouldValidate: true });
      filled.add(key);
    };
    // Email is non-editable in edit mode, so never overwrite it there.
    if (!isEditMode) fill('email', fields.email);
    fill('firstName', fields.firstName);
    fill('middleName', fields.middleName);
    fill('lastName', fields.lastName);
    fill('phone', fields.phone);
    fill('currentTitle', fields.currentTitle);
    fill('addressLine1', fields.addressLine1);
    fill('addressLine2', fields.addressLine2);
    fill('town', fields.town);
    fill('county', fields.county);
    fill('postcode', fields.postcode);
    setCvFilledFields(filled);
  }

  // Drop the "from CV" marker for a field once the recruiter edits it.
  function clearCvMark(name: keyof AddApplicantFormValues) {
    setCvFilledFields((prev) => {
      if (!prev.has(name)) return prev;
      const next = new Set(prev);
      next.delete(name);
      return next;
    });
  }

  // register() wrapper that clears the field's "from CV" marker on first edit.
  function cvAwareRegister(name: keyof AddApplicantFormValues) {
    const reg = register(name);
    return {
      ...reg,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        clearCvMark(name);
        return reg.onChange(e);
      },
    };
  }

  async function handleCvSelected(file: File | null) {
    setValue('cv', file ?? undefined, { shouldValidate: true });
    if (cvInputRef.current && !file) cvInputRef.current.value = '';
    if (!file) {
      setCvParseStatus('idle');
      setCvFilledFields(new Set());
      return;
    }
    // Only parse files that pass the client-side rules — otherwise the field's
    // own validation shows the AC error and we don't burn a request.
    const validType = (ACCEPTED_CV_MIME_TYPES as readonly string[]).includes(file.type);
    if (!validType || file.size > MAX_CV_SIZE_BYTES) {
      setCvParseStatus('idle');
      return;
    }
    setCvParseStatus('parsing');
    try {
      const { fields } = await parseCvForFields(tenantId, file);
      applyParsedFields(fields);
      setCvParseStatus('done');
    } catch {
      setCvParseStatus('error');
    }
  }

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
    const candidateId = editDetail?.candidate.id;
    if (isEditMode && candidateId) {
      await updateCandidate(tenantId, candidateId, {
        firstName: values.firstName,
        ...(values.middleName ? { middleName: values.middleName } : {}),
        lastName: values.lastName,
        ...(values.phone ? { phone: values.phone } : {}),
        ...(values.currentTitle ? { title: values.currentTitle } : {}),
        ...(values.source ? { source: values.source } : {}),
        addressLine1: values.addressLine1,
        ...(values.addressLine2 ? { addressLine2: values.addressLine2 } : {}),
        town: values.town,
        ...(values.county ? { county: values.county } : {}),
        postcode: values.postcode,
        employmentPreference: values.employmentPreference,
        ...(values.coverLetter ? { coverLetterText: values.coverLetter } : {}),
      });
      if (values.cv instanceof File) {
        await uploadCandidateCv(tenantId, candidateId, values.cv);
        void queryClient.invalidateQueries({
          queryKey: ['candidate-cv-url', tenantId, candidateId],
        });
        void queryClient.invalidateQueries({ queryKey: ['candidate-cv', tenantId, candidateId] });
      }
      void queryClient.invalidateQueries({ queryKey: ['applicants'] });
      void queryClient.invalidateQueries({ queryKey: ['applicant-detail', tenantId, applicantId] });
      addToast({ type: 'success', title: 'Applicant updated' });
    } else {
      await mutateAsync(values);
    }
    reset(FORM_EMPTY_VALUES);
    onOpenChange(false);
  }

  function handleClose() {
    reset(FORM_EMPTY_VALUES);
    onOpenChange(false);
  }

  const emailRegistration = register('email');

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-60 h-full"
          style={{ background: 'rgba(15,23,42,0.35)', backdropFilter: 'blur(2px)' }}
          onClick={handleClose}
        />
      )}

      {/* Sheet panel */}
      <div
        className="fixed top-0 right-0 z-60 flex flex-col h-full bg-white shadow-2xl"
        style={{ width: 480, maxWidth: 'calc(100vw - 32px)', display: open ? undefined : 'none' }}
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
              {isEditMode ? (
                <Pencil size={15} color="white" />
              ) : (
                <UserPlus size={15} color="white" />
              )}
            </div>
            <span className="text-[15px] font-semibold text-slate-800">
              {isEditMode ? 'Edit Applicant' : 'Add Applicant'}
            </span>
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
            {/* CV Upload (PE-191 / PE-336) — first field; on select it parses the
                CV and auto-fills the fields below. */}
            <Field
              label="CV"
              error={errors.cv?.message as string | undefined}
              hint={
                selectedCv instanceof File
                  ? undefined
                  : 'Accepted formats: PDF, DOC, DOCX. Max size: 10MB'
              }
            >
              <Input
                ref={cvInputRef}
                type="file"
                accept={`${ACCEPTED_CV_EXTENSIONS},${ACCEPTED_CV_MIME_TYPES.join(',')}`}
                className="hidden"
                onChange={(e) => void handleCvSelected(e.target.files?.[0] ?? null)}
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
                    onClick={() => void handleCvSelected(null)}
                    className="ml-2 text-slate-400 hover:text-slate-600 shrink-0"
                    aria-label="Remove CV"
                  >
                    <X size={13} />
                  </button>
                </div>
              ) : (isEditMode ? !!editDetail?.candidate.cvS3Key : !!prefillCandidateId) ? (
                // Edit mode: existing CV on file with Replace affordance.
                // Prefill mode (existing candidate selected via email suggestion): locked "Current CV" display.
                <LockedInput locked={!isEditMode && !!prefillCandidateId}>
                  <div
                    className="flex items-center justify-between rounded-[8px] px-3"
                    style={{ height: 38, background: '#F8FAFC', border: '1.5px solid #E5E7EB' }}
                  >
                    <div className="flex items-center gap-2 text-[12px] font-medium text-slate-600 truncate">
                      <FileText size={13} className="text-slate-400 shrink-0" />
                      {existingCvUrl?.url ? (
                        <a
                          href={existingCvUrl.url}
                          target="_blank"
                          rel="noreferrer"
                          className="truncate text-indigo-600 hover:underline"
                        >
                          {isEditMode
                            ? `CV on file${(() => { const ext = editDetail!.candidate.cvS3Key?.match(/\.([a-z0-9]+)$/i)?.[1]; return ext ? ` (.${ext.toLowerCase()})` : ''; })()}`
                            : 'Current CV'}
                        </a>
                      ) : (
                        <span className="truncate">
                          {isEditMode
                            ? `CV on file${(() => { const ext = editDetail!.candidate.cvS3Key?.match(/\.([a-z0-9]+)$/i)?.[1]; return ext ? ` (.${ext.toLowerCase()})` : ''; })()}`
                            : 'Current CV'}
                        </span>
                      )}
                    </div>
                    {isEditMode && (
                      <button
                        type="button"
                        onClick={() => cvInputRef.current?.click()}
                        className="ml-2 text-[12px] font-semibold text-indigo-600 hover:text-indigo-700 shrink-0"
                      >
                        Replace
                      </button>
                    )}
                  </div>
                </LockedInput>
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
              {cvParseStatus === 'parsing' && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-indigo-500">
                  <span className="h-3 w-3 animate-spin rounded-full border-[1.5px] border-indigo-300 border-t-indigo-500" />
                  Reading CV…
                </p>
              )}
              {cvParseStatus === 'done' &&
                (cvFilledFields.size > 0 ? (
                  <p className="mt-1.5 text-[11px] font-medium text-emerald-600">
                    ✓ CV read — {cvFilledFields.size} field
                    {cvFilledFields.size === 1 ? '' : 's'} filled below (highlighted). Please
                    review.
                  </p>
                ) : (
                  <p className="mt-1.5 text-[11px] text-amber-600">
                    CV read, but no details could be auto-filled — please fill the fields manually.
                  </p>
                ))}
              {cvParseStatus === 'error' && (
                <p className="mt-1.5 text-[11px] text-amber-600">
                  Couldn’t read the CV automatically — please fill the fields manually.
                </p>
              )}
            </Field>

            {/* Name row */}
            <div className="grid grid-cols-3 gap-3">
              <Field label="First Name" required error={errors.firstName?.message}>
                <LockedInput locked={lockedFields.has('firstName')}>
                  <Input
                    {...cvAwareRegister('firstName')}
                    placeholder="e.g. Jane"
                    readOnly={lockedFields.has('firstName')}
                    className={`${lockedFields.has('firstName') ? lockedInputClass() : inputClass(!!errors.firstName, cvFilledFields.has('firstName'))} h-9.5! rounded-xl`}
                  />
                </LockedInput>
              </Field>
              <Field label="Middle Name" error={errors.middleName?.message}>
                <LockedInput locked={lockedFields.has('middleName')}>
                  <Input
                    {...cvAwareRegister('middleName')}
                    placeholder="e.g. Michael"
                    readOnly={lockedFields.has('middleName')}
                    className={`${lockedFields.has('middleName') ? lockedInputClass() : inputClass(!!errors.middleName, cvFilledFields.has('middleName'))} h-9.5! rounded-xl`}
                  />
                </LockedInput>
              </Field>
              <Field label="Last Name" required error={errors.lastName?.message}>
                <LockedInput locked={lockedFields.has('lastName')}>
                  <Input
                    {...cvAwareRegister('lastName')}
                    placeholder="e.g. Smith"
                    readOnly={lockedFields.has('lastName')}
                    className={`${lockedFields.has('lastName') ? lockedInputClass() : inputClass(!!errors.lastName, cvFilledFields.has('lastName'))} h-9.5! rounded-xl`}
                  />
                </LockedInput>
              </Field>
            </div>

            {/* Email + suggestion dropdown */}
            <div className="relative">
              <Field label="Email Address" required error={errors.email?.message}>
                <LockedInput locked={lockedFields.has('email')}>
                  <Input
                    {...emailRegistration}
                    type="email"
                    placeholder="jane.smith@example.com"
                    readOnly={lockedFields.has('email')}
                    className={`${lockedFields.has('email') ? lockedInputClass() : inputClass(!!errors.email, cvFilledFields.has('email'))} h-9.5! rounded-xl`}
                    autoComplete="off"
                    onChange={(e) => {
                      void emailRegistration.onChange(e);
                      clearCvMark('email');
                      if (lockedFields.size > 0) {
                        setValue('firstName', '');
                        setValue('lastName', '');
                        setValue('phone', '');
                        setValue('currentTitle', '');
                        setValue('source', '' as AddApplicantFormValues['source']);
                        setValue('addressLine1', '');
                        setValue('addressLine2', '');
                        setValue('town', '');
                        setValue('county', '');
                        setValue('postcode', '');
                        setValue(
                          'employmentPreference',
                          '' as AddApplicantFormValues['employmentPreference'],
                        );
                        setValue('coverLetter', '');
                        setPrefillCandidateId(null);
                        setLockedFields(new Set());
                        setAppliedJobIds(new Set());
                      }
                      setEmailQuery(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onBlur={(e) => {
                      void emailRegistration.onBlur(e);
                      const currentEmail = e.target.value.trim();

                      if (
                        !isEditMode &&
                        lockedFields.size === 0 &&
                        tenantId &&
                        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(currentEmail)
                      ) {
                        const exactMatch = suggestions.find(
                          (s) => s.email.toLowerCase() === currentEmail.toLowerCase(),
                        );
                        if (exactMatch) {
                          handleSelectSuggestion(exactMatch);
                          return;
                        }
                        lookupCandidatesByEmail(tenantId, currentEmail)
                          .then((res) => {
                            const match = res.results.find(
                              (s) => s.email.toLowerCase() === currentEmail.toLowerCase(),
                            );
                            if (match) handleSelectSuggestion(match);
                            else setShowSuggestions(false);
                          })
                          .catch(() => setShowSuggestions(false));
                        return;
                      }

                      setTimeout(() => setShowSuggestions(false), 150);
                    }}
                  />
                </LockedInput>
              </Field>

              {!isEditMode &&
                showSuggestions &&
                lockedFields.size === 0 &&
                (suggestions.length > 0 || loadingSuggestions) && (
                  <div
                    className="absolute left-0 right-0 z-70 mt-1 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden"
                    style={{ top: '100%' }}
                  >
                    {loadingSuggestions && suggestions.length === 0 && (
                      <div className="px-3 py-2 text-[12px] text-slate-400">Searching…</div>
                    )}
                    {suggestions.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onMouseDown={() => handleSelectSuggestion(c)}
                        className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-b-0"
                      >
                        <div
                          className="flex items-center justify-center shrink-0 rounded-full text-[11px] font-semibold text-white"
                          style={{
                            width: 28,
                            height: 28,
                            background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                          }}
                        >
                          {c.firstName[0]}
                          {c.lastName[0]}
                        </div>
                        <div className="flex min-w-0 flex-col">
                          <span className="text-[13px] font-medium text-slate-800 leading-tight">
                            {c.firstName} {c.lastName}
                          </span>
                          <span className="text-[11px] text-slate-400 truncate">{c.email}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
            </div>

            {/* Phone + Current Title row */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Phone Number" error={errors.phone?.message}>
                <LockedInput locked={lockedFields.has('phone')}>
                  <Input
                    {...cvAwareRegister('phone')}
                    type="tel"
                    placeholder="+447700900000"
                    readOnly={lockedFields.has('phone')}
                    className={`${lockedFields.has('phone') ? lockedInputClass() : inputClass(!!errors.phone, cvFilledFields.has('phone'))} h-9.5! rounded-xl`}
                    onKeyDown={(e) => {
                      if (lockedFields.has('phone')) {
                        e.preventDefault();
                        return;
                      }
                      if (
                        e.key.length === 1 &&
                        !/[0-9+() ]/.test(e.key) &&
                        !e.ctrlKey &&
                        !e.metaKey
                      ) {
                        e.preventDefault();
                      }
                    }}
                  />
                </LockedInput>
              </Field>
              <Field label="Current Title" error={errors.currentTitle?.message}>
                <LockedInput locked={lockedFields.has('currentTitle')}>
                  <Input
                    {...cvAwareRegister('currentTitle')}
                    placeholder="e.g. Senior HR Advisor"
                    readOnly={lockedFields.has('currentTitle')}
                    className={`${lockedFields.has('currentTitle') ? lockedInputClass() : inputClass(!!errors.currentTitle, cvFilledFields.has('currentTitle'))} h-9.5! rounded-xl`}
                  />
                </LockedInput>
              </Field>
            </div>

            {/* Job */}
            <Field label="Job" required={!isEditMode} error={errors.jobPostingId?.message}>
              <Controller
                name="jobPostingId"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value ?? ''}
                    onValueChange={field.onChange}
                    disabled={isEditMode || lockedFields.has('jobPostingId')}
                    onOpenChange={(open) => {
                      if (!open) field.onBlur();
                    }}
                  >
                    <SelectTrigger
                      className={`${isEditMode || lockedFields.has('jobPostingId') ? lockedTriggerClass() : triggerClass(!!errors.jobPostingId)} h-9.5! rounded-xl w-full`}
                      aria-invalid={!!errors.jobPostingId}
                    >
                      {(() => {
                        if (!field.value)
                          return <span className="text-slate-400 text-[13px]">Select a job…</span>;
                        const job = (jobsData?.data ?? []).find((j) => j.id === field.value);
                        const displayTitle =
                          job?.title ?? (isEditMode ? editDetail?.application.jobTitle : undefined);
                        if (!displayTitle)
                          return (
                            <span className="text-slate-400 text-[13px]">
                              {jobsData ? 'Select a job…' : 'Loading…'}
                            </span>
                          );
                        return (
                          <span className="text-[13px] font-medium text-slate-700">
                            {displayTitle}
                            {job?.status === 'PAUSED' ? ' (Paused)' : ''}
                          </span>
                        );
                      })()}
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {activeJobs.length === 0 ? (
                        <p className="px-3 py-2 text-[12px] text-slate-400 select-none">
                          {appliedJobIds.size > 0
                            ? 'This candidate has applied to all available jobs'
                            : 'No active jobs available'}
                        </p>
                      ) : (
                        activeJobs.map((job) => (
                          <SelectItem key={job.id} value={job.id}>
                            {job.title}
                            {job.status === 'PAUSED' ? ' (Paused)' : ''}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            {/* Source */}
            <Field label="Source" error={errors.source?.message}>
              <Controller
                name="source"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value ?? ''}
                    onValueChange={(v) => field.onChange(v || undefined)}
                    disabled={isEditMode || lockedFields.has('source')}
                    onOpenChange={(open) => {
                      if (!open) field.onBlur();
                    }}
                  >
                    <SelectTrigger
                      className={`${isEditMode || lockedFields.has('source') ? lockedTriggerClass() : triggerClass(!!errors.source)} h-9.5! rounded-xl w-full`}
                      aria-invalid={!!errors.source}
                    >
                      {field.value ? (
                        <span className="text-[13px] font-medium text-slate-700">
                          {SOURCE_OPTIONS.find((o) => o.value === field.value)?.label ??
                            field.value}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[13px]">Select source…</span>
                      )}
                    </SelectTrigger>
                    <SelectContent position="popper">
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

            {/* Employment Type Preference — PE-297 */}
            <Field
              label="Employment Type Preference"
              required
              error={errors.employmentPreference?.message}
            >
              <LockedInput locked={lockedFields.has('employmentPreference')}>
                <Controller
                  name="employmentPreference"
                  control={control}
                  render={({ field }) => (
                    <EmploymentPreferenceSegmentedControl
                      value={field.value}
                      onChange={field.onChange}
                      invalid={!!errors.employmentPreference}
                      disabled={lockedFields.has('employmentPreference')}
                    />
                  )}
                />
              </LockedInput>
            </Field>

            {/* Address — PE-299 */}
            <Field label="Address Line 1" required error={errors.addressLine1?.message}>
              <LockedInput locked={lockedFields.has('addressLine1')}>
                <Input
                  {...cvAwareRegister('addressLine1')}
                  placeholder="e.g. 10 Whitechapel High Street"
                  readOnly={lockedFields.has('addressLine1')}
                  className={`${lockedFields.has('addressLine1') ? lockedInputClass() : inputClass(!!errors.addressLine1, cvFilledFields.has('addressLine1'))} h-9.5! rounded-xl`}
                />
              </LockedInput>
            </Field>
            <Field label="Address Line 2" error={errors.addressLine2?.message}>
              <LockedInput locked={lockedFields.has('addressLine2')}>
                <Input
                  {...cvAwareRegister('addressLine2')}
                  placeholder="Apartment, suite, unit, etc. (optional)"
                  readOnly={lockedFields.has('addressLine2')}
                  className={`${lockedFields.has('addressLine2') ? lockedInputClass() : inputClass(!!errors.addressLine2, cvFilledFields.has('addressLine2'))} h-9.5! rounded-xl`}
                />
              </LockedInput>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Town / City" required error={errors.town?.message}>
                <LockedInput locked={lockedFields.has('town')}>
                  <Input
                    {...cvAwareRegister('town')}
                    placeholder="e.g. London"
                    readOnly={lockedFields.has('town')}
                    className={`${lockedFields.has('town') ? lockedInputClass() : inputClass(!!errors.town, cvFilledFields.has('town'))} h-9.5! rounded-xl`}
                  />
                </LockedInput>
              </Field>
              <Field label="County" error={errors.county?.message}>
                <LockedInput locked={lockedFields.has('county')}>
                  <Input
                    {...cvAwareRegister('county')}
                    placeholder="e.g. Greater London"
                    readOnly={lockedFields.has('county')}
                    className={`${lockedFields.has('county') ? lockedInputClass() : inputClass(!!errors.county, cvFilledFields.has('county'))} h-9.5! rounded-xl`}
                  />
                </LockedInput>
              </Field>
            </div>
            <Field label="Postcode" required error={errors.postcode?.message}>
              <LockedInput locked={lockedFields.has('postcode')}>
                <Input
                  {...cvAwareRegister('postcode')}
                  placeholder="e.g. NE1 1AB"
                  autoComplete="postal-code"
                  readOnly={lockedFields.has('postcode')}
                  className={`${lockedFields.has('postcode') ? lockedInputClass() : inputClass(!!errors.postcode, cvFilledFields.has('postcode'))} h-9.5! rounded-xl`}
                />
              </LockedInput>
            </Field>

            {/* Tags */}
            <Field label="Tags" error={errors.tagIds?.message as string | undefined}>
              <Controller
                name="tagIds"
                control={control}
                render={({ field }) => (
                  <FormTagPicker value={field.value} onChange={field.onChange} />
                )}
              />
            </Field>

            {/* Cover Letter */}
            <Field label="Cover Letter" error={errors.coverLetter?.message}>
              <LockedInput locked={lockedFields.has('coverLetter')}>
                <Textarea
                  {...register('coverLetter')}
                  placeholder="Write a cover letter…"
                  rows={6}
                  maxLength={5000}
                  className={`${textareaClass(!!errors.coverLetter)} min-h-27.5 rounded-xl`}
                />
              </LockedInput>
            </Field>

            {/* GDPR Consent — hidden in edit mode (already consented) */}
            {!isEditMode && (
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
                  <p className="mt-1.5 text-[11px] text-red-500 pl-6">
                    {errors.gdprConsent.message}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* PE-297 — non-blocking warning: Both candidate ↔ Perm-only job */}
          {showBothPermOnlyWarning && (
            <div
              className="mx-6 mb-2 rounded-[8px] px-3 py-2.5 text-[12px] text-amber-800"
              style={{ background: '#FFFBEB', border: '1px solid #FDE68A' }}
            >
              This candidate is open to both permanent and temporary work — confirm this permanent
              role is the right fit.
            </div>
          )}

          {/* API error banner — hidden when duplicate email is shown inline */}
          {apiError && !errors.email && (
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
              {isSubmitting
                ? isEditMode
                  ? 'Saving…'
                  : 'Adding…'
                : isEditMode
                  ? 'Save Changes'
                  : 'Add Applicant'}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}

// ── Lock wrapper — shows a lock icon overlay on auto-filled fields ────────────
function LockedInput({ locked, children }: { locked: boolean; children: React.ReactNode }) {
  if (!locked) return <>{children}</>;
  return (
    <div className="relative">
      {children}
      <Lock
        size={12}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
      />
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

// PE-336: `fromCv` applies a calm indigo tint marking a field as auto-filled from
// the CV. The tint clears as soon as the recruiter edits the field (cvAwareRegister
// removes it from cvFilledFields). It never affects layout — only the fill/border.
function inputClass(hasError: boolean, fromCv = false) {
  const base =
    'w-full h-[38px] rounded-[8px] text-[13px] font-medium text-slate-700 outline-none px-3 transition-colors';
  if (hasError) {
    return `${base} bg-[#FAFAFA] border-[1.5px] border-red-400 focus:border-red-500`;
  }
  if (fromCv) {
    return `${base} bg-indigo-50 border-[1.5px] border-indigo-200 focus:border-indigo-400`;
  }
  return `${base} bg-[#FAFAFA] border-[1.5px] border-[#E5E7EB] focus:border-indigo-400`;
}

function lockedInputClass() {
  return 'w-full h-[38px] rounded-[8px] text-[13px] font-medium text-slate-500 outline-none bg-slate-50 px-3 border-[1.5px] border-slate-200 cursor-default select-none pr-8';
}

function triggerClass(hasError: boolean) {
  const base = 'w-full h-[34px] rounded-[8px] text-[13px] font-medium bg-[#FAFAFA] px-3';
  const border = hasError ? 'border-red-400' : 'border-[#E5E7EB]';
  return `${base} ${border}`;
}

function lockedTriggerClass() {
  return 'w-full h-[34px] rounded-[8px] text-[13px] font-medium bg-slate-50 px-3 border-slate-200 opacity-70 cursor-not-allowed';
}

function textareaClass(hasError: boolean) {
  const base =
    'w-full rounded-[8px] text-[13px] font-medium text-slate-700 outline-none bg-[#FAFAFA] px-3 py-2 transition-colors resize-none';
  const border = hasError
    ? 'border-[1.5px] border-red-400 focus:border-red-500'
    : 'border-[1.5px] border-[#E5E7EB] focus:border-indigo-400';
  return `${base} ${border}`;
}

function FormTagPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (ids: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: globalTags = [] } = useTags();
  const { mutateAsync: createTag, isPending: isCreating } = useCreateTag();
  const addToast = useUiStore((s) => s.addToast);

  // Optimistic cache for tags created in this session — prevents the prune effect
  // from stripping a just-created tag before the globalTags refetch completes.
  const [localTags, setLocalTags] = useState<TagResponse[]>([]);
  const allTags = [
    ...globalTags,
    ...localTags.filter((lt) => !globalTags.some((gt) => gt.id === lt.id)),
  ];

  useEffect(() => {
    if (!open) return;
    function onMouseDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setInput('');
      }
    }
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [open]);

  // Prune stale IDs if tags are deleted externally between load and submit.
  // Uses allTags (globalTags + locally created) so a just-created tag is never
  // mistakenly pruned before the globalTags refetch returns.
  useEffect(() => {
    if (!allTags.length) return;
    const validIds = new Set(allTags.map((t) => t.id));
    const pruned = value.filter((id) => validIds.has(id));
    if (pruned.length !== value.length) onChange(pruned);
  }, [allTags, value, onChange]);

  const trimmed = input.trim().toLowerCase();
  // Slugify for exact-match and creation — "react native" → "react-native"
  const trimmedSlug = trimmed.replace(/\s+/g, '-');
  const selectedTags = allTags.filter((t) => value.includes(t.id));
  const filtered = allTags.filter(
    (gt) => gt.isActive && !value.includes(gt.id) && gt.name.toLowerCase().includes(trimmed),
  );
  // Compare slugified forms so "react native" matches the existing tag "react-native"
  const exactMatch = allTags.some(
    (gt) => gt.name.toLowerCase().replace(/\s+/g, '-') === trimmedSlug,
  );
  const canCreate = trimmedSlug.length > 0 && !exactMatch;

  function close() {
    setOpen(false);
    setInput('');
  }

  function selectExisting(tag: TagResponse) {
    if (value.length >= 10) return;
    onChange([...value, tag.id]);
    close();
  }

  async function createAndAdd() {
    if (!canCreate || value.length >= 10 || isCreating) return;
    const nameToCreate = trimmedSlug;
    close();
    // Tags are created immediately (tenant-wide). If the form is abandoned the tag
    // persists as an orphan — acceptable because orphan tags are still discoverable
    // and useful for future candidates. A cleanup job is tracked separately.
    try {
      const created = await createTag({ name: nameToCreate });
      setLocalTags((prev) => [...prev, created]);
      onChange([...value, created.id]);
    } catch (err) {
      console.error('Failed to create tag', err);
      addToast({ type: 'error', title: 'Failed to create tag' });
    }
  }

  function removeTag(id: string) {
    onChange(value.filter((v) => v !== id));
  }

  return (
    <div ref={containerRef} className="relative flex items-center gap-1.5 flex-wrap">
      {selectedTags.map((t) => (
        <span
          key={t.id}
          className="flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full"
          style={{
            background: t.color ? `${t.color}18` : '#EEF2FF',
            color: t.color ?? '#3730A3',
          }}
        >
          #{t.name}
          <button
            type="button"
            onClick={() => removeTag(t.id)}
            className="hover:opacity-60 transition-opacity"
          >
            <X size={9} />
          </button>
        </span>
      ))}

      {value.length < 10 && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          disabled={isCreating}
          className="flex items-center gap-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-full hover:opacity-70 transition-opacity disabled:opacity-40"
          style={{ border: '1.5px dashed #D1D5DB', color: '#9CA3AF' }}
        >
          <Plus size={9} /> {isCreating ? '…' : 'tag'}
        </button>
      )}

      {open && (
        <div className="absolute top-full left-0 z-200 mt-1 w-52 rounded-xl bg-white shadow-lg border border-slate-200 overflow-hidden">
          <div className="flex items-center gap-1.5 px-2.5 py-2 border-b border-slate-100">
            <Search size={11} className="text-slate-400 shrink-0" />
            <input
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && canCreate) void createAndAdd();
                if (e.key === 'Escape') close();
              }}
              placeholder="Search or create..."
              className="text-[12px] font-medium text-slate-700 outline-none w-full bg-transparent placeholder-slate-400"
            />
          </div>

          <div className="max-h-44 overflow-y-auto py-1">
            {filtered.map((gt) => (
              <button
                key={gt.id}
                type="button"
                onClick={() => selectExisting(gt)}
                className="w-full text-left px-3 py-1.5 hover:bg-slate-50 transition-colors flex items-center"
              >
                <span
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                  style={{
                    background: gt.color ? `${gt.color}18` : '#EEF2FF',
                    color: gt.color ?? '#3730A3',
                  }}
                >
                  #{gt.name}
                </span>
              </button>
            ))}

            {canCreate && (
              <button
                type="button"
                onClick={() => void createAndAdd()}
                className="w-full text-left px-3 py-1.5 text-[12px] font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors"
              >
                Create &ldquo;#{trimmedSlug}&rdquo;
              </button>
            )}

            {filtered.length === 0 && !canCreate && (
              <p className="px-3 py-2.5 text-[11px] text-slate-400">
                {globalTags.length > 0 &&
                value.length === globalTags.filter((g) => g.isActive).length
                  ? 'All tags already applied'
                  : 'No tags found'}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
