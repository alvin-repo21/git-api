'use client';

import { useState } from 'react';
import { Button } from '@payezy/ui';
import { FileCheck, FilePlus } from 'lucide-react';
import OfferCard from './OfferCard';
import OfferCount from './OfferCount';
import OfferFilterBar from './OfferFilterBar';
import { useOffers } from '../../hooks/useOffers';
import { useOfferStats } from '../../hooks/useOfferStats';

interface OfferFilters {
  search: string;
  status: string;
  job: string;
  date: string;
}

export function OffersPage() {
  const [filters, setFilters] = useState<OfferFilters>({
    search: '',
    status: '',
    job: '',
    date: '',
  });

  const { data, isLoading: loading } = useOffers();
  const offers = data?.data ?? [];
  const { data: offerStats } = useOfferStats();

  const uniqueJobs = Array.from(
    new Map(
      offers
        .filter((o) => o.jobs?.title)
        .map((o) => [o.jobs!.title, { id: o.jobs!.title, title: o.jobs!.title }]),
    ).values(),
  );

  const filtered = offers.filter((o) => {
    if (filters.search) {
      const name =
        `${o.applicants?.first_name ?? ''} ${o.applicants?.last_name ?? ''}`.toLowerCase();
      const title = (o.jobs?.title ?? o.job_title_offered).toLowerCase();
      if (
        !name.includes(filters.search.toLowerCase()) &&
        !title.includes(filters.search.toLowerCase())
      )
        return false;
    }
    if (filters.status && o.status !== filters.status) return false;
    if (filters.job && o.jobs?.title.toLowerCase() !== filters.job.toLowerCase()) return false;
    return true;
  });

  function handleApprove(_offer: unknown) {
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
        <Button className="flex items-center gap-2 rounded-[12px] text-[13px] font-bold text-white transition-all active:scale-95 hover:opacity-90">
          <FilePlus size={16} /> Create Offer
        </Button>
      </div>
      <div className="mb-5" style={{ animation: 'pipelineFadeUp 0.3s ease 100ms both' }}>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {offerStats && <OfferCount stats={offerStats} />}
      </div>
      <div
        className="mb-5 rounded-[14px] p-3"
        style={{
          background: 'white',
          border: '1px solid #F1F5F9',
          animation: 'pipelineFadeUp 0.3s ease 150ms both',
        }}
      >
        <OfferFilterBar filters={filters} onChange={setFilters} jobs={uniqueJobs} />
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
