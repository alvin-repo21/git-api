/**
 * PE-393 — JobsHeader gates the "Post New Job" button on create:JobPosting.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

import JobsHeader from '../JobsHeader';

const canMock = vi.fn();

vi.mock('@/features/recruit/hooks/useAbility', () => ({
  useAbility: () => ({ can: canMock }),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('@payezy/ui', () => ({
  Button: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button {...props}>{children}</button>
  ),
}));

vi.mock('lucide-react', () => ({
  Plus: () => <svg data-testid="icon-plus" />,
}));

describe('JobsHeader (PE-393)', () => {
  beforeEach(() => canMock.mockReset());

  it('shows Post New Job when the user can create jobs', () => {
    canMock.mockReturnValue(true);
    render(<JobsHeader totalPositions={3} activeCount={2} />);
    expect(screen.getByText('Post New Job')).toBeInTheDocument();
    expect(canMock).toHaveBeenCalledWith('create', 'JobPosting');
  });

  it('hides Post New Job when the user cannot create jobs', () => {
    canMock.mockReturnValue(false);
    render(<JobsHeader totalPositions={3} activeCount={2} />);
    expect(screen.queryByText('Post New Job')).not.toBeInTheDocument();
  });
});
