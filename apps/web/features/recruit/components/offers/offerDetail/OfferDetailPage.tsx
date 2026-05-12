'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Check, Download, ChevronDown, Pencil, MinusCircle, Copy, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@payezy/ui';
import type { OfferLetterResponse } from '@payezy/contracts';
import { nameToColor } from '../../applicants/applicantsDetails/applicantUtils';
import OfferStatusBadge from '../OfferStatusBadge';
import { relativeTime } from '../offerUtils';
import { OfferDetailBody } from './OfferDetailBody';
import { OfferActionSidebar } from './OfferActionSidebar';
import { OfferActivityLog } from './OfferActivityLog';
import { SendOfferModal } from './SendOfferModal';
import CreateOfferSheet from '../CreateOfferSheet';
import { useOffer } from '../../../hooks/useOffer';
import { useApplicantDetail } from '../../../hooks/useApplicantDetail';
import { useJob } from '../../../hooks/useJob';
import { useOfferMutations } from '../../../hooks/useOfferMutations';

const BASE_STEPS = [
  { id: 'draft', label: 'Draft' },
  { id: 'pending_approval', label: 'Pending Approval' },
  { id: 'approved', label: 'Approved' },
  { id: 'sent', label: 'Sent' },
  { id: 'response', label: 'Response' },
];

function getStepperCurrentIdx(offer: OfferLetterResponse): number {
  switch (offer.status) {
    case 'DRAFT': return 0;
    case 'PENDING_APPROVAL': return 1;
    case 'APPROVED': return 2;
    case 'SENT':
    case 'EXPIRED':
    case 'WITHDRAWN': return 3;
    case 'ACCEPTED': return BASE_STEPS.length; // all complete
    case 'DECLINED': return offer.respondedAt ? 4 : 1;
    default: return 0;
  }
}

