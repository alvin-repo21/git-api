'use client';

import { Button } from '@payezy/ui';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const pages: (number | 'ellipsis')[] = [];

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push('ellipsis');
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
  }

  return (
    <div
      className="flex items-center justify-center gap-1"
      style={{ borderTop: '1px solid #F3F4F6' }}
    >
      <Button
        variant="secondary"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed px-0"
      >
        <ChevronLeft size={16} />
      </Button>

      {pages.map((p, i) =>
        p === 'ellipsis' ? (
          <span
            key={`ellipsis-${i}`}
            className="w-8 h-8 flex items-center justify-center text-[13px] text-gray-400"
          >
            …
          </span>
        ) : (
          <Button
            key={p}
            variant={p === currentPage ? 'primary' : 'outline'}
            onClick={() => onPageChange(p)}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[13px] font-semibold transition-colors px-0"
          >
            {p}
          </Button>
        ),
      )}

      <Button
        variant="secondary"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed px-0"
      >
        <ChevronRight size={16} />
      </Button>
    </div>
  );
}
