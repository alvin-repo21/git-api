import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import CreateOfferSheet from '../CreateOfferSheet';

// The sheet pulls server state through several hooks; stub them so the render
// is deterministic and offline. Paths are relative to this test file but
// resolve to the same modules the component imports.
vi.mock('../../../hooks/useJobs', () => ({
  useJobs: () => ({ data: { data: [] } }),
}));
vi.mock('../../../hooks/useCandidatesForOffer', () => ({
  useCandidatesForOffer: () => ({ data: [], isFetching: false }),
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

describe('CreateOfferSheet — dropdown placeholders (PE-359)', () => {
  function renderSheet() {
    return render(<CreateOfferSheet open onOpenChange={() => {}} />);
  }

  it('shows a field-specific placeholder for Employment Type', () => {
    renderSheet();
    expect(screen.getByText('Select Employment Type')).toBeInTheDocument();
  });

  it('shows a field-specific placeholder for Offer Type', () => {
    renderSheet();
    expect(screen.getByText('Select Offer Type')).toBeInTheDocument();
  });

  it('shows a field-specific placeholder for Work Model', () => {
    renderSheet();
    expect(screen.getByText('Select Work Model')).toBeInTheDocument();
  });

  it('shows "Select Period" and does not auto-select a salary period', () => {
    renderSheet();
    expect(screen.getByText('Select Period')).toBeInTheDocument();
    // Regression guard: the ANNUAL option ("per year") must not be pre-selected.
    expect(screen.queryByText('per year')).not.toBeInTheDocument();
  });
});
