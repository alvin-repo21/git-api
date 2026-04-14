import InterviewsCalendar from '@/features/recruit/components/interviews/interviewsDetails/Calendar/InterviewsCalendar';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Interviews Calendar' };

export default function Page() {
  return <InterviewsCalendar />;
}
