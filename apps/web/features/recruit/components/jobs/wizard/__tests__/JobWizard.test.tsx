/**
 * PE-52 — Integration tests: JobWizard
 *
 * Tests the wizard SHELL behaviour (navigation, save/publish orchestration).
 * Each of the 6 step components is replaced with a minimal stub so these tests
 * are isolated from step-level rendering concerns.
 *
 * Covers all 4 Acceptance Criteria:
 *  AC1 — Complete 6 steps + Publish Job → calls createJob + publishJob + redirects
 *  AC2 — Save Draft at any step → calls createJob without publishJob
 *  AC3 — Publish without selecting a job board → 'Please select at least one job board'
 *  AC4 — Salary Min > Salary Max → validation error blocks Next on step 1
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { UseFormReturn } from 'react-hook-form';
import type { JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import type { JobPosting } from '../../../../types';
import { JobWizard } from '../JobWizard';

// ── vi.hoisted — must run before vi.mock factories ─────────────────────────
const mockPush = vi.hoisted(() => vi.fn());
const mockSearchParams = vi.hoisted(() => ({ current: new URLSearchParams() }));

// ── Module mocks ───────────────────────────────────────────────────────────

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => mockSearchParams.current,
}));

// Auth store
vi.mock('../../../../stores/authStore', () => ({
  useAuthStore: vi.fn((selector: (s: { activeTenantId: string }) => unknown) =>
    selector({ activeTenantId: 'tenant-001' }),
  ),
}));

// UI store — spy on addToast so we can assert the publish success toast (PE-365)
const mockAddToast = vi.hoisted(() => vi.fn());
vi.mock('../../../../stores/uiStore', () => ({
  useUiStore: vi.fn((selector: (s: { addToast: typeof mockAddToast }) => unknown) =>
    selector({ addToast: mockAddToast }),
  ),
}));

// Mutation hooks
const mockCreateJob = vi.hoisted(() => vi.fn());
const mockUpdateJob = vi.hoisted(() => vi.fn());
const mockPublishJob = vi.hoisted(() => vi.fn());

vi.mock('../../../../hooks/useCreateJob', () => ({
  useCreateJob: () => ({ mutateAsync: mockCreateJob, isPending: false }),
}));
vi.mock('../../../../hooks/useUpdateJob', () => ({
  useUpdateJob: () => ({ mutateAsync: mockUpdateJob, isPending: false }),
}));
vi.mock('../../../../hooks/usePublishJob', () => ({
  usePublishJob: () => ({ mutateAsync: mockPublishJob, isPending: false }),
}));

// ── @payezy/ui — full stub including cn utility ────────────────────────────
vi.mock('@payezy/ui', () => ({
  // Utility used by JobWizardStepNav
  cn: (...classes: (string | undefined | null | false)[]) =>
    classes.filter(Boolean).join(' '),

  Button: ({ children, onClick, disabled }: {
    children: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
  }) => (
    <button type="button" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  ),
  Badge:     ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
  Progress:  ({ value }: { value: number }) => <div role="progressbar" aria-valuenow={value} />,
  Separator: () => <hr />,
  Label:     ({ children }: { children: React.ReactNode }) => <label>{children}</label>,
  Switch: ({ checked, onCheckedChange }: {
    checked: boolean;
    onCheckedChange: (v: boolean) => void;
  }) => (
    <button type="button" role="switch" aria-checked={checked}
      onClick={() => onCheckedChange(!checked)} />
  ),
  Input:    (props: React.InputHTMLAttributes<HTMLInputElement>) => <input {...props} />,
  Textarea: ({ value, onChange, placeholder }: {
    value: string;
    onChange: React.ChangeEventHandler<HTMLTextAreaElement>;
    placeholder?: string;
  }) => <textarea value={value} onChange={onChange} placeholder={placeholder} />,
  Select: ({ children, value, onValueChange }: {
    children: React.ReactNode; value?: string;
    onValueChange?: (v: string) => void;
  }) => (
    <select value={value} onChange={(e) => onValueChange?.(e.target.value)}>
      {children}
    </select>
  ),
  SelectContent: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  SelectItem: ({ value, children }: { value: string; children: React.ReactNode }) => (
    <option value={value}>{children}</option>
  ),
  SelectTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  SelectValue:   ({ placeholder }: { placeholder?: string }) => <span>{placeholder}</span>,
}));

// ── Step component stubs ───────────────────────────────────────────────────
// Step 1: expose title + salary + workModel fields so tests can satisfy step-1 validation.
// Default workModel is 'hybrid' which requires officeLocation — tests that advance must
// change workModel to 'REMOTE' via the <select aria-label="Work model"> element.
vi.mock('../steps/JobDetailsStep', () => ({
  JobDetailsStep: ({ form }: { form: UseFormReturn<JobWizardFormData> }) => {
    const { register, formState: { errors } } = form;
    return (
      <div data-testid="step-details">
        <label htmlFor="job-title">Job Title *</label>
        <input id="job-title" {...register('title')} placeholder="Job title" />
        {errors.title && <p role="alert">{errors.title.message}</p>}

        <select aria-label="Work model" {...register('workModel')}>
          <option value="REMOTE">Remote</option>
          <option value="HYBRID">Hybrid</option>
          <option value="ON_SITE">Onsite</option>
        </select>

        <input
          type="number"
          {...register('salaryMin', { valueAsNumber: true })}
          placeholder="e.g. 40000"
        />
        <input
          type="number"
          {...register('salaryMax', { valueAsNumber: true })}
          placeholder="e.g. 60000"
        />
        {errors.salaryMin && <p role="alert">{errors.salaryMin.message}</p>}

        <select
          aria-label="Salary type"
          {...register('salaryPeriod', { setValueAs: (v: string) => v === '' ? undefined : v })}
        >
          <option value="">Select salary type</option>
          <option value="ANNUAL">Yearly</option>
          <option value="MONTHLY">Monthly</option>
          <option value="DAILY">Daily</option>
          <option value="HOURLY">Hourly</option>
        </select>
      </div>
    );
  },
}));

// Step 2: minimal stub — description has default value in tests
vi.mock('../steps/DescriptionStep', () => ({
  DescriptionStep: () => <div data-testid="step-description">Description step</div>,
}));

// Step 3 & 4: completely inert stubs
vi.mock('../steps/ScreeningQuestionsStep', () => ({
  ScreeningQuestionsStep: () => <div data-testid="step-screening">Screening step</div>,
}));
vi.mock('../steps/HiringTeamStep', () => ({
  HiringTeamStep: () => <div data-testid="step-team">Hiring team step</div>,
}));

// Step 5: inert stub
vi.mock('../steps/ApplicationSettingsStep', () => ({
  ApplicationSettingsStep: () => <div data-testid="step-settings">Application settings</div>,
}));

// Step 6: Publishing — exposes jobBoards error (AC3) + a Connect LinkedIn
// button wired to the PE-366 handler when the wizard supplies one.
vi.mock('../steps/PublishingStep', () => ({
  PublishingStep: ({
    form,
    onConnectLinkedIn,
  }: {
    form: UseFormReturn<JobWizardFormData>;
    onConnectLinkedIn?: () => void;
  }) => {
    const { formState: { errors } } = form;
    return (
      <div data-testid="step-publishing">
        <p>Publishing step</p>
        {onConnectLinkedIn && (
          <button type="button" onClick={onConnectLinkedIn}>
            Connect LinkedIn
          </button>
        )}
        {errors.jobBoards && (
          <p role="alert">{errors.jobBoards.message as string}</p>
        )}
      </div>
    );
  },
}));

// Also mock the preview panel to keep tests fast
vi.mock('../JobWizardPreview', () => ({
  JobWizardPreview: () => <div data-testid="preview-panel" />,
}));

// ── RichTextEditor — no TipTap in JSDOM ───────────────────────────────────
vi.mock('../RichTextEditor', () => ({
  RichTextEditor: ({ value, onChange, placeholder }: {
    value: string; onChange: (v: string) => void; placeholder?: string;
  }) => (
    <textarea
      data-testid="rich-text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  ),
}));

// ── Helpers ────────────────────────────────────────────────────────────────
function makeQueryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

// Pre-populate employmentType so tests that advance past step 0 aren't blocked
// by a missing employment type selection (PE-270 removed the FULL_TIME default).
const WIZARD_INITIAL_DATA = { type: 'FULL_TIME' } as unknown as JobPosting;

// Fully valid job so handlePublish passes full-form validation and reaches the
// success path: title ≥3, employmentType, REMOTE work model (no office location
// needed), description ≥100 plaintext chars, and at least one job board.
const PUBLISH_READY_DATA = {
  type: 'FULL_TIME',
  workModel: 'REMOTE',
  title: 'Senior Software Engineer',
  description:
    'This is a detailed job description that comfortably exceeds the one hundred character minimum required to publish a role.',
  jobBoards: ['linkedin'],
} as unknown as JobPosting;

function renderWizard() {
  return render(
    <QueryClientProvider client={makeQueryClient()}>
      <JobWizard mode="create" initialData={WIZARD_INITIAL_DATA} />
    </QueryClientProvider>,
  );
}

async function clickNext(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /next/i }));
}

beforeEach(() => {
  vi.clearAllMocks();
  mockCreateJob.mockResolvedValue({ id: 'created-job-id' });
  mockUpdateJob.mockResolvedValue({ id: 'created-job-id' });
  mockPublishJob.mockResolvedValue(undefined);
  mockSearchParams.current = new URLSearchParams();
});

// ── Step Navigation ───────────────────────────────────────────────────────
describe('Step Navigation', () => {
  it('renders step 1 (Job Details) by default', () => {
    renderWizard();
    expect(screen.getByTestId('step-details')).toBeInTheDocument();
  });

  it('does not show "Previous" button on the first step', () => {
    renderWizard();
    expect(screen.queryByRole('button', { name: /previous/i })).not.toBeInTheDocument();
  });

  it('shows a "Next" button on the first step', () => {
    renderWizard();
    expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument();
  });

  it('blocks advancing to step 2 when title is empty', async () => {
    const user = userEvent.setup();
    renderWizard();

    await clickNext(user);

    // Step 1 should still be visible
    expect(screen.getByTestId('step-details')).toBeInTheDocument();
    expect(screen.queryByTestId('step-description')).not.toBeInTheDocument();
  });

  it('advances to step 2 when step 1 is valid', async () => {
    const user = userEvent.setup();
    renderWizard();

    await user.selectOptions(screen.getByRole('combobox', { name: /work model/i }), 'REMOTE');
    await user.type(screen.getByPlaceholderText('Job title'), 'Senior Software Engineer');
    await clickNext(user);

    await waitFor(() => {
      expect(screen.getByTestId('step-description')).toBeInTheDocument();
    });
  });

  it('shows "Previous" button from step 2 onward', async () => {
    const user = userEvent.setup();
    renderWizard();

    await user.selectOptions(screen.getByRole('combobox', { name: /work model/i }), 'REMOTE');
    await user.type(screen.getByPlaceholderText('Job title'), 'Senior Engineer');
    await clickNext(user);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /previous/i })).toBeInTheDocument();
    });
  });

  it('shows all 6 step labels in the sidebar navigation', () => {
    renderWizard();
    expect(screen.getByText('Job Details')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByText('Screening Questions')).toBeInTheDocument();
    expect(screen.getByText('Hiring Team')).toBeInTheDocument();
    expect(screen.getByText('Application Settings')).toBeInTheDocument();
    expect(screen.getByText('Publishing')).toBeInTheDocument();
  });
});

// ── AC2: Save Draft ───────────────────────────────────────────────────────
describe('AC2 — Save Draft', () => {
  it('calls createJob but NOT publishJob when "Save Draft" is clicked', async () => {
    const user = userEvent.setup();
    renderWizard();

    await user.type(screen.getByPlaceholderText('Job title'), 'Draft Role');
    await user.click(screen.getByRole('button', { name: /save draft/i }));

    await waitFor(() => {
      expect(mockCreateJob).toHaveBeenCalledTimes(1);
    });
    expect(mockPublishJob).not.toHaveBeenCalled();
  });

  it('calls updateJob on second Save Draft once a job ID exists', async () => {
    const user = userEvent.setup();
    renderWizard();

    await user.type(screen.getByPlaceholderText('Job title'), 'Draft Role');

    await user.click(screen.getByRole('button', { name: /save draft/i }));
    await waitFor(() => expect(mockCreateJob).toHaveBeenCalledTimes(1));

    await user.click(screen.getByRole('button', { name: /save draft/i }));
    await waitFor(() => expect(mockUpdateJob).toHaveBeenCalledTimes(1));

    // createJob should not be called again
    expect(mockCreateJob).toHaveBeenCalledTimes(1);
  });
});

// ── AC3: Publish without job boards ──────────────────────────────────────
describe('AC3 — Publish requires at least one job board', () => {
  it('shows "Please select at least one job board" and stays off the success path', async () => {
    const user = userEvent.setup();
    // Everything valid EXCEPT job boards, so Publishing is the first (and only)
    // failing step — the wizard lands there to show the job-board error.
    render(
      <QueryClientProvider client={makeQueryClient()}>
        <JobWizard
          mode="create"
          initialData={{ ...PUBLISH_READY_DATA, jobBoards: [] } as unknown as JobPosting}
        />
      </QueryClientProvider>,
    );

    // Click Publish Job without selecting any job boards
    await user.click(screen.getByRole('button', { name: /publish job/i }));

    // Should navigate to the Publishing step (step 6) to show the error
    await waitFor(() => {
      expect(screen.getByTestId('step-publishing')).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(
        screen.getByText(/please select at least one job board/i),
      ).toBeInTheDocument();
    });

    expect(mockPublishJob).not.toHaveBeenCalled();
    expect(mockPush).not.toHaveBeenCalled();
  });
});

// ── PE-400: Publish validates the entire form in a single attempt ─────────
describe('PE-400 — Publish surfaces all missing mandatory fields at once', () => {
  it('flags fields across multiple steps on the first Publish click', async () => {
    const user = userEvent.setup();
    // Blank form (only employmentType seeded): title is empty (step 1),
    // description is empty (step 2) and no job boards are selected (step 6) —
    // all invalid simultaneously.
    renderWizard();

    await user.click(screen.getByRole('button', { name: /publish job/i }));

    // The wizard must land on the FIRST failing step (Job Details) and show its
    // error immediately — NOT jump to the Publishing step to reveal only the
    // job-board error and hide the rest until another Publish click.
    await waitFor(() => {
      expect(screen.getByTestId('step-details')).toBeInTheDocument();
    });
    expect(screen.getByRole('alert')).toHaveTextContent(/job title is required/i);

    // The job-board error was raised in the SAME validation pass: navigating to
    // the Publishing step shows it without a second Publish click.
    await user.click(screen.getByText('Publishing'));
    expect(
      screen.getByText(/please select at least one job board/i),
    ).toBeInTheDocument();

    // Publishing never proceeded.
    expect(mockPublishJob).not.toHaveBeenCalled();
    expect(mockPush).not.toHaveBeenCalled();
  });
});

// ── AC1 + PE-365: Publish success path ────────────────────────────────────
describe('AC1 — Publish success', () => {
  it('creates, publishes, shows a success toast, then redirects', async () => {
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={makeQueryClient()}>
        <JobWizard mode="create" initialData={PUBLISH_READY_DATA} />
      </QueryClientProvider>,
    );

    await user.click(screen.getByRole('button', { name: /publish job/i }));

    await waitFor(() => expect(mockCreateJob).toHaveBeenCalledTimes(1));
    expect(mockPublishJob).toHaveBeenCalledWith('created-job-id');
    expect(mockAddToast).toHaveBeenCalledWith({
      type: 'success',
      title: 'Job published successfully',
    });
    expect(mockPush).toHaveBeenCalledWith('/recruit/jobs');
  });
});

// ── PE-188: Salary Type passthrough ──────────────────────────────────────
describe('PE-188 — Salary Type', () => {
  it('includes salaryPeriod in the createJob payload when selected', async () => {
    const user = userEvent.setup();
    renderWizard();

    await user.selectOptions(screen.getByRole('combobox', { name: /work model/i }), 'REMOTE');
    await user.type(screen.getByPlaceholderText('Job title'), 'Senior Engineer');
    await user.selectOptions(screen.getByRole('combobox', { name: /salary type/i }), 'ANNUAL');

    await user.click(screen.getByRole('button', { name: /save draft/i }));

    await waitFor(() => {
      expect(mockCreateJob).toHaveBeenCalledWith(
        expect.objectContaining({ salaryPeriod: 'ANNUAL' }),
      );
    });
  });

  it('omits salaryPeriod from the payload when not selected', async () => {
    const user = userEvent.setup();
    renderWizard();

    await user.type(screen.getByPlaceholderText('Job title'), 'Junior Developer');

    await user.click(screen.getByRole('button', { name: /save draft/i }));

    await waitFor(() => expect(mockCreateJob).toHaveBeenCalledTimes(1));

    const payload = mockCreateJob.mock.calls[0]![0] as Record<string, unknown>;
    expect(payload.salaryPeriod).toBeUndefined();
  });
});

// ── AC4: Salary validation ─────────────────────────────────────────────────
describe('AC4 — Salary Min must not exceed Salary Max', () => {
  it('shows the cross-field error when salaryMin > salaryMax', async () => {
    const user = userEvent.setup();
    renderWizard();

    await user.selectOptions(screen.getByRole('combobox', { name: /work model/i }), 'REMOTE');
    await user.type(screen.getByPlaceholderText('Job title'), 'Engineer Role');

    const minInput = screen.getByPlaceholderText('e.g. 40000');
    const maxInput = screen.getByPlaceholderText('e.g. 60000');

    await user.clear(minInput);
    await user.type(minInput, '90000');
    await user.clear(maxInput);
    await user.type(maxInput, '50000');

    await clickNext(user);

    await waitFor(() => {
      expect(
        screen.getByText(/Salary Min must be less than or equal to Salary Max/i),
      ).toBeInTheDocument();
    });

    // Step 1 still visible — did not advance
    expect(screen.getByTestId('step-details')).toBeInTheDocument();
    expect(screen.queryByTestId('step-description')).not.toBeInTheDocument();
  });

  it('advances past step 1 once salary values are corrected', async () => {
    const user = userEvent.setup();
    renderWizard();

    await user.selectOptions(screen.getByRole('combobox', { name: /work model/i }), 'REMOTE');
    await user.type(screen.getByPlaceholderText('Job title'), 'Engineer Role');

    const minInput = screen.getByPlaceholderText('e.g. 40000');
    const maxInput = screen.getByPlaceholderText('e.g. 60000');

    // Trigger error first
    await user.clear(minInput);
    await user.type(minInput, '90000');
    await user.clear(maxInput);
    await user.type(maxInput, '50000');
    await clickNext(user);

    await waitFor(() => {
      expect(
        screen.getByText(/Salary Min must be less than or equal to Salary Max/i),
      ).toBeInTheDocument();
    });

    // Fix the values and provide the required salary type
    await user.clear(minInput);
    await user.type(minInput, '40000');
    await user.clear(maxInput);
    await user.type(maxInput, '80000');
    await user.selectOptions(screen.getByRole('combobox', { name: /salary type/i }), 'ANNUAL');
    await clickNext(user);

    await waitFor(() => {
      expect(screen.getByTestId('step-description')).toBeInTheDocument();
    });
  });
});

// ── PE-366: Connect LinkedIn preserves entered data ───────────────────────
describe('PE-366 — Connect LinkedIn preserves entered data', () => {
  it('opens on the Publishing step when ?step=publish is present', () => {
    mockSearchParams.current = new URLSearchParams('step=publish');
    render(
      <QueryClientProvider client={makeQueryClient()}>
        <JobWizard mode="create" initialData={PUBLISH_READY_DATA} />
      </QueryClientProvider>,
    );

    expect(screen.getByTestId('step-publishing')).toBeInTheDocument();
    expect(screen.queryByTestId('step-details')).not.toBeInTheDocument();
  });

  it('saves a draft and redirects to integrations with an encoded returnTo', async () => {
    const user = userEvent.setup();
    mockSearchParams.current = new URLSearchParams('step=publish');
    render(
      <QueryClientProvider client={makeQueryClient()}>
        <JobWizard mode="create" initialData={PUBLISH_READY_DATA} />
      </QueryClientProvider>,
    );

    await user.click(screen.getByRole('button', { name: /connect linkedin/i }));

    await waitFor(() => expect(mockCreateJob).toHaveBeenCalledTimes(1));
    expect(mockPublishJob).not.toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith(
      `/recruit/settings/integrations?provider=LINKEDIN&returnTo=${encodeURIComponent(
        '/recruit/jobs/created-job-id/edit?step=publish',
      )}`,
    );
  });

  it('uses a placeholder title when none is entered before connecting', async () => {
    const user = userEvent.setup();
    mockSearchParams.current = new URLSearchParams('step=publish');
    render(
      <QueryClientProvider client={makeQueryClient()}>
        <JobWizard mode="create" initialData={WIZARD_INITIAL_DATA} />
      </QueryClientProvider>,
    );

    await user.click(screen.getByRole('button', { name: /connect linkedin/i }));

    await waitFor(() => expect(mockCreateJob).toHaveBeenCalledTimes(1));
    const payload = mockCreateJob.mock.calls[0]![0] as Record<string, unknown>;
    expect(payload.title).toBe('Untitled job');
  });

  it('does NOT redirect when saving the draft fails', async () => {
    const user = userEvent.setup();
    mockSearchParams.current = new URLSearchParams('step=publish');
    mockCreateJob.mockRejectedValueOnce({ statusCode: 500, message: 'boom' });
    render(
      <QueryClientProvider client={makeQueryClient()}>
        <JobWizard mode="create" initialData={PUBLISH_READY_DATA} />
      </QueryClientProvider>,
    );

    await user.click(screen.getByRole('button', { name: /connect linkedin/i }));

    await waitFor(() => expect(mockCreateJob).toHaveBeenCalledTimes(1));
    expect(mockPush).not.toHaveBeenCalled();
  });
});

// ── PE-366: edit hydration + draft-update payload ─────────────────────────
describe('PE-366 — edit hydration and draft update', () => {
  const EDIT_JOB_1 = {
    id: 'job-1',
    title: 'First Role',
    type: 'FULL_TIME',
    workModel: 'REMOTE',
    description: 'A description long enough to be valid for editing purposes here.',
  } as unknown as JobPosting;

  const EDIT_JOB_2 = {
    id: 'job-2',
    title: 'Second Role',
    type: 'FULL_TIME',
    workModel: 'REMOTE',
    description: 'Another description used to verify the form re-syncs on change.',
  } as unknown as JobPosting;

  it('re-syncs the form when initialData changes (data arrives after mount)', () => {
    const qc = makeQueryClient();
    const { rerender } = render(
      <QueryClientProvider client={qc}>
        <JobWizard mode="edit" initialData={EDIT_JOB_1} />
      </QueryClientProvider>,
    );

    expect(screen.getByPlaceholderText('Job title')).toHaveValue('First Role');

    // A different job loads into the same wizard instance — the form must follow.
    rerender(
      <QueryClientProvider client={qc}>
        <JobWizard mode="edit" initialData={EDIT_JOB_2} />
      </QueryClientProvider>,
    );

    expect(screen.getByPlaceholderText('Job title')).toHaveValue('Second Role');
  });

  it('shows placeholder-title warning banner when returning with untitled draft', () => {
    mockSearchParams.current = new URLSearchParams('step=publish');
    const untitledDraft = {
      id: 'draft-untitled',
      title: 'Untitled job',
      type: 'FULL_TIME',
      workModel: 'REMOTE',
      description: '',
    } as unknown as JobPosting;

    render(
      <QueryClientProvider client={makeQueryClient()}>
        <JobWizard mode="edit" initialData={untitledDraft} />
      </QueryClientProvider>,
    );

    expect(screen.getByText(/Draft saved as/i)).toBeInTheDocument();
    expect(screen.getByText(/Untitled job/i)).toBeInTheDocument();
  });

  it('dismisses placeholder-title warning when user types a real title', async () => {
    const user = userEvent.setup();
    mockSearchParams.current = new URLSearchParams('step=publish');
    const untitledDraft = {
      id: 'draft-untitled',
      title: 'Untitled job',
      type: 'FULL_TIME',
      workModel: 'REMOTE',
      description: '',
    } as unknown as JobPosting;

    render(
      <QueryClientProvider client={makeQueryClient()}>
        <JobWizard mode="edit" initialData={untitledDraft} />
      </QueryClientProvider>,
    );

    expect(screen.getByText(/Draft saved as/i)).toBeInTheDocument();

    // Navigate to Job Details step to access the title field
    await user.click(screen.getByText('Job Details'));
    const titleInput = screen.getByPlaceholderText('Job title');
    await user.clear(titleInput);
    await user.type(titleInput, 'Senior Engineer');

    await waitFor(() => {
      expect(screen.queryByText(/Draft saved as/i)).not.toBeInTheDocument();
    });
  });

  it('omits an empty description when updating a draft via Connect LinkedIn', async () => {
    const user = userEvent.setup();
    mockSearchParams.current = new URLSearchParams('step=publish');
    // Existing draft (has id → UPDATE branch) with a blank description. The
    // update schema rejects description: '' (min 1), so it must be omitted.
    const draft = {
      id: 'draft-1',
      title: 'Draft Role',
      type: 'FULL_TIME',
      workModel: 'REMOTE',
      description: '',
    } as unknown as JobPosting;

    render(
      <QueryClientProvider client={makeQueryClient()}>
        <JobWizard mode="edit" initialData={draft} />
      </QueryClientProvider>,
    );

    await user.click(screen.getByRole('button', { name: /connect linkedin/i }));

    await waitFor(() => expect(mockUpdateJob).toHaveBeenCalledTimes(1));
    const arg = mockUpdateJob.mock.calls[0]![0] as { jobId: string; data: Record<string, unknown> };
    expect(arg.jobId).toBe('draft-1');
    expect('description' in arg.data).toBe(false);
    expect(mockCreateJob).not.toHaveBeenCalled();
  });
});
