/**
 * PE-395 — OfferCard gates per-offer actions on effective offer permissions.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

import OfferCard from '../OfferCard';
import type { OfferSummaryResponse } from '../../../api/offers';

const can = vi.fn();

vi.mock('../../../hooks/useAbility', () => ({
  useAbility: () => ({ can }),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('@/features/recruit/hooks/useDateTimeFormat', () => ({
  useDateTimeFormat: () => ({ formatDate: (d: string) => d }),
}));

function makeOffer(overrides: Partial<OfferSummaryResponse> = {}): OfferSummaryResponse {
  return {
    id: 'offer-1',
    applicationId: 'app-1',
    jobPostingId: 'job-1',
    candidateName: 'Jane Doe',
    jobTitle: 'Engineer',
    status: 'PENDING_APPROVAL',
    salary: '50000',
    currency: 'GBP',
    salaryPeriod: 'ANNUAL',
    createdAt: '2026-06-01T00:00:00.000Z',
    ...overrides,
  } as OfferSummaryResponse;
}

function renderRow(ui: React.ReactElement) {
  return render(
    <table>
      <tbody>{ui}</tbody>
    </table>,
  );
}

describe('OfferCard (PE-395)', () => {
  beforeEach(() => can.mockReset());

  it('shows Approve on a pending offer only with approve:Offer', () => {
    can.mockImplementation((action: string) => action === 'approve');
    renderRow(<OfferCard offer={makeOffer({ status: 'PENDING_APPROVAL' })} index={0} onApprove={vi.fn()} />);
    expect(screen.getByText('Approve')).toBeInTheDocument();
  });

  it('hides Approve on a pending offer without approve:Offer', () => {
    can.mockReturnValue(false);
    renderRow(<OfferCard offer={makeOffer({ status: 'PENDING_APPROVAL' })} index={0} onApprove={vi.fn()} />);
    expect(screen.queryByText('Approve')).not.toBeInTheDocument();
  });

  it('hides Edit on a draft offer without update:Offer', () => {
    can.mockReturnValue(false);
    renderRow(<OfferCard offer={makeOffer({ status: 'DRAFT' })} index={0} />);
    expect(screen.queryByText('Edit')).not.toBeInTheDocument();
  });

  it('shows Edit on a draft offer with update:Offer', () => {
    can.mockImplementation((action: string) => action === 'update');
    renderRow(<OfferCard offer={makeOffer({ status: 'DRAFT' })} index={0} />);
    expect(screen.getByText('Edit')).toBeInTheDocument();
  });
});
