/**
 * PE-398 — applicant row actions kebab: Edit + Delete in one menu, Delete
 * disabled (not hidden) when the stage doesn't allow removal.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import ApplicantActionsMenu from '../ApplicantActionsMenu';

// Mock the design-system dropdown so children always render (sidesteps Radix
// portal/pointer behaviour in jsdom — same approach as JobDetailHeader.test).
vi.mock('@payezy/ui', () => ({
  Button: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button {...props}>{children}</button>
  ),
  DropdownMenu: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children }: { children: React.ReactNode; asChild?: boolean }) => (
    <div>{children}</div>
  ),
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuItem: ({
    children,
    disabled,
    onClick,
    title,
  }: {
    children: React.ReactNode;
    disabled?: boolean;
    onClick?: React.MouseEventHandler;
    title?: string;
    variant?: string;
  }) => (
    <button disabled={disabled} onClick={onClick} title={title}>
      {children}
    </button>
  ),
}));

vi.mock('lucide-react', () => ({ MoreHorizontal: () => <svg data-testid="icon-kebab" /> }));

describe('ApplicantActionsMenu (PE-398)', () => {
  beforeEach(() => vi.clearAllMocks());

  it('always renders Edit and Delete', () => {
    render(<ApplicantActionsMenu canDelete onEdit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('Edit')).toBeInTheDocument();
    expect(screen.getByText('Delete')).toBeInTheDocument();
  });

  it('enables Delete and fires onDelete when the stage allows it', () => {
    const onDelete = vi.fn();
    render(<ApplicantActionsMenu canDelete onEdit={vi.fn()} onDelete={onDelete} />);
    const del = screen.getByText('Delete');
    expect(del).not.toBeDisabled();
    fireEvent.click(del);
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it('shows Delete disabled (not hidden) with an explanatory tooltip when not allowed', () => {
    render(<ApplicantActionsMenu canDelete={false} onEdit={vi.fn()} onDelete={vi.fn()} />);
    const del = screen.getByText('Delete');
    expect(del).toBeInTheDocument();
    expect(del).toBeDisabled();
    expect(del).toHaveAttribute('title', 'Deletion is not allowed at this stage');
  });

  it('fires onEdit when Edit is clicked', () => {
    const onEdit = vi.fn();
    render(<ApplicantActionsMenu canDelete={false} onEdit={onEdit} onDelete={vi.fn()} />);
    fireEvent.click(screen.getByText('Edit'));
    expect(onEdit).toHaveBeenCalledOnce();
  });
});
