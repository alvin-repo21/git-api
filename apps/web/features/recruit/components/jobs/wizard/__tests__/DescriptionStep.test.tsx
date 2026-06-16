/**
 * PE-52 — Unit tests: DescriptionStep
 *
 * Covers:
 *  - All three rich text sections render (Description, Requirements, Benefits)
 *  - Description validation error shown when below 100 chars
 *  - Description error clears when 100+ chars are provided
 *  - "Generate with AI" button is disabled (future feature)
 *  - Description is marked as required; Requirements and Benefits are optional
 */
import React, { useEffect } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { jobWizardSchema, type JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import { DescriptionStep } from '../steps/DescriptionStep';

// ── Mock RichTextEditor — renders a plain textarea with the value ──────────
vi.mock('../RichTextEditor', () => ({
  RichTextEditor: ({
    value,
    onChange,
    onBlur,
    placeholder,
  }: {
    value: string;
    onChange: (v: string) => void;
    onBlur?: () => void;
    placeholder?: string;
  }) => (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      placeholder={placeholder}
      data-testid="rich-text-editor"
    />
  ),
}));

vi.mock('@payezy/ui', () => ({
  Button: ({
    children,
    disabled,
    onClick,
  }: {
    children: React.ReactNode;
    disabled?: boolean;
    onClick?: () => void;
  }) => (
    <button type="button" disabled={disabled} onClick={onClick}>
      {children}
    </button>
  ),
}));

// PE-401: stub the AI generation hook + toast so the step renders offline.
const generateMock = vi.fn();
vi.mock('../../../../hooks/useGenerateJobDescription', () => ({
  useGenerateJobDescription: () => ({ mutate: generateMock, isPending: false }),
}));
vi.mock('../../../../stores/uiStore', () => ({
  useUiStore: (selector: (s: { addToast: () => void }) => unknown) =>
    selector({ addToast: vi.fn() }),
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
    return <DescriptionStep form={form} />;
  }
  return render(<Wrapper />);
}

// ── Rendering ─────────────────────────────────────────────────────────────
describe('Rendering', () => {
  it('renders the "Description" heading', () => {
    renderStep();
    expect(screen.getByText('Description')).toBeInTheDocument();
  });

  it('renders the Job Description section label', () => {
    renderStep();
    // Use selector to avoid matching the helper <p> which also contains "job description"
    expect(screen.getByText('Job Description', { selector: 'label' })).toBeInTheDocument();
  });

  it('renders the Requirements section label', () => {
    renderStep();
    expect(screen.getByText('Requirements')).toBeInTheDocument();
  });

  it('renders the Benefits section label', () => {
    renderStep();
    expect(screen.getByText('Benefits')).toBeInTheDocument();
  });

  it('renders three rich text editors (description, requirements, benefits)', () => {
    renderStep();
    expect(screen.getAllByTestId('rich-text-editor')).toHaveLength(3);
  });

  it('renders the description placeholder text', () => {
    renderStep();
    expect(screen.getByPlaceholderText(/describe the role, responsibilities/i)).toBeInTheDocument();
  });

  it('renders the requirements placeholder text', () => {
    renderStep();
    expect(
      screen.getByPlaceholderText(/list the skills, experience, and qualifications/i),
    ).toBeInTheDocument();
  });

  it('renders the benefits placeholder text', () => {
    renderStep();
    expect(screen.getByPlaceholderText(/list the benefits and perks/i)).toBeInTheDocument();
  });
});

// ── Required field markers ────────────────────────────────────────────────
describe('Required Field Markers', () => {
  it('marks Job Description as required with a red asterisk', () => {
    renderStep();
    const descLabel = screen.getByText('Job Description', { selector: 'label' });
    expect(descLabel.textContent).toContain('*');
  });

  it('does NOT mark Requirements as required', () => {
    renderStep();
    const reqLabel = screen.getByText('Requirements');
    expect(reqLabel.textContent).not.toContain('*');
  });

  it('does NOT mark Benefits as required', () => {
    renderStep();
    const benLabel = screen.getByText('Benefits');
    expect(benLabel.textContent).not.toContain('*');
  });
});

// ── Validation error display ──────────────────────────────────────────────
describe('Description Validation Error', () => {
  it('shows error message when description is below 100 characters', async () => {
    function Wrapper() {
      const form = useForm<JobWizardFormData>({
        resolver: zodResolver(jobWizardSchema),
        defaultValues: { ...DEFAULTS, description: 'too short' },
      });
      // setError in useEffect to avoid calling setState during render
      useEffect(() => {
        form.setError('description', { message: 'Minimum 100 characters' });
      }, [form]);
      return <DescriptionStep form={form} />;
    }
    render(<Wrapper />);
    await waitFor(() => {
      expect(screen.getByText('Minimum 100 characters')).toBeInTheDocument();
    });
  });

  it('does NOT show error when description is 100+ characters', () => {
    renderStep({ description: 'x'.repeat(100) });
    expect(screen.queryByText('Minimum 100 characters')).not.toBeInTheDocument();
  });

  it('shows "Job description is required" when description is empty', async () => {
    function Wrapper() {
      const form = useForm<JobWizardFormData>({
        resolver: zodResolver(jobWizardSchema),
        defaultValues: { ...DEFAULTS, description: '' },
      });
      useEffect(() => {
        form.setError('description', { message: 'Job description is required' });
      }, [form]);
      return <DescriptionStep form={form} />;
    }
    render(<Wrapper />);
    await waitFor(() => {
      expect(screen.getByText('Job description is required')).toBeInTheDocument();
    });
  });

  it('does NOT show error on initial render when description is empty (no premature validation)', () => {
    function Wrapper() {
      const form = useForm<JobWizardFormData>({
        resolver: zodResolver(jobWizardSchema),
        mode: 'onTouched',
        defaultValues: { ...DEFAULTS, description: '' },
      });
      return <DescriptionStep form={form} />;
    }
    render(<Wrapper />);
    expect(screen.queryByText('Job description is required')).not.toBeInTheDocument();
    expect(screen.queryByText('Minimum 100 characters')).not.toBeInTheDocument();
  });

  it('shows error after blur then clears when description reaches 100+ characters', async () => {
    const user = userEvent.setup();
    function Wrapper() {
      const form = useForm<JobWizardFormData>({
        resolver: zodResolver(jobWizardSchema),
        mode: 'onTouched',
        reValidateMode: 'onChange',
        defaultValues: { ...DEFAULTS, description: '' },
      });
      return <DescriptionStep form={form} />;
    }
    render(<Wrapper />);

    // Get description editor (first rich-text-editor)
    const editors = screen.getAllByTestId('rich-text-editor');
    const descEditor = editors[0]!;

    // Blur without content → error appears
    await user.click(descEditor);
    await user.tab();
    await waitFor(() => {
      expect(screen.getByText('Job description is required')).toBeInTheDocument();
    });

    // Type 100+ characters → error clears
    await user.type(descEditor, 'x'.repeat(100));
    await waitFor(() => {
      expect(screen.queryByText('Job description is required')).not.toBeInTheDocument();
      expect(screen.queryByText('Minimum 100 characters')).not.toBeInTheDocument();
    });
  });
});

// ── AI generation button (PE-401) ─────────────────────────────────────────
describe('Generate with AI Button', () => {
  it('renders the "Generate with AI" button', () => {
    renderStep();
    expect(screen.getByText(/Generate with AI/i)).toBeInTheDocument();
  });

  it('is enabled when a job title is present', () => {
    renderStep({ title: 'Senior Engineer' });
    const btn = screen.getByText(/Generate with AI/i).closest('button');
    expect(btn).not.toBeDisabled();
  });

  it('is disabled when there is no job title', () => {
    renderStep({ title: '' });
    const btn = screen.getByText(/Generate with AI/i).closest('button');
    expect(btn).toBeDisabled();
  });

  it('calls the generation hook with the job fields when clicked', async () => {
    const user = userEvent.setup();
    generateMock.mockReset();
    renderStep({ title: 'Senior Engineer', employmentType: 'FULL_TIME', workModel: 'REMOTE' });
    await user.click(screen.getByText(/Generate with AI/i));
    expect(generateMock).toHaveBeenCalledTimes(1);
    expect(generateMock.mock.calls[0]![0]).toMatchObject({
      title: 'Senior Engineer',
      jobType: 'FULL_TIME',
      workModel: 'REMOTE',
    });
  });

  it('fills description, requirements and benefits boxes from the AI result', async () => {
    const user = userEvent.setup();
    generateMock.mockImplementation(
      (
        _payload: unknown,
        opts: { onSuccess: (r: { description: string; requirements: string; benefits: string }) => void },
      ) => {
        opts.onSuccess({
          description: '<p>Overview</p>',
          requirements: '<ul><li>5+ years</li></ul>',
          benefits: '<ul><li>Remote</li></ul>',
        });
      },
    );
    renderStep({ title: 'Senior Engineer', description: '', requirements: '', benefits: '' });
    await user.click(screen.getByText(/Generate with AI/i));

    const editors = screen.getAllByTestId('rich-text-editor');
    expect(editors[0]).toHaveValue('<p>Overview</p>');
    expect(editors[1]).toHaveValue('<ul><li>5+ years</li></ul>');
    expect(editors[2]).toHaveValue('<ul><li>Remote</li></ul>');
  });
});
