/**
 * PE-402 — InterviewDetailHeader gates Schedule Interview on create:Interview.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

import InterviewDetailHeader from '../InterviewDetailHeader';

const can = vi.fn();

vi.mock('../../../../hooks/useAbility', () => ({
  useAbility: () => ({ can }),
}));

vi.mock('@payezy/ui', () => ({
  Button: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button {...props}>{children}</button>
  ),
}));

vi.mock('lucide-react', () => ({
  CalendarPlus: () => <svg data-testid="icon-calendar-plus" />,
}));

vi.mock('../../ScheduleInterviewPanel', () => ({
  default: () => <div data-testid="schedule-panel" />,
}));

describe('InterviewDetailHeader (PE-402)', () => {
  beforeEach(() => can.mockReset());

  it('shows Schedule Interview with create:Interview', () => {
    can.mockReturnValue(true);
    render(<InterviewDetailHeader />);
    expect(screen.getByText('Schedule Interview')).toBeInTheDocument();
    expect(can).toHaveBeenCalledWith('create', 'Interview');
  });

  it('hides Schedule Interview without create:Interview', () => {
    can.mockReturnValue(false);
    render(<InterviewDetailHeader />);
    expect(screen.queryByText('Schedule Interview')).not.toBeInTheDocument();
  });
});
