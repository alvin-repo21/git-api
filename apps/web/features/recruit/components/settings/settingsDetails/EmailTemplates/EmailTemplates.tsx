'use client';

import { useRef, useEffect, useState, ElementType } from 'react';
import {
  Plus,
  Mail,
  Pencil,
  Copy,
  Trash2,
  Search,
  Zap,
  MoreHorizontal,
  Send,
  Eye,
  Calendar,
  FileCheck,
  FileEdit,
} from 'lucide-react';
import { Button, Input } from '@payezy/ui';
import { useUiStore } from '@/features/recruit/stores/uiStore';
import {
  useCreateEmailTemplate,
  useDeactivateEmailTemplate,
  useEmailTemplatesAdmin,
  useUpdateEmailTemplate,
} from '@/features/recruit/hooks/useEmailTemplates';
import type {
  EmailTemplate,
  EmailTemplatePayload,
  EmailTemplateType as TemplateType,
} from '@/features/recruit/api/settings/emailTemplates';
import TemplateEditorDrawer from './TemplateEditorDrawer';
import TemplatePreviewModal from './TemplatePreviewModal';
import SendTestEmailModal from './SendTestEmailModal';
import type { TemplateForm } from './TemplateEditorDrawer';
import { hasAlphanumeric, relativeTime } from './templateUtils';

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

const TYPE_ICONS: Record<TemplateType, { Icon: ElementType; bg: string; color: string }> = {
  INTERVIEW: { Icon: Calendar, bg: '#EFF6FF', color: '#1D4ED8' },
  OFFER: { Icon: FileCheck, bg: '#F0FDF4', color: '#16A34A' },
  CUSTOM: { Icon: FileEdit, bg: '#F3F4F6', color: '#6B7280' },
};

function countMergeFields(t: Pick<EmailTemplate, 'subject' | 'body'>): number {
  const matches = new Set(`${t.subject} ${t.body}`.match(/\{\{\w+\}\}/g) ?? []);
  return matches.size;
}


function MenuItem({
  icon: Icon,
  label,
  onClick,
  danger,
}: {
  icon: ElementType;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[12px] font-semibold transition-colors text-left hover:bg-gray-50"
      style={{ color: danger ? '#EF4444' : '#374151' }}
    >
      <Icon size={13} />
      {label}
    </button>
  );
}

function MoreMenu({
  isProtected,
  onDuplicate,
  onSendTest,
  onDelete,
  onClose,
}: {
  isProtected: boolean;
  onDuplicate: () => void;
  onSendTest: () => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute right-0 top-10 z-30 rounded-xl py-1 overflow-hidden"
      style={{
        minWidth: 180,
        background: 'white',
        boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        border: '1px solid #F1F5F9',
        animation: 'fadeInScale 0.15s ease both',
      }}
    >
      <MenuItem icon={Copy} label="Duplicate" onClick={onDuplicate} />
      <MenuItem icon={Send} label="Send Test Email" onClick={onSendTest} />
      <div className="mx-3 my-1 h-px bg-gray-100" />
      {isProtected ? (
        <div className="flex items-center gap-2.5 px-4 py-2.5 cursor-not-allowed">
          <Trash2 size={13} className="text-gray-300" />
          <span className="text-[12px] font-semibold text-gray-300">Delete</span>
          <span className="ml-auto text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
            Protected
          </span>
        </div>
      ) : (
        <MenuItem icon={Trash2} label="Delete" onClick={onDelete} danger />
      )}
    </div>
  );
}

const EMPTY_FORM: TemplateForm = { name: '', type: '', subject: '', body: '' };
const CATEGORIES: Array<'All' | TemplateType> = ['All', 'INTERVIEW', 'OFFER', 'CUSTOM'];

