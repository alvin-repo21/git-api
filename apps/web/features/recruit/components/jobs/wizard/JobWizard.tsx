'use client';

import { useState, useCallback, useEffect } from 'react';
import { useForm, type UseFormReturn, type DefaultValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, X } from 'lucide-react';

import { jobWizardSchema, type JobWizardFormData } from '../../../schemas/job-wizard.schema';
import { useCreateJob } from '../../../hooks/useCreateJob';
import { useUpdateJob } from '../../../hooks/useUpdateJob';
import { usePublishJob } from '../../../hooks/usePublishJob';
import type { CreateJobPosting, UpdateJobPosting } from '@payezy/contracts';
import { ScreeningQuestionSchema, HiringTeamMemberSchema } from '@payezy/contracts';
import type { WizardMode } from './wizard.types';
import { WIZARD_STEPS } from './wizard.types';
import type { ApiError } from '../../../types';
import { JobWizardHeader } from './JobWizardHeader';
import { JobWizardStepNav } from './JobWizardStepNav';
import { JobWizardPreview } from './JobWizardPreview';
import { JobDetailsStep } from './steps/JobDetailsStep';
import { DescriptionStep } from './steps/DescriptionStep';
import { ScreeningQuestionsStep } from './steps/ScreeningQuestionsStep';
import { HiringTeamStep } from './steps/HiringTeamStep';
import { ApplicationSettingsStep } from './steps/ApplicationSettingsStep';
import { PublishingStep } from './steps/PublishingStep';
import type { JobPosting } from '../../../types';
import { useUiStore } from '../../../stores/uiStore';

interface JobWizardProps {
  mode: WizardMode;
  initialData?: JobPosting;
}

/** Title written to the draft when the user clicks Connect LinkedIn without one (PE-366). */
const DRAFT_PLACEHOLDER_TITLE = 'Untitled job';

/** Index of the Publishing step — used to render it with the connect handler and to deep-link back. */
const PUBLISHING_STEP_INDEX = WIZARD_STEPS.findIndex((s) => s.id === 'publish');
if (PUBLISHING_STEP_INDEX === -1) throw new Error('[JobWizard] Publishing step not found in WIZARD_STEPS — check wizard.types.ts');

function toApiPayload(data: JobWizardFormData): Omit<CreateJobPosting, 'status'> {
  return {
    title: data.title,
    jobType: data.employmentType,
    workModel: data.workModel,
    description: data.description,
    headcount: data.headcount,
    isConfidential: data.isConfidential,
    requireCoverLetter: data.requireCoverLetter,
    rightToWorkCheck: data.rightToWorkCheck,
    remoteEligible: data.remoteEligible,
    gdprConsent: data.gdprConsent,
    publishToCareersPage: data.publishToCareersPage,
    jobBoards: data.jobBoards,
    screeningQuestions: data.screeningQuestions,
    hiringTeam: data.hiringTeam,
    currency: 'GBP',
    ...(data.departmentId ? { departmentId: data.departmentId } : {}),
    ...(data.officeLocation ? { officeLocation: data.officeLocation } : {}),
    ...(data.experienceLevel ? { experienceLevel: data.experienceLevel } : {}),
    // 'current' is a placeholder — omit so backend defaults to the creating user
    ...(data.hiringManagerId && data.hiringManagerId !== 'current'
      ? { hiringManagerId: data.hiringManagerId }
      : {}),
    ...(data.salaryMin ? { salaryMin: String(data.salaryMin) } : {}),
    ...(data.salaryMax ? { salaryMax: String(data.salaryMax) } : {}),
    ...(data.salaryPeriod ? { salaryPeriod: data.salaryPeriod } : {}),
    ...(data.closingDate ? { closingDate: new Date(data.closingDate).toISOString() } : {}),
    ...(data.requirements ? { requirements: data.requirements } : {}),
    ...(data.benefits ? { benefits: data.benefits } : {}),
    ...(data.equalOpportunityStatement
      ? { equalOpportunityStatement: data.equalOpportunityStatement }
      : {}),
    ...(data.internalNotes ? { internalNotes: data.internalNotes } : {}),
  };
}

