'use client';

import { MoreHorizontal } from 'lucide-react';
import {
  Button,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@payezy/ui';

/**
 * PE-398 — Row actions for an applicant/application, as a single 3-dot menu
 * (matching the Jobs/Offers pattern). Replaces the inline Edit button + a
 * Delete button that was only rendered for deletable stages — which made the
 * action column inconsistent across rows.
 *
 * Now every row shows the same kebab; Delete is always present but disabled
 * when the stage doesn't allow removal, so the column stays uniform and the
 * unavailable action is visible (greyed) rather than missing.
 */
interface ApplicantActionsMenuProps {
  /** Whether this stage permits removing the application (only the APPLIED/New stage). */
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export default function ApplicantActionsMenu({
  canDelete,
  onEdit,
  onDelete,
}: ApplicantActionsMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          aria-label="Applicant actions"
          // stop the row's onClick (which opens the applicant) from firing
          onClick={(e) => e.stopPropagation()}
          className="w-8.5 h-8.5 rounded-lg flex items-center justify-center p-0 bg-gray-200 text-gray-500 hover:bg-gray-300"
        >
          <MoreHorizontal size={16} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
        >
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          disabled={!canDelete}
          title={canDelete ? undefined : 'Deletion is not allowed at this stage'}
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
