import JobApplicants from '@/features/recruit/components/jobs/jobDetails/applicants/jobApplicants';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Applicants' };

export default function Page() {
  return <JobApplicants />;
}
