'use client';

import type { CSSProperties } from 'react';
import { Button } from '@payezy/ui';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginatedFooterProps {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  itemLabel: string;
  className?: string;
  style?: CSSProperties;
}

function pageRange(current: number, total: number): (number | '...')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages: (number | '...')[] = [1];

  if (current > 3) pages.push('...');

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);

  if (current < total - 2) pages.push('...');

  pages.push(total);
  return pages;
}

export default function PaginatedFooter({
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  itemLabel,
  className = 'px-5 py-4',
  style,
}: PaginatedFooterProps) {
  if (total <= pageSize) return null;

  const rangeStart = (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, total);
  const pages = pageRange(page, totalPages);

  return (
    <div className={`flex items-center gap-4 ${className}`} style={style}>
      <p className="flex-1 text-[12px] font-semibold text-gray-400">
        Showing {rangeStart}–{rangeEnd} of {total} {itemLabel}
      </p>

      <div className="flex items-center justify-center gap-1">
        <Button
          variant="secondary"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed px-0"
        >
          <ChevronLeft size={16} />
        </Button>

        {pages.map((p, i) =>
          p === '...' ? (
            <span
              key={`ellipsis-${i}`}
              className="w-8 h-8 flex items-center justify-center text-[12px] text-gray-400"
            >
              …
            </span>
          ) : (
            <Button
              variant={p === page ? 'primary' : 'outline'}
              key={p}
              onClick={() => onPageChange(p)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-[13px] font-semibold transition-colors px-0"
            >
              {p}
            </Button>
          ),
        )}

        <Button
          variant="secondary"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed px-0"
        >
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}
