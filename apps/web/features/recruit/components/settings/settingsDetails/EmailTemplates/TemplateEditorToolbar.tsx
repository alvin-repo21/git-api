'use client';
import { useState, useRef, useEffect, ElementType } from 'react';
import { Bold, Italic, Underline, Link, List, ListOrdered, Braces, ChevronDown } from 'lucide-react';
import type { Editor } from '@tiptap/react';

interface ToolbarBtnProps {
  icon: ElementType;
  title: string;
  onClick: () => void;
  active?: boolean | undefined;
  disabled?: boolean | undefined;
}

function ToolbarBtn({ icon: Icon, title, onClick, active, disabled }: ToolbarBtnProps) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onMouseDown={(e) => {
        e.preventDefault();
        if (!disabled) onClick();
      }}
      className="w-8 h-8 rounded-lg flex items-center justify-center transition-all shrink-0 disabled:opacity-40"
      style={{ background: active ? '#EEF2FF' : 'transparent', color: active ? '#4F46E5' : '#6B7280' }}
      onMouseEnter={(e) => { if (!active && !disabled) e.currentTarget.style.background = '#F3F4F6'; }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
    >
      <Icon size={14} />
    </button>
  );
}

function Divider() {
  return <div className="w-px self-stretch mx-1" style={{ background: '#F1F5F9' }} />;
}

export interface TemplateEditorToolbarProps {
  editor: Editor | null;
  mergeFields: string[];
  onMergeInsert: (field: string) => void;
}

export default function TemplateEditorToolbar({ editor, mergeFields, onMergeInsert }: TemplateEditorToolbarProps) {
  const [showMergeMenu, setShowMergeMenu] = useState(false);
  const mergeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (mergeRef.current && !mergeRef.current.contains(e.target as Node)) setShowMergeMenu(false);
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  function insertLink() {
    const raw = window.prompt('Enter URL:');
    if (!raw) return;
    const url = raw.trim();
    if (!/^https?:\/\//i.test(url)) {
      window.alert('Only https:// or http:// URLs are allowed.');
      return;
    }
    editor?.chain().focus().setMark('link', { href: url, target: '_blank' }).run();
  }

  const off = !editor;

  return (
    <div
      className="flex items-center gap-0.5 px-3 py-2 flex-wrap"
      style={{ background: 'white', borderBottom: '1px solid #F1F5F9' }}
    >
      <ToolbarBtn icon={Bold} title="Bold" disabled={off} onClick={() => editor?.chain().focus().toggleBold().run()} active={editor?.isActive('bold')} />
      <ToolbarBtn icon={Italic} title="Italic" disabled={off} onClick={() => editor?.chain().focus().toggleItalic().run()} active={editor?.isActive('italic')} />
      <ToolbarBtn icon={Underline} title="Underline" disabled={off} onClick={() => editor?.chain().focus().toggleUnderline().run()} active={editor?.isActive('underline')} />
      <Divider />
      <ToolbarBtn icon={Link} title="Insert Link" disabled={off} onClick={insertLink} />
      <Divider />
      <ToolbarBtn icon={List} title="Bullet List" disabled={off} onClick={() => editor?.chain().focus().toggleBulletList().run()} active={editor?.isActive('bulletList')} />
      <ToolbarBtn icon={ListOrdered} title="Numbered List" disabled={off} onClick={() => editor?.chain().focus().toggleOrderedList().run()} active={editor?.isActive('orderedList')} />
      <Divider />

      <div ref={mergeRef} className="relative">
        <button
          type="button"
          disabled={off}
          onMouseDown={(e) => { e.preventDefault(); setShowMergeMenu((v) => !v); }}
          className="flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-[12px] font-semibold transition-all shrink-0 disabled:opacity-40"
          style={{ background: showMergeMenu ? '#EEF2FF' : 'transparent', color: showMergeMenu ? '#4F46E5' : '#6B7280' }}
          onMouseEnter={(e) => { if (!showMergeMenu) e.currentTarget.style.background = '#F3F4F6'; }}
          onMouseLeave={(e) => { if (!showMergeMenu) e.currentTarget.style.background = 'transparent'; }}
        >
          <Braces size={13} />
          Merge Field
          <ChevronDown size={11} style={{ transform: showMergeMenu ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.15s' }} />
        </button>

        {showMergeMenu && (
          <div
            className="absolute left-0 top-10 z-30 rounded-xl overflow-hidden"
            style={{
              minWidth: 200,
              background: 'white',
              boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              border: '1px solid #F1F5F9',
              animation: 'dropdownIn 0.15s ease both',
              maxHeight: 260,
              overflowY: 'auto',
            }}
          >
            {mergeFields.map((f) => (
              <button
                key={f}
                type="button"
                onMouseDown={(e) => { e.preventDefault(); onMergeInsert(f); setShowMergeMenu(false); }}
                className="w-full flex items-center px-4 py-2 text-[12px] font-mono text-gray-600 transition-colors text-left hover:bg-gray-50"
              >
                {`{{${f}}}`}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
