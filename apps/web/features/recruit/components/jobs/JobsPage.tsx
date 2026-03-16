/** JobsPage — TODO: implement */
export function JobsPage({ jobId }: { jobId?: string }) {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">JobsPage</h1>
      {jobId && <p className="text-muted">Job: {jobId}</p>}
    </div>
  );
}
