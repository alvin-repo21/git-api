import InterviewsToday from '@/features/recruit/components/interviews/interviewsDetails/Today/InterviewsToday';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Interviews Today' };

export default function Page() {
  return <InterviewsToday />;
}
