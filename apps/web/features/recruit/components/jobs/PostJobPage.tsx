'use client';

import { JobWizard } from './wizard/JobWizard';
import { RequireAbility } from '../shared/RequireAbility';

export function PostJobPage() {
  // PE-393: block direct-URL access for roles without Create Job Posting.
  return (
    <RequireAbility action="create" subject="JobPosting">
      <JobWizard mode="create" />
    </RequireAbility>
  );
}
