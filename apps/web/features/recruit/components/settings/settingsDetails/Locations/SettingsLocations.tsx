'use client';

import { useState } from 'react';
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  X,
  Building2,
  CheckCircle2,
  Ban,
  RotateCcw,
  CircleCheck,
} from 'lucide-react';
import { useUiStore } from '@/features/recruit/stores/uiStore';
import { Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@payezy/ui';

interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  postcode: string;
  country: string;
  is_headquarters: boolean;
  is_active: boolean;
}

const DUMMY_LOCATIONS: Location[] = [
  {
    id: '1',
    name: 'London HQ',
    address: '1 Canada Square',
    city: 'London',
    postcode: 'E14 5AB',
    country: 'United Kingdom',
    is_headquarters: true,
    is_active: true,
  },
  {
    id: '2',
    name: 'Manchester Office',
    address: '3 Hardman Square',
    city: 'Manchester',
    postcode: 'M3 3EB',
    country: 'United Kingdom',
    is_headquarters: false,
    is_active: true,
  },
  {
    id: '3',
    name: 'Edinburgh Office',
    address: '5 George Street',
    city: 'Edinburgh',
    postcode: 'EH2 2PF',
    country: 'United Kingdom',
    is_headquarters: false,
    is_active: false,
  },
];

const COUNTRIES = [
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

const EMPTY_FORM: Omit<Location, 'id'> = {
  name: '',
  address: '',
  city: '',
  postcode: '',
  country: 'United Kingdom',
  is_headquarters: false,
  is_active: true,
};

const inputStyle: React.CSSProperties = {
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

function Checkbox({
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

function LocationForm({
  form,
  onChange,
  onSubmit,
  onCancel,
  saving,
  submitLabel,
}: {
  form: Omit<Location, 'id'>;
  onChange: (k: keyof Omit<Location, 'id'>, v: string | boolean) => void;
  onSubmit: () => void;
  onCancel: () => void;
  saving: boolean;
  submitLabel: string;
}) {
  return (
    <div className="space-y-3">
      <div>
        <label className="block text-[12px] font-semibold text-gray-600 mb-1">
          Location Name <span className="text-red-500">*</span>
        </label>
        <input
          style={inputStyle}
          value={form.name}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="e.g. Edinburgh Office"
          onFocus={(e) => (e.currentTarget.style.borderColor = '#6366F1')}
          onBlur={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
        />
      </div>
      <div>
        <label className="block text-[12px] font-semibold text-gray-600 mb-1">Address</label>
        <input
          style={inputStyle}
          value={form.address}
          onChange={(e) => onChange('address', e.target.value)}
          placeholder="Street address"
          onFocus={(e) => (e.currentTarget.style.borderColor = '#6366F1')}
          onBlur={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
        />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-[12px] font-semibold text-gray-600 mb-1">City</label>
          <input
            style={inputStyle}
            value={form.city}
            onChange={(e) => onChange('city', e.target.value)}
            onFocus={(e) => (e.currentTarget.style.borderColor = '#6366F1')}
            onBlur={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-gray-600 mb-1">Postcode</label>
          <input
            style={inputStyle}
            value={form.postcode}
            onChange={(e) => onChange('postcode', e.target.value)}
            onFocus={(e) => (e.currentTarget.style.borderColor = '#6366F1')}
            onBlur={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-gray-600 mb-1">Country</label>
          <select
            style={{ ...inputStyle, cursor: 'pointer' }}
            value={form.country}
            onChange={(e) => onChange('country', e.target.value)}
            onFocus={(e) => (e.currentTarget.style.borderColor = '#6366F1')}
            onBlur={(e) => (e.currentTarget.style.borderColor = '#E5E7EB')}
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex items-center gap-6">
        <Checkbox
          checked={form.is_headquarters}
          onChange={(v) => onChange('is_headquarters', v)}
          label="This is the company headquarters"
        />
        <Checkbox
          checked={form.is_active}
          onChange={(v) => onChange('is_active', v)}
          label="Active"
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

export default function SettingsLocations() {
  const addToast = useUiStore((s) => s.addToast);
  const [locations, setLocations] = useState<Location[]>(DUMMY_LOCATIONS);
  const [statusFilter, setStatusFilter] = useState<'active' | 'inactive' | 'all'>('active');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Omit<Location, 'id'>>(EMPTY_FORM);
  const [toDelete, setToDelete] = useState<Location | null>(null);
  const [toDeactivate, setToDeactivate] = useState<Location | null>(null);
  const [toRevert, setToRevert] = useState<Location | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState<Omit<Location, 'id'>>(EMPTY_FORM);

  function startEdit(loc: Location) {
    setEditingId(loc.id);
    setEditForm({
      name: loc.name,
      address: loc.address,
      city: loc.city,
      postcode: loc.postcode,
      country: loc.country,
      is_headquarters: loc.is_headquarters,
      is_active: loc.is_active,
    });
    setShowAdd(false);
  }

  function handleSave() {
    if (!editingId) return;
    setLocations((prev) => {
      let updated = prev.map((l) => (l.id === editingId ? { ...l, ...editForm } : l));
      if (editForm.is_headquarters) {
        updated = updated.map((l) => (l.id !== editingId ? { ...l, is_headquarters: false } : l));
      }
      return updated;
    });
    addToast({ type: 'success', title: 'Location updated' });
    setEditingId(null);
  }

  function handleDelete() {
    if (!toDelete) return;
    setLocations((prev) => prev.filter((l) => l.id !== toDelete.id));
    addToast({ type: 'success', title: 'Location removed' });
    setToDelete(null);
  }

  function confirmSetInactive() {
    if (!toDeactivate) return;
    setLocations((prev) =>
      prev.map((l) => (l.id === toDeactivate.id ? { ...l, is_active: false } : l)),
    );
    addToast({ type: 'success', title: 'Location set to inactive' });
    setToDeactivate(null);
  }

  function confirmRevert() {
    if (!toRevert) return;
    setLocations((prev) => prev.map((l) => (l.id === toRevert.id ? { ...l, is_active: true } : l)));
    addToast({ type: 'success', title: 'Location restored to active' });
    setToRevert(null);
  }

  function handleAdd() {
    if (!addForm.name.trim()) return;
    const newLoc: Location = { id: crypto.randomUUID(), ...addForm };
    setLocations((prev) => {
      const base = addForm.is_headquarters
        ? prev.map((l) => ({ ...l, is_headquarters: false }))
        : [...prev];
      return [...base, newLoc];
    });
    addToast({ type: 'success', title: 'Location added' });
    setShowAdd(false);
    setAddForm(EMPTY_FORM);
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-linear-to-br from-indigo-50 to-indigo-100 text-indigo-600">
            <MapPin size="20" />
          </div>
          <div>
            <h2 className="text-[20px] font-semibold text-slate-800">Office Locations</h2>
            <p className="text-[13px] text-slate-500 mt-0.5">
              Manage your company locations. Used in job postings and candidate filtering.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}
          >
            <SelectTrigger className="h-9 w-32 text-[13px] rounded-full border border-gray-300">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="primary"
            type="button"
            onClick={() => {
              setShowAdd(true);
              setEditingId(null);
            }}
            className="flex items-center gap-2 px-3 py-2 rounded-full text-[12px] font-bold text-white transition-all hover:opacity-90 h-9"
          >
            <Plus size={14} />
            Add Location
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {locations
          .filter((loc) =>
            statusFilter === 'all'
              ? true
              : statusFilter === 'active'
                ? loc.is_active
                : !loc.is_active,
          )
          .map((loc) => (
            <div
              key={loc.id}
              className={`rounded-2xl border bg-white overflow-hidden transition-colors duration-150 ${
                editingId === loc.id
                  ? 'border-indigo-500'
                  : 'border-gray-200 hover:border-indigo-300'
              }`}
            >
              {editingId === loc.id ? (
                <>
                  <div className="flex items-center gap-4 px-5 py-4">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        background: loc.is_headquarters
                          ? 'linear-gradient(135deg, #EDE9FE, #DDD6FE)'
                          : 'linear-gradient(135deg, #EFF6FF, #DBEAFE)',
                      }}
                    >
                      {loc.is_headquarters ? (
                        <Building2 size={16} style={{ color: '#7C3AED' }} />
                      ) : (
                        <MapPin size={16} style={{ color: '#2563EB' }} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[14px] font-bold text-gray-900">{loc.name}</span>
                        {loc.is_headquarters && (
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                            style={{ background: '#EDE9FE', color: '#7C3AED' }}
                          >
                            HQ
                          </span>
                        )}
                        {!loc.is_active && (
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                            style={{ background: '#F3F4F6', color: '#6B7280' }}
                          >
                            Inactive
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-gray-500 truncate mt-0.5">
                        {[loc.address, loc.postcode].filter(Boolean).join(', ')}
                      </p>
                      <p className="text-[12px] text-gray-500 truncate mt-0.5">
                        {[loc.city, loc.country].filter(Boolean).join(', ')}
                      </p>
                    </div>
                    {loc.is_active && (
                      <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                    )}
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        onClick={() => setEditingId(null)}
                        className="h-8 rounded-lg flex items-center justify-center text-indigo-500 bg-indigo-50 hover:bg-indigo-100 transition-all px-3 py-1.5 text-[12px] font-semibold"
                      >
                        Close
                      </Button>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-1">
                    <LocationForm
                      form={editForm}
                      onChange={(k, v) => setEditForm((f) => ({ ...f, [k]: v }))}
                      onSubmit={handleSave}
                      onCancel={() => setEditingId(null)}
                      saving={false}
                      submitLabel="Save Changes"
                    />
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-4 px-5 py-4">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background: loc.is_headquarters
                        ? 'linear-gradient(135deg, #EDE9FE, #DDD6FE)'
                        : 'linear-gradient(135deg, #EFF6FF, #DBEAFE)',
                    }}
                  >
                    {loc.is_headquarters ? (
                      <Building2 size={16} style={{ color: '#7C3AED' }} />
                    ) : (
                      <MapPin size={16} style={{ color: '#2563EB' }} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-bold text-gray-900">{loc.name}</span>
                      {loc.is_headquarters && (
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                          style={{ background: '#EDE9FE', color: '#7C3AED' }}
                        >
                          HQ
                        </span>
                      )}
                      {!loc.is_active && (
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                          style={{ background: '#F3F4F6', color: '#6B7280' }}
                        >
                          Inactive
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-gray-500 truncate mt-0.5">
                      {[loc.address, loc.postcode].filter(Boolean).join(', ')}
                    </p>
                    <p className="text-[12px] text-gray-500 truncate mt-0.5">
                      {[loc.city, loc.country].filter(Boolean).join(', ')}
                    </p>
                  </div>
                  {loc.is_active && (
                    <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                  )}
                  <div className="flex items-center gap-1 shrink-0">
                    {loc.is_active ? (
                      <>
                        <Button
                          variant="ghost"
                          onClick={() => startEdit(loc)}
                          className="h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-all px-3 py-1.5 text-[12px] font-semibold"
                          title="Edit"
                        >
                          <Pencil size={12} /> Edit
                        </Button>
                        <Button
                          variant="ghost"
                          type="button"
                          onClick={() => setToDeactivate(loc)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-amber-50 transition-all p-0"
                          title="Set inactive"
                        >
                          <Ban size={14} className="text-amber-500" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          variant="ghost"
                          onClick={() => setToRevert(loc)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-emerald-50 hover:text-emerald-600 transition-all p-0"
                          title="Restore to active"
                        >
                          <RotateCcw size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => setToDelete(loc)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all p-0"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
      </div>

      {showAdd && (
        <div
          className="rounded-2xl border p-5 mt-2"
          style={{ background: '#F8FAFC', borderColor: '#E2E8F0' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center"
              style={{ background: '#E0F2FE' }}
            >
              <MapPin size={13} style={{ color: '#0284C7' }} />
            </div>
            <span className="text-[13px] font-bold text-gray-700">New Location</span>
            <Button
              variant="ghost"
              onClick={() => setShowAdd(false)}
              className="ml-auto w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-200 transition-all p-0"
            >
              <X size={13} />
            </Button>
          </div>
          <LocationForm
            form={addForm}
            onChange={(k, v) => setAddForm((f) => ({ ...f, [k]: v }))}
            onSubmit={handleAdd}
            onCancel={() => setShowAdd(false)}
            saving={false}
            submitLabel="Add Location"
          />
        </div>
      )}

      <p className="text-[12px] font-semibold text-gray-400 mt-3 px-1">
        {locations.length} location{locations.length === 1 ? '' : 's'}
      </p>

      {toDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}
        >
          <div
            className="bg-white p-6 text-center w-138"
            style={{ borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
          >
            <div className="flex justify-center mb-4">
              <Trash2 size={70} className="text-red-400" />
            </div>
            <h2 className="text-[18px] font-bold text-gray-900 mb-2" style={{ fontSize: 17 }}>
              {toDelete.name}
            </h2>
            <p className="text-[14px] text-gray-500 mb-5 leading-relaxed">
              This location will be removed from the dropdown options. Existing job postings will
              not be affected.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setToDelete(null)}
                className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-all"
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90"
                style={{ background: '#EF4444' }}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {toDeactivate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}
        >
          <div
            className="bg-white p-6 text-center w-138"
            style={{ borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
          >
            <div className="flex justify-center mb-4">
              <Ban size={70} className="text-red-400" />
            </div>
            <h2 className="text-[18px] font-bold text-gray-900 mb-2" style={{ fontSize: 17 }}>
              {toDeactivate.name} to Inactive?
            </h2>
            <p className="text-[14px] text-gray-500 mb-5 leading-relaxed">
              This location will be marked as inactive and hidden from active job posting options.
              You can restore it at any time.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setToDeactivate(null)}
                className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-all"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={confirmSetInactive}
                className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90"
              >
                Set Inactive
              </Button>
            </div>
          </div>
        </div>
      )}

      {toRevert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}
        >
          <div
            className="bg-white p-6 w-138 text-center"
            style={{ borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
          >
            <div className="flex justify-center mb-4">
              <CircleCheck size={70} className="text-green-400" />
            </div>
            <h2 className="text-[18px] font-bold text-gray-900 mb-2" style={{ fontSize: 17 }}>
              {toRevert.name} to Active?
            </h2>
            <p className="text-[14px] text-gray-500 mb-5 leading-relaxed">
              This location will be marked as active and available again in job posting options.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setToRevert(null)}
                className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-all"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={confirmRevert}
                className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-white transition-all hover:opacity-90"
              >
                Restore
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
