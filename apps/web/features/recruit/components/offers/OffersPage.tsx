'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs';
import { Button } from '@payezy/ui';
import { FileCheck, FilePlus } from 'lucide-react';
import OfferCard from './OfferCard';
import OfferCount from './OfferCount';
import OfferFilterBar from './OfferFilterBar';
import CreateOfferSheet from './CreateOfferSheet';
import { useOffers } from '../../hooks/useOffers';
import { useOfferStats } from '../../hooks/useOfferStats';
import { useJobs } from '../../hooks/useJobs';
import { useApproveOffer } from '../../hooks/useApproveOffer';
import { useAbility } from '../../hooks/useAbility';
import PaginatedFooter from '../shared/PaginatedFooter';
import { RequireAbility } from '../shared/RequireAbility';
import type { OfferSummaryResponse } from '../../api/offers';

const PAGE_SIZE = 10;
const OFFERS_FETCH_LIMIT = 100;

export function OffersPage() {
  // PE-395: block the whole module for roles that can't view offers.
  return (
    <RequireAbility action="read" subject="Offer" redirectTo="/recruit/dashboard">
      <OffersPageContent />
    </RequireAbility>
  );
}

function OffersPageContent() {
  const [open, setOpen] = useState(false);
  // PE-395: only show Create Offer affordances when the role can create offers.
  const canCreateOffer = useAbility().can('create', 'Offer');

  const [search, setSearch] = useQueryState('search', parseAsString.withDefault(''));
  const [status, setStatus] = useQueryState('status', parseAsString.withDefault(''));
  const [job, setJob] = useQueryState('job', parseAsString.withDefault(''));
  const [date, setDate] = useQueryState('date', parseAsString.withDefault(''));
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1));

  const filters = { search, status, job, date };

  function setFilters(f: typeof filters) {
    void setSearch(f.search);
    void setStatus(f.status);
    void setJob(f.job);
    void setDate(f.date);
    void setPage(1);
  }

  const { data, isLoading: loading } = useOffers({
    ...(status && { status }),
    ...(search && { search }),
    limit: OFFERS_FETCH_LIMIT,
  });
  const offers = data?.data ?? [];
  const { data: offerStats } = useOfferStats();
  const { data: jobsData } = useJobs({ limit: 100 });
  const jobOptions = (jobsData?.data ?? []).map((j) => ({ id: j.id, title: j.title }));

  const filtered = offers.filter((o) => {
    if (job && o.jobPostingId !== job) return false;
    if (date) {
      const created = new Date(o.createdAt).getTime();
      const now = Date.now();
      if (date === 'week' && now - created > 7 * 86_400_000) return false;
      if (date === 'month' && now - created > 30 * 86_400_000) return false;
      if (date === 'last_month') {
        const start = new Date();
        start.setMonth(start.getMonth() - 1, 1);
        start.setHours(0, 0, 0, 0);
        const end = new Date();
        end.setDate(1);
        end.setHours(0, 0, 0, 0);
        if (created < start.getTime() || created >= end.getTime()) return false;
      }
    }
    return true;
  });

  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    if (safePage !== page) void setPage(safePage);
  }, [safePage, page, setPage]);

  const { mutate: approveOffer } = useApproveOffer();

  function handleApprove(offer: OfferSummaryResponse) {
    approveOffer(offer.id);
  }

  return (
    <div className="">
      <div
        className="flex items-center justify-between mb-6"
        style={{ animation: 'pipelineFadeUp 0.3s ease both' }}
      >
        <div>
          <h1 className="text-[24px] font-black text-gray-900 leading-tight">Offers</h1>
          <p className="text-[14px] text-gray-500 mt-0.5">Manage all job offers</p>
        </div>
        {canCreateOffer && (
          <Button
            className="flex items-center gap-2 rounded-full text-[13px] font-bold text-white transition-all active:scale-95 hover:opacity-90"
            onClick={() => setOpen(true)}
          >
            <FilePlus size={16} /> Create Offer
          </Button>
        )}
        {canCreateOffer &&
          typeof window !== 'undefined' &&
          createPortal(<CreateOfferSheet open={open} onOpenChange={setOpen} />, document.body)}
      </div>
      <div className="mb-5" style={{ animation: 'pipelineFadeUp 0.3s ease 100ms both' }}>
        {offerStats && <OfferCount stats={offerStats} />}
      </div>
      <div className="rounded-modal overflow-hidden bg-white border border-slate-100 animate-pipelineFadeUp">
        <OfferFilterBar filters={filters} onChange={setFilters} jobs={jobOptions} total={totalFiltered} />

        {offers.length >= OFFERS_FETCH_LIMIT && (
          <div className="mx-6 mt-4 px-4 py-2.5 rounded-lg text-[12px] text-amber-700 bg-amber-50 border border-amber-200">
            Showing the {OFFERS_FETCH_LIMIT} most recent offers — use search or filters to find
            older records.
          </div>
        )}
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
              {search || status || job ? 'No offers match your filters' : 'No offers yet'}
            </div>
            <div className="text-[13px] text-gray-400 mb-5">
              {search || status || job
                ? 'Try adjusting your search or filters'
                : 'Create your first offer to get started'}
            </div>
            {!search && !status && !job && canCreateOffer && (
              <Button
                className="px-5 py-2.5 rounded-[12px] text-[13px] font-bold text-white transition-all active:scale-95"
                style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
                onClick={() => setOpen(true)}
              >
                Create Offer
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full table-fixed">
                <colgroup>
                  <col style={{ width: '20%' }} />
                  <col style={{ width: '16%' }} />
                  <col style={{ width: '22%' }} />
                  <col style={{ width: '12%' }} />
                  <col style={{ width: '17%' }} />
                  <col style={{ width: '13%' }} />
                </colgroup>
                <tbody>
                  {paginated.map((offer, i) => (
                    <OfferCard key={offer.id} offer={offer} index={i} onApprove={handleApprove} />
                  ))}
                </tbody>
              </table>
            </div>
            <PaginatedFooter
              page={safePage}
              pageSize={PAGE_SIZE}
              total={totalFiltered}
              totalPages={totalPages}
              onPageChange={(p) => void setPage(p)}
              itemLabel="offers"
              style={{ borderTop: '1px solid #F3F4F6' }}
            />
          </>
        )}
      </div>
    </div>
  );
}
