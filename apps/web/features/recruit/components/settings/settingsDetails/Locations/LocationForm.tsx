'use client';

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

export const COUNTRIES = [
  'United Kingdom',
  'United States',
  'Canada',
  'Australia',
  'Germany',
  'France',
  'Netherlands',
  'Ireland',
  'Singapore',
  'Other',
];

export const inputStyle: React.CSSProperties = {
  height: 40,
  background: 'white',
  border: '1.5px solid #E5E7EB',
  borderRadius: 10,
  padding: '0 12px',
  fontSize: 14,
  fontWeight: 500,
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
  transition: 'border-color 0.15s',
};

export interface LocationFormData {
  name: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  isHeadquarters: boolean;
  isActive: boolean;
}

export const EMPTY_FORM: LocationFormData = {
  name: '',
  street: '',
  city: '',
  postalCode: '',
  country: 'United Kingdom',
  isHeadquarters: false,
  isActive: true,
};

export function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex items-center gap-2">
      <div
        className="w-5 h-5 rounded flex items-center justify-center transition-all shrink-0"
        style={{
          background: checked ? '#6366F1' : 'white',
          border: `2px solid ${checked ? '#6366F1' : '#D1D5DB'}`,
        }}
      >
        {checked && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path
              d="M1 4L4 7L9 1"
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
      <span className="text-[13px] font-medium text-gray-700">{label}</span>
    </button>
  );
}

export function LocationForm({
  form,
  onChange,
  onSubmit,
  onCancel,
  saving,
  submitLabel,
}: {
  form: LocationFormData;
  onChange: (k: keyof LocationFormData, v: string | boolean) => void;
  onSubmit: () => void;
  onCancel: () => void;
  saving: boolean;
  submitLabel: string;
}) {
  return (
    <div className="space-y-3">
      <div>
        <Label className="block text-[12px] font-semibold text-gray-600 mb-1">
          Location Name <span className="text-red-500">*</span>
        </Label>
        <Input
          style={inputStyle}
          value={form.name}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="e.g. Edinburgh Office"
          onFocus={(e) => (e.currentTarget.style.borderColor = '#6366F1')}
          onBlur={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
        />
      </div>
      <div>
        <Label className="block text-[12px] font-semibold text-gray-600 mb-1">Address</Label>
        <Input
          style={inputStyle}
          value={form.street}
          onChange={(e) => onChange('street', e.target.value)}
          placeholder="Street address"
          onFocus={(e) => (e.currentTarget.style.borderColor = '#6366F1')}
          onBlur={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
        />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label className="block text-[12px] font-semibold text-gray-600 mb-1">City</Label>
          <Input
            style={inputStyle}
            value={form.city}
            onChange={(e) => onChange('city', e.target.value)}
            onFocus={(e) => (e.currentTarget.style.borderColor = '#6366F1')}
            onBlur={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
          />
        </div>
        <div>
          <Label className="block text-[12px] font-semibold text-gray-600 mb-1">Postcode</Label>
          <Input
            style={inputStyle}
            value={form.postalCode}
            onChange={(e) => onChange('postalCode', e.target.value)}
            onFocus={(e) => (e.currentTarget.style.borderColor = '#6366F1')}
            onBlur={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
          />
        </div>
        <div>
          <Label className="block text-[12px] font-semibold text-gray-600 mb-1.5">Country</Label>
          <Select value={form.country} onValueChange={(v) => onChange('country', v)}>
            <SelectTrigger className="w-full h-10 text-[14px] font-medium rounded-[10px] border border-gray-200">
              <SelectValue placeholder="Select country" />
            </SelectTrigger>
            <SelectContent>
              {COUNTRIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex items-center gap-5 mb-3 pt-1">
        <Checkbox
          checked={form.isHeadquarters}
          onChange={(v) => onChange('isHeadquarters', v)}
          label="This is the company headquarters"
        />
      </div>
      <div className="flex items-center justify-end gap-2 pt-1">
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
    </div>
  );
}
