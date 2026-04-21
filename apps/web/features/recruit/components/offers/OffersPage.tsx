'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@payezy/ui';
import { FileCheck, FilePlus } from 'lucide-react';
import OfferCard from './OfferCard';
import OfferCount from './OfferCount';
import OfferFilterBar from './OfferFilterBar';
import CreateOfferSheet from './CreateOfferSheet';

interface OfferFilters {
  search: string;
  status: string;
  job: string;
  date: string;
}

const DUMMY_OFFERS = [
  {
    id: 'offer-001',
    status: 'sent',
    applicants: { id: 'app-001', first_name: 'Sarah', last_name: 'Mitchell' },
    jobs: { title: 'Senior Software Engineer' },
    job_title_offered: 'Senior Software Engineer',
    salary_offered: 85000,
    salary_currency: 'GBP',
    salary_period: 'annual',
    bonus_amount: 5000,
    department: 'Engineering',
    work_location: 'London',
    work_model: 'hybrid',
    start_date: '2026-05-01',
    sent_at: '2026-04-10T10:00:00Z',
    expires_at: '2026-04-19T10:00:00Z',
    created_at: '2026-04-08T10:00:00Z',
    responded_at: null,
    decline_reason: null,
    approver_profile: null,
    creator_profile: { full_name: 'James Harrington' },
  },
  {
    id: 'offer-002',
    status: 'pending_approval',
    applicants: { id: 'app-002', first_name: 'Marcus', last_name: 'Thompson' },
    jobs: { title: 'Product Manager' },
    job_title_offered: 'Product Manager',
    salary_offered: 75000,
    salary_currency: 'GBP',
    salary_period: 'annual',
    bonus_amount: null,
    department: 'Product',
    work_location: 'Manchester',
    work_model: 'remote',
    start_date: '2026-05-15',
    sent_at: null,
    expires_at: null,
    created_at: '2026-04-12T09:00:00Z',
    responded_at: null,
    decline_reason: null,
    approver_profile: { full_name: 'Emma Clarke' },
    creator_profile: { full_name: 'James Harrington' },
  },
  {
    id: 'offer-003',
    status: 'accepted',
    applicants: { id: 'app-003', first_name: 'Priya', last_name: 'Sharma' },
    jobs: { title: 'UX Designer' },
    job_title_offered: 'UX Designer',
    salary_offered: 65000,
    salary_currency: 'GBP',
    salary_period: 'annual',
    bonus_amount: null,
    department: 'Design',
    work_location: 'London',
    work_model: 'hybrid',
    start_date: '2026-04-28',
    sent_at: '2026-04-05T14:00:00Z',
    expires_at: '2026-04-15T14:00:00Z',
    created_at: '2026-04-03T14:00:00Z',
    responded_at: '2026-04-13T11:00:00Z',
    decline_reason: null,
    approver_profile: null,
    creator_profile: { full_name: 'Sophie Wright' },
  },
  {
    id: 'offer-004',
    status: 'draft',
    applicants: { id: 'app-004', first_name: 'Daniel', last_name: 'Foster' },
    jobs: { title: 'DevOps Engineer' },
    job_title_offered: 'DevOps Engineer',
    salary_offered: 80000,
    salary_currency: 'GBP',
    salary_period: 'annual',
    bonus_amount: 3000,
    department: 'Infrastructure',
    work_location: 'Birmingham',
    work_model: 'on_site',
    start_date: '2026-06-01',
    sent_at: null,
    expires_at: null,
    created_at: '2026-04-14T08:00:00Z',
    responded_at: null,
    decline_reason: null,
    approver_profile: null,
    creator_profile: { full_name: 'James Harrington' },
  },
  {
    id: 'offer-005',
    status: 'declined',
    applicants: { id: 'app-005', first_name: 'Olivia', last_name: 'Patel' },
    jobs: { title: 'Data Analyst' },
    job_title_offered: 'Data Analyst',
    salary_offered: 55000,
    salary_currency: 'GBP',
    salary_period: 'annual',
    bonus_amount: null,
    department: 'Analytics',
    work_location: 'London',
    work_model: 'remote',
    start_date: '2026-05-01',
    sent_at: '2026-04-01T10:00:00Z',
    expires_at: '2026-04-11T10:00:00Z',
    created_at: '2026-03-29T10:00:00Z',
    responded_at: '2026-04-08T15:00:00Z',
    decline_reason: 'Accepted a competing offer with higher compensation.',
    approver_profile: null,
    creator_profile: { full_name: 'Sophie Wright' },
  },
];