/**
 * Maps every field name (form key or API DTO key) to the wizard step index it lives on.
 * Used to auto-navigate when the API returns a field-level validation error.
 */
const FIELD_TO_STEP: Record<string, number> = {
  // Step 0 — Job Details
  title: 0,
  departmentId: 0,
  employmentType: 0,
  jobType: 0,
  workModel: 0,
  officeLocation: 0,
  experienceLevel: 0,
  hiringManagerId: 0,
  headcount: 0,
  salaryMin: 0,
  salaryMax: 0,
  salaryPeriod: 0,
  closingDate: 0,
  isConfidential: 0,
  // Step 1 — Description
  description: 1,
  requirements: 1,
  benefits: 1,
  // Step 2 — Application Settings
  requireCoverLetter: 2,
  rightToWorkCheck: 2,
  remoteEligible: 2,
  equalOpportunityStatement: 2,
  gdprConsent: 2,
  // Step 3 — Screening Questions
  screeningQuestions: 3,
  // Step 4 — Hiring Team
  hiringTeam: 4,
  // Step 5 — Publishing
  publishToCareersPage: 5,
  jobBoards: 5,
  internalNotes: 5,
};

// Precompiled once at module init — avoids reconstructing RegExp on every error line in the loop.
const FIELD_REGEX: [RegExp, number][] = Object.entries(FIELD_TO_STEP).map(([field, idx]) => [
  new RegExp(`\\b${field.toLowerCase()}\\b`),
  idx,
]);

/**
 * Extracts a human-readable message from anything thrown by apiClient
 * and tries to resolve a step index to navigate to.
 */
function extractPublishError(error: unknown): { message: string; stepIndex?: number } {
  // ApiError: plain object thrown by apiClient — { statusCode, code, message }
  if (error !== null && typeof error === 'object' && 'statusCode' in error && 'message' in error) {
    const apiErr = error as ApiError & { message: string | string[] };

    // 401 — session expired
    if (apiErr.statusCode === 401) {
      return { message: 'Your session has expired. Please log in again.' };
    }
    // 403 — caller's role lacks the required permission
    if (apiErr.statusCode === 403) {
      return {
        message:
          "You don't have permission to publish jobs. Ask your admin to enable the Publish job permission for your role.",
      };
    }

    const raw = apiErr.message;
    // NestJS ValidationPipe can return message as string[]
    let lines: string[] = Array.isArray(raw) ? raw : [String(raw)];

    // VALIDATION_ERROR: surface per-field messages instead of generic "Request validation failed"
    if (apiErr.code === 'VALIDATION_ERROR' && apiErr.details?.fieldErrors) {
      const fieldLines = Object.entries(apiErr.details.fieldErrors).flatMap(([field, msgs]) =>
        msgs.map((m) => `${field}: ${m}`),
      );
      if (fieldLines.length > 0) lines = fieldLines;
    }

    const message = lines.join(' · ');

    // Find the lowest-numbered step that's mentioned in the error text
    let stepIndex: number | undefined;
    for (const line of lines) {
      const lower = line.toLowerCase();
      for (const [re, idx] of FIELD_REGEX) {
        if (re.test(lower)) {
          if (stepIndex === undefined || idx < stepIndex) stepIndex = idx;
        }
      }
    }

    return stepIndex !== undefined ? { message, stepIndex } : { message };
  }

  if (error instanceof Error) {
    return { message: error.message };
  }

  return { message: 'Something went wrong while publishing. Please try again.' };
}

const STEP_COMPONENTS = [
  JobDetailsStep,
  DescriptionStep,
  ApplicationSettingsStep,
  ScreeningQuestionsStep,
  HiringTeamStep,
  PublishingStep,
];

/**
 * Maps a loaded JobPosting into the wizard's form defaults. Extracted so the
 * same mapping powers both useForm's initial defaultValues and the PE-366
 * re-sync effect (form.reset) when the job loads asynchronously on the edit
 * route — otherwise the fetched data never reaches the form until a full
 * page refresh.
 */
