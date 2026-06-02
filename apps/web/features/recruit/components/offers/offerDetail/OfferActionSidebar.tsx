'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Download,
  User,
  Mail,
  Phone,
  Clock,
  ChevronRight,
  XCircle,
  AlertTriangle,
  Pencil,
  CalendarCheck,
} from 'lucide-react';
import { differenceInDays, format } from 'date-fns';
import { Card, CardContent, Button, DatePicker } from '@payezy/ui';
import type { OfferLetterResponse } from '@payezy/contracts';
import type { ApplicantDetailResponse } from '../../../api/applicants';
import type { useOfferMutations } from '../../../hooks/useOfferMutations';
import { useConfirmStartDate } from '../../../hooks/useConfirmStartDate';
import { nameToColor } from '../../applicants/applicantsDetails/applicantUtils';
import { formatOfferDate } from '../offerUtils';

type Mutations = ReturnType<typeof useOfferMutations>;

interface Props {
  offer: OfferLetterResponse;
  applicant: ApplicantDetailResponse | undefined;
  mutations: Mutations;
  onSend: () => void;
  onEdit: () => void;
}

export function OfferActionSidebar({ offer, applicant, mutations, onSend, onEdit }: Props) {
  return (
    <div className="space-y-4">
      <StatusPanel offer={offer} mutations={mutations} onSend={onSend} onEdit={onEdit} />
      <CandidateCard applicant={applicant} />
    </div>
  );
}

// ── Status-specific panels ────────────────────────────────────────────────────

function StatusPanel({ offer, mutations, onSend, onEdit }: Omit<Props, 'applicant'>) {
  switch (offer.status) {
    case 'DRAFT':
      return <DraftPanel offer={offer} mutations={mutations} onEdit={onEdit} />;
    case 'PENDING_APPROVAL':
      return <PendingApprovalPanel offer={offer} mutations={mutations} />;
    case 'APPROVED':
      return <ApprovedPanel offer={offer} mutations={mutations} onSend={onSend} onEdit={onEdit} />;
    case 'SENT':
    case 'EXPIRED':
      return <SentPanel offer={offer} mutations={mutations} />;
    case 'ACCEPTED':
      return <AcceptedPanel offer={offer} mutations={mutations} />;
    case 'DECLINED':
      return <DeclinedPanel offer={offer} />;
    case 'WITHDRAWN':
      return <WithdrawnPanel offer={offer} />;
    default:
      return null;
  }
}

// ── DRAFT ─────────────────────────────────────────────────────────────────────

