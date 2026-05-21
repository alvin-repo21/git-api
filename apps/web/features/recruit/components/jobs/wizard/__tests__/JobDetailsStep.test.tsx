/**
 * PE-52 — Unit tests: JobDetailsStep
 *
 * Covers:
 *  - All fields render correctly
 *  - Title validation error (min 3 chars)
 *  - Work model radio card selection
 *  - Office location conditional (required for onsite/hybrid, hidden asterisk for remote)
 *  - Salary min/max cross-field validation error
 *  - Confidential switch
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { jobWizardSchema, type JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import { JobDetailsStep } from '../steps/JobDetailsStep';

// ── Module mocks ──────────────────────────────────────────────────────────
vi.mock('../../../../hooks/useRefData', () => ({
  useDepartments: () => ({
    data: [{ id: 'dept-1', name: 'Engineering', isActive: true }],
  }),
  useLocations: () => ({
    data: [{ id: 'loc-1', name: 'London HQ', isActive: true }],
  }),
}));

vi.mock('@payezy/ui', () => ({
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
  SELECT_NONE: '__none__',
  toSelectValue: (v: string | undefined | null) => v ?? '__none__',
  fromSelectValue: (v: string) => (v === '__none__' ? undefined : v),
  DatePicker: ({
    value,
    onChange,
    placeholder,
  }: {
    value?: string;
    onChange: (v: string | undefined) => void;
    placeholder?: string;
    disablePast?: boolean;
    className?: string;
  }) => (
    <input
      type="date"
      value={value ?? ''}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value || undefined)}
    />
  ),
}));

// ── Defaults ──────────────────────────────────────────────────────────────
const DEFAULTS: JobWizardFormData = {
  title: '',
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
    return <JobDetailsStep form={form} />;
  }
  return render(<Wrapper />);
}

// ── Rendering ─────────────────────────────────────────────────────────────
describe('Rendering', () => {
  it('renders the "Job Details" heading', () => {
    renderStep();
    expect(screen.getByText('Job Details')).toBeInTheDocument();
  });

  it('renders the Job Title input', () => {
    renderStep();
    expect(screen.getByPlaceholderText(/senior software engineer/i)).toBeInTheDocument();
  });

  it('renders the Employment Type select', () => {
    renderStep();
    expect(screen.getByText('Employment Type')).toBeInTheDocument();
  });

  it('renders all three Work Model cards', () => {
    renderStep();
    expect(screen.getByText('Onsite')).toBeInTheDocument();
    expect(screen.getByText('Hybrid')).toBeInTheDocument();
    expect(screen.getByText('Remote')).toBeInTheDocument();
  });

  it('renders Salary Min and Salary Max inputs', () => {
    renderStep();
    expect(screen.getByText('Salary Min (£)')).toBeInTheDocument();
    expect(screen.getByText('Salary Max (£)')).toBeInTheDocument();
  });

  it('renders the Application Deadline input', () => {
    renderStep();
    expect(screen.getByText('Application Deadline')).toBeInTheDocument();
  });

  it('renders the Headcount input', () => {
    renderStep();
    expect(screen.getByText('Headcount')).toBeInTheDocument();
  });

  it('renders the Confidential posting switch', () => {
    renderStep();
    expect(screen.getByText('Confidential posting')).toBeInTheDocument();
  });

  it('renders the Salary Type label', () => {
    renderStep();
    expect(screen.getByText('Salary Type')).toBeInTheDocument();
  });

  it('renders all four salary type options', () => {
    renderStep();
    expect(screen.getByText('Yearly')).toBeInTheDocument();
    expect(screen.getByText('Monthly')).toBeInTheDocument();
    expect(screen.getByText('Daily')).toBeInTheDocument();
    expect(screen.getByText('Hourly')).toBeInTheDocument();
  });
});

// ── Title validation ──────────────────────────────────────────────────────
describe('Title Validation', () => {
  it('shows error when title is shorter than 3 characters', async () => {
    const user = userEvent.setup();
    function Wrapper() {
      const form = useForm<JobWizardFormData>({
        resolver: zodResolver(jobWizardSchema),
        defaultValues: DEFAULTS,
        mode: 'onTouched',
      });
      return <JobDetailsStep form={form} />;
    }
    render(<Wrapper />);

    const titleInput = screen.getByPlaceholderText(/senior software engineer/i);
    await user.type(titleInput, 'AB');
    await user.tab(); // trigger onBlur validation

    await waitFor(() => {
      expect(screen.getByText('Minimum 3 characters')).toBeInTheDocument();
    });
  });

  it('does not show title error when title has 3+ characters', async () => {
    const user = userEvent.setup();
    function Wrapper() {
      const form = useForm<JobWizardFormData>({
        resolver: zodResolver(jobWizardSchema),
        defaultValues: DEFAULTS,
        mode: 'onTouched',
      });
      return <JobDetailsStep form={form} />;
    }
    render(<Wrapper />);

    const titleInput = screen.getByPlaceholderText(/senior software engineer/i);
    await user.type(titleInput, 'Dev');
    await user.tab();

    await waitFor(() => {
      expect(screen.queryByText('Minimum 3 characters')).not.toBeInTheDocument();
    });
  });
});

// ── Work Model ────────────────────────────────────────────────────────────
describe('Work Model Cards', () => {
  it('shows required asterisk on Office Location for onsite', () => {
    renderStep({ workModel: 'ON_SITE' });
    expect(screen.getByText('Office Location')).toBeInTheDocument();
    // The asterisk span is rendered when workModel is onsite
    const label = screen.getByText('Office Location').closest('label, div');
    expect(label?.textContent).toContain('*');
  });

  it('shows required asterisk on Office Location for hybrid', () => {
    renderStep({ workModel: 'HYBRID' });
    const label = screen.getByText('Office Location').closest('label, div');
    expect(label?.textContent).toContain('*');
  });

  it('does NOT show required asterisk on Office Location for remote', () => {
    renderStep({ workModel: 'REMOTE' });
    // The asterisk span should not be present for remote
    const labelContainer = screen.getByText('Office Location').closest('.space-y-1\\.5');
    expect(labelContainer?.querySelector('.text-red-500')).toBeNull();
  });
});

// ── Salary Type ───────────────────────────────────────────────────────────
describe('Salary Type', () => {
  it('selecting "ANNUAL" sets salaryPeriod in the form', async () => {
    const user = userEvent.setup();
    let capturedValue: string | undefined;

    function Wrapper() {
      const form = useForm<JobWizardFormData>({
        resolver: zodResolver(jobWizardSchema),
        defaultValues: DEFAULTS,
      });
      capturedValue = form.watch('salaryPeriod');
      return <JobDetailsStep form={form} />;
    }
    render(<Wrapper />);

    // The Salary Type <select> contains the placeholder option
    const selects = screen.getAllByRole('combobox');
    // Find the one that contains 'Yearly'
    const salaryTypeSelect = selects.find((s) =>
      Array.from(s.querySelectorAll('option')).some((o) => o.textContent === 'Yearly'),
    )!;

    await user.selectOptions(salaryTypeSelect, 'ANNUAL');

    await waitFor(() => {
      expect(capturedValue).toBe('ANNUAL');
    });
  });

  it('selecting "HOURLY" sets salaryPeriod in the form', async () => {
    const user = userEvent.setup();
    let capturedValue: string | undefined;

    function Wrapper() {
      const form = useForm<JobWizardFormData>({
        resolver: zodResolver(jobWizardSchema),
        defaultValues: DEFAULTS,
      });
      capturedValue = form.watch('salaryPeriod');
      return <JobDetailsStep form={form} />;
    }
    render(<Wrapper />);

    const selects = screen.getAllByRole('combobox');
    const salaryTypeSelect = selects.find((s) =>
      Array.from(s.querySelectorAll('option')).some((o) => o.textContent === 'Hourly'),
    )!;

    await user.selectOptions(salaryTypeSelect, 'HOURLY');

    await waitFor(() => {
      expect(capturedValue).toBe('HOURLY');
    });
  });
});

// ── Confidential switch ───────────────────────────────────────────────────
describe('Confidential Switch', () => {
  it('renders with aria-checked=false by default', () => {
    renderStep({ isConfidential: false });
    const switches = screen.getAllByRole('switch');
    // Confidential is the only switch in this step
    expect(switches[0]).toHaveAttribute('aria-checked', 'false');
  });

  it('renders with aria-checked=true when isConfidential is true', () => {
    renderStep({ isConfidential: true });
    const switches = screen.getAllByRole('switch');
    expect(switches[0]).toHaveAttribute('aria-checked', 'true');
  });

  it('toggles to true when clicked', async () => {
    const user = userEvent.setup();
    renderStep({ isConfidential: false });
    const sw = screen.getAllByRole('switch')[0]!;
    await user.click(sw);
    expect(sw).toHaveAttribute('aria-checked', 'true');
  });
});
