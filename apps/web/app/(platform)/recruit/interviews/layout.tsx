import InterviewDetailHeader from '@/features/recruit/components/interviews/interviewsDetails/InterviewDetailHeader';
import { InterviewDetailTabsNav } from '@/features/recruit/components/interviews/interviewsDetails/InterviewDetailTabsNav';
import { RequireAbility } from '@/features/recruit/components/shared/RequireAbility';

interface Props {
  children: React.ReactNode;
}

export default function InterviewsLayout({ children }: Props) {
  // PE-402: block the whole Interviews module (header, tabs, widgets) for roles
  // without interview read — they can't reach it via the hidden nav tab or a
  // direct URL.
  return (
    <RequireAbility action="read" subject="Interview" redirectTo="/recruit/dashboard">
      <div className="space-y-4">
        <InterviewDetailHeader />
        <div className="">
          <InterviewDetailTabsNav />
          <div className="">{children}</div>
        </div>
      </div>
    </RequireAbility>
  );
}
