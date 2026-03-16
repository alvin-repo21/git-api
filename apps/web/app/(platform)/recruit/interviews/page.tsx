import type { Metadata } from 'next';

import { InterviewsPage } from '@/features/recruit/components/interviews/InterviewsPage';

export const metadata: Metadata = { title: 'Interviews' };

export default function Page() {
  return <InterviewsPage />;
}
