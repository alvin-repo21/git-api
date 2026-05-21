'use client';

import { JobWizard } from './wizard/JobWizard';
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

  return <JobWizard mode="edit" initialData={job} />;
}
