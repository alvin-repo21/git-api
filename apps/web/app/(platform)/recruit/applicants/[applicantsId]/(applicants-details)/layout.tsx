import { ApplicationsDetailHeader } from '@/features/recruit/components/applicants/applicantsDetails/ApplicationsDetailHeader';
import { ApplicationsDetailTabsNav } from '@/features/recruit/components/applicants/applicantsDetails/ApplicationsDetailTabsNav';
import ApplicationsOverviewSidebar from '@/features/recruit/components/applicants/applicantsDetails/ApplicationsOverviewSidebar';

interface Props {
  children: React.ReactNode;
  params: Promise<{ applicantsId: string }>;
}

export default async function ApplicantsDetailGroupLayout({ params, children }: Props) {
  const { applicantsId } = await params;

  return (
    <div className="space-y-4">
      <ApplicationsDetailHeader candidateId={applicantsId} />
      <div className="flex gap-4">
        <div className="flex-1 min-w-0">
          <div
            className="rounded-modal overflow-hidden"
            style={{ background: 'white', border: '1px solid #F1F5F9' }}
          >
            <div
              className="flex items-center gap-1"
              style={{ borderBottom: '1.5px solid #F1F5F9' }}
            >
              <ApplicationsDetailTabsNav candidateId={applicantsId} />
            </div>
            <div>{children}</div>
          </div>
        </div>

        <ApplicationsOverviewSidebar applicantId={applicantsId} />
      </div>
    </div>
  );
}
