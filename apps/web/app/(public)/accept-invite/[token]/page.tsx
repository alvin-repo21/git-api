import type { Metadata } from 'next';

import { AcceptInvitePage } from '@/features/recruit/components/settings/AcceptInvitePage';

export const metadata: Metadata = {
  title: 'Accept Invitation',
};

// Public route — no JWT required. The invitation token itself carries the
// tenantId prefix that lets the recruit-service resolve the tenant DB.
interface Props {
  params: Promise<{ token: string }>;
}

export default async function Page({ params }: Props) {
  const { token } = await params;
  return <AcceptInvitePage token={token} />;
}
