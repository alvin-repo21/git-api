'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  Lock,
  RotateCcw,
  Shield,
  Users,
} from 'lucide-react';

import {
  RECRUIT_ACCESS_LEVELS,
  type RecruitAccessLevel,
  type RecruitPermissionDescriptorDto,
} from '@payezy/contracts';

import { useResetRolePermissions } from '@/features/recruit/hooks/useResetRolePermissions';
import { useRolePermissions } from '@/features/recruit/hooks/useRolePermissions';
import { useUpdateRolePermissions } from '@/features/recruit/hooks/useUpdateRolePermissions';
import {
  ACCESS_LEVEL_DESCRIPTIONS,
  ACCESS_LEVEL_LABELS,
} from '@/features/recruit/lib/access-level';
import { useUiStore } from '@/features/recruit/stores/uiStore';

import ConfirmDialog from './ConfirmDialog';

const ROLES: RecruitAccessLevel[] = [
  RECRUIT_ACCESS_LEVELS.ADMIN,
  RECRUIT_ACCESS_LEVELS.HR_MANAGER,
  RECRUIT_ACCESS_LEVELS.RECRUITER,
  RECRUIT_ACCESS_LEVELS.HIRING_MANAGER,
];

const ROLE_THEME: Record<
  RecruitAccessLevel,
  { tint: string; ring: string; text: string; icon: React.ReactNode }
> = {
  ADMIN: {
    tint: 'linear-gradient(135deg, #EDE9FE, #DDD6FE)',
    ring: '#8B5CF6',
    text: '#6D28D9',
    icon: <Crown size={14} />,
  },
  HR_MANAGER: {
    tint: 'linear-gradient(135deg, #FCE7F3, #FBCFE8)',
    ring: '#EC4899',
    text: '#BE185D',
    icon: <Shield size={14} />,
  },
  RECRUITER: {
    tint: 'linear-gradient(135deg, #D1FAE5, #A7F3D0)',
    ring: '#10B981',
    text: '#047857',
    icon: <Users size={14} />,
  },
  HIRING_MANAGER: {
    tint: 'linear-gradient(135deg, #DBEAFE, #BFDBFE)',
    ring: '#3B82F6',
    text: '#1D4ED8',
    icon: <CheckCircle2 size={14} />,
  },
};

type Draft = Record<RecruitAccessLevel, Set<string>>;

function buildDraftFromData(rows: { role: RecruitAccessLevel; permissions: string[] }[]): Draft {
  const draft = ROLES.reduce((acc, role) => ({ ...acc, [role]: new Set<string>() }), {} as Draft);
  for (const row of rows) {
    draft[row.role] = new Set(row.permissions);
  }
  return draft;
}

function setsEqual(a: Set<string>, b: Set<string>): boolean {
  if (a.size !== b.size) return false;
  for (const v of a) if (!b.has(v)) return false;
  return true;
}

interface DescriptorByGroup {
  group: string;
  items: RecruitPermissionDescriptorDto[];
}

function groupDescriptors(descriptors: RecruitPermissionDescriptorDto[]): DescriptorByGroup[] {
  const groupOrder: string[] = [];
  const byGroup = new Map<string, RecruitPermissionDescriptorDto[]>();
  for (const d of descriptors) {
    if (!byGroup.has(d.group)) {
      byGroup.set(d.group, []);
      groupOrder.push(d.group);
    }
    byGroup.get(d.group)!.push(d);
  }
  return groupOrder.map((group) => ({ group, items: byGroup.get(group)! }));
}

