import type { Metadata } from 'next';

import { PostJobPage } from '@/features/recruit/components/jobs/PostJobPage';

export const metadata: Metadata = { title: 'Post New Job' };

export default function Page() {
  return <PostJobPage />;
}
