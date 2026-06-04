'use client';

import { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Download, FileText, Upload, Pencil } from 'lucide-react';

import { uploadCandidateCv } from '../../../../api/candidates';
import { useAuthStore } from '../../../../stores/authStore';
import { useUiStore } from '../../../../stores/uiStore';
import { useUpdateCoverLetter } from '../../../../hooks/useUpdateCoverLetter';
import { useAbility } from '../../../../hooks/useAbility';
import {
  ACCEPTED_CV_EXTENSIONS,
  ACCEPTED_CV_MIME_TYPES,
  MAX_CV_SIZE_BYTES,
} from '../../../../schemas/add-applicant.schema';

interface CVPreviewCardProps {
  /** Candidate id — required for replace-CV. When null, replace is disabled. */
  candidateId: string | null;
  /** Applicant id — used to invalidate the joined detail query after replace. */
  applicantId: string;
  /** Candidate first/last name combined for the file label. */
  displayName: string;
  /** Pre-signed / SAS URL for the current CV. Null when no CV is uploaded yet. */
  cvUrl: string | null;
  /** Original filename extension (pdf/doc/docx) — drives the preview path. */
  cvExtension: 'pdf' | 'doc' | 'docx' | null;
  /** Free-text cover letter (PE-191) — rendered below the CV block. */
  coverLetterText: string | null;
}

const PREVIEW_HEIGHT = 480;

/**
 * PE-191 — CV preview, download, and replace, plus the cover letter block.
 *
 * Preview rules per the AC:
 *   - PDF  → inline preview via <iframe>
 *   - DOC/DOCX → no inline preview (out of scope for v1); show a Download CTA
 *   - No CV → empty-state card with the same Replace control to upload the first one
 */
