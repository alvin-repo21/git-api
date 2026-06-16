/**
 * PE-403 — Add Applicant button requires create:Candidate AND update:Application
 * (the two permissions the multi-step add-applicant flow actually needs).
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

import ApplicantsHeader from '../ApplicantsHeader';

const can = vi.fn();

vi.mock('../../../hooks/useAbility', () => ({
  useAbility: () => ({ can }),
}));

vi.mock('lucide-react', () => ({
  UserPlus: () => <svg data-testid="icon-user-plus" />,
}));

/** can() helper: grant only the listed `action:Subject` pairs. */
function grant(...pairs: string[]) {
  const set = new Set(pairs);
  can.mockImplementation((action: string, subject: string) => set.has(`${action}:${subject}`));
}

describe('ApplicantsHeader (PE-403)', () => {
  beforeEach(() => can.mockReset());

  it('shows Add Applicant with both create:Candidate and update:Application', () => {
    grant('create:Candidate', 'update:Application');
    render(<ApplicantsHeader totalCount={5} onAddCandidate={vi.fn()} />);
    expect(screen.getByText('Add Applicant')).toBeInTheDocument();
  });

  it('hides Add Applicant when create:Candidate is missing', () => {
    grant('update:Application');
    render(<ApplicantsHeader totalCount={5} onAddCandidate={vi.fn()} />);
    expect(screen.queryByText('Add Applicant')).not.toBeInTheDocument();
  });

  it('hides Add Applicant when update:Application is missing', () => {
    grant('create:Candidate');
    render(<ApplicantsHeader totalCount={5} onAddCandidate={vi.fn()} />);
    expect(screen.queryByText('Add Applicant')).not.toBeInTheDocument();
  });
});
