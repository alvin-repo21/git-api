'use client';

import { useState } from 'react';
import { useSettingsLocations } from '@/features/recruit/hooks/useSettingsLocations';
import { useCreateLocation } from '@/features/recruit/hooks/useCreateLocation';
import { useUpdateLocation } from '@/features/recruit/hooks/useUpdateLocation';
import { useDeactivateLocation } from '@/features/recruit/hooks/useDeactivateLocation';
import { useActivateLocation } from '@/features/recruit/hooks/useActivateLocation';
import { useDeleteLocation } from '@/features/recruit/hooks/useDeleteLocation';
import type { Location } from '@/features/recruit/api/settings/locations';
import { MapPin, Plus, Pencil, Trash2, X, CheckCircle2, Ban, RotateCcw } from 'lucide-react';
import { useUiStore } from '@/features/recruit/stores/uiStore';
import { Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@payezy/ui';
import { LocationForm, type LocationFormData, EMPTY_FORM } from './LocationForm';
import {
  DeleteLocationModal,
  DeactivateLocationModal,
  RevertLocationModal,
} from './LocationModals';
import Pagination from './Pagination';

export default function SettingsLocations() {
  const addToast = useUiStore((s) => s.addToast);

  const [statusFilter, setStatusFilter] = useState<'active' | 'inactive'>('active');
  const [page, setPage] = useState(1);
  const { data: locationsData, isLoading } = useSettingsLocations(statusFilter, page);
  const locations: Location[] = [...(locationsData?.data ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const totalPages = Math.max(1, locationsData?.meta.totalPages ?? 1);
  const total = locationsData?.meta.total ?? 0;
  const limit = locationsData?.meta.limit ?? 10;
  const rangeStart = total === 0 ? 0 : (page - 1) * limit + 1;
  const rangeEnd = Math.min(page * limit, total);
  const createLocation = useCreateLocation();
  const updateLocation = useUpdateLocation();
  const deactivateLocation = useDeactivateLocation();
  const activateLocation = useActivateLocation();
  const deleteLocation = useDeleteLocation();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLoc, setEditingLoc] = useState<Location | null>(null);
  const [editForm, setEditForm] = useState<LocationFormData>(EMPTY_FORM);
  const [toDelete, setToDelete] = useState<Location | null>(null);
  const [toDeactivate, setToDeactivate] = useState<Location | null>(null);
  const [toRevert, setToRevert] = useState<Location | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState<LocationFormData>(EMPTY_FORM);

  function startEdit(loc: Location) {
    setEditingId(loc.id);
    setEditingLoc(loc);
    setEditForm({
      name: loc.name,
      street: loc.street ?? '',
      city: loc.city ?? '',
      postalCode: loc.postalCode ?? '',
      country: loc.country ?? 'United Kingdom',
      isHeadquarters: false,
      isActive: loc.isActive,
    });
    setShowAdd(false);
  }

  function closeEdit() {
    setEditingId(null);
    setEditingLoc(null);
  }

  function handleSave() {
    if (!editingId || !editingLoc) return;
    const isActiveChanged = editForm.isActive !== editingLoc.isActive;

    updateLocation.mutate(
      {
        id: editingId,
        payload: {
          name: editForm.name,
          street: editForm.street || null,
          city: editForm.city || null,
          postalCode: editForm.postalCode || null,
          country: editForm.country || null,
        },
      },
      {
        onSuccess: () => {
          if (!isActiveChanged) {
            addToast({ type: 'success', title: 'Location updated' });
            closeEdit();
            return;
          }
          const id = editingId;
          if (editForm.isActive) {
            activateLocation.mutate(id, {
              onSuccess: () => {
                addToast({ type: 'success', title: 'Location updated' });
                closeEdit();
                setStatusFilter('active');
              },
              onError: () => addToast({ type: 'error', title: 'Failed to update location status' }),
            });
          } else {
            deactivateLocation.mutate(id, {
              onSuccess: () => {
                addToast({ type: 'success', title: 'Location updated' });
                closeEdit();
                setStatusFilter('inactive');
              },
              onError: (err) => {
                const isInUse = (err as { message?: string }).message?.includes('in use');
                addToast({
                  type: 'error',
                  title: isInUse
                    ? 'This location is used by active jobs or candidates'
                    : 'Failed to update location status',
                });
              },
            });
          }
        },
        onError: () => addToast({ type: 'error', title: 'Failed to update location' }),
      },
    );
  }

  function handleDelete() {
    if (!toDelete) return;
    deleteLocation.mutate(toDelete.id, {
      onSuccess: () => {
        addToast({ type: 'success', title: 'Location removed' });
        setToDelete(null);
      },
      onError: () => addToast({ type: 'error', title: 'Failed to delete location' }),
    });
  }

  function confirmSetInactive() {
    if (!toDeactivate) return;
    deactivateLocation.mutate(toDeactivate.id, {
      onSuccess: () => {
        addToast({ type: 'success', title: 'Location set to inactive' });
        setToDeactivate(null);
        setStatusFilter('inactive');
      },
      onError: (err) => {
        const isInUse = (err as { message?: string }).message?.includes('in use');
        addToast({
          type: 'error',
          title: isInUse
            ? 'This location is used by active jobs or candidates'
            : 'Failed to update location',
        });
      },
    });
  }

  function confirmRevert() {
    if (!toRevert) return;
    activateLocation.mutate(toRevert.id, {
      onSuccess: () => {
        addToast({ type: 'success', title: 'Location restored to active' });
        setToRevert(null);
        setStatusFilter('active');
      },
      onError: () => addToast({ type: 'error', title: 'Failed to update location' }),
    });
  }

  function handleAdd() {
    if (!addForm.name.trim()) return;
    createLocation.mutate(
      {
        name: addForm.name,
        street: addForm.street || null,
        city: addForm.city || null,
        postalCode: addForm.postalCode || null,
        country: addForm.country || null,
      },
      {
        onSuccess: (created) => {
          if (!addForm.isActive) {
            deactivateLocation.mutate(created.id, {
              onSuccess: () => {
                addToast({ type: 'success', title: 'Location added' });
                setShowAdd(false);
                setAddForm(EMPTY_FORM);
                setStatusFilter('inactive');
                setPage(1);
              },
              onError: () => {
                addToast({ type: 'success', title: 'Location added (active)' });
                setShowAdd(false);
                setAddForm(EMPTY_FORM);
              },
            });
          } else {
            addToast({ type: 'success', title: 'Location added' });
            setShowAdd(false);
            setAddForm(EMPTY_FORM);
            setPage(1);
          }
        },
        onError: () => addToast({ type: 'error', title: 'Failed to add location' }),
      },
    );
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
            onValueChange={(v) => {
              setStatusFilter(v as typeof statusFilter);
              setPage(1);
            }}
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

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="rounded-2xl border border-gray-100 bg-white px-5 py-4 h-topbar animate-shimmer"
            />
          ))}
        </div>
      )}

      <div className="space-y-2">
        {!isLoading &&
          locations.map((loc) => (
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
                      style={{ background: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)' }}
                    >
                      <MapPin size={16} style={{ color: '#2563EB' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[14px] font-bold text-gray-900">{loc.name}</span>
                        {!loc.isActive && (
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                            style={{ background: '#F3F4F6', color: '#6B7280' }}
                          >
                            Inactive
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-gray-500 truncate mt-0.5">
                        {[loc.street, loc.postalCode].filter(Boolean).join(', ')}
                      </p>
                      <p className="text-[12px] text-gray-500 truncate mt-0.5">
                        {[loc.city, loc.country].filter(Boolean).join(', ')}
                      </p>
                    </div>
                    {loc.isActive && (
                      <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                    )}
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        onClick={closeEdit}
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
                      onCancel={closeEdit}
                      saving={
                        updateLocation.isPending ||
                        deactivateLocation.isPending ||
                        activateLocation.isPending
                      }
                      submitLabel="Save Changes"
                    />
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-4 px-5 py-4">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={{ background: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)' }}
                  >
                    <MapPin size={16} style={{ color: '#2563EB' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-bold text-gray-900">{loc.name}</span>
                      {!loc.isActive && (
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                          style={{ background: '#F3F4F6', color: '#6B7280' }}
                        >
                          Inactive
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-gray-500 truncate mt-0.5">
                      {[loc.street, loc.postalCode].filter(Boolean).join(', ')}
                    </p>
                    <p className="text-[12px] text-gray-500 truncate mt-0.5">
                      {[loc.city, loc.country].filter(Boolean).join(', ')}
                    </p>
                  </div>
                  {loc.isActive && <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />}
                  <div className="flex items-center gap-1 shrink-0">
                    {loc.isActive ? (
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
            saving={createLocation.isPending}
            submitLabel="Add Location"
          />
        </div>
      )}
      <div className="flex items-center gap-4 py-4">
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-semibold text-gray-400">
            Showing {rangeStart}–{rangeEnd} of {total} locations
          </p>
        </div>
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
      {toDelete && (
        <DeleteLocationModal
          name={toDelete.name}
          onConfirm={handleDelete}
          onClose={() => setToDelete(null)}
        />
      )}

      {toDeactivate && (
        <DeactivateLocationModal
          name={toDeactivate.name}
          onConfirm={confirmSetInactive}
          onClose={() => setToDeactivate(null)}
        />
      )}

      {toRevert && (
        <RevertLocationModal
          name={toRevert.name}
          onConfirm={confirmRevert}
          onClose={() => setToRevert(null)}
        />
      )}
    </div>
  );
}
