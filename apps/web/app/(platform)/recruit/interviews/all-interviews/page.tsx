import AllInterviews from '@/features/recruit/components/interviews/interviewsDetails/AllInterviews/AllInterviewList';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'All Interviews' };

export default function Page() {
  return <AllInterviews />;
}
