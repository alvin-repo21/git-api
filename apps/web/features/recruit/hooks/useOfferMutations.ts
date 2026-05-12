'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import type { ApproveOffer, MarkOfferDeclined, RejectOffer, RequestChanges, SendOffer, UpdateOfferLetter } from '@payezy/contracts';
import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';
import {
  approveOffer,
  deleteOffer,
  fetchOfferDocument,
  markOfferAccepted,
  markOfferDeclined,
  moveToHired,
  rejectOffer,
  resendOffer,
  requestChanges,
  sendOffer,
  submitOffer,
  updateOffer,
  withdrawOffer,
} from '../api/offers';

export function useOfferMutations(offerId: string, applicationId?: string) {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);
  const router = useRouter();

  function invalidate() {
    void queryClient.invalidateQueries({ queryKey: ['offer', tenantId, offerId] });
    void queryClient.invalidateQueries({ queryKey: ['offer-activity', tenantId, offerId] });
    void queryClient.invalidateQueries({ queryKey: ['offers'] });
  }

  function guard() {
    if (!tenantId) throw new Error('No tenantId — user not authenticated');
    return tenantId;
  }

  const submit = useMutation({
    mutationFn: () => submitOffer(guard(), offerId),
    onSuccess: () => { invalidate(); addToast({ type: 'success', title: 'Offer submitted for approval' }); },
    onError: (e: Error) => addToast({ type: 'error', title: e.message || 'Failed to submit offer' }),
  });

  const update = useMutation({
    mutationFn: (body: UpdateOfferLetter) => updateOffer(guard(), offerId, body),
    onSuccess: () => { invalidate(); addToast({ type: 'success', title: 'Offer updated' }); },
    onError: (e: Error) => addToast({ type: 'error', title: e.message || 'Failed to update offer' }),
  });

  const remove = useMutation({
    mutationFn: () => deleteOffer(guard(), offerId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['offers'] });
      addToast({ type: 'success', title: 'Draft deleted' });
      router.push('/recruit/offers');
    },
    onError: (e: Error) => addToast({ type: 'error', title: e.message || 'Failed to delete offer' }),
  });

  const approve = useMutation({
    mutationFn: (body: ApproveOffer) => approveOffer(guard(), offerId, body),
    onSuccess: () => { invalidate(); addToast({ type: 'success', title: 'Offer approved' }); },
    onError: (e: Error) => addToast({ type: 'error', title: e.message || 'Failed to approve offer' }),
  });

  const requestChange = useMutation({
    mutationFn: (body: RequestChanges) => requestChanges(guard(), offerId, body),
    onSuccess: () => { invalidate(); addToast({ type: 'success', title: 'Changes requested' }); },
    onError: (e: Error) => addToast({ type: 'error', title: e.message || 'Failed to request changes' }),
  });

  const reject = useMutation({
    mutationFn: (body: RejectOffer) => rejectOffer(guard(), offerId, body),
    onSuccess: () => { invalidate(); addToast({ type: 'success', title: 'Offer rejected' }); },
    onError: (e: Error) => addToast({ type: 'error', title: e.message || 'Failed to reject offer' }),
  });

  const send = useMutation({
    mutationFn: (body: SendOffer) => sendOffer(guard(), offerId, body),
    onSuccess: () => { invalidate(); addToast({ type: 'success', title: 'Offer sent to candidate' }); },
    onError: (e: Error) => addToast({ type: 'error', title: e.message || 'Failed to send offer' }),
  });

  const resend = useMutation({
    mutationFn: () => resendOffer(guard(), offerId),
    onSuccess: () => { invalidate(); addToast({ type: 'success', title: 'Offer resent' }); },
    onError: (e: Error) => addToast({ type: 'error', title: e.message || 'Failed to resend offer' }),
  });

  const markAccepted = useMutation({
    mutationFn: () => markOfferAccepted(guard(), offerId),
    onSuccess: () => {
      invalidate();
      if (applicationId) {
        void queryClient.invalidateQueries({ queryKey: ['applicant-detail', tenantId, applicationId] });
      }
      addToast({ type: 'success', title: 'Offer marked as accepted' });
    },
    onError: (e: Error) => addToast({ type: 'error', title: e.message || 'Failed to mark offer accepted' }),
  });

  const markDeclined = useMutation({
    mutationFn: (body: MarkOfferDeclined) => markOfferDeclined(guard(), offerId, body),
    onSuccess: () => { invalidate(); addToast({ type: 'success', title: 'Offer marked as declined' }); },
    onError: (e: Error) => addToast({ type: 'error', title: e.message || 'Failed to mark offer declined' }),
  });

  const withdraw = useMutation({
    mutationFn: () => withdrawOffer(guard(), offerId),
    onSuccess: () => { invalidate(); addToast({ type: 'success', title: 'Offer withdrawn' }); },
    onError: (e: Error) => addToast({ type: 'error', title: e.message || 'Failed to withdraw offer' }),
  });

  const moveHired = useMutation({
    mutationFn: () => {
      if (!applicationId) throw new Error('No applicationId');
      return moveToHired(guard(), applicationId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['offers'] });
      if (applicationId) {
        void queryClient.invalidateQueries({ queryKey: ['applicant-detail', tenantId, applicationId] });
      }
      addToast({ type: 'success', title: 'Candidate moved to Hired' });
    },
    onError: (e: Error) => addToast({ type: 'error', title: e.message || 'Failed to move to hired' }),
  });

  const downloadDoc = useMutation({
    mutationFn: () => fetchOfferDocument(guard(), offerId),
    onMutate: () => window.open('', '_blank', 'noopener') as Window | null,
    onSuccess: ({ url }, _vars, win) => {
      if (win) win.location.href = url;
    },
    onError: (e: Error, _vars, win) => {
      win?.close();
      addToast({ type: 'error', title: e.message || 'Failed to download offer letter' });
    },
  });

  return {
    submit,
    update,
    remove,
    approve,
    requestChange,
    reject,
    send,
    resend,
    markAccepted,
    markDeclined,
    withdraw,
    moveHired,
    downloadDoc,
  };
}
