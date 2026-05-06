'use client';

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

export function DepartmentForm({
  form,
  onChange,
  onSubmit,
  onCancel,
  saving = false,
  submitLabel,
  showActiveToggle = false,
}: {
  form: DepartmentFormData;
  onChange: (updates: Partial<DepartmentFormData>) => void;
  onSubmit: () => void;
  onCancel: () => void;
  saving?: boolean;
  submitLabel: string;
  showActiveToggle?: boolean;
}) {
  return (
    <>
      <div className="grid grid-cols-1 gap-3 mb-3">
        <div>
          <Label className="block text-[12px] font-semibold text-gray-600 mb-1">
            Department Name <span className="text-red-500">*</span>
          </Label>
          <Input
            value={form.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="e.g. Engineering"
          />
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
          onClick={onSubmit}
          disabled={saving || !form.name.trim()}
          className="px-4 py-1.5 rounded-full text-[12px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-50 h-8"
        >
          {saving ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </>
  );
}
