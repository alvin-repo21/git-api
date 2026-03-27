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
      <div className="bg-white rounded-[20px] shadow-sm">
        <JobDetailTabsNav jobId={jobId} />
        <div className="px-8 py-6">
          {children}
        </div>
      </div>
    </div>
  );
}
