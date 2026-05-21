'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, UserPlus, FileText, Upload, Plus, Search } from 'lucide-react';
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
import { useTags } from '../../hooks/useTags';
import { useCreateTag } from '../../hooks/useCreateTag';
import { useUiStore } from '../../stores/uiStore';
import {
  ACCEPTED_CV_EXTENSIONS,
  ACCEPTED_CV_MIME_TYPES,
  addApplicantSchema,
  type AddApplicantFormValues,
} from '../../schemas/add-applicant.schema';
import type { TagResponse } from '../../api/applicants';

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
  const cvInputRef = useRef<HTMLInputElement | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AddApplicantFormValues>({
    resolver: zodResolver(addApplicantSchema),
    mode: 'onBlur',
    defaultValues: {
      tagIds: [],
      gdprConsent: undefined as unknown as true,
    },
  });

  const selectedCv = watch('cv');

  const { mutateAsync, error: mutationError } = useAddApplicant();

  useEffect(() => {
    if (!open) reset();
  }, [open, reset]);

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
                  onKeyDown={(e) => {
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
                  <Select
                    value={field.value ?? ''}
                    onValueChange={field.onChange}
                    onOpenChange={(open) => {
                      if (!open) field.onBlur();
                    }}
                  >
                    <SelectTrigger
                      className={`${triggerClass(!!errors.jobPostingId)} h-9.5! rounded-xl w-full`}
                      aria-invalid={!!errors.jobPostingId}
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

            {/* Source */}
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

            {/* Address — PE-299 */}
            <Field label="Address Line 1" required error={errors.addressLine1?.message}>
              <Input
                {...register('addressLine1')}
                placeholder="e.g. 10 Whitechapel High Street"
                className={`${inputClass(!!errors.addressLine1)} h-9.5! rounded-xl`}
              />
            </Field>
            <Field label="Address Line 2" error={errors.addressLine2?.message}>
              <Input
                {...register('addressLine2')}
                placeholder="Apartment, suite, unit, etc. (optional)"
                className={`${inputClass(!!errors.addressLine2)} h-9.5! rounded-xl`}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Town / City" required error={errors.town?.message}>
                <Input
                  {...register('town')}
                  placeholder="e.g. London"
                  className={`${inputClass(!!errors.town)} h-9.5! rounded-xl`}
                />
              </Field>
              <Field label="County" error={errors.county?.message}>
                <Input
                  {...register('county')}
                  placeholder="e.g. Greater London"
                  className={`${inputClass(!!errors.county)} h-9.5! rounded-xl`}
                />
              </Field>
            </div>
            <Field label="Postcode" required error={errors.postcode?.message}>
              <Input
                {...register('postcode')}
                placeholder="e.g. NE1 1AB"
                autoComplete="postal-code"
                className={`${inputClass(!!errors.postcode)} h-9.5! rounded-xl`}
              />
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
            <Field label="Cover Letter (Optional)" error={errors.coverLetter?.message}>
              <Textarea
                {...register('coverLetter')}
                placeholder="Write a cover letter…"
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
