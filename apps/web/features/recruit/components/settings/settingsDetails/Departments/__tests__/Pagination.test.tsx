import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PaginatedFooter from '../../../../shared/PaginatedFooter';

const defaultProps = {
  page: 1,
  pageSize: 10,
  total: 25,
  totalPages: 3,
  onPageChange: vi.fn(),
  itemLabel: 'departments',
};

describe('PaginatedFooter', () => {
  describe('rendering', () => {
    it('renders prev and next buttons alongside page numbers', () => {
      render(<PaginatedFooter {...defaultProps} />);
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    it('renders nothing when total fits within one page', () => {
      render(<PaginatedFooter {...defaultProps} total={10} totalPages={1} />);
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('renders all pages when totalPages <= 7', () => {
      render(<PaginatedFooter {...defaultProps} total={70} totalPages={7} />);
      for (let i = 1; i <= 7; i++) {
        expect(screen.getByText(String(i))).toBeInTheDocument();
      }
    });
  });

  describe('disabled states', () => {
    it('disables the prev button on page 1', () => {
      render(<PaginatedFooter {...defaultProps} />);
      const buttons = screen.getAllByRole('button');
      expect(buttons[0]).toBeDisabled();
    });

    it('enables the prev button when not on page 1', () => {
      render(<PaginatedFooter {...defaultProps} page={2} />);
      const buttons = screen.getAllByRole('button');
      expect(buttons[0]).not.toBeDisabled();
    });

    it('disables the next button when on the last page', () => {
      render(<PaginatedFooter {...defaultProps} page={3} />);
      const buttons = screen.getAllByRole('button');
      expect(buttons[buttons.length - 1]).toBeDisabled();
    });

    it('enables the next button when not on the last page', () => {
      render(<PaginatedFooter {...defaultProps} />);
      const buttons = screen.getAllByRole('button');
      expect(buttons[buttons.length - 1]).not.toBeDisabled();
    });
  });

  describe('interactions', () => {
    it('calls onPageChange with page - 1 when prev is clicked', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();
      render(<PaginatedFooter {...defaultProps} page={3} totalPages={5} total={50} onPageChange={onPageChange} />);
      const buttons = screen.getAllByRole('button');
      await user.click(buttons[0]!);
      expect(onPageChange).toHaveBeenCalledWith(2);
    });

    it('calls onPageChange with page + 1 when next is clicked', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();
      render(<PaginatedFooter {...defaultProps} page={2} totalPages={5} total={50} onPageChange={onPageChange} />);
      const buttons = screen.getAllByRole('button');
      await user.click(buttons[buttons.length - 1]!);
      expect(onPageChange).toHaveBeenCalledWith(3);
    });

    it('calls onPageChange with the correct number when a page button is clicked', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();
      render(<PaginatedFooter {...defaultProps} totalPages={5} total={50} onPageChange={onPageChange} />);
      await user.click(screen.getByText('4'));
      expect(onPageChange).toHaveBeenCalledWith(4);
    });

    it('does not call onPageChange when the disabled prev button is clicked', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();
      render(<PaginatedFooter {...defaultProps} onPageChange={onPageChange} />);
      const buttons = screen.getAllByRole('button');
      await user.click(buttons[0]!);
      expect(onPageChange).not.toHaveBeenCalled();
    });
  });

  describe('ellipsis', () => {
    it('shows ellipsis on both sides for a middle page with totalPages > 7', () => {
      render(<PaginatedFooter {...defaultProps} page={5} totalPages={10} total={100} />);
      expect(screen.getAllByText('…')).toHaveLength(2);
    });

    it('shows no ellipsis when totalPages <= 7', () => {
      render(<PaginatedFooter {...defaultProps} page={4} totalPages={7} total={70} />);
      expect(screen.queryByText('…')).not.toBeInTheDocument();
    });

    it('shows only a trailing ellipsis on the first page with totalPages > 7', () => {
      render(<PaginatedFooter {...defaultProps} totalPages={10} total={100} />);
      expect(screen.getAllByText('…')).toHaveLength(1);
    });

    it('shows only a leading ellipsis on the last page with totalPages > 7', () => {
      render(<PaginatedFooter {...defaultProps} page={10} totalPages={10} total={100} />);
      expect(screen.getAllByText('…')).toHaveLength(1);
    });
  });
});
