'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { parse, format } from 'date-fns';

import { useAuthStore } from '../stores/authStore';
import { createOffer } from '../api/offers';
import type { CreateOfferFormValues } from '../schemas/create-offer.schema';
import type { OfferLetterResponse } from '@payezy/contracts';

export interface UseCreateOfferOptions {
  /** Called when the offer is saved with no compliance warnings — sheet should close. */
  onCleanSuccess?: () => void;
  /** Called when the offer is saved but the API returned compliance warnings — sheet stays open. */
  onWarnings?: (offer: OfferLetterResponse) => void;
}

/**
 * Mutation hook for creating an offer letter.
 *
 * Handles:
 *   - DD/MM/YYYY → YYYY-MM-DD conversion for startDate
 *   - Clean success: invalidates 'offers' query, calls onCleanSuccess
 *   - Warnings response: calls onWarnings (sheet stays open, caller shows banner)
 */
export function useCreateOffer({ onCleanSuccess, onWarnings }: UseCreateOfferOptions = {}) {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((s) => s.activeTenantId);

  return useMutation({
    mutationFn: async ({
      values,
      action,
    }: {
      values: CreateOfferFormValues;
      action: 'draft' | 'submit';
    }): Promise<OfferLetterResponse> => {
      if (!tenantId) throw new Error('No tenantId — user not authenticated');

      // Convert startDate from DD/MM/YYYY → YYYY-MM-DD
      const parsedDate = parse(values.startDate, 'dd/MM/yyyy', new Date());
      const isoStartDate = format(parsedDate, 'yyyy-MM-dd');

      return createOffer(tenantId, {
        action,
        applicationId: values.applicationId,
        ...(values.jobPostingId ? { jobPostingId: values.jobPostingId } : {}),
        jobTitleOffered: values.jobTitleOffered,
        salary: values.salary,
        currency: values.currency,
        salaryPeriod: values.salaryPeriod,
        ...(values.bonusAmount ? { bonusAmount: values.bonusAmount } : {}),
        ...(values.bonusDescription ? { bonusDescription: values.bonusDescription } : {}),
        ...(values.workLocation ? { workLocation: values.workLocation } : {}),
        ...(values.workModel ? { workModel: values.workModel } : {}),
        employmentType: values.employmentType,
        offerType: values.offerType,
        startDate: isoStartDate,
        hoursPerWeek: values.hoursPerWeek,
        probationMonths: values.probationMonths,
        noticeEmployer: values.noticeEmployer,
        noticeEmployee: values.noticeEmployee,
        annualLeaveDays: values.annualLeaveDays,
        employerPensionPct: values.employerPensionPct,
        employeePensionPct: values.employeePensionPct,
        ...(values.notes ? { notes: values.notes } : {}),
      });
    },
    onSuccess: (data) => {
      if (data.warnings && data.warnings.length > 0) {
        // Compliance warnings — sheet stays open so user can review
        onWarnings?.(data);
      } else {
        void queryClient.invalidateQueries({ queryKey: ['offers'] });
        onCleanSuccess?.();
      }
      // Always invalidate so the list refreshes in the background
      void queryClient.invalidateQueries({ queryKey: ['offers'] });
    },
  });
}
