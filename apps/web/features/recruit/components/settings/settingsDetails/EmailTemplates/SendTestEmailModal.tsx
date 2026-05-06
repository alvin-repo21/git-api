'use client';
import { useState } from 'react';
import { X, Send } from 'lucide-react';
import { useSendTestEmailTemplate } from '@/features/recruit/hooks/useEmailTemplates';
import { useUiStore } from '@/features/recruit/stores/uiStore';

interface SendTestEmailModalProps {
  template: { id: string; name: string };
  onClose: () => void;
  onSend: (email: string) => void;
}

export default function SendTestEmailModal({ template, onClose, onSend }: SendTestEmailModalProps) {
  const [email, setEmail] = useState('');
  const sendTest = useSendTestEmailTemplate();
  const sending = sendTest.isPending;
  const addToast = useUiStore((s) => s.addToast);

  function handleSend() {
    const trimmed = email.trim();
    if (!trimmed) return;
    sendTest.mutate(
      { id: template.id, toEmail: trimmed },
      {
        onSuccess: () => onSend(trimmed),
        onError: (err) => {
          const status = (err as { statusCode?: number }).statusCode;
          addToast({
            type: 'error',
            title: status === 400 ? 'Invalid email address' : 'Failed to send test email',
          });
        },
      },
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(4px)', animation: 'fadeIn 0.2s ease both' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-white flex flex-col"
        style={{
          width: 400, borderRadius: 20,
          boxShadow: '0 20px 60px rgba(0,0,0,0.16)',
          animation: 'modalIn 0.25s cubic-bezier(0.16,1,0.3,1) both',
        }}
      >
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #F1F5F9' }}>
          <div>
            <h2 className="text-[16px] font-bold text-gray-900">Send Test Email</h2>
            <p className="text-[12px] text-gray-400 mt-0.5">{template.name}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-all">
            <X size={16} />
          </button>
        </div>

        <div className="px-6 py-5">
          <label className="block text-[12px] font-semibold text-gray-600 mb-1.5">Send to</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="you@email.com"
            className="w-full text-[14px] font-medium text-gray-700 outline-none"
            style={{
              height: 40, background: 'white', border: '1.5px solid #E5E7EB',
              borderRadius: 10, padding: '0 12px', fontFamily: 'inherit',
              transition: 'border-color 0.15s',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#6366F1')}
            onBlur={(e) => (e.target.style.borderColor = '#E5E7EB')}
            autoFocus
          />
          <p className="text-[11px] text-gray-400 mt-2">Test emails use sample data for all merge fields.</p>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4" style={{ borderTop: '1px solid #F1F5F9' }}>
          <button onClick={onClose} className="px-4 py-2 rounded-full text-[13px] font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-all">Cancel</button>
          <button
            onClick={handleSend}
            disabled={sending || !email.trim()}
            className="flex items-center gap-2 px-5 py-2 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg, #4F46E5, #6366F1)' }}>
            <Send size={13} /> {sending ? 'Sending...' : 'Send Test'}
          </button>
        </div>
      </div>
    </div>
  );
}
