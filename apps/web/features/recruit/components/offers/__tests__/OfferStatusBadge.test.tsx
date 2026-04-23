import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import OfferStatusBadge from '../OfferStatusBadge';

describe('OfferStatusBadge', () => {
  it('renders "Draft" for DRAFT status', () => {
    render(<OfferStatusBadge status="DRAFT" />);
    expect(screen.getByText('Draft')).toBeInTheDocument();
  });

  it('renders "Pending Approval" for PENDING_APPROVAL status', () => {
    render(<OfferStatusBadge status="PENDING_APPROVAL" />);
    expect(screen.getByText('Pending Approval')).toBeInTheDocument();
  });

  it('renders "Sent" for SENT status', () => {
    render(<OfferStatusBadge status="SENT" />);
    expect(screen.getByText('Sent')).toBeInTheDocument();
  });

  it('renders "Accepted" for ACCEPTED status', () => {
    render(<OfferStatusBadge status="ACCEPTED" />);
    expect(screen.getByText('Accepted')).toBeInTheDocument();
  });

  it('renders "Declined" for DECLINED status', () => {
    render(<OfferStatusBadge status="DECLINED" />);
    expect(screen.getByText('Declined')).toBeInTheDocument();
  });

  it('renders "Expired" for EXPIRED status', () => {
    render(<OfferStatusBadge status="EXPIRED" />);
    expect(screen.getByText('Expired')).toBeInTheDocument();
  });

  it('renders "Withdrawn" for WITHDRAWN status', () => {
    render(<OfferStatusBadge status="WITHDRAWN" />);
    expect(screen.getByText('Withdrawn')).toBeInTheDocument();
  });

  it('renders "Approved" for APPROVED status', () => {
    render(<OfferStatusBadge status="APPROVED" />);
    expect(screen.getByText('Approved')).toBeInTheDocument();
  });

  it('falls back to the raw status string for unknown values', () => {
    render(<OfferStatusBadge status="UNKNOWN_STATUS" />);
    expect(screen.getByText('UNKNOWN_STATUS')).toBeInTheDocument();
  });

  it('renders the coloured dot span', () => {
    const { container } = render(<OfferStatusBadge status="SENT" />);
    const dot = container.querySelector('span > span');
    expect(dot).toBeInTheDocument();
  });
});
