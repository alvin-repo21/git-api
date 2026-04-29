/**
 * PE-188 — Unit tests: JobDetailHeaderContent
 *
 * Covers:
 *  - Renders job title
 *  - Renders salary period label (Yearly / Monthly / Daily / Hourly)
 *  - Omits salary period chip when salaryPeriod is null
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import { JobDetailHeaderContent } from '../JobDetailHeader';
import type { JobPosting } from '@/features/recruit/types';

// ── Module mocks ──────────────────────────────────────────────────────────

vi.mock('@payezy/ui', () => ({
  Avatar: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AvatarFallback: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
  Button: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { children?: React.ReactNode; asChild?: boolean; variant?: string; size?: string }) => (
    <button {...props}>{children}</button>
  ),
  DropdownMenu: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children }: { children: React.ReactNode; asChild?: boolean }) => <div>{children}</div>,
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuItem: ({ children }: { children: React.ReactNode; variant?: string }) => <div>{children}</div>,
  DropdownMenuSeparator: () => <hr />,
  Separator: () => <hr />,
  StatusBadge: ({ status }: { status: string }) => <span>{status}</span>,
}));

vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock('lucide-react', () => ({
  ArrowLeft: () => <svg data-testid="icon-arrow-left" />,
  Clock: () => <svg data-testid="icon-clock" />,
  Eye: () => <svg data-testid="icon-eye" />,
  Globe: () => <svg data-testid="icon-globe" />,
  Loader2: () => <svg data-testid="icon-loader" />,
  MoreHorizontal: () => <svg data-testid="icon-more" />,
  Pause: () => <svg data-testid="icon-pause" />,
  Pencil: () => <svg data-testid="icon-pencil" />,
  Play: () => <svg data-testid="icon-play" />,
  Share2: () => <svg data-testid="icon-share" />,
  Users: () => <svg data-testid="icon-users" />,
}));

vi.mock('@/features/recruit/hooks/useJobActions', () => ({
  useJobActions: () => ({
    pause: { isPending: false, mutate: vi.fn() },
    resume: { isPending: false, mutate: vi.fn() },
  }),
}));

vi.mock('@/features/recruit/lib/format', () => ({
  getInitials: (title: string) => title.slice(0, 2).toUpperCase(),
}));

// ── Fixture ───────────────────────────────────────────────────────────────

const BASE_JOB: JobPosting = {
  id: 'job-1',
  tenantId: 'tenant-1',
  title: 'Senior Software Engineer',
  department: 'Engineering',
  departmentId: 'dept-1',
  location: 'London HQ',
  type: 'FULL_TIME',
  workModel: 'HYBRID',
  experienceLevel: 'SENIOR',
  status: 'ACTIVE',
  description: 'A great role.',
  applicationCount: 12,
  salaryCurrency: 'GBP',
  salaryMin: 70000,
  salaryMax: 90000,
  salaryPeriod: null,
  createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  updatedAt: new Date().toISOString(),
};

// ── Rendering ─────────────────────────────────────────────────────────────

describe('Rendering', () => {
  it('renders the job title', () => {
    render(<JobDetailHeaderContent job={BASE_JOB} applicantCount={12} />);
    expect(screen.getByText('Senior Software Engineer')).toBeInTheDocument();
  });

  it('renders applicant count', () => {
    render(<JobDetailHeaderContent job={BASE_JOB} applicantCount={7} />);
    expect(screen.getByText('7')).toBeInTheDocument();
  });
});

// ── Salary period chip ────────────────────────────────────────────────────

describe('Salary period chip', () => {
  it('shows "Yearly" when salaryPeriod is ANNUAL', () => {
    render(
      <JobDetailHeaderContent job={{ ...BASE_JOB, salaryPeriod: 'ANNUAL' }} applicantCount={0} />,
    );
    expect(screen.getByText('Yearly')).toBeInTheDocument();
  });

  it('shows "Monthly" when salaryPeriod is MONTHLY', () => {
    render(
      <JobDetailHeaderContent job={{ ...BASE_JOB, salaryPeriod: 'MONTHLY' }} applicantCount={0} />,
    );
    expect(screen.getByText('Monthly')).toBeInTheDocument();
  });

  it('shows "Daily" when salaryPeriod is DAILY', () => {
    render(
      <JobDetailHeaderContent job={{ ...BASE_JOB, salaryPeriod: 'DAILY' }} applicantCount={0} />,
    );
    expect(screen.getByText('Daily')).toBeInTheDocument();
  });

  it('shows "Hourly" when salaryPeriod is HOURLY', () => {
    render(
      <JobDetailHeaderContent job={{ ...BASE_JOB, salaryPeriod: 'HOURLY' }} applicantCount={0} />,
    );
    expect(screen.getByText('Hourly')).toBeInTheDocument();
  });

  it('does not render a salary period chip when salaryPeriod is null', () => {
    render(<JobDetailHeaderContent job={{ ...BASE_JOB, salaryPeriod: null }} applicantCount={0} />);
    expect(screen.queryByText('Yearly')).not.toBeInTheDocument();
    expect(screen.queryByText('Monthly')).not.toBeInTheDocument();
    expect(screen.queryByText('Daily')).not.toBeInTheDocument();
    expect(screen.queryByText('Hourly')).not.toBeInTheDocument();
  });
});
