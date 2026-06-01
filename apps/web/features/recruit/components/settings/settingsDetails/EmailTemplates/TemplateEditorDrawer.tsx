'use client';

import { useRef, useState } from 'react';
import { Check, Eye, X } from 'lucide-react';
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@payezy/ui';
import TemplatePreviewModal from './TemplatePreviewModal';
import MergeFieldChips from './MergeFieldChips';
import { hasAlphanumeric } from './templateUtils';
import TemplateRichEditor, { RichEditorHandle } from './TemplateRichEditor';

type TemplateType = 'INTERVIEW' | 'OFFER' | 'CUSTOM';

const TYPE_LABELS: Record<TemplateType, string> = {
  INTERVIEW: 'Interview',
  OFFER: 'Offer',
  CUSTOM: 'Custom',
};

const TYPE_COLORS: Record<TemplateType, { bg: string; text: string }> = {
  INTERVIEW: { bg: '#EFF6FF', text: '#1D4ED8' },
  OFFER: { bg: '#F0FDF4', text: '#16A34A' },
  CUSTOM: { bg: '#F3F4F6', text: '#6B7280' },
};

const TYPE_OPTIONS: { value: TemplateType; label: string }[] = [
  { value: 'INTERVIEW', label: 'Interview' },
  { value: 'OFFER', label: 'Offer' },
  { value: 'CUSTOM', label: 'Custom' },
];

const MERGE_FIELDS = ['candidate_name', 'job_title', 'company_name', 'recruiter_name'];

function SubjectInput({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  mergeFields?: string[];
  className?: string;
}) {
  return (
    <Input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="e.g. Thank you for applying to {{job_title}}"
      className={className}
    />
  );
}

export interface TemplateForm {
  name: string;
  type: TemplateType | '';
  subject: string;
  body: string;
}

interface TemplateEditorDrawerProps {
  isEditing: boolean;
  form: TemplateForm;
  onChange: (patch: Partial<TemplateForm>) => void;
  onSave: () => void;
  onClose: () => void;
}

