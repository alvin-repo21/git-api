import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  DeleteDepartmentModal,
  DeactivateDepartmentModal,
  RevertDepartmentModal,
} from '../DepartmentModals';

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

describe('DeleteDepartmentModal', () => {
  it('renders the department name', () => {
    render(<DeleteDepartmentModal name="Engineering" onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText('Engineering')).toBeInTheDocument();
  });

  it('renders descriptive text about the consequence', () => {
    render(<DeleteDepartmentModal name="Engineering" onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText(/removed from the dropdown/i)).toBeInTheDocument();
  });

  it('calls onConfirm when Delete is clicked', async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();
    render(<DeleteDepartmentModal name="Engineering" onConfirm={onConfirm} onClose={vi.fn()} />);
    await user.click(screen.getByText('Delete'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Cancel is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<DeleteDepartmentModal name="Engineering" onConfirm={vi.fn()} onClose={onClose} />);
    await user.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('DeactivateDepartmentModal', () => {
  it('renders the department name in the heading', () => {
    render(
      <DeactivateDepartmentModal name="Human Resources" onConfirm={vi.fn()} onClose={vi.fn()} />,
    );
    expect(screen.getByText(/Human Resources/)).toBeInTheDocument();
  });

  it('renders descriptive text about inactivity', () => {
    render(
      <DeactivateDepartmentModal name="Human Resources" onConfirm={vi.fn()} onClose={vi.fn()} />,
    );
    expect(screen.getByText(/marked as inactive/i)).toBeInTheDocument();
  });

  it('calls onConfirm when Set Inactive is clicked', async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();
    render(
      <DeactivateDepartmentModal name="Human Resources" onConfirm={onConfirm} onClose={vi.fn()} />,
    );
    await user.click(screen.getByText('Set Inactive'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Cancel is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <DeactivateDepartmentModal name="Human Resources" onConfirm={vi.fn()} onClose={onClose} />,
    );
    await user.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('RevertDepartmentModal', () => {
  it('renders the department name in the heading', () => {
    render(<RevertDepartmentModal name="Finance" onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText(/Finance/)).toBeInTheDocument();
  });

  it('renders descriptive text about restoration', () => {
    render(<RevertDepartmentModal name="Finance" onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText(/marked as active/i)).toBeInTheDocument();
  });

  it('calls onConfirm when Restore is clicked', async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();
    render(<RevertDepartmentModal name="Finance" onConfirm={onConfirm} onClose={vi.fn()} />);
    await user.click(screen.getByText('Restore'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Cancel is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<RevertDepartmentModal name="Finance" onConfirm={vi.fn()} onClose={onClose} />);
    await user.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
