/**
 * PE-399 — Schedule Interview form opens in a clean state (no pre-filled
 * date / time / round / duration).
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import ScheduleInterviewPanel from '../ScheduleInterviewPanel';

// Stub the server-state hooks so the render is deterministic and offline.
vi.mock('../../../hooks/useScheduleInterview', () => ({
  useCreateInterview: () => ({ mutateAsync: vi.fn(), isPending: false, error: null }),
  useTeamMembers: () => ({ data: [] }),
}));
vi.mock('../../../hooks/useCandidatesForInterview', () => ({
  useCandidatesForInterview: () => ({ data: [] }),
}));
vi.mock('../../../hooks/useRefData', () => ({
  useLocations: () => ({ data: [] }),
}));
vi.mock('../../../hooks/useDateTimeFormat', () => ({
  useDateTimeFormat: () => ({ timeFormat: '24h', formatDate: (d: string) => d }),
}));
vi.mock('../../../stores/uiStore', () => ({
  useUiStore: (selector: (s: { addToast: () => void }) => unknown) =>
    selector({ addToast: vi.fn() }),
}));

describe('ScheduleInterviewPanel — clean initial state (PE-399)', () => {
  function renderPanel() {
    return render(<ScheduleInterviewPanel open onClose={() => {}} />);
  }

  it('shows empty-state placeholders for date, time, round and duration', () => {
    renderPanel();
    expect(screen.getByText('Pick a date')).toBeInTheDocument();
    expect(screen.getByText('Select time')).toBeInTheDocument();
    expect(screen.getByText('Select round')).toBeInTheDocument();
    expect(screen.getByText('Select duration')).toBeInTheDocument();
  });

  it('does not pre-fill the old default start time', () => {
    renderPanel();
    // 09:00 was the auto-filled start time before the fix; the field now opens
    // empty (the "Select time" placeholder is asserted above).
    expect(screen.queryByText('09:00')).not.toBeInTheDocument();
  });
});
