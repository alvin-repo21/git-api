'use client';

import { JobWizard } from './wizard/JobWizard';
import { RequireAbility } from '../shared/RequireAbility';
import { useJobForEdit } from '../../hooks/useJob';

interface EditJobPageProps {
  jobId: string;
}

export function EditJobPage({ jobId }: EditJobPageProps) {
  const { data: job, isLoading } = useJobForEdit(jobId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-sm text-gray-500">Loading job...</div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-sm text-gray-500">Job not found.</div>
      </div>
    );
  }

  // key on the job id forces a clean wizard mount per job (and on the return
  // trip from Connect-LinkedIn), so RHF defaults are rebuilt from fresh data.
  // PE-393: editing a job requires the Edit Job Posting permission.
  return (
    <RequireAbility action="update" subject="JobPosting">
      <JobWizard key={job.id} mode="edit" initialData={job} />
    </RequireAbility>
  );
}
