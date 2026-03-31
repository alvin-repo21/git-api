import { JobDetailHeader } from '@/features/recruit/components/jobs/jobDetails/JobDetailHeader';
import { JobDetailTabsNav } from '@/features/recruit/components/jobs/jobDetails/JobDetailTabsNav';

interface Props {
  children: React.ReactNode;
  params: Promise<{ jobId: string }>;
}

export default async function JobDetailGroupLayout({ children, params }: Props) {
  const { jobId } = await params;

  return (
    <div className="space-y-4">
      <JobDetailHeader jobId={jobId} />
      <div className="bg-white rounded-modal shadow-sm">
        <JobDetailTabsNav jobId={jobId} />
        <div className="">{children}</div>
      </div>
    </div>
  );
}
