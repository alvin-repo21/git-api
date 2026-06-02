/**
 * PE-52 — Unit tests: PublishingStep
 *
 * Covers:
 *  - All 6 UK job board options are rendered
 *  - Selecting / deselecting boards
 *  - Multiple boards can be selected simultaneously
 *  - Error message renders when at least one board is not selected on publish
 *  - Careers page toggle
 */
import React, { useEffect } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { jobWizardSchema, type JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import { PublishingStep } from '../steps/PublishingStep';

// PE-264/PE-366 — LinkedIn board row reads live integration status. Default to
// CONNECTED so the pre-existing PE-52 assertions ("LinkedIn shows border-primary
// when selected", etc.) keep working unchanged. The PE-366 forwarding test flips
// it to NOT_CONNECTED. Disconnected/expired branch tests live in
// LinkedInBoardRow.test.tsx.
let mockLinkedInStatus = 'CONNECTED';
vi.mock('../../../../hooks/useIntegrationsOverview', () => ({
  useIntegrationsOverview: () => ({
    data: {
      byCategory: {
        JOB_BOARD: [
          {
            key: 'LINKEDIN',
            category: 'JOB_BOARD',
            displayName: 'LinkedIn',
            description: '',
            iconUrl: '',
            enabled: true,
            status: mockLinkedInStatus,
            accountLabel: 'Test User',
          },
        ],
      },
      summary: { connected: 1, available: 0, syncErrors: 0, lastSyncAt: null },
    },
  }),
}));

beforeEach(() => {
  mockLinkedInStatus = 'CONNECTED';
});

// Lucide icon used inside LinkedInBoardRow's disconnected branch — render as
// a no-op span so jsdom doesn't choke on the SVG.
vi.mock('lucide-react', () => ({
  ExternalLink: () => <span />,
}));

// ── Lightweight @payezy/ui mocks ──────────────────────────────────────────
vi.mock('@payezy/ui', () => ({
  Label: ({ children }: { children: React.ReactNode }) => <label>{children}</label>,
  Switch: ({
    checked,
    onCheckedChange,
  }: {
    checked: boolean;
    onCheckedChange: (v: boolean) => void;
  }) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
    />
  ),
  Textarea: ({
    value,
    onChange,
    placeholder,
  }: {
    value: string;
    onChange: React.ChangeEventHandler<HTMLTextAreaElement>;
    placeholder?: string;
  }) => <textarea value={value} onChange={onChange} placeholder={placeholder} />,
}));

const DEFAULTS: JobWizardFormData = {
  title: 'Test Role',
  description: 'x'.repeat(100),
  requirements: '',
  benefits: '',
  employmentType: 'FULL_TIME',
  workModel: 'REMOTE',
  headcount: 1,
  isConfidential: false,
  screeningQuestions: [],
  hiringTeam: [],
  requireCoverLetter: false,
  rightToWorkCheck: false,
  remoteEligible: false,
  equalOpportunityStatement: '',
  gdprConsent: false,
  publishToCareersPage: true,
  jobBoards: [],
};

function renderStep(overrides: Partial<JobWizardFormData> = {}) {
  function Wrapper() {
    const form = useForm<JobWizardFormData>({
      resolver: zodResolver(jobWizardSchema),
      defaultValues: { ...DEFAULTS, ...overrides },
    });
    return <PublishingStep form={form} />;
  }
  return render(<Wrapper />);
}

// Renders with a manually set error on jobBoards
function renderStepWithBoardError() {
  function Wrapper() {
    const form = useForm<JobWizardFormData>({
      resolver: zodResolver(jobWizardSchema),
      defaultValues: { ...DEFAULTS, jobBoards: [] },
    });
    useEffect(() => {
      form.setError('jobBoards', {
        type: 'manual',
        message: 'Please select at least one job board',
      });
    }, [form]);
    return <PublishingStep form={form} />;
  }
  return render(<Wrapper />);
}

function renderStepWithConnect(onConnectLinkedIn: () => void) {
  function Wrapper() {
    const form = useForm<JobWizardFormData>({
      resolver: zodResolver(jobWizardSchema),
      defaultValues: { ...DEFAULTS },
    });
    return <PublishingStep form={form} onConnectLinkedIn={onConnectLinkedIn} />;
  }
  return render(<Wrapper />);
}

