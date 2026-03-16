import type { Metadata } from 'next';

import { ResetPasswordPage } from '@/features/recruit/components/auth/ResetPasswordPage';

export const metadata: Metadata = { title: 'Reset Password' };

export default function Page() {
  return <ResetPasswordPage />;
}
