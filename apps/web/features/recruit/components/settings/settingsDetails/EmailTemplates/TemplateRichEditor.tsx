'use client';
import { useEffect, useImperativeHandle, forwardRef } from 'react';
import { useEditor, EditorContent, Node, Mark, mergeAttributes } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TemplateEditorToolbar from './TemplateEditorToolbar';

const MergeFieldNode = Node.create({
  name: 'mergeField',
  group: 'inline',
  inline: true,
  atom: true,

  addAttributes() {
    return {
      field: {
        default: null,
        parseHTML: (el) => (el as HTMLElement).getAttribute('data-field'),
        renderHTML: (attrs: Record<string, unknown>) => ({ 'data-field': attrs.field }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-field]' }];
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      'span',
      mergeAttributes(HTMLAttributes, {
        contenteditable: 'false',
        style:
          'display:inline-block;background:#EEF2FF;color:#3730A3;border-radius:5px;padding:1px 7px;font-size:11px;font-family:monospace;font-weight:600;line-height:1.6;user-select:none;',
      }),
      `{{${node.attrs.field as string}}}`,
    ];
  },
});

const LinkMark = Mark.create({
  name: 'link',
  inclusive: false,

  addAttributes() {
    return {
      href: { default: null },
      target: { default: '_blank' },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'a[href]',
        getAttrs(el) {
          const href = (el as HTMLElement).getAttribute('href') ?? '';
          if (!/^https?:\/\//i.test(href)) return false;
          return { href, target: '_blank' };
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['a', mergeAttributes(HTMLAttributes, { rel: 'noopener noreferrer' }), 0];
  },
});

function toEditorContent(value: string): string {
  if (!value) return '';
  if (value.trim().startsWith('<')) return value;
  return (
    '<p>' +
    value
      .replace(/\{\{(\w+)\}\}/g, '<span data-field="$1">{{$1}}</span>')
      .replace(/\n/g, '</p><p>') +
    '</p>'
  );
}

export interface RichEditorHandle {
  insertAtCursor: (field: string) => void;
}

interface TemplateRichEditorProps {
  value: string;
  onChange: (v: string) => void;
  mergeFields?: string[];
}

const TemplateRichEditor = forwardRef<RichEditorHandle, TemplateRichEditorProps>(
  function TemplateRichEditor({ value, onChange, mergeFields = [] }, ref) {
    const editor = useEditor({
      immediatelyRender: false,
      extensions: [StarterKit, Underline, MergeFieldNode, LinkMark],
      content: toEditorContent(value),
      onUpdate({ editor: e }) {
        onChange(e.getHTML());
      },
      editorProps: {
        attributes: {
          style: [
            'min-height:320px',
            'padding:16px 18px',
            'outline:none',
            'font-size:14px',
            'line-height:1.7',
            'color:#374151',
            'font-family:Inter,sans-serif',
          ].join(';'),
        },
      },
    });

    useImperativeHandle(
      ref,
      () => ({
        insertAtCursor(field) {
          editor?.chain().focus().insertContent({ type: 'mergeField', attrs: { field } }).run();
        },
      }),
      [editor],
    );

    useEffect(() => {
      if (editor && !editor.isFocused) {
        editor.commands.setContent(toEditorContent(value));
      }
    }, [value, editor]);

    function handleMergeInsert(field: string) {
      editor?.chain().focus().insertContent({ type: 'mergeField', attrs: { field } }).run();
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
        <TemplateEditorToolbar
          editor={editor ?? null}
          mergeFields={mergeFields}
          onMergeInsert={handleMergeInsert}
        />
        <EditorContent editor={editor} />
      </div>
    );
  },
);

export default TemplateRichEditor;
