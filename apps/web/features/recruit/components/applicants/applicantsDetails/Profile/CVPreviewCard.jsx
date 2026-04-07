'use client';

import { Download, Printer, Maximize2, FileText } from 'lucide-react';

export default function CVPreviewCard({ applicant }) {
  const name = `${applicant.first_name || ''} ${applicant.last_name || ''}`.trim();

  if (!applicant.cv_url) {
    return (
      <div
        className="rounded-[14px] p-8 flex flex-col items-center justify-center text-center"
        style={{ background: '#F9FAFB', border: '2px dashed #E5E7EB', minHeight: 200 }}
      >
        <FileText size={36} className="text-gray-300 mb-3" />
        <div className="text-[14px] font-bold text-gray-500 mb-1">No CV uploaded</div>
        <div className="text-[12px] text-gray-400">This candidate hasn't uploaded a CV yet</div>
      </div>
    );
  }

  return (
    <div className="rounded-[14px] overflow-hidden" style={{ border: '1.5px solid #E5E7EB' }}>
      <div
        className="flex items-center justify-between px-4 py-2.5"
        style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}
      >
        <div className="flex items-center gap-2 text-[12px] font-semibold text-gray-600">
          <FileText size={13} />
          {name} — CV.pdf
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => toast('No file to download', { icon: 'ℹ️' })}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-200 transition-colors"
            title="Download"
          >
            <Download size={13} className="text-gray-500" />
          </button>
          <button
            onClick={() => window.print()}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-200 transition-colors"
            title="Print"
          >
            <Printer size={13} className="text-gray-500" />
          </button>
          <button
            onClick={() => toast('Fullscreen viewer coming soon', { icon: 'ℹ️' })}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-200 transition-colors"
            title="Fullscreen"
          >
            <Maximize2 size={13} className="text-gray-500" />
          </button>
        </div>
      </div>
      <div className="p-8" style={{ background: 'white', minHeight: 320 }}>
        <div className="max-w-sm mx-auto">
          <div className="text-[20px] font-black text-gray-900 mb-1">{name}</div>
          {applicant.current_title && (
            <div className="text-[14px] text-gray-600 mb-3">{applicant.current_title}</div>
          )}
          <div className="space-y-1 text-[13px] text-gray-500 mb-6">
            {applicant.email && <div>{applicant.email}</div>}
            {applicant.phone && <div>{applicant.phone}</div>}
            {applicant.location_city && (
              <div>
                {[applicant.location_city, applicant.location_country].filter(Boolean).join(', ')}
              </div>
            )}
          </div>
          {applicant.education && (
            <>
              <div className="text-[11px] font-black text-gray-400 uppercase tracking-wide mb-2">
                Education
              </div>
              <div className="text-[13px] text-gray-700 mb-4">{applicant.education}</div>
            </>
          )}
          <div
            className="rounded-[10px] p-4 text-center"
            style={{ background: '#F9FAFB', border: '1px dashed #E5E7EB' }}
          >
            <div className="text-[11px] text-gray-400">
              CV preview placeholder — PDF viewer will render uploaded CVs
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
