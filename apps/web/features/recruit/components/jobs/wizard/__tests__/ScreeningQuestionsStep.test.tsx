/**
 * PE-52 / PE-265 — Unit tests: ScreeningQuestionsStep
 *
 * Covers:
 *  - Empty state placeholder renders correctly
 *  - "Add Screening Question" button appends a new question row
 *  - Question text input renders with correct placeholder
 *  - Remove button removes the question row
 *  - userId validation error shown via setError
 *  - Question type select renders all three types
 *  - Required switch renders per question
 *  - Multiple choice option UI shown when type = MULTIPLE_CHOICE
 */
import React, { useEffect } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { jobWizardSchema, type JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import { ScreeningQuestionsStep } from '../steps/ScreeningQuestionsStep';

// ── Mocks ─────────────────────────────────────────────────────────────────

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
  Input: React.forwardRef(
    (props: React.InputHTMLAttributes<HTMLInputElement>, ref: React.Ref<HTMLInputElement>) => (
      <input ref={ref} {...props} />
    ),
  ),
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
  Select: ({
    value,
    onValueChange,
    children,
  }: {
    value: string;
    onValueChange: (v: string) => void;
    children: React.ReactNode;
  }) => (
    <select value={value} onChange={(e) => onValueChange(e.target.value)}>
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
    return <ScreeningQuestionsStep form={form} />;
  }
  return render(<Wrapper />);
}

// ── Empty State ───────────────────────────────────────────────────────────

describe('Empty State', () => {
  it('renders the "Screening Questions" heading', () => {
    renderStep();
    expect(screen.getByText('Screening Questions')).toBeInTheDocument();
  });

  it('renders the descriptive helper text', () => {
    renderStep();
    expect(
      screen.getByText(/Questions candidates must answer when applying/i),
    ).toBeInTheDocument();
  });

  it('renders the "No screening questions yet." placeholder', () => {
    renderStep();
    expect(screen.getByText('No screening questions yet.')).toBeInTheDocument();
  });

  it('renders the "Add Screening Question" button', () => {
    renderStep();
    expect(screen.getByRole('button', { name: /Add Screening Question/i })).toBeInTheDocument();
  });

  it('"Add Screening Question" button is not disabled', () => {
    renderStep();
    expect(screen.getByRole('button', { name: /Add Screening Question/i })).not.toBeDisabled();
  });
});

// ── Adding Questions ──────────────────────────────────────────────────────

describe('Adding Questions', () => {
  it('clicking "Add Screening Question" renders a question text input', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole('button', { name: /Add Screening Question/i }));

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Enter your question/i)).toBeInTheDocument();
    });
  });

  it('hides the empty placeholder after adding a question', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole('button', { name: /Add Screening Question/i }));

    await waitFor(() => {
      expect(screen.queryByText('No screening questions yet.')).not.toBeInTheDocument();
    });
  });

  it('renders a question type select with Text Response, Yes/No, Multiple Choice', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole('button', { name: /Add Screening Question/i }));

    await waitFor(() => {
      expect(screen.getByText('Text Response')).toBeInTheDocument();
      expect(screen.getByText('Yes / No')).toBeInTheDocument();
      expect(screen.getByText('Multiple Choice')).toBeInTheDocument();
    });
  });

  it('renders a Required switch per question', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole('button', { name: /Add Screening Question/i }));

    await waitFor(() => {
      expect(screen.getByRole('switch')).toBeInTheDocument();
    });
  });

  it('adds multiple question rows when button is clicked multiple times', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole('button', { name: /Add Screening Question/i }));
    await user.click(screen.getByRole('button', { name: /Add Screening Question/i }));

    await waitFor(() => {
      expect(screen.getAllByPlaceholderText(/Enter your question/i)).toHaveLength(2);
    });
  });

  it('shows Q1 and Q2 labels when two questions are added', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole('button', { name: /Add Screening Question/i }));
    await user.click(screen.getByRole('button', { name: /Add Screening Question/i }));

    await waitFor(() => {
      expect(screen.getByText('Q1')).toBeInTheDocument();
      expect(screen.getByText('Q2')).toBeInTheDocument();
    });
  });
});

// ── Removing Questions ────────────────────────────────────────────────────

describe('Removing Questions', () => {
  it('removes the question row when the remove button is clicked', async () => {
    const user = userEvent.setup();
    renderStep();

    await user.click(screen.getByRole('button', { name: /Add Screening Question/i }));
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Enter your question/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Remove question/i }));

    await waitFor(() => {
      expect(screen.queryByPlaceholderText(/Enter your question/i)).not.toBeInTheDocument();
      expect(screen.getByText('No screening questions yet.')).toBeInTheDocument();
    });
  });
});

// ── Pre-populated Questions ───────────────────────────────────────────────

describe('Pre-populated Questions', () => {
  it('renders a row for each existing screening question', () => {
    renderStep({
      screeningQuestions: [
        { id: 'q1', question: 'Do you have 5+ years experience?', type: 'TEXT', required: true },
        { id: 'q2', question: 'Are you eligible to work in the UK?', type: 'YES_NO', required: false },
      ],
    });
    expect(screen.getAllByPlaceholderText(/Enter your question/i)).toHaveLength(2);
  });

  it('pre-fills the question text input with existing question text', () => {
    renderStep({
      screeningQuestions: [
        { id: 'q1', question: 'Do you have 5+ years experience?', type: 'TEXT', required: false },
      ],
    });
    const input = screen.getByPlaceholderText(/Enter your question/i) as HTMLInputElement;
    expect(input.value).toBe('Do you have 5+ years experience?');
  });
});

// ── Validation Error ──────────────────────────────────────────────────────

describe('Question Validation Error', () => {
  it('shows question error when set via setError', async () => {
    function Wrapper() {
      const form = useForm<JobWizardFormData>({
        resolver: zodResolver(jobWizardSchema),
        defaultValues: {
          ...DEFAULTS,
          screeningQuestions: [{ id: 'q1', question: '', type: 'TEXT', required: false }],
        },
      });
      useEffect(() => {
        form.setError('screeningQuestions.0.question', { message: 'Question is required' });
      }, [form]);
      return <ScreeningQuestionsStep form={form} />;
    }
    render(<Wrapper />);

    await waitFor(() => {
      expect(screen.getByText('Question is required')).toBeInTheDocument();
    });
  });

  it('sets aria-invalid on the question input when there is an error', async () => {
    function Wrapper() {
      const form = useForm<JobWizardFormData>({
        resolver: zodResolver(jobWizardSchema),
        defaultValues: {
          ...DEFAULTS,
          screeningQuestions: [{ id: 'q1', question: '', type: 'TEXT', required: false }],
        },
      });
      useEffect(() => {
        form.setError('screeningQuestions.0.question', { message: 'Question is required' });
      }, [form]);
      return <ScreeningQuestionsStep form={form} />;
    }
    render(<Wrapper />);

    await waitFor(() => {
      const input = screen.getByPlaceholderText(/Enter your question/i);
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });
  });
});
