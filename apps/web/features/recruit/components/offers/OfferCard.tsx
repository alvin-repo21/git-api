'use client';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ChevronRight, Edit2 } from 'lucide-react';
import { nameToColor } from '../applicants/applicantsDetails/applicantUtils';
import OfferStatusBadge from './OfferStatusBadge';
import { formatSalaryWithPeriod, formatOfferDate, relativeTime } from './offerUtils';
import { useDateTimeFormat } from '@/features/recruit/hooks/useDateTimeFormat';
import type { OfferSummaryResponse } from '../../api/offers';

const WORK_MODEL_LABELS: Record<string, string> = {
  ON_SITE: 'On-site',
  REMOTE: 'Remote',
  HYBRID: 'Hybrid',
};

export default function OfferCard({
  offer,
  index,
  onApprove,
}: {
  offer: OfferSummaryResponse;
  index: number;
  onApprove?: (offer: OfferSummaryResponse) => void;
}) {
  const router = useRouter();
  const { formatDate } = useDateTimeFormat();
  const fullName = offer.candidateName || 'Unknown';
  const [g1 = '#818CF8', g2 = '#60A5FA'] = nameToColor(fullName) ?? [];

  const nameParts = fullName.trim().split(/\s+/);
  const firstInitial = nameParts[0]?.[0] ?? '';
  const lastInitial = nameParts.length > 1 ? (nameParts[nameParts.length - 1]?.[0] ?? '') : '';
  const initials = (firstInitial + lastInitial).toUpperCase();

  const expiresInDays = offer.status === 'SENT' ? offer.daysUntilExpiry : null;
  const expiringSoon = offer.isExpiringSoon;

  const salaryLine = formatSalaryWithPeriod(
    offer.salary,
    offer.currency,
    offer.salaryPeriod?.toLowerCase() ?? undefined,
  );
  const bonusLine = offer.bonusAmount
    ? ` + ${formatSalaryWithPeriod(offer.bonusAmount, offer.currency)} bonus`
    : '';

  const detailParts = [
    offer.location,
    offer.workModel ? WORK_MODEL_LABELS[offer.workModel] : null,
  ].filter(Boolean);

  function getContextLine() {
    switch (offer.status) {
      case 'ACCEPTED':
        return (
          <span className="text-[12px] text-green-600 font-medium">
            Accepted {relativeTime(offer.respondedAt)}
          </span>
        );
      case 'SENT':
        return (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[12px] text-gray-500">
              Response due by {formatOfferDate(offer.expiresAt)}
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
      case 'PENDING_APPROVAL':
        return <span className="text-[12px] text-amber-600 font-medium">Awaiting approval</span>;
      case 'DRAFT':
        return (
          <span className="text-[12px] text-gray-400">
            Created by {offer.createdByName || 'team member'}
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
      onClick={() => router.push(`/recruit/offers/${offer.id}`)}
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
                  router.push(`/applicants/${offer.applicationId}`);
                }}
              >
                {fullName}
              </button>
              <span className="text-[14px] font-semibold text-blue-700 whitespace-nowrap shrink-0">
                {offer.jobTitle}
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
              {offer.startDate && `Start: ${formatOfferDate(offer.startDate, formatDate)}`}
              {offer.sentAt && ` · Sent ${relativeTime(offer.sentAt)}`}
              {!offer.sentAt && offer.createdAt && ` · Created ${relativeTime(offer.createdAt)}`}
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
            {offer.status === 'PENDING_APPROVAL' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onApprove?.(offer);
                }}
                className="px-3 py-1.5 rounded-[8px] text-[12px] font-bold text-white transition-all active:scale-95"
                style={{ background: 'linear-gradient(135deg,#22C55E,#16A34A)' }}
              >
                Approve
              </button>
            )}
            {offer.status === 'DRAFT' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/recruit/offers/${offer.id}`);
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
                router.push(`/recruit/offers/${offer.id}`);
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
