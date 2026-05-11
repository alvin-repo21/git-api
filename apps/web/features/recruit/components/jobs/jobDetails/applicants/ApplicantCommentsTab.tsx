'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { useDateTimeFormat } from '@/features/recruit/hooks/useDateTimeFormat';

interface Comment {
  id: string;
  author: string;
  body: string;
  created_at: string;
}

interface Props {
  applicantId: string;
  currentUser?: { name?: string; email?: string } | null;
}

export default function ApplicantCommentsTab({ applicantId, currentUser }: Props) {
  const { formatDate, formatTime } = useDateTimeFormat();
  const [comments, setComments] = useState<Comment[]>([]);
  const [body, setBody] = useState('');

  function handleSubmit() {
    const trimmed = body.trim();
    if (!trimmed) return;
    const newComment: Comment = {
      id: crypto.randomUUID(),
      author: currentUser?.name || currentUser?.email || 'You',
      body: trimmed,
      created_at: new Date().toISOString(),
    };
    setComments((prev) => [...prev, newComment]);
    setBody('');
  }

  return (
    <div className="flex flex-col h-full">
      {/* Comment list */}
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3">
        {comments.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-400 text-[12px]">
            No comments yet
          </div>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-semibold text-slate-700">{c.author}</span>
                <span className="text-[11px] text-slate-400">
                  {`${formatDate(c.created_at)} ${formatTime(c.created_at)}`}
                </span>
              </div>
              <p className="text-[13px] text-slate-600 leading-snug">{c.body}</p>
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <div
        className="shrink-0 flex items-center gap-2 px-3 py-2.5"
        style={{ borderTop: '1px solid #F1F5F9' }}
      >
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSubmit()}
          placeholder="Add a comment..."
          className="flex-1 text-[12px] rounded-lg px-3 outline-none"
          style={{
            height: 34,
            border: '1.5px solid #E5E7EB',
            background: '#FAFAFA',
            color: '#374151',
            fontFamily: 'inherit',
          }}
        />
        <button
          onClick={handleSubmit}
          disabled={!body.trim()}
          className="flex items-center justify-center rounded-lg transition-colors disabled:opacity-40"
          style={{ width: 34, height: 34, background: '#1D4ED8', color: 'white', flexShrink: 0 }}
        >
          <Send size={13} />
        </button>
      </div>
    </div>
  );
}
