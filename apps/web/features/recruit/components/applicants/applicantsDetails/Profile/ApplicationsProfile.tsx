import CVPreviewCard from './CVPreviewCard';
import ApplicationsDetails from './ApplicationsDetails';

const MOCK_APPLICANT = {
  first_name: 'Sarah',
  last_name: 'Johnson',
  current_title: 'Senior Product Designer',
  email: 'sarah.johnson@example.com',
  phone: '+44 7700 900123',
  location_city: 'London',
  location_country: 'UK',
  education: 'BA Design, Central Saint Martins',
  cv_url: null,
};

export function ApplicationsProfile({ applicantId: _applicantId }: { applicantId: string }) {
  return (
    <div className="p-6 space-y-6">
      <div className="text-[11px] font-black text-gray-400 uppercase tracking-wide mb-3">
        Resume
      </div>
      <CVPreviewCard applicant={MOCK_APPLICANT} />
      <ApplicationsDetails />
    </div>
  );
}
