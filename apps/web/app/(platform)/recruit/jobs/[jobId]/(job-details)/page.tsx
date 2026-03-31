import { redirect } from 'next/navigation';

interface Props {
  params: Promise<{ jobId: string }>;
}

export default async function Page({ params }: Props) {
  const { jobId } = await params;
  redirect(`/recruit/jobs/${jobId}/overview`);
}
