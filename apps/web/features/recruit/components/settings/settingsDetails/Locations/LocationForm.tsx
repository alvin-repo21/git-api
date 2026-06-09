'use client';

import { useState } from 'react';
import { UkPostcodeSchema } from '@payezy/contracts';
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
}

export const EMPTY_FORM: LocationFormData = {
  name: '',
  street: '',
  city: '',
  postalCode: '',
  country: 'United Kingdom',
};

type TextField = 'name' | 'street' | 'city' | 'postalCode';
type FieldErrors = Partial<Record<TextField, string>>;

export function normalizeField(key: TextField, value: string): string {
  const v = value.trim();
  if (!v) return v;
  if (key === 'postalCode') {
    const result = UkPostcodeSchema.safeParse(v);
    return result.success ? result.data : v.toUpperCase();
  }
  return v.replace(/\b\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
}

export function getFieldError(key: TextField, value: string): string {
  const v = value.trim();
  if (key === 'name' && !v) return 'Location name is required';
  if (key === 'postalCode') {
    if (!v) return '';
    const result = UkPostcodeSchema.safeParse(v);
    return result.success ? '' : (result.error.issues[0]?.message ?? 'Invalid postcode');
  }
  if (v && !/[a-zA-Z]/.test(v)) return 'Must contain at least one letter';
  return '';
}

function canFormSubmit(form: LocationFormData): boolean {
  const fields: TextField[] = ['name', 'street', 'city', 'postalCode'];
  return fields.every((k) => !getFieldError(k, normalizeField(k, form[k])));
}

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
  onChange: (k: keyof LocationFormData, v: string) => void;
  onSubmit: (data: LocationFormData) => void;
  onCancel: () => void;
  saving: boolean;
  submitLabel: string;
}) {
  const [isHeadquarters, setIsHeadquarters] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  function handleBlur(key: TextField) {
    const normalized = normalizeField(key, form[key]);
    onChange(key, normalized);
    setErrors((prev) => ({ ...prev, [key]: getFieldError(key, normalized) }));
  }

  function handleSubmit() {
    const fields: TextField[] = ['name', 'street', 'city', 'postalCode'];
    const normalized: LocationFormData = {
      name: normalizeField('name', form.name),
      street: normalizeField('street', form.street),
      city: normalizeField('city', form.city),
      postalCode: normalizeField('postalCode', form.postalCode),
      country: form.country,
    };
    const newErrors: FieldErrors = {};
    for (const k of fields) {
      const msg = getFieldError(k, normalized[k]);
      if (msg) newErrors[k] = msg;
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;
    onSubmit(normalized);
  }

  function borderColor(key: TextField, focused: boolean) {
    if (errors[key]) return '#F87171';
    return focused ? '#6366F1' : '#E5E7EB';
  }

  return (
    <div className="space-y-3">
      <div>
        <Label className="block text-[12px] font-semibold text-gray-600 mb-1">
          Location Name <span className="text-red-500">*</span>
        </Label>
        <Input
          style={{ ...inputStyle, borderColor: errors.name ? '#F87171' : '#E5E7EB' }}
          value={form.name}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="e.g. Edinburgh Office"
          onFocus={(e) => (e.currentTarget.style.borderColor = borderColor('name', true))}
          onBlur={(e) => {
            handleBlur('name');
            e.currentTarget.style.borderColor = borderColor('name', false);
          }}
        />
        {errors.name && <p className="mt-1 text-[11px] text-red-500">{errors.name}</p>}
      </div>

      <div>
        <Label className="block text-[12px] font-semibold text-gray-600 mb-1">Address</Label>
        <Input
          style={{ ...inputStyle, borderColor: errors.street ? '#F87171' : '#E5E7EB' }}
          value={form.street}
          onChange={(e) => onChange('street', e.target.value)}
          placeholder="Street address"
          onFocus={(e) => (e.currentTarget.style.borderColor = borderColor('street', true))}
          onBlur={(e) => {
            handleBlur('street');
            e.currentTarget.style.borderColor = borderColor('street', false);
          }}
        />
        {errors.street && <p className="mt-1 text-[11px] text-red-500">{errors.street}</p>}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label className="block text-[12px] font-semibold text-gray-600 mb-1">City</Label>
          <Input
            style={{ ...inputStyle, borderColor: errors.city ? '#F87171' : '#E5E7EB' }}
            value={form.city}
            onChange={(e) => onChange('city', e.target.value)}
            onFocus={(e) => (e.currentTarget.style.borderColor = borderColor('city', true))}
            onBlur={(e) => {
              handleBlur('city');
              e.currentTarget.style.borderColor = borderColor('city', false);
            }}
          />
          {errors.city && <p className="mt-1 text-[11px] text-red-500">{errors.city}</p>}
        </div>

        <div>
          <Label className="block text-[12px] font-semibold text-gray-600 mb-1">Postcode</Label>
          <Input
            style={{ ...inputStyle, borderColor: errors.postalCode ? '#F87171' : '#E5E7EB' }}
            value={form.postalCode}
            onChange={(e) => onChange('postalCode', e.target.value)}
            onFocus={(e) => (e.currentTarget.style.borderColor = borderColor('postalCode', true))}
            onBlur={(e) => {
              handleBlur('postalCode');
              e.currentTarget.style.borderColor = borderColor('postalCode', false);
            }}
          />
          {errors.postalCode && (
            <p className="mt-1 text-[11px] text-red-500">{errors.postalCode}</p>
          )}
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

      <div className="flex items-center gap-6">
        <Checkbox
          checked={isHeadquarters}
          onChange={setIsHeadquarters}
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
          onClick={handleSubmit}
          disabled={saving || !canFormSubmit(form)}
          className="px-4 py-1.5 rounded-full text-[12px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-50 h-8"
        >
          {saving ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </div>
  );
}
