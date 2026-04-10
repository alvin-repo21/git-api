'use client';

import { useState, useRef } from 'react';
import { Send, AtSign, Paperclip, MessageSquare } from 'lucide-react';
import { nameToColor, relativeTime } from '../Communication/applicantUtils';

interface Comment {
  id: string;
  author_id: string;
  content: string;
  created_at: string;
  profiles: { full_name: string; role: string };
}

const DUMMY_PROFILES = [
  { id: 'u-1', full_name: 'Alex Johnson', role: 'recruiter' },
  { id: 'u-2', full_name: 'Maria Chen', role: 'engineering_lead' },
  { id: 'u-3', full_name: 'Tom Barrett', role: 'senior_engineer' },
];

export function ApplicationsComments({ applicantId: _applicantId }: { applicantId: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [mentionPos, setMentionPos] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  function handleTextChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    setText(val);
    const pos = e.target.selectionStart;
    const before = val.slice(0, pos);
    const atIdx = before.lastIndexOf('@');
    if (atIdx !== -1 && !before.slice(atIdx).includes(' ')) {
      setMentionQuery(before.slice(atIdx + 1));
      setMentionPos(atIdx);
      setMentionOpen(true);
    } else {
      setMentionOpen(false);
    }
  }

  function insertMention(profile: { full_name: string }) {
    const before = text.slice(0, mentionPos);
    const after = text.slice(textareaRef.current?.selectionStart ?? text.length);
    setText(`${before}@${profile.full_name} ${after}`);
    setMentionOpen(false);
    textareaRef.current?.focus();
  }

  const mentionMatches = DUMMY_PROFILES.filter((p) =>
    p.full_name.toLowerCase().includes(mentionQuery.toLowerCase()),
  ).slice(0, 5);

  function handleSend() {
    if (!text.trim()) return;
    setSending(true);
    const newComment: Comment = {
      id: `c-${Date.now()}`,
      author_id: 'u-1',
      content: text.trim(),
      created_at: new Date().toISOString(),
      profiles: { full_name: 'Alex Johnson', role: 'recruiter' },
    };
    setComments((prev) => [...prev, newComment]);
    setText('');
    setSending(false);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSend();
    }
    if (e.key === 'Escape') setMentionOpen(false);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {comments.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3"
              style={{ background: '#F3F4F6' }}
            >
              <MessageSquare size={24} style={{ color: '#9CA3AF' }} />
            </div>
            <div className="text-[14px] font-bold text-gray-700 mb-1">No comments yet</div>
            <div className="text-[12px] text-gray-400 max-w-xs">
              Leave an internal note for your hiring team. Use @ to mention teammates.
            </div>
          </div>
        )}
        {comments.map((c, i) => {
          const authorName = c.profiles?.full_name || 'Team Member';
          const [g1 = '#818CF8', g2 = '#60A5FA'] = nameToColor(authorName) ?? [];
          const isFirst = i === 0 || comments[i - 1]?.author_id !== c.author_id;
          return (
            <div
              key={c.id}
              className={`flex items-start gap-3 ${!isFirst ? 'ml-10 -mt-2' : ''}`}
              style={{ animation: `pipelineFadeUp 0.2s ease ${i * 0.03}s both` }}
            >
              {isFirst && (
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-black shrink-0"
                  style={{ background: `linear-gradient(135deg,${g1},${g2})` }}
                >
                  {authorName
                    .split(' ')
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('')
                    .toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                {isFirst && (
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-[13px] font-bold text-gray-800">{authorName}</span>
                    <span className="text-[11px] text-gray-400">{relativeTime(c.created_at)}</span>
                  </div>
                )}
                <div
                  className="rounded-[12px] px-4 py-2.5 text-[13px] text-gray-700 leading-relaxed"
                  style={{ background: '#F9FAFB', border: '1px solid #F1F5F9' }}
                >
                  {c.content.split(/(@\w[\w\s]*\w)/g).map((part, j) =>
                    part.startsWith('@') ? (
                      <span key={j} className="font-semibold" style={{ color: '#1D4ED8' }}>
                        {part}
                      </span>
                    ) : (
                      part
                    ),
                  )}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="shrink-0 px-6 pb-6 pt-2" style={{ borderTop: '1px solid #F3F4F6' }}>
        <div
          className="rounded-2xl overflow-hidden relative"
          style={{ border: '1.5px solid #E5E7EB' }}
        >
          {mentionOpen && mentionMatches.length > 0 && (
            <div
              className="absolute bottom-full left-0 mb-1 w-56 rounded-xl shadow-lg py-1 z-20"
              style={{ background: 'white', border: '1px solid #E5E7EB' }}
            >
              {mentionMatches.map((p) => {
                const [mg1 = '#818CF8', mg2 = '#60A5FA'] = nameToColor(p.full_name) ?? [];
                return (
                  <button
                    key={p.id}
                    onClick={() => insertMention(p)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 text-left"
                  >
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-black shrink-0"
                      style={{ background: `linear-gradient(135deg,${mg1},${mg2})` }}
                    >
                      {p.full_name
                        .split(' ')
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join('')
                        .toUpperCase()}
                    </div>
                    <div>
                      <div className="text-[12px] font-semibold text-gray-800">{p.full_name}</div>
                      <div className="text-[10px] text-gray-400 capitalize">
                        {p.role?.replace('_', ' ')}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder="Leave an internal note… Use @ to mention a teammate"
            rows={3}
            className="w-full px-4 pt-3 pb-2 text-[13px] text-gray-700 placeholder-gray-400 resize-none outline-none"
            style={{ fontFamily: 'inherit', background: '#FAFAFA' }}
          />
          <div
            className="flex items-center justify-between px-3 pb-3 pt-1"
            style={{ background: '#FAFAFA' }}
          >
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setText((t) => t + '@');
                  textareaRef.current?.focus();
                }}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-gray-200"
                title="Mention someone"
              >
                <AtSign size={13} style={{ color: '#9CA3AF' }} />
              </button>
              <button
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-gray-200"
                title="Attach file"
              >
                <Paperclip size={13} style={{ color: '#9CA3AF' }} />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-gray-400">Ctrl+Enter to send</span>
              <button
                onClick={handleSend}
                disabled={!text.trim() || sending}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-bold text-white transition-all disabled:opacity-40"
                style={{ background: 'linear-gradient(135deg,#1D4ED8,#2563EB)' }}
              >
                <Send size={11} /> {sending ? 'Sending…' : 'Comment'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
