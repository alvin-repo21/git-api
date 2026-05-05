import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  DeleteLocationModal,
  DeactivateLocationModal,
  RevertLocationModal,
} from '../LocationModals';

vi.mock('@payezy/ui', () => ({
  Button: ({
    children,
    onClick,
    ...rest
  }: React.ButtonHTMLAttributes<HTMLButtonElement> & { children?: React.ReactNode }) => (
    <button onClick={onClick} {...rest}>
      {children}
    </button>
  ),
}));

describe('DeleteLocationModal', () => {
  it('renders the location name', () => {
    render(
      <DeleteLocationModal name="Edinburgh Office" onConfirm={vi.fn()} onClose={vi.fn()} />,
    );
    expect(screen.getByText('Edinburgh Office')).toBeInTheDocument();
  });

  it('renders descriptive text about the consequence', () => {
    render(
      <DeleteLocationModal name="Edinburgh Office" onConfirm={vi.fn()} onClose={vi.fn()} />,
    );
    expect(screen.getByText(/removed from the dropdown/i)).toBeInTheDocument();
  });

  it('calls onConfirm when Delete is clicked', async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();
    render(<DeleteLocationModal name="Edinburgh Office" onConfirm={onConfirm} onClose={vi.fn()} />);
    await user.click(screen.getByText('Delete'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Cancel is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<DeleteLocationModal name="Edinburgh Office" onConfirm={vi.fn()} onClose={onClose} />);
    await user.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('DeactivateLocationModal', () => {
  it('renders the location name in the heading', () => {
    render(<DeactivateLocationModal name="London HQ" onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText(/London HQ/)).toBeInTheDocument();
  });

  it('renders descriptive text about inactivity', () => {
    render(<DeactivateLocationModal name="London HQ" onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText(/marked as inactive/i)).toBeInTheDocument();
  });

  it('calls onConfirm when Set Inactive is clicked', async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();
    render(<DeactivateLocationModal name="London HQ" onConfirm={onConfirm} onClose={vi.fn()} />);
    await user.click(screen.getByText('Set Inactive'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Cancel is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<DeactivateLocationModal name="London HQ" onConfirm={vi.fn()} onClose={onClose} />);
    await user.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('RevertLocationModal', () => {
  it('renders the location name in the heading', () => {
    render(<RevertLocationModal name="Manchester" onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText(/Manchester/)).toBeInTheDocument();
  });

  it('renders descriptive text about restoration', () => {
    render(<RevertLocationModal name="Manchester" onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText(/marked as active/i)).toBeInTheDocument();
  });

  it('calls onConfirm when Restore is clicked', async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();
    render(<RevertLocationModal name="Manchester" onConfirm={onConfirm} onClose={vi.fn()} />);
    await user.click(screen.getByText('Restore'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Cancel is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<RevertLocationModal name="Manchester" onConfirm={vi.fn()} onClose={onClose} />);
    await user.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
