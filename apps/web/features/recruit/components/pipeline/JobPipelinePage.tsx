/** JobPipelinePage — TODO: implement */
export function JobPipelinePage({ jobId }: { jobId?: string }) {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">JobPipelinePage</h1>
      {jobId && <p className="text-muted">Job: {jobId}</p>}
    </div>
  );
}
