import type { Metadata } from 'next';

import { CareersPage } from '@/features/recruit/components/careers/CareersPage';

export const metadata: Metadata = {
  title: 'Careers',
  description: 'Browse open positions',
};

// This page is publicly accessible — no auth required.
// It's a Server Component: job listings are fetched on the server
// and rendered as static HTML for SEO performance.
export default function Page() {
  return <CareersPage />;
}
