'use client';

import { useState } from 'react';
import { Button, Input, Label } from '@payezy/ui';

export interface DepartmentFormData {
  name: string;
  headName: string;
  isActive: boolean;
}

export const EMPTY_FORM: DepartmentFormData = {
  name: '',
  headName: '',
  isActive: true,
};

export function normalizeDeptName(value: string): string {
  const v = value.trim();
  if (!v) return v;
  return v.replace(/\b\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
}

function getNameError(value: string): string {
  const v = value.trim();
  if (!v) return 'Department name is required';
  if (!/[a-zA-Z]/.test(v)) return 'Must contain at least one letter';
  return '';
}

export function DepartmentForm({
  form,
  onChange,
  onSubmit,
  onCancel,
  saving = false,
  submitLabel,
}: {
  form: DepartmentFormData;
  onChange: (updates: Partial<DepartmentFormData>) => void;
  onSubmit: (data: DepartmentFormData) => void;
  onCancel: () => void;
  saving?: boolean;
  submitLabel: string;
}) {
  const [nameError, setNameError] = useState('');

  function handleBlur() {
    const normalized = normalizeDeptName(form.name);
    onChange({ name: normalized });
    setNameError(getNameError(normalized));
  }

  function handleSubmit() {
    const normalized = normalizeDeptName(form.name);
    const error = getNameError(normalized);
    setNameError(error);
    if (error) return;
    onSubmit({ ...form, name: normalized });
  }

  const canSubmit = !saving && !getNameError(normalizeDeptName(form.name));

  return (
    <>
      <div className="grid grid-cols-1 gap-3 mb-3">
        <div>
          <Label className="block text-[12px] font-semibold text-gray-600 mb-1">
            Department Name <span className="text-red-500">*</span>
          </Label>
          <Input
            value={form.name}
            onChange={(e) => { onChange({ name: e.target.value }); setNameError(''); }}
            onBlur={handleBlur}
            placeholder="e.g. Engineering"
            style={nameError ? { borderColor: '#F87171' } : undefined}
          />
          {nameError && <p className="mt-1 text-[11px] text-red-500">{nameError}</p>}
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 py-1">
        <Button
          variant="outline"
          onClick={onCancel}
          className="px-4 py-1.5 rounded-full text-[12px] font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-all h-8"
        >
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={canSubmit === false}
          className="px-4 py-1.5 rounded-full text-[12px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-50 h-8"
        >
          {saving ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </>
  );
}
