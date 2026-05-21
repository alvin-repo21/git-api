/**
 * Unit tests: HiringTeamStep
 *
 * Covers:
 *  - Empty state placeholder renders correctly
 *  - Add Team Member appends a row
 *  - Team member row renders userId select + role select + remove button
 *  - Removing a member removes the row
 *  - userId validation error shown when userId is empty (after setError)
 *  - Role badges rendered in the summary section
 *  - All four role options are available in the role select
 */
import React, { useEffect } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { jobWizardSchema, type JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import { HiringTeamStep } from '../steps/HiringTeamStep';

// ── Mocks ─────────────────────────────────────────────────────────────────

// Provide HiringTeamRoleSchema since it may not be exported from installed contracts version
vi.mock('@payezy/contracts', async (importOriginal) => {
  const original = await importOriginal() as Record<string, unknown>;
  return {
    ...original,
    HiringTeamRoleSchema: {
      options: ['HIRING_MANAGER', 'RECRUITER', 'INTERVIEWER', 'OBSERVER'],
    },
  };
});

vi.mock('../../../../hooks/useRefData', () => ({
  useRefTeamMembers: () => ({
    data: [
      { id: 'user-001', fullName: 'Alice Smith', email: 'alice@example.com' },
      { id: 'user-002', fullName: 'Bob Jones', email: 'bob@example.com' },
    ],
    isLoading: false,
  }),
}));

vi.mock('@payezy/ui', () => ({
  Button: ({
    children,
    onClick,
    disabled,
  }: {
    children: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
  }) => (
    <button type="button" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  ),
  Label: ({ children }: { children: React.ReactNode }) => <label>{children}</label>,
  Select: ({
    value,
    onValueChange,
    children,
    disabled,
  }: {
    value: string;
    onValueChange: (v: string) => void;
    children: React.ReactNode;
    disabled?: boolean;
  }) => (
    <select value={value} onChange={(e) => onValueChange(e.target.value)} disabled={disabled}>
      {children}
    </select>
  ),
  SelectTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  SelectValue: ({ placeholder }: { placeholder?: string }) => (
    <option value="">{placeholder}</option>
  ),
  SelectContent: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  SelectItem: ({ value, children }: { value: string; children: React.ReactNode }) => (
    <option value={value}>{children}</option>
  ),
}));

// ── Defaults ──────────────────────────────────────────────────────────────

const DEFAULTS: JobWizardFormData = {
  title: 'Senior Engineer',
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
  rightToWorkCheck: true,
  remoteEligible: false,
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
    return <HiringTeamStep form={form} />;
  }
  return render(<Wrapper />);
}

// ── Empty State ───────────────────────────────────────────────────────────

describe('Empty State', () => {
  it('renders the "Hiring Team" heading', () => {
    renderStep();
    expect(screen.getByText('Hiring Team')).toBeInTheDocument();
  });

  it('renders the helper text', () => {
    renderStep();
    expect(
      screen.getByText(/Add colleagues who will be involved in reviewing and interviewing candidates/i),
    ).toBeInTheDocument();
  });

  it('renders the "No team members added yet." placeholder', () => {
    renderStep();
    expect(screen.getByText('No team members added yet.')).toBeInTheDocument();
  });

  it('renders the "Add Team Member" button', () => {
    renderStep();
    expect(screen.getByRole('button', { name: /Add Team Member/i })).toBeInTheDocument();
  });

  it('does NOT render a member row when hiringTeam is empty', () => {
    renderStep();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });
});

// ── Adding Members ────────────────────────────────────────────────────────

describe('Adding Members', () => {
  it('clicking "Add Team Member" shows a member row', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole('button', { name: /Add Team Member/i }));

    // A row with selects should appear
    await waitFor(() => {
      expect(screen.getAllByRole('combobox').length).toBeGreaterThanOrEqual(1);
    });
  });

  it('hides the empty placeholder after adding a member', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole('button', { name: /Add Team Member/i }));

    await waitFor(() => {
      expect(screen.queryByText('No team members added yet.')).not.toBeInTheDocument();
    });
  });

  it('renders team member options from useRefTeamMembers', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole('button', { name: /Add Team Member/i }));

    await waitFor(() => {
      expect(screen.getByText('Alice Smith')).toBeInTheDocument();
      expect(screen.getByText('Bob Jones')).toBeInTheDocument();
    });
  });

  it('renders all four role options', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole('button', { name: /Add Team Member/i }));

    // addMember() defaults to role='INTERVIEWER' so "Interviewer" also appears as a
    // summary badge — use getAllByText to handle the duplicate gracefully.
    await waitFor(() => {
      expect(screen.getAllByText('Hiring Manager').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('Recruiter').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('Interviewer').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('Observer').length).toBeGreaterThanOrEqual(1);
    });
  });

  it('adds multiple rows when button is clicked multiple times', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole('button', { name: /Add Team Member/i }));
    await user.click(screen.getByRole('button', { name: /Add Team Member/i }));

    await waitFor(() => {
      // 2 rows × 2 selects each = 4 comboboxes
      expect(screen.getAllByRole('combobox').length).toBeGreaterThanOrEqual(4);
    });
  });
});

// ── Removing Members ──────────────────────────────────────────────────────

describe('Removing Members', () => {
  it('removes the member row when the remove button is clicked', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole('button', { name: /Add Team Member/i }));
    await waitFor(() => {
      expect(screen.getAllByRole('combobox').length).toBeGreaterThanOrEqual(1);
    });

    await user.click(screen.getByRole('button', { name: /Remove member/i }));

    await waitFor(() => {
      expect(screen.queryByText('No team members added yet.')).toBeInTheDocument();
    });
  });
});

// ── Pre-populated State ───────────────────────────────────────────────────

describe('Pre-populated Team Members', () => {
  it('renders rows for existing hiringTeam entries', () => {
    renderStep({
      hiringTeam: [
        { userId: 'user-001', role: 'RECRUITER' },
        { userId: 'user-002', role: 'INTERVIEWER' },
      ],
    });
    // 2 rows × 2 selects each
    expect(screen.getAllByRole('combobox').length).toBeGreaterThanOrEqual(4);
  });

  it('renders role badges for existing team members', () => {
    renderStep({
      hiringTeam: [
        { userId: 'user-001', role: 'RECRUITER' },
        { userId: 'user-002', role: 'INTERVIEWER' },
      ],
    });
    // 2 rows → role options appear in both select dropdowns AND summary badges.
    // getAllByText avoids the "multiple elements" error.
    expect(screen.getAllByText('Recruiter').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Interviewer').length).toBeGreaterThanOrEqual(1);
  });
});

// ── userId Validation Error ───────────────────────────────────────────────

describe('userId Validation Error', () => {
  it('shows userId error when set via setError', async () => {
    function Wrapper() {
      const form = useForm<JobWizardFormData>({
        resolver: zodResolver(jobWizardSchema),
        defaultValues: {
          ...DEFAULTS,
          hiringTeam: [{ userId: '', role: 'INTERVIEWER' }],
        },
      });
      useEffect(() => {
        form.setError('hiringTeam.0.userId', { message: 'User ID is required' });
      }, [form]);
      return <HiringTeamStep form={form} />;
    }
    render(<Wrapper />);

    await waitFor(() => {
      expect(screen.getByText('User ID is required')).toBeInTheDocument();
    });
  });
});
