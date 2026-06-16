'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ChevronRight, Edit2 } from 'lucide-react';
import { nameToColor } from '../applicants/applicantsDetails/applicantUtils';
import OfferStatusBadge from './OfferStatusBadge';
import { formatSalaryWithPeriod, formatOfferDate, relativeTime } from './offerUtils';
import { useDateTimeFormat } from '@/features/recruit/hooks/useDateTimeFormat';
import { useAbility } from '../../hooks/useAbility';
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
  // PE-395: gate per-offer actions on the role's effective offer permissions.
  const ability = useAbility();
  const canApprove = ability.can('approve', 'Offer');
  const canEditOffer = ability.can('update', 'Offer');
  const [hovered, setHovered] = useState(false);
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
    <tr
      className="border-t border-gray-100 cursor-pointer"
      onClick={() => router.push(`/recruit/offers/${offer.id}`)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? '#FAFAFA' : 'white',
        borderLeft: hovered ? '3px solid #BFDBFE' : '3px solid transparent',
        boxShadow: hovered ? '0 4px 20px rgba(0,0,0,0.08)' : 'none',
      }}
    >
      <td className="py-3 pl-4 pr-3">
        <div
          className="flex items-center gap-4 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            router.push(`/recruit/applicants/${offer.applicationId}`);
          }}
        >
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-white text-[12px] font-black shrink-0"
            style={{ background: `linear-gradient(135deg,${g1},${g2})` }}
          >
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-bold text-gray-900 hover:text-blue-700 transition-colors text-left truncate block w-full">
              {fullName}
            </p>
            <div className="text-[13px] text-foreground-muted mt-0.5 truncate">
              {detailParts.join(' · ')}
            </div>
          </div>
        </div>
      </td>
      <td className="p-3">
        <p className="text-[14px] font-medium text-blue-700 truncate block">{offer.jobTitle}</p>
        <p className="text-[13px] text-foreground-muted mt-0.5 truncate">
          {offer.sentAt && ` Sent ${relativeTime(offer.sentAt)}`}
          {!offer.sentAt && offer.createdAt && ` Created ${relativeTime(offer.createdAt)}`}
        </p>
      </td>
      <td className="p-3">
        <p className="text-[14px] font-medium text-gray-700 leading-tight truncate">
          Offered: {salaryLine}
          {bonusLine}
        </p>
        <p className="text-[13px] text-foreground-muted mt-0.5 truncate">
          {offer.startDate && `Start: ${formatOfferDate(offer.startDate, formatDate)}`}
        </p>
      </td>
      <td className="p-3">
        <OfferStatusBadge status={offer.status} />
      </td>
      <td className="p-3">
        <div className="min-w-0">{getContextLine()}</div>
      </td>
      <td className="p-3">
        <div className="flex items-center gap-2 justify-end">
          {offer.status === 'PENDING_APPROVAL' && canApprove && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onApprove?.(offer);
              }}
              className="px-3 py-1.5 rounded-[8px] text-[12px] font-bold text-white transition-all active:scale-95 shrink-0"
              style={{ background: 'linear-gradient(135deg,#22C55E,#16A34A)' }}
            >
              Approve
            </button>
          )}
          {offer.status === 'DRAFT' && canEditOffer && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/recruit/offers/${offer.id}`);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-bold transition-colors hover:bg-gray-100 shrink-0"
              style={{ color: '#374151', border: '1.5px solid #E5E7EB' }}
            >
              <Edit2 size={11} /> Edit
            </button>
          )}
          <button
            className="flex items-center gap-1 px-3 py-1.5 rounded-[8px] text-[12px] font-bold transition-all hover:bg-blue-50 active:scale-95 shrink-0"
            style={{ color: '#1D4ED8', border: '1.5px solid #BFDBFE' }}
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/recruit/offers/${offer.id}`);
            }}
          >
            View <ChevronRight size={12} />
          </button>
        </div>
      </td>
    </tr>
  );
}