export function OfferDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [sendOpen, setSendOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: offer, isLoading, isError, refetch } = useOffer(id);
  const { data: applicant } = useApplicantDetail(offer?.applicationId ?? null);
  const { data: job } = useJob(applicant?.application.jobPostingId ?? '');
  const mutations = useOfferMutations(id, offer?.applicationId);

  if (isLoading) return <OfferDetailSkeleton />;

  if (isError || !offer) {
    return (
      <div
        className="rounded-2xl p-8 text-center"
        style={{ border: '1px solid #FEE2E2', background: '#FFF5F5' }}
      >
        <p className="text-[13px] text-red-600 font-medium mb-3">Failed to load offer.</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="text-[12px] text-red-500 underline"
        >
          Try again
        </button>
      </div>
    );
  }

  const candidateName = applicant
    ? `${applicant.candidate.firstName} ${applicant.candidate.lastName}`
    : '—';
  const nameParts = candidateName.trim().split(/\s+/);
  const initials = (
    (nameParts[0]?.[0] ?? '') +
    (nameParts.length > 1 ? (nameParts[nameParts.length - 1]?.[0] ?? '') : '')
  ).toUpperCase();
  const [g1 = '#34D399', g2 = '#10B981'] = nameToColor(candidateName) ?? [];

  const currentIdx = getStepperCurrentIdx(offer);
  const step5Label =
    offer.status === 'ACCEPTED' ? 'Accepted'
    : offer.status === 'DECLINED' ? 'Declined'
    : 'Response';
  const steps = BASE_STEPS.map((s, i) => (i === 4 ? { ...s, label: step5Label } : s));

  return (
    <>
    <div style={{ animation: 'pipelineFadeUp 0.3s ease both' }}>
      <Link
        href="/recruit/offers"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-gray-500 hover:text-gray-800 transition-colors mb-5"
      >
        <ArrowLeft size={14} />
        Back to Offers
      </Link>

      {/* Main card */}
      <div className="rounded-2xl bg-white" style={{ border: '1px solid #E5E7EB' }}>
        {/* Header */}
        <div className="flex items-start justify-between p-6">
          <div className="flex items-center gap-4">
            <div
              className="w-13 h-13 rounded-full flex items-center justify-center text-white text-[15px] font-black shrink-0"
              style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}
            >
              {initials}
            </div>
            <div>
              <h1 className="text-[22px] font-bold text-gray-900 leading-tight">
                Offer for {candidateName}
              </h1>
              <p className="text-[14px] text-gray-500 mt-0.5">
                {offer.jobTitleOffered}
                {job?.department ? ` · ${job.department}` : ''}
              </p>
              <p className="text-[12px] text-gray-400 mt-0.5">
                Created {relativeTime(offer.createdAt)}
              </p>
            </div>
          </div>
          <OfferStatusBadge status={offer.status} />
        </div>

        {/* Stepper */}
        <div className="px-6 pb-6">
          <div className="flex items-center mt-6">
            {steps.map((step, i) => {
              const isCompleted = i < currentIdx;
              const isCurrent = i === currentIdx;
              const isFuture = i > currentIdx;
              const isLast = i === steps.length - 1;
              const circleBg = isCompleted ? '#22C55E' : isCurrent ? '#4F46E5' : '#E5E7EB';
              const labelColor = isCompleted ? '#16A34A' : isCurrent ? '#4F46E5' : '#9CA3AF';
              const lineColor = isCompleted ? '#22C55E' : '#E5E7EB';

              return (
                <div
                  key={step.id}
                  className="flex items-center"
                  style={{ flex: isLast ? '0 0 auto' : 1 }}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: circleBg }}
                    >
                      {isCompleted ? (
                        <Check size={16} color="white" strokeWidth={3} />
                      ) : (
                        <span
                          className="text-[14px]"
                          style={{ color: isFuture ? '#9CA3AF' : 'white', fontWeight: 700 }}
                        >
                          {i + 1}
                        </span>
                      )}
                    </div>
                    <span
                      className="text-[12px] whitespace-nowrap"
                      style={{ color: labelColor, fontWeight: isFuture ? '500' : '700' }}
                    >
                      {step.label}
                    </span>
                  </div>
                  {!isLast && (
                    <div
                      className="h-0.5 flex-1 mx-2 mb-5"
                      style={{ background: lineColor }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Action bar */}
        <div
          className="flex items-center justify-end gap-3 px-6 py-4"
          style={{ borderTop: '1px solid #F3F4F6' }}
        >
          <button
            type="button"
            onClick={() => mutations.downloadDoc.mutate()}
            disabled={mutations.downloadDoc.isPending}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold text-gray-700 transition-all hover:bg-gray-50 disabled:opacity-50"
            style={{ border: '1.5px solid #E5E7EB' }}
          >
            <Download size={14} />
            Download Offer Letter
          </button>
          <DropdownMenu onOpenChange={(open) => { if (!open) { setConfirmWithdraw(false); setConfirmDelete(false); } }}>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold text-gray-700 transition-all hover:bg-gray-50"
                style={{ border: '1.5px solid #E5E7EB' }}
              >
                More Actions
                <ChevronDown size={14} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem
                className="gap-2 text-[13px] cursor-pointer"
                onClick={() => setEditOpen(true)}
                disabled={!['DRAFT', 'APPROVED'].includes(offer.status)}
              >
                <Pencil size={13} className="text-gray-400" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2 text-[13px] cursor-pointer" disabled>
                <Copy size={13} className="text-gray-400" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />

              {/* Withdraw with inline confirm */}
              {!confirmWithdraw ? (
                <DropdownMenuItem
                  className="gap-2 text-[13px] cursor-pointer text-amber-600 focus:text-amber-700 focus:bg-amber-50"
                  onClick={(e) => { e.preventDefault(); setConfirmWithdraw(true); }}
                  disabled={!['SENT', 'APPROVED'].includes(offer.status)}
                >
                  <MinusCircle size={13} />
                  Withdraw
                </DropdownMenuItem>
              ) : (
                <div className="px-3 py-2 space-y-1.5">
                  <p className="text-[11px] font-semibold text-amber-700">Withdraw this offer?</p>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => { mutations.withdraw.mutate(); setConfirmWithdraw(false); }}
                      disabled={mutations.withdraw.isPending}
                      className="flex-1 text-[11px] font-bold text-white rounded-lg py-1 disabled:opacity-60"
                      style={{ background: '#D97706' }}
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmWithdraw(false)}
                      className="flex-1 text-[11px] font-medium text-gray-600 rounded-lg py-1 border border-gray-200 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Delete with inline confirm */}
              {!confirmDelete ? (
                <DropdownMenuItem
                  className="gap-2 text-[13px] cursor-pointer text-red-600 focus:text-red-700 focus:bg-red-50"
                  onClick={(e) => { e.preventDefault(); setConfirmDelete(true); }}
                  disabled={offer.status !== 'DRAFT'}
                >
                  <Trash2 size={13} />
                  Delete
                </DropdownMenuItem>
              ) : (
                <div className="px-3 py-2 space-y-1.5">
                  <p className="text-[11px] font-semibold text-red-700">Delete this draft?</p>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => { mutations.remove.mutate(); setConfirmDelete(false); }}
                      disabled={mutations.remove.isPending}
                      className="flex-1 text-[11px] font-bold text-white rounded-lg py-1 disabled:opacity-60"
                      style={{ background: '#EF4444' }}
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="flex-1 text-[11px] font-medium text-gray-600 rounded-lg py-1 border border-gray-200 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Body */}
      <div className="mt-5 grid grid-cols-[1fr_300px] gap-5 items-start">
        <div className="space-y-5">
          <OfferDetailBody offer={offer} applicant={applicant} job={job} />
          <OfferActivityLog offerId={id} />
        </div>
        <OfferActionSidebar
          offer={offer}
          applicant={applicant}
          mutations={mutations}
          onSend={() => setSendOpen(true)}
          onEdit={() => setEditOpen(true)}
        />
      </div>

    </div>
    <SendOfferModal
      open={sendOpen}
      onClose={() => setSendOpen(false)}
      offer={offer}
      applicant={applicant}
      mutations={mutations}
    />
    <CreateOfferSheet
      open={editOpen}
      onOpenChange={setEditOpen}
      mode="edit"
      offer={offer}
      onSave={async (body) => { await mutations.update.mutateAsync(body); }}
      onUpdate={() => setEditOpen(false)}
    />
    </>
  );
}

function OfferDetailSkeleton() {
  return (
    <div style={{ animation: 'pipelineFadeUp 0.3s ease both' }}>
      <div className="h-5 w-28 bg-gray-100 rounded animate-pulse mb-5" />
      <div className="rounded-2xl bg-white p-6" style={{ border: '1px solid #E5E7EB' }}>
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-13 h-13 rounded-full bg-gray-100 animate-pulse" />
            <div className="space-y-2">
              <div className="h-6 w-64 bg-gray-100 rounded animate-pulse" />
              <div className="h-4 w-40 bg-gray-100 rounded animate-pulse" />
            </div>
          </div>
          <div className="h-6 w-20 bg-gray-100 rounded-full animate-pulse" />
        </div>
        <div className="flex items-center gap-2 mt-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center flex-1 last:flex-none">
              <div className="w-10 h-10 rounded-full bg-gray-100 animate-pulse" />
              {i < 4 && <div className="h-0.5 flex-1 mx-2 bg-gray-100 animate-pulse" />}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-5 grid grid-cols-[1fr_300px] gap-5">
        <div className="space-y-4">
          <div className="h-64 rounded-2xl bg-gray-100 animate-pulse" />
          <div className="h-40 rounded-2xl bg-gray-100 animate-pulse" />
        </div>
        <div className="h-48 rounded-2xl bg-gray-100 animate-pulse" />
      </div>
    </div>
  );
}
