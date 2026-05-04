'use client';
import { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import TemplateEditorToolbar from './TemplateEditorToolbar';
function highlightMergeFields(html: string): string {
  return html.replace(
    /\{\{(\w+)\}\}/g,
    '<span class="merge-token" contenteditable="false" style="display:inline-block;background:#EEF2FF;color:#3730A3;border-radius:5px;padding:1px 7px;font-size:11px;font-family:monospace;font-weight:600;line-height:1.6;user-select:none;">{{$1}}</span>',
  );
}

export interface RichEditorHandle {
  insertAtCursor: (text: string) => void;
}

interface TemplateRichEditorProps {
  value: string;
  onChange: (v: string) => void;
  mergeFields?: string[];
}

const TemplateRichEditor = forwardRef<RichEditorHandle, TemplateRichEditorProps>(
  function TemplateRichEditor({ value, onChange, mergeFields = [] }, ref) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isInitialized = useRef(false);
  const savedRangeRef = useRef<Range | null>(null);

  useImperativeHandle(ref, () => ({
    insertAtCursor(text) {
      editorRef.current?.focus();
      let inserted = false;
      if (savedRangeRef.current) {
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(savedRangeRef.current);
        }
        document.execCommand(
          'insertHTML',
          false,
          `<span class="merge-token" contenteditable="false" style="display:inline-block;background:#EEF2FF;color:#3730A3;border-radius:5px;padding:1px 7px;font-size:11px;font-family:monospace;font-weight:600;line-height:1.6;user-select:none;">{{${text}}}</span>&nbsp;`,
        );
        inserted = true;
      }
      if (!inserted) {
        document.execCommand(
          'insertHTML',
          false,
          `<span class="merge-token" contenteditable="false" style="display:inline-block;background:#EEF2FF;color:#3730A3;border-radius:5px;padding:1px 7px;font-size:11px;font-family:monospace;font-weight:600;line-height:1.6;user-select:none;">{{${text}}}</span>&nbsp;`,
        );
      }
      notifyChange();
    },
  }));

  function saveRange() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  }

  function notifyChange() {
    if (editorRef.current && onChange) {
      const html = editorRef.current.innerHTML;
      const stripped = html
        .replace(/<span class="merge-token"[^>]*>(\{\{\w+\}\})<\/span>/g, '$1')
        .replace(/&nbsp;/g, ' ');
      onChange(stripped);
    }
  }

  useEffect(() => {
    if (editorRef.current && !isInitialized.current) {
      editorRef.current.innerHTML = highlightMergeFields(value || '');
      isInitialized.current = true;
    }
  }, []);

  useEffect(() => {
    if (editorRef.current && isInitialized.current) {
      const activeEl = document.activeElement;
      if (activeEl !== editorRef.current) {
        editorRef.current.innerHTML = highlightMergeFields(value || '');
      }
    }
  }, [value]);

  function handleMergeInsert(field: string) {
    editorRef.current?.focus();
    if (savedRangeRef.current) {
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(savedRangeRef.current);
      }
    }
    document.execCommand(
      'insertHTML',
      false,
      `<span class="merge-token" contenteditable="false" style="display:inline-block;background:#EEF2FF;color:#3730A3;border-radius:5px;padding:1px 7px;font-size:11px;font-family:monospace;font-weight:600;line-height:1.6;user-select:none;">{{${field}}}</span>&nbsp;`,
    );
    notifyChange();
  }

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: '1.5px solid #E5E7EB', transition: 'border-color 0.15s' }}
      onFocusCapture={(e) => (e.currentTarget.style.borderColor = '#6366F1')}
      onBlurCapture={(e) => {
        e.currentTarget.style.borderColor = '#E5E7EB';
      }}
    >
      <TemplateEditorToolbar editorRef={editorRef} mergeFields={mergeFields} onMergeInsert={handleMergeInsert} />
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={notifyChange}
        onMouseUp={saveRange}
        onKeyUp={saveRange}
        onFocus={saveRange}
        style={{
          minHeight: 320,
          padding: '16px 18px',
          outline: 'none',
          fontSize: 14,
          lineHeight: 1.7,
          color: '#374151',
          fontFamily: 'Inter, sans-serif',
          background: 'white',
          overflowY: 'auto',
        }}
      />
    </div>
  );
});

export default TemplateRichEditor;
