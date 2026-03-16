/** AllPipelinePage — TODO: implement */
export function AllPipelinePage({ jobId }: { jobId?: string }) {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">AllPipelinePage</h1>
      {jobId && <p className="text-muted">Job: {jobId}</p>}
    </div>
  );
}
