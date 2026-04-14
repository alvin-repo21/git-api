import InterviewsPendingFeedback from '@/features/recruit/components/interviews/interviewsDetails/PendingFeedback/InterviewsPendingFeedback';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Pending Feedback' };

export default function Page() {
  return <InterviewsPendingFeedback />;
}