export default function CVPreviewCard({
  candidateId,
  applicantId,
  displayName,
  cvUrl,
  cvExtension,
  coverLetterText,
}: CVPreviewCardProps) {
  const tenantId = useAuthStore((s) => s.activeTenantId);
  const addToast = useUiStore((s) => s.addToast);
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [editingCoverLetter, setEditingCoverLetter] = useState(false);
  const [coverLetterDraft, setCoverLetterDraft] = useState('');
  const [coverLetterExpanded, setCoverLetterExpanded] = useState(false);
  const { mutate: updateCoverLetter, isPending: isSavingCoverLetter } = useUpdateCoverLetter();
  const ability = useAbility();
  const canEditCoverLetter = ability.can('update', 'Application');

  const replaceMutation = useMutation({
    mutationFn: async (file: File) => {
      if (!tenantId) throw new Error('No active tenant');
      if (!candidateId) throw new Error('No candidate id');
      return uploadCandidateCv(tenantId, candidateId, file);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['candidate-cv-url', tenantId, candidateId] });
      void queryClient.invalidateQueries({ queryKey: ['applicant-detail', tenantId, applicantId] });
      addToast({ type: 'success', title: 'CV updated' });
    },
    onError: (err) => {
      const message =
        typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message?: unknown }).message)
          : 'Try again';
      addToast({ type: 'error', title: 'CV upload failed', description: message });
    },
  });

  function validate(file: File): string | null {
    if (!(ACCEPTED_CV_MIME_TYPES as readonly string[]).includes(file.type)) {
      return 'Only PDF, DOC, DOCX files are allowed';
    }
    if (file.size > MAX_CV_SIZE_BYTES) {
      return 'File size must not exceed 10MB';
    }
    return null;
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (e.target) e.target.value = '';
    if (!file) return;
    const err = validate(file);
    if (err) {
      setValidationError(err);
      return;
    }
    setValidationError(null);
    replaceMutation.mutate(file);
  }

  const fileLabel = cvExtension ? `CV.${cvExtension}` : 'CV';
  const headerLabel = displayName ? `${displayName} — ${fileLabel}` : fileLabel;
  const canPreviewInline = cvExtension === 'pdf' && !!cvUrl;
  const isUploading = replaceMutation.isPending;

  return (
    <>
      {/* Hidden input — driven by Replace / Upload buttons below */}
      <input
        ref={fileInputRef}
        type="file"
        accept={`${ACCEPTED_CV_EXTENSIONS},${ACCEPTED_CV_MIME_TYPES.join(',')}`}
        className="hidden"
        onChange={onFileChange}
      />

      {!cvUrl ? (
        // ── Empty state ────────────────────────────────────────────────────
        <div
          className="rounded-[14px] p-8 flex flex-col items-center justify-center text-center"
          style={{ background: '#F9FAFB', border: '2px dashed #E5E7EB', minHeight: 200 }}
        >
          <FileText size={36} className="text-gray-300 mb-3" />
          <div className="text-[14px] font-bold text-gray-500 mb-1">No CV uploaded</div>
          <div className="text-[12px] text-gray-400 mb-3">
            Accepted formats: PDF, DOC, DOCX. Max size: 10MB
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={!candidateId || isUploading}
            className="text-[12px] font-semibold text-white rounded-lg px-4 py-2 inline-flex items-center gap-2 disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
          >
            <Upload size={13} /> {isUploading ? 'Uploading…' : 'Upload CV'}
          </button>
          {validationError && (
            <div className="mt-3 text-[11px] text-red-500">{validationError}</div>
          )}
        </div>
      ) : (
        // ── Preview / Download / Replace ───────────────────────────────────
        <div className="rounded-[14px] overflow-hidden" style={{ border: '1.5px solid #E5E7EB' }}>
          <div
            className="flex items-center justify-between px-4 py-2.5"
            style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}
          >
            <div className="flex items-center gap-2 text-[12px] font-semibold text-gray-600 truncate">
              <FileText size={13} className="shrink-0" />
              <span className="truncate">{headerLabel}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 hover:text-slate-900 rounded-lg px-2 py-1 hover:bg-gray-200 transition-colors"
                title="Download"
              >
                <Download size={12} /> Download
              </a>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white rounded-lg px-2.5 py-1 disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
                title="Replace CV"
              >
                <Upload size={12} /> {isUploading ? 'Uploading…' : 'Replace'}
              </button>
            </div>
          </div>

          {canPreviewInline ? (
            <iframe
              src={cvUrl}
              title={headerLabel}
              className="w-full bg-white"
              style={{ height: PREVIEW_HEIGHT, border: 0 }}
            />
          ) : (
            <div
              className="p-8 flex flex-col items-center justify-center text-center"
              style={{ background: 'white', minHeight: 200 }}
            >
              <FileText size={32} className="text-gray-300 mb-3" />
              <div className="text-[13px] font-semibold text-gray-600 mb-1">
                Inline preview not available
              </div>
              <div className="text-[12px] text-gray-400 mb-3">
                Word documents can&apos;t be previewed in the browser. Use Download to open it.
              </div>
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[12px] font-semibold text-white rounded-lg px-4 py-2"
                style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
              >
                <Download size={13} /> Download {fileLabel}
              </a>
            </div>
          )}

          {validationError && (
            <div className="px-4 py-2 text-[11px] text-red-500 bg-red-50 border-t border-red-100">
              {validationError}
            </div>
          )}
        </div>
      )}

      {/* Cover Letter block — always rendered below the CV (PE-191 AC) */}
      <div
        className="rounded-[14px] mt-6 p-4"
        style={{ background: 'white', border: '1px solid #E5E7EB' }}
      >
        <div className="flex items-center gap-1.5 mb-2">
          <span className="text-[11px] font-black text-gray-400 uppercase tracking-wide">
            Cover Letter
          </span>
          {canEditCoverLetter && !editingCoverLetter && (
            <button
              type="button"
              title="Edit cover letter"
              onClick={() => {
                setCoverLetterDraft(coverLetterText ?? '');
                setEditingCoverLetter(true);
              }}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Pencil size={11} />
            </button>
          )}
        </div>
        {editingCoverLetter ? (
          <div className="space-y-2">
            <textarea
              value={coverLetterDraft}
              onChange={(e) => setCoverLetterDraft(e.target.value)}
              rows={6}
              maxLength={5000}
              disabled={isSavingCoverLetter}
              className="w-full rounded-[10px] px-3 py-2.5 text-[13px] text-gray-900 resize-none focus:outline-none disabled:opacity-50"
              style={{ border: '1.5px solid #E5E7EB' }}
            />
            {coverLetterDraft.length > 4500 && (
              <p className="text-[11px] text-amber-600">
                {5000 - coverLetterDraft.length} characters remaining
              </p>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isSavingCoverLetter || !candidateId}
                onClick={() =>
                  updateCoverLetter(
                    { candidateId: candidateId!, value: coverLetterDraft || null },
                    {
                      onSuccess: () => setEditingCoverLetter(false),
                      onError: () => setEditingCoverLetter(false),
                    },
                  )
                }
                className="px-3 py-1 rounded-lg text-[12px] font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {isSavingCoverLetter ? 'Saving…' : 'Save'}
              </button>
              <button
                type="button"
                disabled={isSavingCoverLetter}
                onClick={() => setEditingCoverLetter(false)}
                className="px-3 py-1 rounded-lg text-[12px] font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : coverLetterText ? (
          <div>
            <pre
              className="text-[13px] text-gray-700 whitespace-pre-wrap font-sans leading-relaxed"
              style={{ margin: 0 }}
            >
              {coverLetterExpanded || coverLetterText.length <= 200
                ? coverLetterText
                : `${coverLetterText.slice(0, 200)}…`}
            </pre>
            {coverLetterText.length > 200 && (
              <button
                type="button"
                onClick={() => setCoverLetterExpanded((v) => !v)}
                className="mt-2 text-[12px] font-medium text-blue-600 hover:text-blue-700 transition-colors"
              >
                {coverLetterExpanded ? 'Show less' : 'Show more'}
              </button>
            )}
          </div>
        ) : (
          <div className="text-[12px] text-gray-400 italic">
            No notes yet — add pre-screen notes here
          </div>
        )}
      </div>
    </>
  );
}
