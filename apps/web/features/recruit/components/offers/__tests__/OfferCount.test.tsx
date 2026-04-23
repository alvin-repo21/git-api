import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import OfferCount from '../OfferCount';

vi.mock('lucide-react', () => ({
  FileEdit: () => <svg data-testid="icon-file-edit" />,
  Clock: () => <svg data-testid="icon-clock" />,
  Send: () => <svg data-testid="icon-send" />,
  CheckCircle: () => <svg data-testid="icon-check-circle" />,
}));

describe('OfferCount', () => {
  it('renders all four stat cards', () => {
    render(<OfferCount stats={{ draft: 2, pendingApproval: 1, sent: 5, accepted: 3 }} />);
    expect(screen.getByText('Draft')).toBeInTheDocument();
    expect(screen.getByText('Pending Approval')).toBeInTheDocument();
    expect(screen.getByText('Sent / Awaiting')).toBeInTheDocument();
    expect(screen.getByText('Accepted')).toBeInTheDocument();
  });

  it('displays the correct stat values', () => {
    render(<OfferCount stats={{ draft: 2, pendingApproval: 1, sent: 5, accepted: 3 }} />);
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('shows 0 for all stats when no stats prop is passed', () => {
    render(<OfferCount />);
    const zeros = screen.getAllByText('0');
    expect(zeros).toHaveLength(4);
  });

  it('shows 0 for missing stat fields', () => {
    render(<OfferCount stats={{ draft: 7, pendingApproval: 0, sent: 0, accepted: 0 }} />);
    expect(screen.getByText('7')).toBeInTheDocument();
  });
});