export default function RolePermissionsSection() {
  const { data, isLoading, error } = useRolePermissions();
  const updateMutation = useUpdateRolePermissions();
  const resetMutation = useResetRolePermissions();
  const addToast = useUiStore((s) => s.addToast);

  const [draft, setDraft] = useState<Draft | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
  const [confirmReset, setConfirmReset] = useState(false);

  // Sync draft when server data lands or refreshes.
  useEffect(() => {
    if (data) setDraft(buildDraftFromData(data.roles));
  }, [data]);

  const groups = useMemo(() => (data ? groupDescriptors(data.availablePermissions) : []), [data]);

  const baseline = useMemo(() => (data ? buildDraftFromData(data.roles) : null), [data]);

  const dirtyRoles = useMemo<RecruitAccessLevel[]>(() => {
    if (!draft || !baseline) return [];
    return ROLES.filter((r) => !setsEqual(draft[r], baseline[r]));
  }, [draft, baseline]);

  const isDirty = dirtyRoles.length > 0;

  function toggle(role: RecruitAccessLevel, key: string): void {
    // ADMIN row is system-managed — no permission can be removed or added by anyone.
    // Backend's ADMIN_PROTECTED guard enforces a subset; UI locks all ADMIN cells
    // to make the policy explicit ("ADMIN always has full access").
    if (role === RECRUIT_ACCESS_LEVELS.ADMIN) return;
    setDraft((prev) => {
      if (!prev) return prev;
      const nextSet = new Set(prev[role]);
      if (nextSet.has(key)) nextSet.delete(key);
      else nextSet.add(key);
      return { ...prev, [role]: nextSet };
    });
  }

  function toggleGroup(group: string): void {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });
  }

  async function handleSave(): Promise<void> {
    if (!draft) return;
    const failures: string[] = [];
    await Promise.all(
      dirtyRoles.map(async (role) => {
        try {
          await updateMutation.mutateAsync({
            role,
            permissions: Array.from(draft[role]),
          });
        } catch (err) {
          const message =
            (err as { error?: { message?: string }; message?: string }).error?.message ??
            (err as Error).message ??
            'Save failed';
          failures.push(`${ACCESS_LEVEL_LABELS[role]}: ${message}`);
        }
      }),
    );
    if (failures.length === 0) {
      addToast({
        type: 'success',
        title: 'Permissions updated',
        description: `Saved changes for ${dirtyRoles.map((r) => ACCESS_LEVEL_LABELS[r]).join(', ')}.`,
      });
    } else {
      addToast({
        type: 'error',
        title: 'Some changes failed',
        description: failures.join(' · '),
      });
    }
  }

  async function handleReset(): Promise<void> {
    setConfirmReset(false);
    try {
      await resetMutation.mutateAsync();
      addToast({
        type: 'success',
        title: 'Permissions reset',
        description: 'All roles restored to default permissions.',
      });
    } catch (err) {
      const message =
        (err as { error?: { message?: string }; message?: string }).error?.message ??
        (err as Error).message ??
        'Reset failed';
      addToast({ type: 'error', title: 'Reset failed', description: message });
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-semibold text-slate-800">Role permissions</h2>
          <p className="text-[13px] text-slate-500">
            Configure what each role can do across the recruitment workflow. Changes apply instantly
            on the next API request for any user in that role.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            disabled={resetMutation.isPending}
            className="flex items-center gap-1.5 text-[13px] font-medium text-slate-600 hover:text-slate-900 rounded-[8px] px-3 disabled:opacity-60 transition-colors"
            style={{ height: 34, border: '1px solid #E5E7EB', background: 'white' }}
          >
            <RotateCcw size={13} />
            Reset to default
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!isDirty || updateMutation.isPending}
            className="flex items-center gap-1.5 text-[13px] font-semibold text-white rounded-xl px-4 transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ height: 36, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
          >
            {updateMutation.isPending
              ? 'Saving…'
              : isDirty
                ? `Save changes (${dirtyRoles.length})`
                : 'Save changes'}
          </button>
        </div>
      </header>

      {/* Role summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {ROLES.map((role) => {
          const theme = ROLE_THEME[role];
          const count = draft ? draft[role].size : 0;
          const dirty = dirtyRoles.includes(role);
          return (
            <div
              key={role}
              className="flex flex-col gap-2 rounded-[12px] px-4 py-3 border bg-white"
              style={{ borderColor: dirty ? theme.ring : '#E5E7EB' }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="flex items-center justify-center rounded-full"
                  style={{
                    width: 26,
                    height: 26,
                    background: theme.tint,
                    color: theme.text,
                  }}
                >
                  {theme.icon}
                </span>
                <span className="text-[13px] font-semibold text-slate-800">
                  {ACCESS_LEVEL_LABELS[role]}
                </span>
                {dirty && (
                  <span
                    className="ml-auto text-[10px] font-semibold rounded-full px-2 py-0.5"
                    style={{ background: theme.tint, color: theme.text }}
                  >
                    Unsaved
                  </span>
                )}
              </div>
              <p className="text-[11.5px] text-slate-500 leading-snug">
                {ACCESS_LEVEL_DESCRIPTIONS[role]}
              </p>
              <div className="text-[11px] text-slate-400">
                {count} permission{count === 1 ? '' : 's'}
              </div>
            </div>
          );
        })}
      </div>

      {isLoading && (
        <div className="rounded-[12px] border border-slate-100 bg-white px-6 py-8 text-center text-[13px] text-slate-500">
          Loading role permissions…
        </div>
      )}

      {!!error && (
        <div
          className="rounded-[8px] px-3 py-2.5 text-[12px] text-red-700"
          style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}
        >
          Failed to load role permissions.
        </div>
      )}

      {!isLoading && !error && draft && (
        <PermissionMatrix
          groups={groups}
          draft={draft}
          collapsedGroups={collapsedGroups}
          onToggle={toggle}
          onToggleGroup={toggleGroup}
        />
      )}

      <ConfirmDialog
        open={confirmReset}
        title="Reset all roles to default?"
        description="This restores ADMIN, HR Manager, Recruiter and Hiring Manager permissions to the seeded defaults. Any local edits will be lost."
        confirmLabel="Reset to default"
        cancelLabel="Keep changes"
        tone="default"
        isPending={resetMutation.isPending}
        onConfirm={handleReset}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  );
}

interface MatrixProps {
  groups: DescriptorByGroup[];
  draft: Draft;
  collapsedGroups: Set<string>;
  onToggle: (role: RecruitAccessLevel, key: string) => void;
  onToggleGroup: (group: string) => void;
}

function PermissionMatrix({
  groups,
  draft,
  collapsedGroups,
  onToggle,
  onToggleGroup,
}: MatrixProps) {
  return (
    <div
      className="rounded-[12px] border bg-white overflow-hidden"
      style={{ borderColor: '#E5E7EB' }}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="bg-slate-50">
              <th
                className="text-left px-4 py-3 font-semibold text-slate-700"
                style={{ minWidth: 280 }}
              >
                Permission
              </th>
              {ROLES.map((role) => {
                const theme = ROLE_THEME[role];
                return (
                  <th
                    key={role}
                    className="text-center px-3 py-3 font-semibold"
                    style={{ minWidth: 130, color: theme.text }}
                  >
                    <div className="flex items-center justify-center gap-1">
                      {theme.icon}
                      {ACCESS_LEVEL_LABELS[role]}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {groups.map(({ group, items }) => {
              const collapsed = collapsedGroups.has(group);
              return (
                <GroupRows
                  key={group}
                  group={group}
                  items={items}
                  collapsed={collapsed}
                  draft={draft}
                  onToggle={onToggle}
                  onToggleGroup={onToggleGroup}
                />
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface GroupRowsProps {
  group: string;
  items: RecruitPermissionDescriptorDto[];
  collapsed: boolean;
  draft: Draft;
  onToggle: (role: RecruitAccessLevel, key: string) => void;
  onToggleGroup: (group: string) => void;
}

function GroupRows({ group, items, collapsed, draft, onToggle, onToggleGroup }: GroupRowsProps) {
  return (
    <>
      <tr
        className="bg-slate-50/60 cursor-pointer hover:bg-slate-100/80"
        onClick={() => onToggleGroup(group)}
      >
        <td
          colSpan={1 + ROLES.length}
          className="px-4 py-2 text-[12px] font-semibold uppercase tracking-wide text-slate-600"
        >
          <span className="inline-flex items-center gap-1.5">
            {collapsed ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
            {group}
            <span className="text-[10px] font-medium text-slate-400 normal-case tracking-normal">
              ({items.length})
            </span>
          </span>
        </td>
      </tr>
      {!collapsed &&
        items.map((d) => (
          <tr key={d.key} className="border-t border-slate-100">
            <td className="px-4 py-2.5">
              <div className="text-[13px] font-medium text-slate-800">{d.label}</div>
              <div className="text-[11px] text-slate-400 font-mono">{d.key}</div>
            </td>
            {ROLES.map((role) => {
              const checked = draft[role].has(d.key);
              const isAdminLocked = role === RECRUIT_ACCESS_LEVELS.ADMIN;
              return (
                <td key={role} className="px-3 py-2.5 text-center">
                  <PermissionCheckbox
                    checked={checked}
                    locked={isAdminLocked}
                    onChange={() => onToggle(role, d.key)}
                  />
                </td>
              );
            })}
          </tr>
        ))}
    </>
  );
}

function PermissionCheckbox({
  checked,
  locked,
  onChange,
}: {
  checked: boolean;
  locked: boolean;
  onChange: () => void;
}) {
  if (locked) {
    return (
      <div
        className="inline-flex items-center justify-center rounded-md"
        style={{
          width: 22,
          height: 22,
          background: '#EDE9FE',
          color: '#6D28D9',
        }}
        title="Required for ADMIN — cannot be removed"
      >
        <Lock size={12} />
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={onChange}
      className={`inline-flex items-center justify-center rounded-md transition-colors ${
        checked
          ? 'bg-indigo-600 text-white hover:bg-indigo-700'
          : 'bg-white text-transparent border-[1.5px] border-slate-300 hover:border-indigo-400'
      }`}
      style={{ width: 22, height: 22 }}
      aria-pressed={checked}
    >
      {checked && <CheckCircle2 size={14} />}
    </button>
  );
}
