'use client';

import { useState, useRef } from 'react';
import { X, ChevronDown, Send, Eye, Info, Loader2 } from 'lucide-react';
import { useEmailTemplates, useSendEmail } from '@/features/recruit/hooks/useCommunications';
import type { EmailTemplate } from '@/features/recruit/api/communications';

function getErrorMessage(error: unknown): string {
  const err = error as Record<string, unknown> | null;
  const nested = err?.error as Record<string, unknown> | undefined;
  const msg = nested?.message ?? err?.message;
  return typeof msg === 'string' ? msg : 'Failed to send email. Please try again.';
}

const MERGE_FIELDS = ['candidate_name', 'first_name', 'last_name', 'job_title'];

interface Props {
  open: boolean;
  onClose: () => void;
  applicant: {
    first_name?: string;
    last_name?: string;
    email?: string;
    id?: string;
  } | null;
  job: {
    title?: string;
    applicationId?: string;
  } | null;
}

function resolveMergeFieldsForPreview(
  text: string,
  applicant: Props['applicant'],
  job: Props['job'],
): string {
  if (!text) return '';
  return text
    .replace(
      /\{candidate_name\}/g,
      `${applicant?.first_name ?? ''} ${applicant?.last_name ?? ''}`.trim(),
    )
    .replace(/\{first_name\}/g, applicant?.first_name ?? '')
    .replace(/\{last_name\}/g, applicant?.last_name ?? '')
    .replace(/\{job_title\}/g, job?.title ?? '');
}

