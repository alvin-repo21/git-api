/**
 * PE-52 — Unit tests: ApplicationSettingsStep
 *
 * Covers:
 *  - GDPR Consent toggle (added for PE-52 compliance)
 *  - Right to Work conditional notice
 *  - All three standard toggles rendered
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { jobWizardSchema, type JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import { ApplicationSettingsStep } from '../steps/ApplicationSettingsStep';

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

// ── Defaults matching the form's defaultValues in JobWizard ───────────────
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
  rightToWorkCheck: false, // off by default so notice is hidden initially
  remoteEligible: false,
  equalOpportunityStatement: '',
  gdprConsent: false,
  publishToCareersPage: true,
  jobBoards: [],
};

// ── Render helper — creates a real RHF form then renders the step ─────────
function renderStep(overrides: Partial<JobWizardFormData> = {}) {
  function Wrapper() {
    const form = useForm<JobWizardFormData>({
      resolver: zodResolver(jobWizardSchema),
      defaultValues: { ...DEFAULTS, ...overrides },
    });
    return <ApplicationSettingsStep form={form} />;
  }
  return render(<Wrapper />);
}

// Switch order in the rendered DOM:
//  [0] requireCoverLetter
//  [1] rightToWorkCheck
//  [2] remoteEligible
//  [3] gdprConsent
const SWITCH = {
  requireCoverLetter: 0,
  rightToWorkCheck: 1,
  remoteEligible: 2,
  gdprConsent: 3,
} as const;

// ── GDPR Consent (PE-52 requirement) ─────────────────────────────────────
describe('GDPR Consent Toggle', () => {
  it('renders the GDPR Consent section heading', () => {
    renderStep();
    expect(screen.getByText('GDPR Consent on Application Form')).toBeInTheDocument();
  });

  it('renders the "Required" badge on the GDPR field', () => {
    renderStep();
    expect(screen.getByText('Required')).toBeInTheDocument();
  });

  it('shows the amber warning banner when GDPR consent is OFF (default)', () => {
    renderStep({ gdprConsent: false });
    expect(
      screen.getByText(/GDPR consent must be enabled when collecting personal data/i),
    ).toBeInTheDocument();
  });

  it('does NOT show the warning banner when GDPR consent is ON', () => {
    renderStep({ gdprConsent: true });
    expect(
      screen.queryByText(/GDPR consent must be enabled when collecting personal data/i),
    ).not.toBeInTheDocument();
  });

  it('hides the warning after the GDPR toggle is switched ON', async () => {
    const user = userEvent.setup();
    renderStep({ gdprConsent: false });

    // Warning visible before toggle
    expect(
      screen.getByText(/GDPR consent must be enabled when collecting personal data/i),
    ).toBeInTheDocument();

    await user.click(screen.getAllByRole('switch')[SWITCH.gdprConsent]!);

    // Warning should disappear
    expect(
      screen.queryByText(/GDPR consent must be enabled when collecting personal data/i),
    ).not.toBeInTheDocument();
  });

  it('shows the warning again after toggling GDPR consent back OFF', async () => {
    const user = userEvent.setup();
    renderStep({ gdprConsent: true });

    // No warning initially (consent is on)
    expect(
      screen.queryByText(/GDPR consent must be enabled when collecting personal data/i),
    ).not.toBeInTheDocument();

    await user.click(screen.getAllByRole('switch')[SWITCH.gdprConsent]!);

    // Warning reappears
    expect(
      screen.getByText(/GDPR consent must be enabled when collecting personal data/i),
    ).toBeInTheDocument();
  });

  it('renders the GDPR switch with aria-checked=false by default', () => {
    renderStep({ gdprConsent: false });
    const gdprSwitch = screen.getAllByRole('switch')[SWITCH.gdprConsent]!;
    expect(gdprSwitch).toHaveAttribute('aria-checked', 'false');
  });

  it('renders the GDPR switch with aria-checked=true when consent is on', () => {
    renderStep({ gdprConsent: true });
    const gdprSwitch = screen.getAllByRole('switch')[SWITCH.gdprConsent]!;
    expect(gdprSwitch).toHaveAttribute('aria-checked', 'true');
  });
});

// ── Right to Work conditional notice ─────────────────────────────────────
describe('Right to Work Notice', () => {
  it('does NOT show the notice when Right to Work toggle is off', () => {
    renderStep({ rightToWorkCheck: false });
    expect(screen.queryByText(/Right to Work Notice/i)).not.toBeInTheDocument();
  });

  it('shows the notice when Right to Work toggle is on', () => {
    renderStep({ rightToWorkCheck: true });
    expect(screen.getByText(/Right to Work Notice/i)).toBeInTheDocument();
  });

  it('shows the Immigration, Asylum and Nationality Act 2006 reference', () => {
    renderStep({ rightToWorkCheck: true });
    expect(
      screen.getByText(/Immigration, Asylum and Nationality Act 2006/i),
    ).toBeInTheDocument();
  });

  it('shows the notice after clicking the Right to Work toggle', async () => {
    const user = userEvent.setup();
    renderStep({ rightToWorkCheck: false });

    expect(screen.queryByText(/Right to Work Notice/i)).not.toBeInTheDocument();

    await user.click(screen.getAllByRole('switch')[SWITCH.rightToWorkCheck]!);

    expect(screen.getByText(/Right to Work Notice/i)).toBeInTheDocument();
  });

  it('hides the notice after clicking the Right to Work toggle off', async () => {
    const user = userEvent.setup();
    renderStep({ rightToWorkCheck: true });

    expect(screen.getByText(/Right to Work Notice/i)).toBeInTheDocument();

    await user.click(screen.getAllByRole('switch')[SWITCH.rightToWorkCheck]!);

    expect(screen.queryByText(/Right to Work Notice/i)).not.toBeInTheDocument();
  });
});

// ── Standard toggles ──────────────────────────────────────────────────────
describe('Standard Toggles', () => {
  it('renders "Require Cover Letter" toggle', () => {
    renderStep();
    expect(screen.getByText('Require Cover Letter')).toBeInTheDocument();
  });

  it('renders "Right to Work Check" toggle', () => {
    renderStep();
    expect(screen.getByText('Right to Work Check')).toBeInTheDocument();
  });

  it('renders "Remote Eligible" toggle', () => {
    renderStep();
    expect(screen.getByText('Remote Eligible')).toBeInTheDocument();
  });

  it('renders exactly 4 switches (3 standard + GDPR)', () => {
    renderStep();
    expect(screen.getAllByRole('switch')).toHaveLength(4);
  });

  it('renders the Equal Opportunity Statement textarea', () => {
    renderStep();
    expect(
      screen.getByPlaceholderText(/equal opportunity employer/i),
    ).toBeInTheDocument();
  });
});
