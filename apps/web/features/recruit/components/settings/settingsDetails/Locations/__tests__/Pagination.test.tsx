import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Pagination from '../Pagination';

describe('Pagination', () => {
  describe('rendering', () => {
    it('renders prev and next buttons alongside page numbers', () => {
      render(<Pagination currentPage={1} totalPages={3} onPageChange={vi.fn()} />);
      expect(screen.getByText('1')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    it('renders when totalPages is 1 (always visible)', () => {
      render(<Pagination currentPage={1} totalPages={1} onPageChange={vi.fn()} />);
      expect(screen.getAllByRole('button').length).toBeGreaterThanOrEqual(1);
    });

    it('renders all pages when totalPages <= 7', () => {
      render(<Pagination currentPage={1} totalPages={7} onPageChange={vi.fn()} />);
      for (let i = 1; i <= 7; i++) {
        expect(screen.getByText(String(i))).toBeInTheDocument();
      }
    });
  });

  describe('disabled states', () => {
    it('disables the prev button on page 1', () => {
      render(<Pagination currentPage={1} totalPages={3} onPageChange={vi.fn()} />);
      const buttons = screen.getAllByRole('button');
      expect(buttons[0]).toBeDisabled();
    });

    it('enables the prev button when not on page 1', () => {
      render(<Pagination currentPage={2} totalPages={3} onPageChange={vi.fn()} />);
      const buttons = screen.getAllByRole('button');
      expect(buttons[0]).not.toBeDisabled();
    });

    it('disables the next button when currentPage === totalPages', () => {
      render(<Pagination currentPage={3} totalPages={3} onPageChange={vi.fn()} />);
      const buttons = screen.getAllByRole('button');
      expect(buttons[buttons.length - 1]).toBeDisabled();
    });

    it('disables the next button when totalPages is 0 (empty list)', () => {
      render(<Pagination currentPage={1} totalPages={0} onPageChange={vi.fn()} />);
      const buttons = screen.getAllByRole('button');
      expect(buttons[buttons.length - 1]).toBeDisabled();
    });

    it('enables the next button when not on the last page', () => {
      render(<Pagination currentPage={1} totalPages={3} onPageChange={vi.fn()} />);
      const buttons = screen.getAllByRole('button');
      expect(buttons[buttons.length - 1]).not.toBeDisabled();
    });
  });

  describe('interactions', () => {
    it('calls onPageChange with page - 1 when prev is clicked', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();
      render(<Pagination currentPage={3} totalPages={5} onPageChange={onPageChange} />);
      const buttons = screen.getAllByRole('button');
      await user.click(buttons[0]!);
      expect(onPageChange).toHaveBeenCalledWith(2);
    });

    it('calls onPageChange with page + 1 when next is clicked', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();
      render(<Pagination currentPage={2} totalPages={5} onPageChange={onPageChange} />);
      const buttons = screen.getAllByRole('button');
      await user.click(buttons[buttons.length - 1]!);
      expect(onPageChange).toHaveBeenCalledWith(3);
    });

    it('calls onPageChange with the correct number when a page button is clicked', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();
      render(<Pagination currentPage={1} totalPages={5} onPageChange={onPageChange} />);
      await user.click(screen.getByText('4'));
      expect(onPageChange).toHaveBeenCalledWith(4);
    });

    it('does not call onPageChange when a disabled button is clicked', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();
      render(<Pagination currentPage={1} totalPages={3} onPageChange={onPageChange} />);
      const buttons = screen.getAllByRole('button');
      await user.click(buttons[0]!);
      expect(onPageChange).not.toHaveBeenCalled();
    });
  });

  describe('ellipsis', () => {
    it('shows ellipsis on both sides for a middle page with totalPages > 7', () => {
      render(<Pagination currentPage={5} totalPages={10} onPageChange={vi.fn()} />);
      expect(screen.getAllByText('…')).toHaveLength(2);
    });

    it('shows no ellipsis when totalPages <= 7', () => {
      render(<Pagination currentPage={4} totalPages={7} onPageChange={vi.fn()} />);
      expect(screen.queryByText('…')).not.toBeInTheDocument();
    });

    it('shows only a trailing ellipsis on the first page with totalPages > 7', () => {
      render(<Pagination currentPage={1} totalPages={10} onPageChange={vi.fn()} />);
      expect(screen.getAllByText('…')).toHaveLength(1);
    });

    it('shows only a leading ellipsis on the last page with totalPages > 7', () => {
      render(<Pagination currentPage={10} totalPages={10} onPageChange={vi.fn()} />);
      expect(screen.getAllByText('…')).toHaveLength(1);
    });
  });
});