function DraftPanel({
  mutations,
  onEdit,
}: {
  offer: OfferLetterResponse;
  mutations: Mutations;
  onEdit: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <Card className="gap-0 py-0 shadow-none" style={{ border: '1px solid #E5E7EB' }}>
      <CardContent className="p-5 space-y-3">
        <p className="text-[11px] font-bold tracking-wider uppercase text-gray-400">Draft Offer</p>
        <p className="text-[13px] text-gray-500">
          Submit this offer for approval before sending to the candidate.
        </p>
        <Button
          className="w-full flex items-center justify-center gap-2 rounded-xl text-[13px] font-bold text-white"
          style={{ background: 'linear-gradient(135deg, #4F46E5, #6366F1)' }}
          onClick={() => mutations.submit.mutate()}
          disabled={mutations.submit.isPending}
        >
          Submit for Approval
        </Button>
        <Button
          variant="outline"
          className="w-full rounded-xl text-[13px] font-semibold text-gray-700"
          onClick={onEdit}
        >
          Edit Offer
        </Button>
        {!confirmDelete ? (
          <button
            type="button"
            className="w-full text-[13px] font-medium text-red-500 hover:text-red-700 py-1"
            onClick={() => setConfirmDelete(true)}
          >
            Delete Draft
          </button>
        ) : (
          <div
            className="rounded-xl p-3 space-y-2"
            style={{ background: '#FEF2F2', border: '1px solid #FCA5A5' }}
          >
            <p className="text-[12px] font-semibold text-red-700">Delete this draft?</p>
            <p className="text-[12px] text-red-600">This cannot be undone.</p>
            <div className="flex gap-2">
              <Button
                className="flex-1 rounded-lg text-[12px] font-bold text-white"
                style={{ background: '#EF4444' }}
                onClick={() => mutations.remove.mutate()}
                disabled={mutations.remove.isPending}
              >
                Delete
              </Button>
              <Button
                variant="outline"
                className="flex-1 rounded-lg text-[12px]"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ── PENDING APPROVAL ──────────────────────────────────────────────────────────

function PendingApprovalPanel({ mutations }: { offer: OfferLetterResponse; mutations: Mutations }) {
  const [showApprove, setShowApprove] = useState(false);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [showChanges, setShowChanges] = useState(false);
  const [changesNotes, setChangesNotes] = useState('');
  const [showReject, setShowReject] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  return (
    <Card className="gap-0 py-0 shadow-none" style={{ border: '1px solid #E5E7EB' }}>
      <CardContent className="p-5 space-y-3">
        <p className="text-[11px] font-bold tracking-wider uppercase text-gray-400">
          Pending Approval
        </p>

        {!showApprove ? (
          <Button
            className="w-full flex items-center justify-center gap-2 rounded-xl text-[13px] font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #22C55E, #16A34A)' }}
            onClick={() => setShowApprove(true)}
          >
            <CheckCircle2 size={14} />
            Approve Offer
          </Button>
        ) : (
          <div className="space-y-2">
            <textarea
              className="w-full rounded-xl border border-green-200 text-[13px] p-3 resize-none placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-200"
              rows={3}
              placeholder="Approval notes (optional)..."
              value={approvalNotes}
              onChange={(e) => setApprovalNotes(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                className="flex-1 rounded-lg text-[12px] font-bold text-white"
                style={{ background: '#16A34A' }}
                onClick={() =>
                  mutations.approve.mutate({ approvalNotes: approvalNotes || undefined })
                }
                disabled={mutations.approve.isPending}
              >
                Confirm Approval
              </Button>
              <Button
                variant="outline"
                className="flex-1 rounded-lg text-[12px]"
                onClick={() => {
                  setShowApprove(false);
                  setApprovalNotes('');
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {!showChanges ? (
          <Button
            variant="outline"
            className="w-full rounded-xl text-[13px] font-semibold text-gray-700"
            onClick={() => setShowChanges(true)}
          >
            Request Changes
          </Button>
        ) : (
          <div className="space-y-2">
            <textarea
              className="w-full rounded-xl border border-amber-200 text-[13px] p-3 resize-none placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-200"
              rows={3}
              placeholder="Describe the changes needed..."
              value={changesNotes}
              onChange={(e) => setChangesNotes(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                className="flex-1 rounded-lg text-[12px] font-bold text-white"
                style={{ background: '#D97706' }}
                onClick={() => mutations.requestChange.mutate({ notes: changesNotes })}
                disabled={mutations.requestChange.isPending || !changesNotes.trim()}
              >
                Send Request
              </Button>
              <Button
                variant="outline"
                className="flex-1 rounded-lg text-[12px]"
                onClick={() => {
                  setShowChanges(false);
                  setChangesNotes('');
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {!showReject ? (
          <button
            type="button"
            className="w-full text-[13px] font-medium text-red-500 hover:text-red-700 py-1"
            onClick={() => setShowReject(true)}
          >
            Reject Offer
          </button>
        ) : (
          <div
            className="rounded-xl p-3 space-y-2"
            style={{ background: '#FEF2F2', border: '1px solid #FCA5A5' }}
          >
            <p className="text-[12px] font-semibold text-red-700">Reject this offer?</p>
            <textarea
              className="w-full rounded-lg border border-red-200 text-[12px] p-2 resize-none placeholder-gray-400 focus:outline-none"
              rows={2}
              placeholder="Reason for rejection..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                className="flex-1 rounded-lg text-[12px] font-bold text-white"
                style={{ background: '#EF4444' }}
                onClick={() => mutations.reject.mutate({ reason: rejectReason })}
                disabled={mutations.reject.isPending || !rejectReason.trim()}
              >
                Reject
              </Button>
              <Button
                variant="outline"
                className="flex-1 rounded-lg text-[12px]"
                onClick={() => {
                  setShowReject(false);
                  setRejectReason('');
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ── APPROVED ──────────────────────────────────────────────────────────────────

function ApprovedPanel({
  offer,
  onSend,
  onEdit,
}: {
  offer: OfferLetterResponse;
  mutations: Mutations;
  onSend: () => void;
  onEdit: () => void;
}) {
  return (
    <Card className="gap-0 py-0 shadow-none" style={{ border: '1px solid #E5E7EB' }}>
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={16} style={{ color: '#16A34A' }} />
          <span className="text-[14px] font-bold text-green-700">Approved</span>
        </div>
        {offer.approvalNotes && (
          <p className="text-[12px] text-gray-600 italic">&ldquo;{offer.approvalNotes}&rdquo;</p>
        )}
        <Button
          className="w-full flex items-center justify-center gap-2 rounded-xl text-[13px] font-bold text-white"
          style={{ background: 'linear-gradient(135deg, #4F46E5, #6366F1)' }}
          onClick={onSend}
        >
          Send Offer to Candidate
        </Button>
        <button
          type="button"
          onClick={onEdit}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold text-slate-700 bg-white transition-all hover:bg-gray-50"
          style={{ border: '1.5px solid #E2E8F0' }}
        >
          <Pencil size={13} className="text-slate-500" />
          Edit Before Sending
        </button>
      </CardContent>
    </Card>
  );
}

// ── SENT / EXPIRED ────────────────────────────────────────────────────────────

function SentPanel({ offer, mutations }: { offer: OfferLetterResponse; mutations: Mutations }) {
  const [confirmAccept, setConfirmAccept] = useState(false);
  const [confirmDecline, setConfirmDecline] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [confirmResend, setConfirmResend] = useState(false);
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);

  const expiresAt = offer.expiresAt ? new Date(offer.expiresAt) : null;
  const daysLeft = expiresAt ? differenceInDays(expiresAt, new Date()) : null;
  const isExpired = offer.status === 'EXPIRED' || (daysLeft !== null && daysLeft <= 0);
  const expiryWarning =
    daysLeft !== null && daysLeft <= 1
      ? 'red'
      : daysLeft !== null && daysLeft <= 7
        ? 'amber'
        : null;

  return (
    <Card className="gap-0 py-0 shadow-none" style={{ border: '1px solid #E5E7EB' }}>
      <CardContent className="p-5 space-y-4">
        <div>
          <p className="text-[11px] font-bold tracking-wider uppercase text-gray-400 mb-1">
            Offer Sent
          </p>
          {offer.sentAt && (
            <p className="text-[13px] text-gray-500">
              Sent {format(new Date(offer.sentAt), 'd MMM yyyy')}
            </p>
          )}
          {expiresAt && (
            <p
              className="text-[12px] font-medium mt-1"
              style={{
                color:
                  expiryWarning === 'red'
                    ? '#DC2626'
                    : expiryWarning === 'amber'
                      ? '#D97706'
                      : '#6B7280',
              }}
            >
              {daysLeft !== null && daysLeft <= 0
                ? 'Offer expired'
                : `Expires ${format(expiresAt, 'd MMM yyyy')}${daysLeft !== null ? ` (${daysLeft}d)` : ''}`}
            </p>
          )}
          {offer.resendCount > 0 && (
            <p className="text-[11px] text-gray-400 mt-0.5">
              Resent {offer.resendCount} time{offer.resendCount > 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Mark Accepted */}
        {!confirmAccept ? (
          <Button
            className="w-full flex items-center justify-center gap-2 rounded-xl text-[13px] font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #22C55E, #16A34A)' }}
            onClick={() => setConfirmAccept(true)}
            disabled={isExpired}
          >
            <CheckCircle2 size={14} />
            Mark as Accepted
          </Button>
        ) : (
          <ConfirmBox
            message="Mark this offer as accepted?"
            confirmLabel="Mark Accepted"
            confirmColor="#16A34A"
            onConfirm={() => mutations.markAccepted.mutate()}
            onCancel={() => setConfirmAccept(false)}
            loading={mutations.markAccepted.isPending}
          />
        )}

        {/* Mark Declined */}
        {!confirmDecline ? (
          <Button
            variant="outline"
            className="w-full rounded-xl text-[13px] font-semibold text-red-600 border-red-100 hover:bg-red-50"
            onClick={() => setConfirmDecline(true)}
          >
            Mark as Declined
          </Button>
        ) : (
          <div
            className="rounded-xl p-3 space-y-2"
            style={{ background: '#FEF2F2', border: '1px solid #FCA5A5' }}
          >
            <p className="text-[12px] font-semibold text-red-700">Mark as declined?</p>
            <textarea
              className="w-full rounded-lg border border-red-200 text-[12px] p-2 resize-none placeholder-gray-400 focus:outline-none"
              rows={2}
              placeholder="Reason (optional)..."
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                className="flex-1 rounded-lg text-[12px] font-bold text-white"
                style={{ background: '#EF4444' }}
                onClick={() =>
                  mutations.markDeclined.mutate({
                    reason: declineReason || undefined,
                  })
                }
                disabled={mutations.markDeclined.isPending}
              >
                Confirm
              </Button>
              <Button
                variant="outline"
                className="flex-1 rounded-lg text-[12px]"
                onClick={() => {
                  setConfirmDecline(false);
                  setDeclineReason('');
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Resend */}
        {!confirmResend ? (
          <Button
            variant="outline"
            className="w-full rounded-xl text-[13px] font-semibold text-gray-700"
            onClick={() => setConfirmResend(true)}
            disabled={isExpired}
          >
            Resend Offer
          </Button>
        ) : (
          <ConfirmBox
            message="Resend the offer email?"
            confirmLabel="Resend"
            confirmColor="#4F46E5"
            onConfirm={() => mutations.resend.mutate()}
            onCancel={() => setConfirmResend(false)}
            loading={mutations.resend.isPending}
          />
        )}

        {/* Withdraw */}
        {!confirmWithdraw ? (
          <button
            type="button"
            className="w-full text-[13px] font-medium text-red-500 hover:text-red-700 py-1"
            onClick={() => setConfirmWithdraw(true)}
          >
            Withdraw Offer
          </button>
        ) : (
          <ConfirmBox
            message="Withdraw this offer? The candidate will no longer be able to respond."
            confirmLabel="Withdraw"
            confirmColor="#EF4444"
            onConfirm={() => mutations.withdraw.mutate()}
            onCancel={() => setConfirmWithdraw(false)}
            loading={mutations.withdraw.isPending}
          />
        )}
      </CardContent>
    </Card>
  );
}

// ── ACCEPTED ──────────────────────────────────────────────────────────────────

function AcceptedPanel({ offer, mutations }: { offer: OfferLetterResponse; mutations: Mutations }) {
  const [confirmHired, setConfirmHired] = useState(false);
  const [startDate, setStartDate] = useState<string>(offer.startDate ?? '');
  const [dateConfirmed, setDateConfirmed] = useState(offer.startDateConfirmed);
  const { mutate: saveStartDate, isPending: isSaving } = useConfirmStartDate(offer.id);

  const canSave = !!startDate && dateConfirmed && !isSaving;

  return (
    <>
      {/* ── Confirm start date ────────────────────────────────── */}
      <Card
        className="gap-0 py-0 shadow-none overflow-hidden"
        style={{ border: '1px solid #E5E7EB' }}
      >
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
              style={{ background: '#6366F1' }}
            >
              <CalendarCheck size={15} color="white" />
            </div>
            <p
              className="text-[14px] font-bold"
              style={{ color: offer.startDateConfirmed ? '#15803D' : '#4338CA' }}
            >
              Confirm Start Date
            </p>
            {offer.startDateConfirmed && (
              <span
                className="ml-auto text-[10px] font-black px-2 py-0.5 rounded-full"
                style={{ background: '#DCFCE7', color: '#16A34A' }}
              >
                ✓ Confirmed
              </span>
            )}
          </div>

          <DatePicker
            value={startDate || undefined}
            onChange={(v) => {
              setStartDate(v ?? '');
              if (!v) setDateConfirmed(false);
            }}
            placeholder="Pick a start date"
            className="h-9! rounded-xl w-full bg-white"
          />

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dateConfirmed}
              disabled={!startDate}
              onChange={(e) => setDateConfirmed(e.target.checked)}
              className="w-4 h-4 rounded cursor-pointer disabled:cursor-not-allowed"
              style={{ accentColor: '#6366F1' }}
            />
            <span
              className="text-[12px] font-medium"
              style={{ color: startDate ? '#374151' : '#9CA3AF' }}
            >
              Start date confirmed with candidate
            </span>
          </label>
          <div className="">
            {!offer.startDateConfirmed && (
              <button
                type="button"
                disabled={!canSave}
                onClick={() =>
                  saveStartDate({ startDate: startDate || undefined, confirmed: dateConfirmed })
                }
                className="w-full h-8 rounded-lg text-[12px] font-bold text-white transition-opacity disabled:opacity-40"
                style={{ background: 'linear-gradient(135deg,#6366F1,#4F46E5)' }}
              >
                {isSaving ? 'Saving…' : 'Save'}
              </button>
            )}
            <p className="text-[10px] text-gray-400 mt-2">
              The action clears only when both a start date is set and the checkbox is ticked.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card
        className="gap-0 py-0 shadow-none overflow-hidden"
        style={{ border: '1px solid #E5E7EB' }}
      >
        <CardContent className="p-5 space-y-2">
          {/* ── Status banner ─────────────────────────────────────── */}
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
              style={{ background: '#16A34A' }}
            >
              <CheckCircle2 size={16} color="white" />
            </div>
            <div>
              <p className="text-[14px] font-bold text-green-800 leading-tight">Offer Accepted</p>
              {offer.respondedAt && (
                <p className="text-[11px] text-green-600 mt-0.5">
                  {formatOfferDate(offer.respondedAt)}
                </p>
              )}
            </div>
          </div>

          {/* ── Key dates ─────────────────────────────────────────── */}
          <div className="space-y-2">
            <div className="divide-y divide-gray-50">
              {offer.respondedAt && (
                <div className="grid grid-cols-2 py-2">
                  <span className="text-[12px] text-gray-400">Accepted on</span>
                  <span className="text-[12px] font-semibold text-gray-700">
                    {formatOfferDate(offer.respondedAt)}
                  </span>
                </div>
              )}
              <div className="grid grid-cols-2 py-2">
                <span className="text-[12px] text-gray-400">Start date</span>
                <span className="text-[12px] font-semibold text-gray-700">
                  {offer.startDate ? formatOfferDate(offer.startDate) : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* ── Actions ───────────────────────────────────────────── */}
          <div className="space-y-2">
            {!confirmHired ? (
              <Button
                className="w-full flex items-center justify-center gap-2 rounded-xl text-[13px] font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #22C55E, #16A34A)' }}
                onClick={() => setConfirmHired(true)}
              >
                <CheckCircle2 size={14} />
                Move to Hired
              </Button>
            ) : (
              <ConfirmBox
                message="Move this candidate to Hired?"
                confirmLabel="Move to Hired"
                confirmColor="#16A34A"
                onConfirm={() => mutations.moveHired.mutate()}
                onCancel={() => setConfirmHired(false)}
                loading={mutations.moveHired.isPending}
              />
            )}
            <Button
              variant="outline"
              className="w-full flex items-center justify-center gap-2 rounded-xl text-[13px] font-semibold text-gray-700"
              onClick={() => mutations.downloadDoc.mutate()}
              disabled={mutations.downloadDoc.isPending}
            >
              <Download size={14} />
              Download Offer Letter
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

// ── DECLINED ──────────────────────────────────────────────────────────────────

function DeclinedPanel({ offer }: { offer: OfferLetterResponse }) {
  const declinedAt = offer.respondedAt ?? offer.rejectedAt;

  return (
    <Card className="gap-0 py-0 shadow-none" style={{ border: '1px solid #FEE2E2' }}>
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <XCircle size={18} style={{ color: '#DC2626' }} />
          <span className="text-[15px] font-bold text-red-700">Offer Declined</span>
        </div>
        {declinedAt && (
          <p className="text-[13px] text-gray-500">
            {offer.respondedAt ? 'Declined' : 'Rejected'} {formatOfferDate(declinedAt)}
          </p>
        )}
        {(offer.rejectionReason ?? offer.requestedChangesNotes) && (
          <p className="text-[13px] text-gray-600 italic">
            &ldquo;{offer.rejectionReason ?? offer.requestedChangesNotes}&rdquo;
          </p>
        )}
      </CardContent>
    </Card>
  );
}

// ── WITHDRAWN ─────────────────────────────────────────────────────────────────

function WithdrawnPanel({ offer }: { offer: OfferLetterResponse }) {
  return (
    <Card className="gap-0 py-0 shadow-none" style={{ border: '1px solid #E5E7EB' }}>
      <CardContent className="p-5 space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle size={16} style={{ color: '#9CA3AF' }} />
          <span className="text-[14px] font-bold text-gray-600">Offer Withdrawn</span>
        </div>
        {offer.sentAt && (
          <p className="text-[13px] text-gray-500">
            Originally sent {formatOfferDate(offer.sentAt)}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

// ── Candidate card ────────────────────────────────────────────────────────────

function CandidateCard({ applicant }: { applicant: ApplicantDetailResponse | undefined }) {
  if (!applicant) return null;

  const { candidate } = applicant;
  const name = [candidate.firstName, candidate.middleName, candidate.lastName]
    .filter(Boolean)
    .join(' ');
  const nameParts = name.trim().split(/\s+/);
  const initials = (
    (nameParts[0]?.[0] ?? '') +
    (nameParts.length > 1 ? (nameParts[nameParts.length - 1]?.[0] ?? '') : '')
  ).toUpperCase();
  const [g1 = '#34D399', g2 = '#06B6D4'] = nameToColor(name) ?? [];
  const rightToWorkUnconfirmed =
    !candidate.rightToWork ||
    (candidate.rightToWork !== 'CONFIRMED' && candidate.rightToWork !== 'NOT_REQUIRED');

  return (
    <Card className="gap-0 py-0 shadow-none" style={{ border: '1px solid #E5E7EB' }}>
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <User size={13} className="text-gray-400" />
          <span className="text-[10px] font-bold tracking-wider uppercase text-gray-400">
            Candidate
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white text-[13px] font-black shrink-0"
            style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}
          >
            {initials}
          </div>
          <div>
            <p className="text-[14px] font-bold text-gray-900">{name}</p>
            {(candidate.town || candidate.postcode) && (
              <p className="text-[12px] text-gray-400">
                {[candidate.town, candidate.postcode].filter(Boolean).join(', ')}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Mail size={13} className="text-gray-400 shrink-0" />
            <span className="text-[13px] text-gray-600 truncate">{candidate.email}</span>
          </div>
          {candidate.phone && (
            <div className="flex items-center gap-2">
              <Phone size={13} className="text-gray-400 shrink-0" />
              <span className="text-[13px] text-gray-600">{candidate.phone}</span>
            </div>
          )}
          {rightToWorkUnconfirmed && (
            <div className="flex items-center gap-2">
              <Clock size={13} className="text-amber-500 shrink-0" />
              <span className="text-[13px] font-medium text-amber-600">
                Right to Work: Not confirmed
              </span>
            </div>
          )}
        </div>

        <Button
          variant="outline"
          className="w-full flex items-center justify-center gap-1 rounded-xl text-[13px] font-semibold text-blue-600 border-blue-100 hover:bg-blue-50"
          asChild
        >
          <Link href={`/recruit/applicants/${applicant.application.id}`}>
            View Full Profile
            <ChevronRight size={14} />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

// ── Shared confirm box ────────────────────────────────────────────────────────

function ConfirmBox({
  message,
  confirmLabel,
  confirmColor,
  onConfirm,
  onCancel,
  loading,
}: {
  message: string;
  confirmLabel: string;
  confirmColor: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <div
      className="rounded-xl p-3 space-y-2"
      style={{ background: '#F9FAFB', border: '1px solid #E5E7EB' }}
    >
      <p className="text-[12px] text-gray-700">{message}</p>
      <div className="flex gap-2">
        <Button
          className="flex-1 rounded-lg text-[12px] font-bold text-white"
          style={{ background: confirmColor }}
          onClick={onConfirm}
          disabled={loading}
        >
          {confirmLabel}
        </Button>
        <Button variant="outline" className="flex-1 rounded-lg text-[12px]" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
