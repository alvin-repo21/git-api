import { useState, useRef } from 'react';
import { X, ChevronDown, Send, Eye, Info } from 'lucide-react';

const MERGE_FIELDS = [
  'CANDIDATE_FIRST_NAME',
  'CANDIDATE_LAST_NAME',
  'CANDIDATE_EMAIL',
  'JOB_TITLE',
  'COMPANY_NAME',
  'HIRING_MANAGER_NAME',
  'INTERVIEW_DATE',
  'INTERVIEW_TIME',
];

const DUMMY_TEMPLATES = {
  Application: [
    {
      id: 'tpl-1',
      name: 'Application Received',
      subject: 'We received your application — {JOB_TITLE}',
      body: 'Hi {CANDIDATE_FIRST_NAME},\n\nThank you for applying for the {JOB_TITLE} role at {COMPANY_NAME}. We have received your application and our team will be in touch shortly.\n\nBest regards,\n{HIRING_MANAGER_NAME}',
    },
    {
      id: 'tpl-2',
      name: 'Application Unsuccessful',
      subject: 'Your application for {JOB_TITLE}',
      body: 'Hi {CANDIDATE_FIRST_NAME},\n\nThank you for taking the time to apply for the {JOB_TITLE} position at {COMPANY_NAME}. After careful consideration, we have decided to move forward with other candidates.\n\nWe wish you the best in your job search.\n\nBest regards,\n{HIRING_MANAGER_NAME}',
    },
  ],
  Interview: [
    {
      id: 'tpl-3',
      name: 'Interview Invitation',
      subject: 'Interview invitation — {JOB_TITLE}',
      body: 'Hi {CANDIDATE_FIRST_NAME},\n\nWe would love to invite you to interview for the {JOB_TITLE} role at {COMPANY_NAME}.\n\nDate: {INTERVIEW_DATE}\nTime: {INTERVIEW_TIME}\n\nPlease confirm your availability by replying to this email.\n\nBest regards,\n{HIRING_MANAGER_NAME}',
    },
    {
      id: 'tpl-4',
      name: 'Interview Confirmation',
      subject: 'Interview confirmed — {JOB_TITLE} on {INTERVIEW_DATE}',
      body: 'Hi {CANDIDATE_FIRST_NAME},\n\nThis is a confirmation of your interview for the {JOB_TITLE} position at {COMPANY_NAME}.\n\nDate: {INTERVIEW_DATE}\nTime: {INTERVIEW_TIME}\n\nWe look forward to speaking with you.\n\nBest regards,\n{HIRING_MANAGER_NAME}',
    },
  ],
};

function resolveMergeFields(text, applicant, job) {
  if (!text) return '';
  return text
    .replace(/\{CANDIDATE_FIRST_NAME\}/g, applicant?.first_name || '')
    .replace(/\{CANDIDATE_LAST_NAME\}/g, applicant?.last_name || '')
    .replace(/\{CANDIDATE_EMAIL\}/g, applicant?.email || '')
    .replace(/\{JOB_TITLE\}/g, job?.title || '')
    .replace(/\{COMPANY_NAME\}/g, 'PayEzy')
    .replace(/\{HIRING_MANAGER_NAME\}/g, 'Hiring Manager')
    .replace(/\{INTERVIEW_DATE\}/g, '')
    .replace(/\{INTERVIEW_TIME\}/g, '');
}

export default function EmailComposePanel({ open, onClose, applicant, job }) {
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [visibility, setVisibility] = useState('team');
  const [preview, setPreview] = useState(false);
  const bodyRef = useRef(null);

  function applyTemplate(tpl) {
    setSelectedTemplate(tpl);
    setSubject(tpl.subject || '');
    setBody(tpl.body || '');
    setTemplateOpen(false);
  }

  function insertMergeField(field) {
    const insertion = `{${field}}`;
    if (bodyRef.current) {
      const start = bodyRef.current.selectionStart;
      const end = bodyRef.current.selectionEnd;
      setBody(body.slice(0, start) + insertion + body.slice(end));
      setTimeout(() => {
        bodyRef.current.selectionStart = start + insertion.length;
        bodyRef.current.selectionEnd = start + insertion.length;
        bodyRef.current.focus();
      }, 0);
    } else {
      setBody((b) => b + insertion);
    }
  }

  function handleSend() {
    if (!subject.trim() || !body.trim()) return;
    setSubject('');
    setBody('');
    setSelectedTemplate(null);
    onClose();
  }

  if (!open) return null;

  const resolvedSubject = resolveMergeFields(subject, applicant, job);
  const resolvedBody = resolveMergeFields(body, applicant, job);

  return (
    <>
      <div className="fixed inset-0 z-40 h-full bg-black/20" onClick={onClose} />
      <div
        className="fixed right-0 top-0 bottom-0 z-50 flex flex-col h-full shadow-2xl"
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
                {selectedTemplate ? selectedTemplate.name : 'Select a template (optional)'}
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
                      onClick={() => {
                        setSelectedTemplate(null);
                        setSubject('');
                        setBody('');
                        setTemplateOpen(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-[12px] text-gray-400 hover:bg-gray-50 border-b"
                      style={{ borderColor: '#F3F4F6' }}
                    >
                      No template — write from scratch
                    </button>
                    {Object.entries(DUMMY_TEMPLATES).map(([cat, tpls]) => (
                      <div key={cat}>
                        <div
                          className="px-4 py-1.5 text-[10px] font-black text-gray-400 uppercase tracking-wide"
                          style={{ background: '#FAFAFA' }}
                        >
                          {cat}
                        </div>
                        {tpls.map((t) => (
                          <button
                            key={t.id}
                            onClick={() => applyTemplate(t)}
                            className="w-full text-left px-4 py-2.5 hover:bg-gray-50 flex items-center justify-between"
                          >
                            <div>
                              <div className="text-[13px] font-semibold text-gray-800">
                                {t.name}
                              </div>
                              {t.subject && (
                                <div className="text-[11px] text-gray-400 truncate">
                                  {t.subject}
                                </div>
                              )}
                            </div>
                            {selectedTemplate?.id === t.id && (
                              <div
                                className="w-2 h-2 rounded-full"
                                style={{ background: '#22C55E' }}
                              />
                            )}
                          </button>
                        ))}
                      </div>
                    ))}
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
              placeholder="Enter subject…"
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
                <div style={{ whiteSpace: 'pre-wrap' }}>{resolvedBody || '(no message)'}</div>
              </div>
            ) : (
              <textarea
                ref={bodyRef}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Type your message here…"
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

          {/* Visibility */}
          <div>
            <label className="block text-[11px] font-black text-gray-500 uppercase tracking-wide mb-1.5">
              Visibility
            </label>
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
              className="w-full px-3 py-2.5 rounded-[10px] text-[13px] outline-none"
              style={{
                border: '1.5px solid #E5E7EB',
                fontFamily: 'inherit',
                color: '#374151',
                background: 'white',
              }}
            >
              <option value="team">Visible to Hiring Team</option>
              <option value="private">Private (only me)</option>
              <option value="hiring_contributors">Hiring Contributors</option>
            </select>
          </div>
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
            disabled={!subject.trim() || !body.trim()}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
          >
            <Send size={13} /> Send Email
          </button>
        </div>
      </div>
    </>
  );
}
