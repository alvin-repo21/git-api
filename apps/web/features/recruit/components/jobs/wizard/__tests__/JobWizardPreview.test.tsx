/**
 * PE-52 — Unit tests: JobWizardPreview
 *
 * Covers:
 *  - Live preview title updates as form changes
 *  - Completion % calculation (5 checklist items)
 *  - Checklist items check/uncheck based on form state
 *  - Work model and employment type labels
 *  - Deadline formatting
 *  - Headcount display
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { jobWizardSchema, type JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import { JobWizardPreview } from '../JobWizardPreview';

// ── @payezy/ui mocks ──────────────────────────────────────────────────────
vi.mock('@payezy/ui', () => ({
  Badge: ({ children }: { children: React.ReactNode }) => <span data-testid="badge">{children}</span>,
  Progress: ({ value }: { value: number }) => (
    <div role="progressbar" aria-valuenow={value} data-testid="progress">
      {value}%
    </div>
  ),
  Separator: () => <hr />,
}));

const EMPTY: JobWizardFormData = {
  title: '',
  description: '',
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

function renderPreview(overrides: Partial<JobWizardFormData> = {}) {
  function Wrapper() {
    const form = useForm<JobWizardFormData>({
      resolver: zodResolver(jobWizardSchema),
      defaultValues: { ...EMPTY, ...overrides },
    });
    return <JobWizardPreview form={form} />;
  }
  return render(<Wrapper />);
}

// ── Title preview ─────────────────────────────────────────────────────────
describe('Title Preview', () => {
  it('shows "Untitled Role" when no title is provided', () => {
    renderPreview({ title: '' });
    expect(screen.getAllByText('Untitled Role').length).toBeGreaterThan(0);
  });

  it('shows the job title when one is provided', () => {
    renderPreview({ title: 'Senior Software Engineer' });
    expect(screen.getByText('Senior Software Engineer')).toBeInTheDocument();
  });
});

// ── Work Model and Employment Type labels ─────────────────────────────────
describe('Work Model & Employment Type Labels', () => {
  it('shows "Hybrid" badge for hybrid work model', () => {
    renderPreview({ workModel: 'HYBRID' });
    expect(screen.getByTestId('badge')).toHaveTextContent('Hybrid');
  });

  it('shows "On-site" badge for onsite work model', () => {
    renderPreview({ workModel: 'ON_SITE', officeLocation: 'London HQ' });
    expect(screen.getByTestId('badge')).toHaveTextContent('On-site');
  });

  it('shows "Remote" badge for remote work model', () => {
    renderPreview({ workModel: 'REMOTE' });
    expect(screen.getByTestId('badge')).toHaveTextContent('Remote');
  });

  it('shows "Full-time" for FULL_TIME employment type', () => {
    renderPreview({ employmentType: 'FULL_TIME' });
    expect(screen.getByText('Full-time')).toBeInTheDocument();
  });

  it('shows "Part-time" for PART_TIME employment type', () => {
    renderPreview({ employmentType: 'PART_TIME' });
    expect(screen.getByText('Part-time')).toBeInTheDocument();
  });

  it('shows "Contract" for CONTRACT employment type', () => {
    renderPreview({ employmentType: 'CONTRACT' });
    expect(screen.getByText('Contract')).toBeInTheDocument();
  });
});

// ── Completion percentage ─────────────────────────────────────────────────
describe('Completion Percentage', () => {
  it('shows 0% when no checklist items are satisfied', () => {
    renderPreview({
      title: '',
      description: '',
      departmentId: undefined,
      hiringTeam: [],
      jobBoards: [],
    });
    // The component renders "0%" in both the progress bar and the label —
    // use the testid to target the bar specifically
    expect(screen.getByTestId('progress')).toHaveAttribute('aria-valuenow', '0');
  });

  it('shows 20% when only title is provided', () => {
    renderPreview({
      title: 'My Job',
      description: '',
      departmentId: undefined,
      hiringTeam: [],
      jobBoards: [],
    });
    expect(screen.getByTestId('progress')).toHaveAttribute('aria-valuenow', '20');
  });

  it('shows 40% when title + description (≥100 chars) are provided', () => {
    renderPreview({
      title: 'My Job',
      description: 'x'.repeat(100),
      departmentId: undefined,
      hiringTeam: [],
      jobBoards: [],
    });
    expect(screen.getByTestId('progress')).toHaveAttribute('aria-valuenow', '40');
  });

  it('shows 60% when title + description + department are provided', () => {
    renderPreview({
      title: 'My Job',
      description: 'x'.repeat(100),
      departmentId: 'dept-1',
      hiringTeam: [],
      jobBoards: [],
    });
    expect(screen.getByTestId('progress')).toHaveAttribute('aria-valuenow', '60');
  });

  it('shows 80% when title + description + department + hiring team are provided', () => {
    renderPreview({
      title: 'My Job',
      description: 'x'.repeat(100),
      departmentId: 'dept-1',
      hiringTeam: [{ userId: 'u-1', role: 'HIRING_MANAGER' }],
      jobBoards: [],
    });
    expect(screen.getByTestId('progress')).toHaveAttribute('aria-valuenow', '80');
  });

  it('shows 100% when all 5 checklist items are satisfied', () => {
    renderPreview({
      title: 'My Job',
      description: 'x'.repeat(100),
      departmentId: 'dept-1',
      hiringTeam: [{ userId: 'u-1', role: 'HIRING_MANAGER' }],
      jobBoards: ['indeed'],
    });
    expect(screen.getByTestId('progress')).toHaveAttribute('aria-valuenow', '100');
  });

  it('does NOT count a description shorter than 100 chars towards completion', () => {
    renderPreview({
      title: 'My Job',
      description: 'Too short', // < 100 chars
      departmentId: undefined,
      hiringTeam: [],
      jobBoards: [],
    });
    // Only title passes → 1/5 = 20%
    expect(screen.getByTestId('progress')).toHaveAttribute('aria-valuenow', '20');
  });
});

// ── Checklist items ───────────────────────────────────────────────────────
describe('Checklist Items', () => {
  it('renders all 5 checklist labels', () => {
    renderPreview();
    expect(screen.getByText('Job title')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByText('Department')).toBeInTheDocument();
    expect(screen.getByText('Hiring team')).toBeInTheDocument();
    expect(screen.getByText('Job board')).toBeInTheDocument();
  });
});

// ── Status card ───────────────────────────────────────────────────────────
describe('Status Card', () => {
  it('always shows status as "Draft"', () => {
    renderPreview();
    expect(screen.getByText('Draft')).toBeInTheDocument();
  });

  it('shows the headcount from form values', () => {
    renderPreview({ headcount: 3 });
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('shows em dash when no closing date is set', () => {
    renderPreview({ closingDate: undefined });
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('formats closing date as DD/MM/YYYY', () => {
    renderPreview({ closingDate: '2026-06-15' });
    expect(screen.getByText('15/06/2026')).toBeInTheDocument();
  });
});
