/** EditJobPage — TODO: implement */
export function EditJobPage({ jobId }: { jobId?: string }) {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">EditJobPage</h1>
      {jobId && <p className="text-muted">Job: {jobId}</p>}
    </div>
  );
}
