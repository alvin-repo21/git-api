'use client';

import {
  PenLine,
  ArrowUpCircle,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Edit2,
  Send,
  ThumbsUp,
  ThumbsDown,
  MinusCircle,
  Trash2,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { OfferActivityAction } from '@payezy/contracts';
import { useOfferActivity } from '../../../hooks/useOfferActivity';

interface ActionMeta {
  Icon: React.ElementType;
  color: string;
  bg: string;
  label: string;
}

const ACTION_META: Record<OfferActivityAction, ActionMeta> = {
  DRAFTED:           { Icon: PenLine,       color: '#6B7280', bg: '#F3F4F6', label: 'Offer drafted' },
  SUBMITTED:         { Icon: ArrowUpCircle, color: '#D97706', bg: '#FFFBEB', label: 'Submitted for approval' },
  APPROVED:          { Icon: CheckCircle2,  color: '#16A34A', bg: '#DCFCE7', label: 'Offer approved' },
  CHANGES_REQUESTED: { Icon: AlertCircle,   color: '#EA580C', bg: '#FFF7ED', label: 'Changes requested' },
  REJECTED:          { Icon: XCircle,       color: '#DC2626', bg: '#FEE2E2', label: 'Offer rejected' },
  EDITED:            { Icon: Edit2,         color: '#2563EB', bg: '#EFF6FF', label: 'Offer edited' },
  SENT:              { Icon: Send,          color: '#4F46E5', bg: '#EEF2FF', label: 'Offer sent to candidate' },
  RESENT:            { Icon: Send,          color: '#4F46E5', bg: '#EEF2FF', label: 'Offer resent' },
  ACCEPTED:          { Icon: ThumbsUp,      color: '#16A34A', bg: '#DCFCE7', label: 'Candidate accepted' },
  DECLINED:          { Icon: ThumbsDown,    color: '#DC2626', bg: '#FEE2E2', label: 'Candidate declined' },
  WITHDRAWN:         { Icon: MinusCircle,   color: '#6B7280', bg: '#F3F4F6', label: 'Offer withdrawn' },
  DELETED:           { Icon: Trash2,        color: '#6B7280', bg: '#F3F4F6', label: 'Offer deleted' },
};

export function OfferActivityLog({ offerId }: { offerId: string }) {
  const { data, isLoading } = useOfferActivity(offerId);

  if (isLoading) {
    return (
      <div className="rounded-2xl p-5 space-y-4" style={{ border: '1px solid #E5E7EB', background: '#fff' }}>
        <div className="h-4 w-28 bg-gray-100 rounded animate-pulse" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-100 animate-pulse shrink-0" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3.5 w-40 bg-gray-100 rounded animate-pulse" />
              <div className="h-3 w-24 bg-gray-100 rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const items = data?.data ?? [];

  if (items.length === 0) return null;

  return (
    <div className="rounded-2xl p-5" style={{ border: '1px solid #E5E7EB', background: '#fff' }}>
      <p className="text-[11px] font-bold tracking-wider uppercase text-gray-400 mb-4">
        Activity
      </p>
      <div className="relative">
        {/* vertical rule */}
        <div
          className="absolute left-4 top-4 bottom-0 w-px"
          style={{ background: '#E5E7EB' }}
        />
        <div className="space-y-4">
          {items.map((item) => {
            const meta = ACTION_META[item.action] ?? {
              Icon: AlertCircle,
              color: '#9CA3AF',
              bg: '#F3F4F6',
              label: item.action.replace(/_/g, ' ').toLowerCase(),
            };
            const { Icon, color, bg, label } = meta;
            return (
              <div key={item.id} className="flex items-start gap-3 relative">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10"
                  style={{ background: bg }}
                >
                  <Icon size={14} style={{ color }} />
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="text-[13px] font-semibold text-gray-800">{label}</p>
                  {item.notes && (
                    <p className="text-[12px] text-gray-500 mt-0.5 italic">&ldquo;{item.notes}&rdquo;</p>
                  )}
                  <p className="text-[11px] text-gray-400 mt-1">
                    {item.actorName ?? 'System'} ·{' '}
                    {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