function buildWizardDefaults(initialData?: JobPosting): DefaultValues<JobWizardFormData> {
  return {
    title: initialData?.title ?? '',
    description: initialData?.description ?? '',
    requirements: initialData?.requirements ?? '',
    benefits: initialData?.benefits ?? '',
    ...(initialData?.type ? { employmentType: initialData.type } : {}),
    workModel: initialData?.workModel ?? 'HYBRID',
    headcount: initialData?.headcount ?? 1,
    isConfidential: initialData?.isConfidential ?? false,
    departmentId: initialData?.departmentId ?? undefined,
    officeLocation: initialData?.location || undefined,
    experienceLevel: initialData?.experienceLevel ?? undefined,
    hiringManagerId: initialData?.hiringManagerId ?? undefined,
    salaryMin: initialData?.salaryMin ?? undefined,
    salaryMax: initialData?.salaryMax ?? undefined,
    salaryPeriod: initialData?.salaryPeriod ?? undefined,
    closingDate: initialData?.closingDate ?? undefined,
    equalOpportunityStatement: initialData?.equalOpportunityStatement ?? undefined,
    internalNotes: initialData?.internalNotes ?? undefined,
    requireCoverLetter: initialData?.requireCoverLetter ?? false,
    rightToWorkCheck: initialData?.rightToWorkCheck ?? true,
    remoteEligible: initialData?.remoteEligible ?? false,
    gdprConsent: initialData?.gdprConsent ?? false,
    publishToCareersPage: initialData?.publishToCareersPage ?? true,
    jobBoards: initialData?.jobBoards ?? [],
    // safeParse filters out items with unrecognised enum values (e.g. future backend roles
    // not yet in the UI schema) rather than carrying them through with a blind cast.
    screeningQuestions: (initialData?.screeningQuestions ?? []).filter(
      (q) => ScreeningQuestionSchema.safeParse(q).success,
    ) as JobWizardFormData['screeningQuestions'],
    hiringTeam: (initialData?.hiringTeam ?? []).filter(
      (m) => HiringTeamMemberSchema.safeParse(m).success,
    ) as JobWizardFormData['hiringTeam'],
  };
}