// ── Job Boards Rendering ──────────────────────────────────────────────────
describe('Job Boards — Rendering', () => {
  it('renders all 6 UK job board options', () => {
    renderStep();
    expect(screen.getByRole('button', { name: 'Indeed' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'LinkedIn' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reed' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Totaljobs' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'CV Library' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Glassdoor' })).toBeInTheDocument();
  });

  it('renders a "Publish to Careers Page" toggle', () => {
    renderStep();
    expect(screen.getByText('Publish to Careers Page')).toBeInTheDocument();
    expect(screen.getByRole('switch')).toBeInTheDocument();
  });

  it('renders an Internal Notes textarea', () => {
    renderStep();
    expect(
      screen.getByPlaceholderText(/Notes visible only to the hiring team/i),
    ).toBeInTheDocument();
  });

  it('shows the "At least one board required" hint text', () => {
    renderStep();
    expect(
      screen.getByText(/At least one board is required to publish/i),
    ).toBeInTheDocument();
  });
});

// ── Job Boards — Interaction ──────────────────────────────────────────────
describe('Job Boards — Interaction', () => {
  it('applies selected styles when a board is clicked', async () => {
    const user = userEvent.setup();
    renderStep({ jobBoards: [] });

    const indeedBtn = screen.getByRole('button', { name: 'Indeed' });
    await user.click(indeedBtn);

    // After selection, the button should have the primary border class
    expect(indeedBtn.className).toContain('border-primary');
  });

  it('removes selected styles when a pre-selected board is clicked again', async () => {
    const user = userEvent.setup();
    renderStep({ jobBoards: ['indeed'] });

    const indeedBtn = screen.getByRole('button', { name: 'Indeed' });
    // Should start selected
    expect(indeedBtn.className).toContain('border-primary');

    await user.click(indeedBtn);

    // Should now be deselected
    expect(indeedBtn.className).not.toContain('border-primary');
  });

  it('allows multiple boards to be selected', async () => {
    const user = userEvent.setup();
    renderStep({ jobBoards: [] });

    await user.click(screen.getByRole('button', { name: 'Indeed' }));
    await user.click(screen.getByRole('button', { name: 'LinkedIn' }));
    await user.click(screen.getByRole('button', { name: 'Reed' }));

    expect(screen.getByRole('button', { name: 'Indeed' }).className).toContain('border-primary');
    expect(screen.getByRole('button', { name: 'LinkedIn' }).className).toContain('border-primary');
    expect(screen.getByRole('button', { name: 'Reed' }).className).toContain('border-primary');
  });

  it('pre-selects boards from initial form values', () => {
    renderStep({ jobBoards: ['linkedin', 'glassdoor'] });

    expect(screen.getByRole('button', { name: 'LinkedIn' }).className).toContain('border-primary');
    expect(screen.getByRole('button', { name: 'Glassdoor' }).className).toContain('border-primary');
    // Others should NOT be selected
    expect(screen.getByRole('button', { name: 'Indeed' }).className).not.toContain('border-primary');
  });

  it('selecting one board does not affect others', async () => {
    const user = userEvent.setup();
    renderStep({ jobBoards: [] });

    await user.click(screen.getByRole('button', { name: 'Reed' }));

    expect(screen.getByRole('button', { name: 'Reed' }).className).toContain('border-primary');
    expect(screen.getByRole('button', { name: 'Indeed' }).className).not.toContain('border-primary');
    expect(screen.getByRole('button', { name: 'LinkedIn' }).className).not.toContain('border-primary');
  });
});

// ── Error State (AC: "Please select at least one job board") ──────────────
describe('Job Boards — Error State', () => {
  it('shows the "Please select at least one job board" error message', async () => {
    renderStepWithBoardError();
    expect(
      await screen.findByText('Please select at least one job board'),
    ).toBeInTheDocument();
  });

  it('does NOT show board error when no error is set', () => {
    renderStep();
    expect(
      screen.queryByText('Please select at least one job board'),
    ).not.toBeInTheDocument();
  });
});

describe('PE-366 — Connect LinkedIn forwarding', () => {
  it('invokes onConnectLinkedIn when the LinkedIn CTA is clicked (NOT_CONNECTED)', async () => {
    mockLinkedInStatus = 'NOT_CONNECTED';
    const onConnect = vi.fn();
    const user = userEvent.setup();
    renderStepWithConnect(onConnect);

    await user.click(screen.getByRole('button', { name: /Connect LinkedIn to enable/ }));
    expect(onConnect).toHaveBeenCalledTimes(1);
  });
});
