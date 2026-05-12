'use client';

import { useEffect, useMemo, useState } from 'react';
import { X, Send } from 'lucide-react';
import { addDays, format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@payezy/ui';
import type { OfferLetterResponse } from '@payezy/contracts';
import type { ApplicantDetailResponse } from '../../../api/applicants';
import type { useOfferMutations } from '../../../hooks/useOfferMutations';
import { useOfferEmailTemplates } from '../../../hooks/useOfferEmailTemplates';

type Mutations = ReturnType<typeof useOfferMutations>;

interface Props {
  open: boolean;
  onClose: () => void;
  offer: OfferLetterResponse;
  applicant: ApplicantDetailResponse | undefined;
  mutations: Mutations;
}

export function SendOfferModal({ open, onClose, applicant, mutations }: Props) {
  const { data: templates = [], isLoading: loadingTemplates } = useOfferEmailTemplates(open);

  const [templateId, setTemplateId] = useState('');
  const [subject, setSubject] = useState('');
  const [expiresAt, setExpiresAt] = useState('');

  const selectedTemplate = templates.find((t) => t.id === templateId);

  const previewText = useMemo(() => {
    if (!selectedTemplate?.body) return '';
    if (typeof window === 'undefined') return selectedTemplate.body.replace(/<[^>]+>/g, ' ');
    const doc = new DOMParser().parseFromString(selectedTemplate.body, 'text/html');
    return doc.body.textContent ?? '';
  }, [selectedTemplate?.body]);

  useEffect(() => {
    if (selectedTemplate) setSubject(selectedTemplate.subject);
  }, [selectedTemplate]);

  useEffect(() => {
    if (!open) {
      setTemplateId('');
      setSubject('');
      setExpiresAt('');
    }
  }, [open]);

  if (!open) return null;

  const candidateName = applicant
    ? `${applicant.candidate.firstName} ${applicant.candidate.lastName}`
    : '—';
  const candidateEmail = applicant?.candidate.email ?? '';
  const canSubmit = !!templateId && !!subject.trim() && !!expiresAt;

  function handleSend() {
    if (!canSubmit) return;
    mutations.send.mutate(
      { templateId, subject, expiresAt: new Date(expiresAt).toISOString() },
      { onSuccess: onClose },
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        style={{ background: 'rgba(15,23,42,0.35)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />

      {/* Sheet panel */}
      <div
        className="fixed top-0 right-0 z-50 flex flex-col h-screen bg-white shadow-2xl"
        style={{ width: 480, maxWidth: 'calc(100vw - 32px)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between shrink-0 px-6 py-4"
          style={{ borderBottom: '1px solid #F1F5F9' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="flex items-center justify-center rounded-lg shrink-0"
              style={{
                width: 32,
                height: 32,
                background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
              }}
            >
              <Send size={14} color="white" />
            </div>
            <span className="text-[15px] font-semibold text-slate-800">
              Send Offer to {candidateName}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            style={{ width: 28, height: 28 }}
            aria-label="Close"
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-col flex-1 overflow-y-auto">
          <div className="flex flex-col gap-5 px-6 py-5">

            {/* To */}
            <Field label="To">
              <div
                className="w-full h-8.5 flex items-center rounded-[8px] px-3 text-[13px] text-slate-500"
                style={{ background: '#FAFAFA', border: '1.5px solid #E5E7EB' }}
              >
                {candidateName}
                {candidateEmail ? ` <${candidateEmail}>` : ''}
              </div>
            </Field>

            {/* Subject */}
            <Field label="Subject" required>
              <input
                type="text"
                className={inputClass(false)}
                placeholder="Email subject..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={200}
              />
            </Field>

            {/* Template */}
            <Field label="Template" required>
              {loadingTemplates ? (
                <div className="h-8.5 bg-slate-100 rounded-[8px] animate-pulse" />
              ) : (
                <Select value={templateId} onValueChange={setTemplateId}>
                  <SelectTrigger className={triggerClass(false)}>
                    <SelectValue placeholder="Choose a template..." />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map((t) => (
                      <SelectItem key={t.id} value={t.id} className="text-[13px]">
                        {t.name}
                      </SelectItem>
                    ))}
                    {templates.length === 0 && (
                      <p className="px-3 py-2 text-[12px] text-slate-400">
                        No OFFER templates found
                      </p>
                    )}
                  </SelectContent>
                </Select>
              )}
            </Field>

            {/* Preview — rendered as plain text to avoid XSS from template HTML */}
            {selectedTemplate && (
              <Field label="Preview">
                <div
                  className="rounded-[8px] p-3 overflow-y-auto text-[12px] text-slate-700 leading-relaxed whitespace-pre-wrap"
                  style={{ background: '#FAFAFA', border: '1.5px solid #E5E7EB', maxHeight: 260 }}
                >
                  {previewText}
                </div>
              </Field>
            )}

            {/* Offer Expires On */}
            <Field label="Offer Expires On" required>
              <input
                type="date"
                className={inputClass(false)}
                min={format(addDays(new Date(), 1), 'yyyy-MM-dd')}
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
              />
            </Field>
          </div>
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between shrink-0 px-6 py-4"
          style={{ borderTop: '1px solid #F1F5F9' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="text-[13px] font-medium text-slate-600 hover:text-slate-800 rounded-[8px] px-4 transition-colors"
            style={{ height: 34 }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={!canSubmit || mutations.send.isPending}
            className="flex items-center gap-2 text-[13px] font-semibold text-white rounded-xl px-5 transition-opacity disabled:opacity-60"
            style={{ height: 36, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
          >
            <Send size={13} />
            {mutations.send.isPending ? 'Sending…' : 'Send Offer'}
          </button>
        </div>
      </div>
    </>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-[12px] font-medium text-slate-600 mb-1">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function inputClass(hasError: boolean) {
  const base =
    'w-full h-8.5 rounded-[8px] text-[13px] font-medium text-slate-700 outline-none bg-[#FAFAFA] px-3 transition-colors';
  const border = hasError
    ? 'border-[1.5px] border-red-400 focus:border-red-500'
    : 'border-[1.5px] border-[#E5E7EB] focus:border-indigo-400';
  return `${base} ${border}`;
}

function triggerClass(hasError: boolean) {
  const base = 'w-full h-8.5 rounded-[8px] text-[13px] font-medium bg-[#FAFAFA] px-3';
  const border = hasError ? 'border-red-400' : 'border-[#E5E7EB]';
  return `${base} ${border}`;
}
