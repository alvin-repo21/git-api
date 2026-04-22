'use client';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ChevronRight, Edit2 } from 'lucide-react';
import { nameToColor } from '../applicants/applicantsDetails/applicantUtils';
import OfferStatusBadge from './OfferStatusBadge';
import { formatSalaryWithPeriod, formatOfferDate, daysUntil, relativeTime } from './offerUtils';

const WORK_MODEL_LABELS = { on_site: 'On-site', remote: 'Remote', hybrid: 'Hybrid' };

import type { OfferCardData } from '../../api/offers';

export default function OfferCard({ offer, index, onApprove }: { offer: OfferCardData; index: number; onApprove?: (offer: OfferCardData) => void }) {
  const router = useRouter();
  const applicant = offer.applicants;
  const job = offer.jobs;
  const fullName = applicant ? `${applicant.first_name} ${applicant.last_name}` : 'Unknown';
  const [g1 = '#818CF8', g2 = '#60A5FA'] = nameToColor(fullName) ?? [];
  const initials =
    `${applicant?.first_name?.[0] || ''}${applicant?.last_name?.[0] || ''}`.toUpperCase();

  const expiresInDays = offer.status === 'sent' ? daysUntil(offer.expires_at) : null;
  const expiringSoon = expiresInDays !== null && expiresInDays <= 3;
  const approver = offer.approver_profile;

  const salaryLine = formatSalaryWithPeriod(
    offer.salary_offered,
    offer.salary_currency,
    offer.salary_period ?? undefined,
  );
  const bonusLine = offer.bonus_amount
    ? ` + ${formatSalaryWithPeriod(offer.bonus_amount, offer.salary_currency)} bonus`
    : '';

  const detailParts = [
    offer.department,
    offer.work_location,
    offer.work_model ? WORK_MODEL_LABELS[offer.work_model as keyof typeof WORK_MODEL_LABELS] : null,
  ].filter(Boolean);

  function getContextLine() {
    switch (offer.status) {
      case 'accepted':
        return (
          <span className="text-[12px] text-green-600 font-medium">
            Accepted {relativeTime(offer.responded_at)}
          </span>
        );
      case 'sent':
        return (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[12px] text-gray-500">
              Response due by {formatOfferDate(offer.expires_at)}
            </span>
            {expiringSoon && (
              <span
                className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full"
                style={{ background: '#FFFBEB', color: '#B45309' }}
              >
                <AlertTriangle size={10} /> Expires in {expiresInDays}d
              </span>
            )}
          </div>
        );
      case 'pending_approval':
        return (
          <span className="text-[12px] text-amber-600 font-medium">
            Awaiting approval from {approver?.full_name || 'approver'}
          </span>
        );
      case 'declined':
        return offer.decline_reason ? (
          <span className="text-[12px] text-red-500 font-medium">
            Reason: {offer.decline_reason.slice(0, 60)}
            {offer.decline_reason.length > 60 ? '…' : ''}
          </span>
        ) : null;
      case 'draft':
        return (
          <span className="text-[12px] text-gray-400">
            Created by {offer.creator_profile?.full_name || 'team member'}
          </span>
        );
      default:
        return null;
    }
  }

  return (
    <div
      className="group rounded-modal overflow-hidden cursor-pointer transition-all duration-150"
      style={{
        background: 'white',
        border: '1px solid #F1F5F9',
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
        animation: `pipelineFadeUp 0.35s ease ${index * 60}ms both`,
      }}
      onClick={() => router.push(`/offers/${offer.id}`)}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)';
        e.currentTarget.style.border = '1px solid #BFDBFE';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.04)';
        e.currentTarget.style.border = '1px solid #F1F5F9';
      }}
    >
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center text-white text-[13px] font-black shrink-0"
            style={{ background: `linear-gradient(135deg,${g1},${g2})` }}
          >
            {initials}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-0.5">
              <button
                className="text-[14px] font-bold text-gray-900 hover:text-blue-700 transition-colors text-left truncate"
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/applicants/${applicant?.id}`);
                }}
              >
                {fullName}
              </button>
              <span className="text-[14px] font-semibold text-blue-700 whitespace-nowrap shrink-0">
                {job?.title || offer.job_title_offered}
              </span>
            </div>

            <div className="text-[12px] text-gray-400 font-medium mb-1.5">
              {detailParts.join(' · ')}
            </div>

            <div className="text-[13px] font-semibold text-gray-800 mb-0.5">
              Offered: {salaryLine}
              {bonusLine}
            </div>

            <div className="text-[12px] text-gray-400">
              {offer.start_date && `Start: ${formatOfferDate(offer.start_date)}`}
              {offer.sent_at && ` · Sent ${relativeTime(offer.sent_at)}`}
              {!offer.sent_at && offer.created_at && ` · Created ${relativeTime(offer.created_at)}`}
            </div>
          </div>
        </div>

        <div
          className="flex items-center justify-between mt-4 pt-3.5"
          style={{ borderTop: '1px solid #F9FAFB' }}
        >
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <OfferStatusBadge status={offer.status} />
            <div className="min-w-0">{getContextLine()}</div>
          </div>

          <div className="flex items-center gap-2 shrink-0 ml-2">
            {offer.status === 'pending_approval' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onApprove && onApprove(offer);
                }}
                className="px-3 py-1.5 rounded-[8px] text-[12px] font-bold text-white transition-all active:scale-95"
                style={{ background: 'linear-gradient(135deg,#22C55E,#16A34A)' }}
              >
                Approve
              </button>
            )}
            {offer.status === 'draft' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/offers/${offer.id}`);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-bold transition-colors hover:bg-gray-100"
                style={{ color: '#374151', border: '1.5px solid #E5E7EB' }}
              >
                <Edit2 size={11} /> Edit
              </button>
            )}
            <button
              className="flex items-center gap-1 px-3 py-1.5 rounded-[8px] text-[12px] font-bold transition-all hover:bg-blue-50 active:scale-95"
              style={{ color: '#1D4ED8', border: '1.5px solid #BFDBFE' }}
              onClick={(e) => {
                e.stopPropagation();
                  router.push(`/offers/${offer.id}`);
              }}
            >
              View Offer <ChevronRight size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
