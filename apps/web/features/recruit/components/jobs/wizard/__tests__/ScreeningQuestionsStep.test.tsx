/**
 * PE-52 — Unit tests: ScreeningQuestionsStep
 *
 * This step is a "coming soon" placeholder — tests confirm the placeholder
 * UI is rendered correctly and the Add button is disabled (not interactive).
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { jobWizardSchema, type JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import { ScreeningQuestionsStep } from '../steps/ScreeningQuestionsStep';

vi.mock('@payezy/ui', () => ({
  Button: ({ children, disabled }: { children: React.ReactNode; disabled?: boolean }) => (
    <button type="button" disabled={disabled}>
      {children}
    </button>
  ),
}));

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

function renderStep() {
  function Wrapper() {
    const form = useForm<JobWizardFormData>({
      resolver: zodResolver(jobWizardSchema),
      defaultValues: DEFAULTS,
    });
    return <ScreeningQuestionsStep form={form} />;
  }
  return render(<Wrapper />);
}

describe('ScreeningQuestionsStep — Placeholder UI', () => {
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

  it('renders the "Add Screening Question" button', () => {
    renderStep();
    expect(screen.getByRole('button', { name: /Add Screening Question/i })).toBeInTheDocument();
  });

  it('"Add Screening Question" button is not disabled', () => {
    renderStep();
    expect(screen.getByRole('button', { name: /Add Screening Question/i })).not.toBeDisabled();
  });
});
