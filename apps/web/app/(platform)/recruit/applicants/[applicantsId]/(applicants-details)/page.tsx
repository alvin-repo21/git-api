import { redirect } from 'next/navigation';

interface Props {
  params: Promise<{ applicantId: string }>;
}

export default async function Page({ params }: Props) {
  const { applicantId } = await params;
  redirect(`/recruit/applicants/${applicantId}/profile`);
}