export default function EmailComposePanel({ open, onClose, applicant, job }: Props) {
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [preview, setPreview] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const { data: templates = [], isLoading: templatesLoading } = useEmailTemplates();
  const sendEmail = useSendEmail(applicant?.id ?? '');

  function applyTemplate(tpl: EmailTemplate) {
    setSelectedTemplate(tpl);
    setSubject(tpl.subject);
    setBody(tpl.body);
    setTemplateOpen(false);
  }

  function clearTemplate() {
    setSelectedTemplate(null);
    setSubject('');
    setBody('');
    setTemplateOpen(false);
  }

  function insertMergeField(field: string) {
    const insertion = `{${field}}`;
    if (bodyRef.current) {
      const start = bodyRef.current.selectionStart;
      const end = bodyRef.current.selectionEnd;
      setBody(body.slice(0, start) + insertion + body.slice(end));
      setTimeout(() => {
        if (bodyRef.current) {
          bodyRef.current.selectionStart = start + insertion.length;
          bodyRef.current.selectionEnd = start + insertion.length;
          bodyRef.current.focus();
        }
      }, 0);
    } else {
      setBody((b) => b + insertion);
    }
  }

  function handleSend() {
    const applicationId = job?.applicationId;
    if (!applicationId) return;

    // Wrap plain text body in basic HTML
    const htmlBody = body.includes('<') ? body : `<p>${body.replace(/\n/g, '</p><p>')}</p>`;

    sendEmail.mutate(
      {
        applicationId,
        ...(selectedTemplate ? { templateId: selectedTemplate.id } : {}),
        subject: subject || undefined,
        body: htmlBody || undefined,
      },
      {
        onSuccess: () => {
          setSendSuccess(true);
          setTimeout(() => {
            setSendSuccess(false);
            setSubject('');
            setBody('');
            setSelectedTemplate(null);
            onClose();
          }, 1500);
        },
      },
    );
  }

  if (!open) return null;

  const resolvedSubject = resolveMergeFieldsForPreview(subject, applicant, job);
  const resolvedBody = resolveMergeFieldsForPreview(body, applicant, job);
  const canSend =
    (subject.trim() || selectedTemplate) && (body.trim() || selectedTemplate) && job?.applicationId;

  return (
    <>
      <div
        className="fixed inset-0 z-60 h-full bg-black/20"
        style={{ background: 'rgba(15,23,42,0.35)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />
      <div
        className="fixed right-0 top-0 bottom-0 z-60 flex flex-col h-full shadow-2xl"
        style={{
          width: 480,
          background: 'white',
          animation: 'slideInRight 0.3s cubic-bezier(0.16,1,0.3,1)',
        }}
      >
        <div
          className="flex items-center justify-between px-5 py-4 shrink-0"
          style={{ borderBottom: '1.5px solid #F1F5F9' }}
        >
          <div>
            <div className="text-[15px] font-black text-gray-900">Compose Email</div>
            <div className="text-[12px] text-gray-500 mt-0.5">
              To: {applicant?.first_name} {applicant?.last_name} &lt;{applicant?.email}&gt;
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPreview((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all hover:bg-gray-100"
              style={{
                color: preview ? '#1D4ED8' : '#6B7280',
                border: `1.5px solid ${preview ? '#BFDBFE' : '#E5E7EB'}`,
                background: preview ? '#EFF6FF' : 'white',
              }}
            >
              <Eye size={12} /> Preview
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
            >
              <X size={16} style={{ color: '#9CA3AF' }} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Template picker */}
          <div>
            <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1.5">
              Template
            </label>
            <div className="relative">
              <button
                onClick={() => setTemplateOpen((v) => !v)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-[10px] text-[13px] transition-colors hover:border-blue-300"
                style={{
                  border: '1.5px solid #E5E7EB',
                  background: 'white',
                  fontFamily: 'inherit',
                  color: selectedTemplate ? '#111827' : '#9CA3AF',
                }}
              >
                {templatesLoading
                  ? 'Loading templates...'
                  : selectedTemplate
                    ? selectedTemplate.name
                    : 'Select a template (optional)'}
                <ChevronDown size={14} style={{ color: '#9CA3AF' }} />
              </button>
              {templateOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setTemplateOpen(false)} />
                  <div
                    className="absolute left-0 right-0 top-full mt-1 z-20 rounded-xl shadow-lg max-h-60 overflow-y-auto"
                    style={{ background: 'white', border: '1px solid #F1F5F9' }}
                  >
                    <button
                      onClick={clearTemplate}
                      className="w-full text-left px-4 py-2.5 text-[12px] text-gray-400 hover:bg-gray-50 border-b"
                      style={{ borderColor: '#F3F4F6' }}
                    >
                      No template — write from scratch
                    </button>
                    {templates.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => applyTemplate(t)}
                        className="w-full text-left px-4 py-2.5 hover:bg-gray-50 flex items-center justify-between"
                      >
                        <div>
                          <div className="text-[13px] font-semibold text-gray-800">{t.name}</div>
                          <div className="text-[11px] text-gray-400 truncate">{t.subject}</div>
                        </div>
                        {selectedTemplate?.id === t.id && (
                          <div className="w-2 h-2 rounded-full" style={{ background: '#22C55E' }} />
                        )}
                      </button>
                    ))}
                    {templates.length === 0 && !templatesLoading && (
                      <div className="px-4 py-3 text-[12px] text-gray-400">
                        No templates configured
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1.5">
              Subject
            </label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter subject..."
              className="w-full px-3 py-2.5 rounded-[10px] text-[13px] outline-none transition-all focus:border-blue-400"
              style={{ border: '1.5px solid #E5E7EB', fontFamily: 'inherit', color: '#111827' }}
            />
          </div>

          {/* Body */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-black text-gray-500 uppercase tracking-wide">
                Message
              </label>
              <div className="text-[10px] text-gray-400 flex items-center gap-0.5">
                <Info size={9} /> Click a field below to insert
              </div>
            </div>
            {preview ? (
              <div
                className="rounded-[10px] px-4 py-3 text-[13px] text-gray-700 leading-relaxed min-h-[180px]"
                style={{ background: '#F9FAFB', border: '1.5px solid #E5E7EB' }}
              >
                <div className="text-[12px] font-semibold text-gray-500 mb-2">
                  Subject: {resolvedSubject || '(no subject)'}
                </div>
                <div
                  style={{ whiteSpace: 'pre-wrap' }}
                  dangerouslySetInnerHTML={{ __html: resolvedBody || '(no message)' }}
                />
              </div>
            ) : (
              <textarea
                ref={bodyRef}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Type your message here..."
                rows={8}
                className="w-full px-3 py-3 rounded-[10px] text-[13px] text-gray-700 placeholder-gray-400 resize-none outline-none transition-all focus:border-blue-400"
                style={{ border: '1.5px solid #E5E7EB', fontFamily: 'inherit' }}
              />
            )}
          </div>

          {/* Merge fields */}
          <div>
            <div className="text-[11px] font-black text-gray-500 uppercase tracking-wide mb-2">
              Merge Fields
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MERGE_FIELDS.map((f) => (
                <button
                  key={f}
                  onClick={() => insertMergeField(f)}
                  className="px-2 py-1 rounded-full text-[11px] font-semibold transition-all hover:opacity-80"
                  style={{ background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE' }}
                >
                  {`{${f}}`}
                </button>
              ))}
            </div>
          </div>

          {/* Error message */}
          {sendEmail.isError && (
            <div
              className="rounded-[10px] px-4 py-3 text-[13px] text-red-700"
              style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}
            >
              {getErrorMessage(sendEmail.error)}
            </div>
          )}

          {/* Success message */}
          {sendSuccess && (
            <div
              className="rounded-[10px] px-4 py-3 text-[13px] text-green-700"
              style={{ background: '#F0FDF4', border: '1px solid #BBF7D0' }}
            >
              Email sent successfully!
            </div>
          )}
        </div>

        <div
          className="shrink-0 px-5 py-4 flex items-center justify-between gap-3"
          style={{ borderTop: '1.5px solid #F1F5F9' }}
        >
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-full text-[13px] font-bold text-gray-600 hover:bg-gray-100 transition-all"
            style={{ border: '1.5px solid #E5E7EB' }}
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={!canSend || sendEmail.isPending}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
          >
            {sendEmail.isPending ? (
              <>
                <Loader2 size={13} className="animate-spin" /> Sending...
              </>
            ) : (
              <>
                <Send size={13} /> Send Email
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
