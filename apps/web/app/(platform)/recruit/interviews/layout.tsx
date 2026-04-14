import InterviewDetailHeader from '@/features/recruit/components/interviews/interviewsDetails/InterviewDetailHeader';
import { InterviewDetailTabsNav } from '@/features/recruit/components/interviews/interviewsDetails/InterviewDetailTabsNav';

interface Props {
  children: React.ReactNode;
}

export default function InterviewsLayout({ children }: Props) {
  return (
    <div className="space-y-4">
      <InterviewDetailHeader />
      <div className="">
        <InterviewDetailTabsNav />
        <div className="">{children}</div>
      </div>
    </div>
  );
}
