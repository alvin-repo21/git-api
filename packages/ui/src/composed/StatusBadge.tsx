/**
 * StatusBadge — maps every system status string to a colour
 *
 * This component eliminates status colour duplication across the codebase.
 * All colour-to-status mapping lives here. If a status is renamed, update it once.
 *
 * Covers statuses from: candidates, jobs, onboarding tasks, payroll runs,
 * and integrations (PE-261: CONNECTED / DISCONNECTED / NOT_CONNECTED /
 * EXPIRED / REVOKED / ERROR).
 *
 * Usage:
 *   <StatusBadge status="ACTIVE" />        → green badge
 *   <StatusBadge status="REJECTED" />      → red badge
 *   <StatusBadge status="SHORTLISTED" />   → indigo badge
 */

import * as React from 'react';

import { cn } from '../lib/utils';

// Every status string used across the PayEzy platform
type Status =
  // Candidate statuses
  | 'NEW'
  | 'SHORTLISTED'
  | 'INTERVIEW'
  | 'OFFER'
  | 'HIRED'
  | 'REJECTED'
  | 'WITHDRAWN'
  // Job statuses
  | 'DRAFT'
  | 'ACTIVE'
  | 'PAUSED'
  | 'CLOSED'
  | 'ARCHIVED'
  // Onboarding statuses
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'COMPLETE'
  | 'OVERDUE'
  // Payroll statuses
  | 'PROCESSING'
  | 'APPROVED'
  | 'PAID'
  | 'FAILED'
  // Integration event statuses (PE-262)
  | 'SUCCESS'
  // Integration statuses (PE-261)
  | 'CONNECTED'
  | 'DISCONNECTED'
  | 'NOT_CONNECTED'
  | 'EXPIRED'
  | 'REVOKED'
  | 'ERROR';

const STATUS_STYLES: Record<Status, string> = {
  // Green — success / hired / active
  HIRED: 'bg-success/10 text-success border-success/20',
  ACTIVE: 'bg-success/10 text-success border-success/20',
  COMPLETE: 'bg-success/10 text-success border-success/20',
  PAID: 'bg-success/10 text-success border-success/20',
  APPROVED: 'bg-success/10 text-success border-success/20',

  // Indigo — in pipeline / shortlisted
  SHORTLISTED: 'bg-primary/10 text-primary border-primary/20',
  INTERVIEW: 'bg-primary/10 text-primary border-primary/20',
  OFFER: 'bg-secondary/10 text-secondary border-secondary/20',
  IN_PROGRESS: 'bg-primary/10 text-primary border-primary/20',
  PROCESSING: 'bg-primary/10 text-primary border-primary/20',

  // Amber — pending / draft / paused
  NEW: 'bg-warning/10 text-warning border-warning/20',
  DRAFT: 'bg-warning/10 text-warning border-warning/20',
  PAUSED: 'bg-warning/10 text-warning border-warning/20',
  PENDING: 'bg-warning/10 text-warning border-warning/20',

  // Red — rejected / failed / overdue
  REJECTED: 'bg-danger/10 text-danger border-danger/20',
  WITHDRAWN: 'bg-danger/10 text-danger border-danger/20',
  FAILED: 'bg-danger/10 text-danger border-danger/20',
  OVERDUE: 'bg-danger/10 text-danger border-danger/20',

  // Green — integration event SUCCESS (PE-262)
  SUCCESS: 'bg-success/10 text-success border-success/20',

  // Grey — closed / ended / archived
  CLOSED: 'bg-muted/10 text-muted border-muted/20',
  ARCHIVED: 'bg-muted/10 text-muted border-muted/20',

  // Integration statuses (PE-261) — green when an integration is healthy,
  // amber for expired tokens that need user reconnection, red for revoked
  // or error states, grey for never-connected / disconnected.
  CONNECTED: 'bg-success/10 text-success border-success/20',
  DISCONNECTED: 'bg-muted/10 text-muted border-muted/20',
  NOT_CONNECTED: 'bg-muted/10 text-muted border-muted/20',
  EXPIRED: 'bg-warning/10 text-warning border-warning/20',
  REVOKED: 'bg-danger/10 text-danger border-danger/20',
  ERROR: 'bg-danger/10 text-danger border-danger/20',
};

const STATUS_LABELS: Record<Status, string> = {
  NEW: 'New',
  SHORTLISTED: 'Shortlisted',
  INTERVIEW: 'Interview',
  OFFER: 'Offer',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
  DRAFT: 'Draft',
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  CLOSED: 'Closed',
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  COMPLETE: 'Complete',
  OVERDUE: 'Overdue',
  PROCESSING: 'Processing',
  APPROVED: 'Approved',
  PAID: 'Paid',
  FAILED: 'Failed',
  ARCHIVED: 'Archived',

  // Integration statuses (PE-261)
  CONNECTED: 'Connected',
  DISCONNECTED: 'Disconnected',
  NOT_CONNECTED: 'Not Connected',
  EXPIRED: 'Expired',
  REVOKED: 'Revoked',
  ERROR: 'Error',

  // Integration event statuses (PE-262)
  SUCCESS: 'Success',
};

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-badge border text-xs font-medium',
        STATUS_STYLES[status],
        className,
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
