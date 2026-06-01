'use client';

import { X, Mail, Pencil } from 'lucide-react';
import { replaceMergeFields, TYPE_ICON_CONFIG } from './templateUtils';
import type { TemplateForm } from './TemplateEditorDrawer';

const TYPE_TO_CONFIG_KEY: Record<
  Exclude<TemplateForm['type'], ''>,
  keyof typeof TYPE_ICON_CONFIG
> = {
  INTERVIEW: 'interview_invite',
  OFFER: 'offer_letter',
  CUSTOM: 'custom',
};

interface TemplatePreviewModalProps {
  template: TemplateForm;
  onClose: () => void;
  onEdit: (template: TemplateForm) => void;
}

export default function TemplatePreviewModal({
  template,
  onClose,
  onEdit,
}: TemplatePreviewModalProps) {
  const cfg = TYPE_ICON_CONFIG[template.type ? TYPE_TO_CONFIG_KEY[template.type] : 'custom'];
  const previewSubject = replaceMergeFields(template.subject);
  const previewBody = replaceMergeFields(template.body);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: 'rgba(15,23,42,0.5)',
        backdropFilter: 'blur(6px)',
        animation: 'fadeIn 0.2s ease both',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white flex flex-col"
        style={{
          width: 640,
          maxHeight: '85vh',
          borderRadius: 24,
          boxShadow: '0 24px 80px rgba(0,0,0,0.18), 0 8px 24px rgba(0,0,0,0.08)',
          animation: 'modalIn 0.25s cubic-bezier(0.16,1,0.3,1) both',
          overflow: 'hidden',
        }}
      >
        <div
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ borderBottom: '1px solid #F1F5F9' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: cfg.bg }}
            >
              <Mail size={16} style={{ color: cfg.color }} />
            </div>
            <div>
              <h2 className="text-[16px] font-bold text-gray-900">Email Preview</h2>
              <p className="text-[12px] text-gray-400">{template.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-600"
          >
            <X size={16} />
          </button>
        </div>

        <div className="shrink-0 px-6 py-4" style={{ borderBottom: '1px solid #F1F5F9' }}>
          {[
            { label: 'From', value: 'recruitment@payezy.com' },
            { label: 'To', value: 'john.smith@email.com' },
            { label: 'Subject', value: previewSubject },
          ].map(({ label, value }) => (
            <div key={label} className="flex gap-3 py-1">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wide w-14 shrink-0 pt-0.5">
                {label}
              </span>
              <span className="text-[13px] font-medium text-gray-800 leading-relaxed">{value}</span>
            </div>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div
            className="rounded-2xl px-8 py-6"
            style={{
              border: '1px solid #F1F5F9',
              background: 'white',
              fontSize: 14,
              lineHeight: 1.7,
              color: '#374151',
              fontFamily: 'Inter, sans-serif',
            }}
            dangerouslySetInnerHTML={{ __html: previewBody }}
          />
          <p className="text-[11px] text-gray-400 text-center mt-3">
            All merge fields shown with sample data. Actual values will be populated when sent.
          </p>
        </div>

        <div
          className="flex items-center justify-end gap-3 px-6 py-4 shrink-0"
          style={{ borderTop: '1px solid #F1F5F9' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-[13px] font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-all"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(template);
            }}
            className="flex items-center gap-2 px-5 py-2 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #4F46E5, #6366F1)' }}
          >
            <Pencil size={13} /> Edit Template
          </button>
        </div>
      </div>
    </div>
  );
}
