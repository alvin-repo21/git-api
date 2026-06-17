import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CreateOfferSheet from '../CreateOfferSheet';

// One Offer-stage candidate with unconfirmed Right to Work, so selecting it
// should surface the BR-013 warning. Shape mirrors CandidatePickerItem.
const candidate = {
  applicationId: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
  firstName: 'Jane',
  middleName: null,
  lastName: 'Doe',
  email: 'jane.doe@example.com',
  stage: 'OFFER',
  rightToWork: 'PENDING',
};

vi.mock('../../../hooks/useJobs', () => ({
  useJobs: () => ({ data: { data: [] } }),
}));
vi.mock('../../../hooks/useCandidatesForOffer', () => ({
  useCandidatesForOffer: () => ({ data: [candidate], isFetching: false }),
}));
vi.mock('../../../hooks/useCreateOffer', () => ({
  useCreateOffer: () => ({ mutateAsync: vi.fn(), error: null, reset: vi.fn() }),
}));
vi.mock('../../../hooks/useRefData', () => ({
  useLocations: () => ({ data: [] }),
}));
vi.mock('../../../stores/uiStore', () => ({
  useUiStore: (selector: (s: { addToast: () => void }) => unknown) =>
    selector({ addToast: vi.fn() }),
}));

describe('CreateOfferSheet — candidate searchable dropdown (PE-391)', () => {
  function openCandidateDropdown() {
    return userEvent.setup();
  }

  it('opens the candidate dropdown and lists Offer-stage candidates', async () => {
    const user = openCandidateDropdown();
    render(<CreateOfferSheet open onOpenChange={() => {}} />);

    await user.click(screen.getByRole('button', { name: /select a candidate in offer stage/i }));

    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('jane.doe@example.com')).toBeInTheDocument();
  });

  it('selecting a candidate surfaces the BR-013 right-to-work warning', async () => {
    const user = openCandidateDropdown();
    render(<CreateOfferSheet open onOpenChange={() => {}} />);

    await user.click(screen.getByRole('button', { name: /select a candidate in offer stage/i }));
    await user.click(screen.getByText('Jane Doe'));

    expect(screen.getByText(/Right to Work has not been confirmed/i)).toBeInTheDocument();
  });
});
