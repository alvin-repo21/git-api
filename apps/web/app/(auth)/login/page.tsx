import type { Metadata } from 'next';

import { LoginPage } from '@/features/recruit/components/auth/LoginPage';

export const metadata: Metadata = { title: 'Sign In' };

export default function Page() {
  return <LoginPage />;
}
