/** PostJobPage — TODO: implement */
export function PostJobPage({ jobId }: { jobId?: string }) {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">PostJobPage</h1>
      {jobId && <p className="text-muted">Job: {jobId}</p>}
    </div>
  );
}