export function OffersPage() {
  const [filters, setFilters] = useState<OfferFilters>({
    search: '',
    status: '',
    job: '',
    date: '',
  });
  const [open, setOpen] = useState(false);
  
  const loading = false;

  const filtered = DUMMY_OFFERS.filter((o) => {
    if (filters.search) {
      const name = `${o.applicants?.first_name ?? ''} ${o.applicants?.last_name ?? ''}`.toLowerCase();
      const title = (o.jobs?.title ?? o.job_title_offered).toLowerCase();
      if (!name.includes(filters.search.toLowerCase()) && !title.includes(filters.search.toLowerCase())) return false;
    }
    if (filters.status && o.status !== filters.status) return false;
    if (filters.job && o.jobs?.title.toLowerCase() !== filters.job.toLowerCase()) return false;
    return true;
  });

  function handleApprove(_id: string) {
    // TODO: wire up approve mutation
  }

  return (
    <div className="">
      <div
        className="flex items-start justify-between mb-6"
        style={{ animation: 'pipelineFadeUp 0.3s ease both' }}
      >
        <div>
          <h1 className="text-[22px] font-bold text-gray-900">Offers</h1>
          <p className="text-[14px] font-medium text-gray-500 mt-0.5">Manage all job offers</p>
        </div>
        <Button
          className="flex items-center gap-2 rounded-[12px] text-[13px] font-bold text-white transition-all active:scale-95 hover:opacity-90"
          onClick={() => setOpen(true)}
        >
          <FilePlus size={16} /> Create Offer
        </Button>
        {typeof window !== 'undefined' &&
          createPortal(<CreateOfferSheet open={open} onOpenChange={setOpen} />, document.body)}
      </div>
      <div className="mb-5" style={{ animation: 'pipelineFadeUp 0.3s ease 100ms both' }}>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <OfferCount offers={DUMMY_OFFERS as any} />
      </div>
      <div
        className="mb-5 rounded-[14px] p-3"
        style={{
          background: 'white',
          border: '1px solid #F1F5F9',
          animation: 'pipelineFadeUp 0.3s ease 150ms both',
        }}
      >
        <OfferFilterBar filters={filters} onChange={setFilters} />
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div
            className="w-8 h-8 rounded-full border-2"
            style={{
              borderColor: '#E5E7EB',
              borderTopColor: '#1D4ED8',
              animation: 'spin 0.7s linear infinite',
            }}
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
            style={{ background: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)' }}
          >
            <FileCheck size={28} style={{ color: '#1D4ED8' }} />
          </div>
          <div className="text-[17px] font-bold text-gray-700 mb-1">
            {filters.search || filters.status || filters.job
              ? 'No offers match your filters'
              : 'No offers yet'}
          </div>
          <div className="text-[13px] text-gray-400 mb-5">
            {filters.search || filters.status || filters.job
              ? 'Try adjusting your search or filters'
              : 'Create your first offer to get started'}
          </div>
          {!filters.search && !filters.status && !filters.job && (
            <Button
              className="px-5 py-2.5 rounded-[12px] text-[13px] font-bold text-white transition-all active:scale-95"
              style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
            >
              Create Offer
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((offer, i) => (
            <OfferCard key={offer.id} offer={offer} index={i} onApprove={handleApprove} />
          ))}
        </div>
      )}
    </div>
  );
}