export default function TemplateEditorDrawer({
  isEditing,
  form,
  onChange,
  onSave,
  onClose,
}: TemplateEditorDrawerProps) {
  const editorRef = useRef<RichEditorHandle>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const isDirty = false;
  const saving = false;
  const handleClose = onClose;
  const handleSave = onSave;
  const isNew = !isEditing;

  const nameInvalid = !!form.name.trim() && !hasAlphanumeric(form.name);
  const subjectInvalid = !!form.subject.trim() && !hasAlphanumeric(form.subject);

  const VISIBLE_COUNT = 4;
  const displayFields = showAll ? MERGE_FIELDS : MERGE_FIELDS.slice(0, VISIBLE_COUNT);
  const extraCount = MERGE_FIELDS.length - VISIBLE_COUNT;

  function onPreview(_f: TemplateForm) {
    setShowPreview(true);
  }

  function handleChipInsert(field: string) {
    onChange({ subject: `${form.subject}{{${field}}}` });
  }

  function handleMergeInsert(field: string) {
    editorRef.current?.insertAtCursor(field);
  }

  function handleAddCustomField() {}

  return (
    <>
      <div
        className="fixed inset-0 z-60 h-full"
        style={{ background: 'rgba(15,23,42,0.35)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />
      <div
        className="fixed top-0 right-0 z-60 flex flex-col h-full bg-white shadow-2xl"
        style={{ width: 580, maxWidth: 'calc(100vw - 32px)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ borderBottom: '1px solid #F1F5F9' }}
        >
          <div>
            <h2 className="text-[18px] font-bold text-gray-900">
              {isNew ? 'New Template' : 'Edit Template'}
            </h2>
            {!isNew && <p className="text-[13px] text-gray-400 mt-0.5">{form.name}</p>}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              onClick={() => onPreview(form)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold text-gray-500 transition-all h-8"
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#F3F4F6';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <Eye size={13} /> Preview
            </Button>
            <Button
              variant="ghost"
              onClick={handleClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-600 p-0"
            >
              <X size={16} />
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="block text-[12px] font-semibold text-gray-600 mb-1.5">
                Template Name <span className="text-red-400">*</span>
              </Label>
              <Input
                value={form.name}
                onChange={(e) => onChange({ name: e.target.value })}
                placeholder="e.g. Thank You Email"
                className="h-10 text-[14px] font-medium rounded-[10px] border border-gray-200"
              />
              {nameInvalid && (
                <p className="mt-1 text-[11px] font-medium text-red-500">
                  Must contain at least one letter or number.
                </p>
              )}
            </div>
            <div>
              <Label className="block text-[12px] font-semibold text-gray-600 mb-1.5">
                Template Type
              </Label>
              <Select
                value={form.type}
                onValueChange={(value) => onChange({ type: value as TemplateType })}
              >
                <SelectTrigger className="w-full h-10! text-[14px] font-medium rounded-[10px] border border-gray-200">
                  <SelectValue placeholder="Select template type" />
                </SelectTrigger>
                <SelectContent>
                  {TYPE_OPTIONS.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label className="block text-[12px] font-semibold text-gray-600 mb-1.5">
              Subject Line
            </Label>
            <SubjectInput
              value={form.subject}
              onChange={(v) => onChange({ subject: v })}
              mergeFields={MERGE_FIELDS}
              className="h-10 text-[14px] font-medium rounded-[10px] border border-gray-200"
            />
            {subjectInvalid && (
              <p className="mt-1 text-[11px] font-medium text-red-500">
                Must contain at least one letter or number.
              </p>
            )}
            <div className="mt-2 flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-gray-400 font-medium">Insert:</span>
              {displayFields.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => handleChipInsert(f)}
                  className="px-2 py-0.5 rounded-md text-[10px] font-semibold transition-all"
                  style={{
                    background: '#F3F4F6',
                    border: '1px solid #E5E7EB',
                    color: '#6B7280',
                    fontFamily: 'monospace',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#EEF2FF';
                    e.currentTarget.style.color = '#4338CA';
                    e.currentTarget.style.borderColor = '#C7D2FE';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#F3F4F6';
                    e.currentTarget.style.color = '#6B7280';
                    e.currentTarget.style.borderColor = '#E5E7EB';
                  }}
                >
                  {`{{${f}}}`}
                </button>
              ))}
              {!showAll && extraCount > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="px-2 py-0.5 rounded-md text-[10px] font-semibold text-gray-400 border border-dashed border-gray-300 hover:border-gray-400 transition-all"
                >
                  +{extraCount} more
                </button>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3 mb-2">
              <label className="text-[12px] font-semibold text-gray-600">Email Body</label>
              <div className="h-px flex-1 bg-gray-100" />
            </div>
            <TemplateRichEditor
              ref={editorRef}
              value={form.body}
              onChange={(v) => onChange({ body: v })}
              mergeFields={MERGE_FIELDS}
            />
          </div>

          <div className="pt-1">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-[12px] font-semibold text-gray-600">
                Available Merge Fields
              </span>
              <div className="h-px flex-1 bg-gray-100" />
            </div>
            <MergeFieldChips
              fields={MERGE_FIELDS}
              onInsert={handleMergeInsert}
              onAddCustom={handleAddCustomField}
            />
          </div>
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ borderTop: '1px solid #F1F5F9', background: 'white' }}
        >
          <div className="flex items-center gap-2">
            {isDirty && (
              <div
                className="flex items-center gap-1.5"
                style={{ animation: 'fadeIn 0.2s ease both' }}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span className="text-[11px] font-semibold text-amber-600">Unsaved changes</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-full text-[13px] font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={
                saving ||
                !form.name.trim() ||
                !form.subject.trim() ||
                !form.type ||
                nameInvalid ||
                subjectInvalid
              }
              className="flex items-center gap-2 px-5 py-2 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-40"
              style={{ background: 'linear-gradient(135deg, #4F46E5, #6366F1)' }}
            >
              <Check size={13} />
              {saving ? 'Saving...' : isEditing ? 'Save Template' : 'Create Template'}
            </button>
          </div>
        </div>
      </div>

      {showPreview && (
        <TemplatePreviewModal
          template={form}
          onClose={() => setShowPreview(false)}
          onEdit={() => setShowPreview(false)}
        />
      )}
    </>
  );
}