export default function EmailTemplates() {
  const addToast = useUiStore((s) => s.addToast);
  const { data, isLoading } = useEmailTemplatesAdmin('active');
  const templates: EmailTemplate[] = data?.data ?? [];
  const createTemplate = useCreateEmailTemplate();
  const updateTemplate = useUpdateEmailTemplate();
  const deactivateTemplate = useDeactivateEmailTemplate();

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | TemplateType>('All');
  const [showEditor, setShowEditor] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [form, setForm] = useState<TemplateForm>(EMPTY_FORM);
  const [toDelete, setToDelete] = useState<EmailTemplate | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplate | null>(null);
  const [sendTestTemplate, setSendTestTemplate] = useState<EmailTemplate | null>(null);

  const filtered = templates.filter((t) => {
    const catMatch = activeCategory === 'All' || t.type === activeCategory;
    const q = search.trim().toLowerCase();
    const textMatch = !q || t.name.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q);
    return catMatch && textMatch;
  });

  function openNew() {
    setEditingTemplate(null);
    setForm(EMPTY_FORM);
    setShowEditor(true);
  }

  function openEdit(t: EmailTemplate) {
    setEditingTemplate(t);
    setForm({ name: t.name, type: t.type, subject: t.subject, body: t.body });
    setShowEditor(true);
  }

  function closeEditor() {
    setShowEditor(false);
    setEditingTemplate(null);
    setForm(EMPTY_FORM);
  }

  function handleSave() {
    if (!form.name.trim() || !form.subject.trim() || !form.type) return;
    if (!hasAlphanumeric(form.name) || !hasAlphanumeric(form.subject)) return;
    const payload: EmailTemplatePayload = {
      name: form.name,
      type: form.type,
      subject: form.subject,
      body: form.body,
    };
    if (editingTemplate) {
      updateTemplate.mutate(
        { id: editingTemplate.id, payload },
        {
          onSuccess: () => {
            addToast({ type: 'success', title: 'Template updated' });
            closeEditor();
          },
          onError: (err) => {
            const conflict = (err as { statusCode?: number }).statusCode === 409;
            addToast({
              type: 'error',
              title: conflict ? 'A template with that name already exists' : 'Failed to save template',
            });
          },
        },
      );
    } else {
      createTemplate.mutate(payload, {
        onSuccess: () => {
          addToast({ type: 'success', title: 'Template created' });
          closeEditor();
        },
        onError: (err) => {
          const conflict = (err as { statusCode?: number }).statusCode === 409;
          addToast({
            type: 'error',
            title: conflict ? 'A template with that name already exists' : 'Failed to create template',
          });
        },
      });
    }
  }

  function handleDuplicate(t: EmailTemplate) {
    createTemplate.mutate(
      {
        name: `${t.name} (Copy)`,
        type: 'CUSTOM',
        subject: t.subject,
        body: t.body,
      },
      {
        onSuccess: () => addToast({ type: 'success', title: 'Template duplicated' }),
        onError: () => addToast({ type: 'error', title: 'Failed to duplicate template' }),
      },
    );
  }

  function handleDelete() {
    if (!toDelete) return;
    const id = toDelete.id;
    deactivateTemplate.mutate(id, {
      onSuccess: () => {
        addToast({ type: 'success', title: 'Template removed' });
        setToDelete(null);
      },
      onError: (err) => {
        const status = (err as { statusCode?: number }).statusCode;
        addToast({
          type: 'error',
          title: status === 409 ? 'Protected templates cannot be removed' : 'Failed to remove template',
        });
      },
    });
  }

  function handleSendTest(t: EmailTemplate) {
    setSendTestTemplate(t);
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-linear-to-br from-indigo-50 to-indigo-100 text-indigo-600">
            <Mail size={20} />
          </div>
          <div>
            <h2 className="text-[20px] font-black text-gray-900">Email Templates</h2>
            <p className="text-[13px] text-slate-500 mt-0.5">
              Manage and customise email templates used throughout your hiring process.
            </p>
          </div>
        </div>
        <Button
          variant="primary"
          type="button"
          onClick={openNew}
          className="flex items-center gap-2 px-3 rounded-full text-[12px] font-bold h-9 shrink-0"
        >
          <Plus size={14} />
          New Template
        </Button>
      </div>
      <div className="rounded-3xl overflow-hidden p-6 bg-white/90 backdrop-blur-[20px] border border-black/5 animate-pipelineFadeUp shadow-sm">
        {/* Filter bar */}
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;

            const count =
              cat === 'All' ? templates.length : templates.filter((t) => t.type === cat).length;
            return (
              <Button
                key={cat}
                variant="ghost"
                onClick={() => setActiveCategory(cat)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12px] font-semibold transition-all h-8"
                style={
                  isActive
                    ? { background: '#6366F1', color: '#fff', borderColor: '#6366F1' }
                    : { background: '#F8FAFC', color: '#64748B', borderColor: '#E2E8F0' }
                }
              >
                {cat === 'All' ? 'All' : TYPE_LABELS[cat]}
                <span
                  className="rounded-full py-px leading-none"
                  style={{
                    color: isActive ? 'inherit' : '#64748B',
                  }}
                >
                  ({count})
                </span>
              </Button>
            );
          })}
          <div className="relative ml-auto">
            <Search
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search templates…"
              className="h-9 w-60 pl-8 pr-3 rounded-xl text-[13px] text-slate-700 bg-white border border-gray-200 focus:border-indigo-400 outline-none"
            />
          </div>
        </div>

        {/* Template grid */}
        {isLoading ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
            <Mail size={28} className="mx-auto mb-2 text-slate-300 animate-pulse" />
            <p className="text-[13px] font-medium text-slate-400">Loading templates…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
            <Mail size={28} className="mx-auto mb-2 text-slate-300" />
            <p className="text-[13px] font-medium text-slate-500">No templates found</p>
            <p className="text-[12px] text-slate-400 mt-0.5">
              Try adjusting your filters or search query.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((t) => {
              const { Icon, bg, color } = TYPE_ICONS[t.type];
              const mergeCount = countMergeFields(t);
              return (
                <div
                  key={t.id}
                  className="rounded-2xl border border-gray-100 bg-white p-5 flex flex-col gap-3 hover:border-indigo-200 hover:shadow-sm transition-all"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0"
                        style={{ background: bg }}
                      >
                        <Icon size={18} style={{ color }} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-[14px] font-bold text-gray-900 truncate">{t.name}</p>
                          {t.isProtected && (
                            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600 shrink-0">
                              <Zap size={9} /> Default
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                          {TYPE_LABELS[t.type]}
                        </span>
                      </div>
                    </div>
                    <div className="relative shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId((v) => (v === t.id ? null : t.id));
                        }}
                        className="w-8 h-8 rounded-lg flex items-center justify-center transition-all text-gray-400"
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#F3F4F6';
                          e.currentTarget.style.color = '#374151';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'transparent';
                          e.currentTarget.style.color = '#9CA3AF';
                        }}
                      >
                        <MoreHorizontal size={16} />
                      </button>
                      {openMenuId === t.id && (
                        <MoreMenu
                          isProtected={t.isProtected}
                          onDuplicate={() => {
                            setOpenMenuId(null);
                            handleDuplicate(t);
                          }}
                          onSendTest={() => {
                            setOpenMenuId(null);
                            handleSendTest(t);
                          }}
                          onDelete={() => {
                            setOpenMenuId(null);
                            setToDelete(t);
                          }}
                          onClose={() => setOpenMenuId(null)}
                        />
                      )}
                    </div>
                  </div>

                  {/* Subject */}
                  <div>
                    <p className="text-[12px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
                      Subject
                    </p>
                    <p className="text-[13px] font-medium text-gray-600 leading-relaxed line-clamp-2">
                      {t.subject}
                    </p>
                  </div>

                  {/* Meta */}
                  <p className="text-[11px] font-medium text-gray-400">
                    {mergeCount} merge field{mergeCount !== 1 ? 's' : ''} · Last edited{' '}
                    {relativeTime(t.updatedAt)}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center gap-1 pt-2 border-t border-gray-100">
                    <Button
                      variant="ghost"
                      onClick={() => openEdit(t)}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold text-indigo-500 hover:bg-indigo-50 hover:text-indigo-500 transition-colors h-7.5"
                    >
                      <Pencil size={12} /> Edit
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setPreviewTemplate(t)}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold text-gray-500 hover:bg-gray-100 transition-colors h-7.5"
                    >
                      <Eye size={12} /> Preview
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <p className="text-[12px] font-semibold text-gray-400 mt-3 px-1">
        {templates.length} template{templates.length === 1 ? '' : 's'}
      </p>

      {showEditor && (
        <TemplateEditorDrawer
          isEditing={!!editingTemplate}
          form={form}
          onChange={(patch) => setForm((f) => ({ ...f, ...patch }))}
          onSave={handleSave}
          onClose={closeEditor}
        />
      )}

      {sendTestTemplate && (
        <SendTestEmailModal
          template={sendTestTemplate}
          onClose={() => setSendTestTemplate(null)}
          onSend={(email) => {
            addToast({
              type: 'success',
              title: 'Test email sent',
              description: `Sent to ${email}`,
            });
            setSendTestTemplate(null);
          }}
        />
      )}

      {previewTemplate && (
        <TemplatePreviewModal
          template={previewTemplate}
          onClose={() => setPreviewTemplate(null)}
          onEdit={(tpl) => {
            setPreviewTemplate(null);
            const found = templates.find((t) => t.name === tpl.name && t.subject === tpl.subject);
            if (found) openEdit(found);
          }}
        />
      )}

      {/* Delete confirmation */}
      {toDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={() => setToDelete(null)}
        >
          <div
            className="bg-white p-6 text-center w-120 max-w-full"
            style={{ borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center mb-4">
              <Trash2 size={70} className="text-red-400" />
            </div>
            <h2 className="font-bold text-gray-900 mb-2" style={{ fontSize: 17 }}>
              {toDelete.name}
            </h2>
            <p className="text-[13px] text-gray-500 mb-5 leading-relaxed">
              This template will be removed and stop appearing in the compose dropdown. Sent emails are unaffected.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setToDelete(null)}
                className="flex-1 py-2.5 rounded-full text-[13px] font-bold"
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                className="flex-1 py-2.5 rounded-full text-[13px] font-bold text-white hover:opacity-90"
                style={{ background: '#EF4444' }}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