export function JobWizard({ mode, initialData }: JobWizardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  // PE-366 — when we redirect back from Settings → Integrations we carry
  // `?step=publish` so the user lands where they left off.
  const initialStep = (() => {
    const id = searchParams.get('step');
    const idx = id ? WIZARD_STEPS.findIndex((s) => s.id === id) : -1;
    return idx >= 0 ? idx : 0;
  })();
  const [activeStep, setActiveStep] = useState(initialStep);
  const [savedJobId, setSavedJobId] = useState<string | null>(initialData?.id ?? null);
  const [isSaving, setIsSaving] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  // PE-366 — show a nudge when the user returns from Connect-LinkedIn and their
  // draft was saved with an autofilled placeholder title. Dismissed when they
  // type a real title or click X.
  const [showPlaceholderTitleWarning, setShowPlaceholderTitleWarning] = useState(
    () =>
      !!searchParams.get('step') &&
      (initialData?.title === DRAFT_PLACEHOLDER_TITLE || !initialData?.title),
  );

  const addToast = useUiStore((s) => s.addToast);
  const createJob = useCreateJob();
  const updateJob = useUpdateJob();
  const publishJob = usePublishJob();

  const form = useForm<JobWizardFormData>({
    resolver: zodResolver(jobWizardSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: buildWizardDefaults(initialData),
  });

  // PE-366 — the edit route (including the return trip from Connect-LinkedIn)
  // loads the job asynchronously. useForm captures defaultValues at mount, so a
  // job that arrives (or changes) after mount would otherwise not populate the
  // form until a full page refresh. Re-sync on the job id — stable per job, so
  // background refetches don't clobber unsaved edits.
  useEffect(() => {
    if (initialData?.id) {
      form.reset(buildWizardDefaults(initialData));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    // `initialData` intentionally omitted — stable per job id, prevents
    // form reset on every background refetch which would clobber unsaved edits.
  }, [initialData?.id]);

  // PE-366 — dismiss the placeholder-title warning as soon as the user types a
  // different title. form.watch is a lightweight subscription; only runs while
  // the banner is visible.
  const watchedTitle = form.watch('title');
  useEffect(() => {
    if (showPlaceholderTitleWarning && watchedTitle !== DRAFT_PLACEHOLDER_TITLE && watchedTitle.trim() !== '') {
      setShowPlaceholderTitleWarning(false);
    }
  }, [watchedTitle, showPlaceholderTitleWarning]);

  /**
   * Explicitly enforce cross-field rules that zodResolver's superRefine may not surface
   * when other fields carry type-level failures. Call after every form.trigger().
   * Must mirror all four superRefine checks in job-wizard.schema.ts exactly.
   */
  const enforceCrossFieldErrors = useCallback(() => {
    const vals = form.getValues();

    // Mirror 1: office location required for onsite/hybrid
    if ((vals.workModel === 'ON_SITE' || vals.workModel === 'HYBRID') && !vals.officeLocation) {
      form.setError('officeLocation', {
        type: 'manual',
        message: 'Office location is required for on-site and hybrid roles',
      });
    }

    // Mirror 2: salary period required when any salary value is set
    if (
      (Number.isFinite(vals.salaryMin as number) || Number.isFinite(vals.salaryMax as number)) &&
      !vals.salaryPeriod
    ) {
      form.setError('salaryPeriod', {
        type: 'manual',
        message: 'Salary Type is required when a salary value is entered',
      });
    }

    // Mirror 3: salary min must not exceed salary max
    if (
      Number.isFinite(vals.salaryMin as number) &&
      Number.isFinite(vals.salaryMax as number) &&
      (vals.salaryMin as number) > (vals.salaryMax as number)
    ) {
      form.setError('salaryMin', {
        type: 'manual',
        message: 'Salary Min must be less than or equal to Salary Max',
      });
    }

    // Mirror 4: closing date must be today or future
    if (vals.closingDate) {
      const closing = new Date(vals.closingDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (closing < today) {
        form.setError('closingDate', {
          type: 'manual',
          message: 'Application deadline must be today or a future date',
        });
      }
    }
  }, [form]);

  const handleNext = useCallback(async () => {
    const step = WIZARD_STEPS[activeStep];
    if (!step) return;

    // zodResolver validates the whole schema regardless of which fields are named.
    // Calling trigger() with no args ensures nested array item errors (e.g.
    // screeningQuestions[0].question) are written into form.formState.errors before
    // we inspect them below. Passing only the top-level field name like
    // 'screeningQuestions' causes trigger to return true even when child fields fail,
    // because the error lives on the child path, not on the parent.
    await form.trigger();

    // Always clear future-step errors immediately after trigger() — trigger() (no-args)
    // validates the full schema, polluting steps the user hasn't reached yet. We never
    // want a step-N error to show the moment the user arrives there.
    const futureStepFields = WIZARD_STEPS.filter((_, i) => i > activeStep).flatMap(
      (s) => s.fields,
    ) as (keyof JobWizardFormData)[];
    if (futureStepFields.length > 0) form.clearErrors(futureStepFields);

    // Explicitly enforce cross-field rules that zodResolver's superRefine may not surface
    // when other fields carry type-level failures. Step-gated so we only inject errors
    // relevant to the step the user is currently on.
    if (activeStep === 0) enforceCrossFieldErrors();

    // getFieldState() reads the internal RHF store directly — always current after trigger().
    // For array fields (e.g. screeningQuestions) it returns invalid:true when any nested
    // item has an error. Using find() short-circuits after the first hit, giving us both
    // the "has error" check and the field name to scroll to in one pass.
    const firstErrorField = step.fields.find(
      (f) => form.getFieldState(f as keyof JobWizardFormData).invalid,
    );

    if (firstErrorField) {
      document
        .getElementById(firstErrorField)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (activeStep < WIZARD_STEPS.length - 1) {
      setActiveStep((s) => s + 1);
    }
  }, [activeStep, form, enforceCrossFieldErrors]);

  const handlePrevious = useCallback(() => {
    if (activeStep > 0) setActiveStep((s) => s - 1);
  }, [activeStep]);

  const handleStepClick = useCallback((index: number) => {
    setActiveStep(index);
  }, []);

  /**
   * Persist the current form as a draft (create or update). Returns the job id
   * on success, or null on failure (the error banner is shown by this method).
   * Only the title is required for a draft.
   *
   * PE-366: `placeholderTitleIfEmpty` lets the Connect-LinkedIn flow proceed even
   * when the user hasn't typed a title yet, by substituting a placeholder.
   */
  const persistDraft = useCallback(
    async (opts?: { placeholderTitleIfEmpty?: boolean }): Promise<string | null> => {
      setPublishError(null);

      if (opts?.placeholderTitleIfEmpty) {
        const current = (form.getValues('title') ?? '').trim();
        if (current === '') {
          form.setValue('title', DRAFT_PLACEHOLDER_TITLE, { shouldValidate: false });
        }
      }

      // Only title is required for a draft — validate it, suppress all other errors
      const titleValid = await form.trigger('title');
      if (!titleValid) return null;
      form.clearErrors();

      setIsSaving(true);
      try {
        const values = form.getValues();
        const payload = toApiPayload(values);

        if (savedJobId) {
          // PE-366 — a draft can legitimately have no description yet, but the
          // update schema (CreateJobPostingSchema.partial()) still enforces
          // min(1) when the key is present. Omit a blank description so the
          // draft save doesn't 422 (create allows '', update does not).
          const { description, ...rest } = payload;
          const updateData: UpdateJobPosting =
            description && description.trim() ? payload : rest;
          await updateJob.mutateAsync({ jobId: savedJobId, data: updateData });
          return savedJobId;
        }
        const result = await createJob.mutateAsync(payload);
        setSavedJobId(result.id);
        return result.id;
      } catch (error) {
        console.error('Failed to save draft:', error);
        const { message } = extractPublishError(error);
        setPublishError(message);
        addToast({ type: 'error', title: 'Failed to save draft', description: message });
        setTimeout(() => {
          document
            .getElementById('publish-error-banner')
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
        return null;
      } finally {
        setIsSaving(false);
      }
    },
    [form, savedJobId, createJob, updateJob, addToast],
  );

  const handleSaveDraft = useCallback(async () => {
    const id = await persistDraft();
    if (id) addToast({ type: 'success', title: 'Draft saved' });
  }, [persistDraft, addToast]);

  /**
   * PE-366 — Save the in-progress job as a draft, then redirect to
   * Settings → Integrations to connect LinkedIn. A `returnTo` brings the user
   * back to this job (Publishing step) afterwards, with all data intact.
   */
  const handleConnectLinkedIn = useCallback(async () => {
    const id = await persistDraft({ placeholderTitleIfEmpty: true });
    if (!id) return; // save failed — banner shown, data preserved on screen
    const returnTo = `/recruit/jobs/${id}/edit?step=publish`;
    router.push(
      `/recruit/settings/integrations?provider=LINKEDIN&returnTo=${encodeURIComponent(returnTo)}`,
    );
  }, [persistDraft, router]);

  const handlePublish = useCallback(async () => {
    setPublishError(null);

    const values = form.getValues();

    // PE-400 — validate the ENTIRE form first so a single Publish click surfaces
    // every missing mandatory field across all steps at once. Running the
    // job-board check as an early return (as before) short-circuited this pass,
    // so a blank form revealed only the job-board error and forced the user to
    // click Publish again to discover the rest, section by section.
    // Full form validation — runs all Zod rules including superRefine cross-field checks
    const valid = await form.trigger();
    enforceCrossFieldErrors();

    // "At least one job board" is a publish-only rule that is intentionally NOT in
    // the Zod schema (drafts may legitimately have zero boards). Raise it as part
    // of the SAME pass — alongside the schema errors — rather than ahead of them.
    const jobBoardsMissing = values.jobBoards.length === 0;
    if (jobBoardsMissing) {
      form.setError('jobBoards', {
        type: 'manual',
        message: 'Please select at least one job board',
      });
    }

    if (!valid || jobBoardsMissing) {
      // form.formState.errors is a proxy that may be stale in callbacks.
      // form.getFieldState() reads the internal store directly and is always current.
      const firstFailingStepIndex = WIZARD_STEPS.findIndex((step) =>
        step.fields.some((f) => form.getFieldState(f).invalid),
      );
      if (firstFailingStepIndex >= 0) {
        setActiveStep(firstFailingStepIndex);
        const failingStep = WIZARD_STEPS[firstFailingStepIndex];
        const firstErrorField = failingStep?.fields.find((f) => form.getFieldState(f).invalid);
        if (firstErrorField) {
          setTimeout(() => {
            document
              .getElementById(firstErrorField)
              ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 50);
        }
      }
      return;
    }

    setIsSaving(true);
    try {
      const payload = toApiPayload(values);
      let jobId = savedJobId;

      if (jobId) {
        await updateJob.mutateAsync({ jobId, data: payload as UpdateJobPosting });
      } else {
        const result = await createJob.mutateAsync(payload);
        jobId = result.id;
        setSavedJobId(jobId);
      }

      const didPublish = !initialData?.status || initialData.status === 'DRAFT';
      if (didPublish) {
        await publishJob.mutateAsync(jobId!);
      }
      addToast({
        type: 'success',
        title: didPublish ? 'Job published successfully' : 'Job updated',
      });
      router.push('/recruit/jobs');
    } catch (error) {
      console.error('Failed to publish:', error);
      const { message, stepIndex } = extractPublishError(error);
      setPublishError(message);
      if (stepIndex !== undefined) setActiveStep(stepIndex);
      setTimeout(() => {
        document
          .getElementById('publish-error-banner')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 50);
    } finally {
      setIsSaving(false);
    }
  }, [form, savedJobId, createJob, updateJob, publishJob, router, addToast, enforceCrossFieldErrors]);

  const StepComponent = STEP_COMPONENTS[activeStep];

  return (
    <div className="min-h-[calc(100vh-120px)]">
      <JobWizardHeader
        mode={mode}
        onSaveDraft={handleSaveDraft}
        onPublish={handlePublish}
        isSaving={isSaving}
      />

      {/* PE-366 — placeholder title nudge: shown when user returns from LinkedIn
           connect without having typed a title before redirecting. */}
      {showPlaceholderTitleWarning && (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <span className="flex-1">
            Draft saved as <strong>&ldquo;Untitled job&rdquo;</strong> — update the title on the Job Details step before publishing.
          </span>
          <button
            type="button"
            onClick={() => setShowPlaceholderTitleWarning(false)}
            className="text-amber-400 hover:text-amber-600 transition-colors"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Error banner */}
      {publishError && (
        <div
          id="publish-error-banner"
          className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
          <span className="flex-1">{publishError}</span>
          <button
            type="button"
            onClick={() => setPublishError(null)}
            className="text-red-400 hover:text-red-600 transition-colors"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-[220px_1fr_280px] gap-6">
        {/* Left — Step Navigation */}
        <JobWizardStepNav
          steps={WIZARD_STEPS}
          activeStep={activeStep}
          onStepClick={handleStepClick}
          form={form as UseFormReturn<JobWizardFormData>}
        />

        {/* Center — Form Content */}
        <div className="bg-white rounded-modal shadow-sm p-8 min-h-125 min-w-0">
          {StepComponent &&
            (activeStep === PUBLISHING_STEP_INDEX ? (
              <PublishingStep
                form={form as UseFormReturn<JobWizardFormData>}
                onConnectLinkedIn={handleConnectLinkedIn}
              />
            ) : (
              <StepComponent form={form as UseFormReturn<JobWizardFormData>} />
            ))}

          {/* Navigation buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
            {activeStep > 0 ? (
              <button
                type="button"
                onClick={handlePrevious}
                className="text-sm font-semibold text-gray-500 hover:text-gray-700 transition-colors"
              >
                Previous
              </button>
            ) : (
              <div />
            )}

            {activeStep < WIZARD_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center justify-center h-10 px-6 rounded-button bg-linear-to-r from-primary to-secondary text-white font-bold text-[13px] hover:opacity-90 transition-all"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePublish}
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 h-10 px-6 rounded-button bg-linear-to-r from-primary to-secondary text-white font-bold text-[13px] hover:opacity-90 transition-all disabled:opacity-50"
              >
                Publish Job
              </button>
            )}
          </div>
        </div>

        {/* Right — Preview */}
        <JobWizardPreview form={form as UseFormReturn<JobWizardFormData>} />
      </div>
    </div>
  );
}
