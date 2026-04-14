import { redirect } from 'next/navigation';

interface Props {
  params: Promise<{ applicantsId: string }>;
}

export default async function Page({ params }: Props) {
  const { applicantsId } = await params;
  redirect(`/recruit/applicants/${applicantsId}/profile`);
}
