/**
 * PE-264 — Unit tests: PostedToLinkedInBadge
 *
 * Covers:
 *  - isLinkedInUrn classifier (positive + negative cases)
 *  - linkedinPublicShareUrl URL shape
 *  - Badge renders as a target=_blank link with rel=noopener noreferrer
 *  - Badge's accessible label includes the URN for screen readers
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import {
  isLinkedInUrn,
  linkedinPublicShareUrl,
  PostedToLinkedInBadge,
} from '../PostedToLinkedInBadge';

vi.mock('@payezy/ui', () => ({
  Badge: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <span className={className}>{children}</span>
  ),
}));

vi.mock('lucide-react', () => ({
  ExternalLink: () => <span />,
}));

describe('isLinkedInUrn', () => {
  it.each([
    ['urn:li:share:7234567890', true],
    ['urn:li:ugcPost:7234567890', true],
    ['urn:li:activity:1234', true],
  ])('returns true for %s', (entry, expected) => {
    expect(isLinkedInUrn(entry)).toBe(expected);
  });

  it.each([['indeed'], ['linkedin'], ['LinkedIn'], [''], ['reed']])(
    'returns false for %s',
    (entry) => {
      expect(isLinkedInUrn(entry)).toBe(false);
    },
  );
});

describe('linkedinPublicShareUrl', () => {
  it('builds the /feed/update/ URL with the URN verbatim', () => {
    expect(linkedinPublicShareUrl('urn:li:share:7234567890')).toBe(
      'https://www.linkedin.com/feed/update/urn:li:share:7234567890/',
    );
  });

  it('handles urn:li:ugcPost: prefix the same way', () => {
    expect(linkedinPublicShareUrl('urn:li:ugcPost:9001')).toBe(
      'https://www.linkedin.com/feed/update/urn:li:ugcPost:9001/',
    );
  });
});

describe('PostedToLinkedInBadge', () => {
  it('renders a target=_blank link with rel=noopener noreferrer', () => {
    render(<PostedToLinkedInBadge urn="urn:li:share:7234567890" />);

    const link = screen.getByRole('link', { name: /Posted to LinkedIn/ });
    expect(link).toHaveAttribute(
      'href',
      'https://www.linkedin.com/feed/update/urn:li:share:7234567890/',
    );
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('includes the URN in the accessible label for screen readers', () => {
    render(<PostedToLinkedInBadge urn="urn:li:share:42" />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute(
      'aria-label',
      'Posted to LinkedIn (urn:li:share:42)',
    );
  });

  it('renders the visible "Posted to LinkedIn" text', () => {
    render(<PostedToLinkedInBadge urn="urn:li:share:42" />);
    expect(screen.getByText('Posted to LinkedIn')).toBeInTheDocument();
  });
});
