'use client';

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Crown,
  Mail,
  MoreHorizontal,
  RefreshCw,
  Search,
  Shield,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';

import type { TeamMemberResponse, TeamMemberStatus } from '@payezy/contracts';

import { useResendTeamMemberInvite } from '@/features/recruit/hooks/useResendTeamMemberInvite';
import { useTeamMembers } from '@/features/recruit/hooks/useTeamMembers';
import { ACCESS_LEVEL_LABELS } from '@/features/recruit/lib/access-level';
import { useUiStore } from '@/features/recruit/stores/uiStore';

import ConfirmDialog from './ConfirmDialog';
import EditTeamMemberSheet from './EditTeamMemberSheet';
import InviteTeamMemberSheet from './InviteTeamMemberSheet';
import { useDeactivateTeamMember } from '@/features/recruit/hooks/useDeactivateTeamMember';

type StatusFilter = 'ALL' | TeamMemberStatus;

export default function TeamMembersSection() {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editMember, setEditMember] = useState<TeamMemberResponse | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ACTIVE');
  const [search, setSearch] = useState('');

  const { data, isLoading, error } = useTeamMembers({ page: 1, limit: 200 });

  const allMembers: TeamMemberResponse[] = data?.items ?? [];
  const counts = useMemo(() => countByStatus(allMembers), [allMembers]);

  const members = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allMembers.filter((m) => {
      if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
      if (q.length >= 2) {
        const haystack = `${m.fullName ?? ''} ${m.email}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allMembers, statusFilter, search]);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[20px] font-semibold text-slate-800">Team & Permissions</h2>
            <p className="text-[13px] text-slate-500">
              Manage team members, roles, and access levels for your workspace
            </p>
          </div>
          <button
            onClick={() => setInviteOpen(true)}
            className="flex items-center gap-2 text-[13px] font-semibold text-white rounded-xl px-4 transition-opacity hover:opacity-90"
            style={{ height: 36, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
          >
            <UserPlus size={15} />
            Invite Team Member
          </button>
        </div>
      </header>

      <div className="flex items-center gap-2">
        <StatusPill
          icon={<Users size={13} />}
          label={`${counts.ACTIVE} Active`}
          active={statusFilter === 'ACTIVE'}
          tone="emerald"
          onClick={() => setStatusFilter(statusFilter === 'ACTIVE' ? 'ALL' : 'ACTIVE')}
        />
        <StatusPill
          icon={<Clock size={13} />}
          label={`${counts.PENDING} Pending`}
          active={statusFilter === 'PENDING'}
          tone="amber"
          onClick={() => setStatusFilter(statusFilter === 'PENDING' ? 'ALL' : 'PENDING')}
        />
        <StatusPill
          icon={<UserMinus size={13} />}
          label={`${counts.DEACTIVATED} Deactivated`}
          active={statusFilter === 'DEACTIVATED'}
          tone="slate"
          onClick={() => setStatusFilter(statusFilter === 'DEACTIVATED' ? 'ALL' : 'DEACTIVATED')}
        />

        <div className="ml-auto relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email…"
            className="h-8.5 pl-8 pr-3 rounded-[8px] text-[13px] text-slate-700 bg-[#FAFAFA] border-[1.5px] border-[#E5E7EB] focus:border-indigo-400 outline-none"
            style={{ width: 240 }}
          />
        </div>
      </div>

      {isLoading && (
        <div className="rounded-[12px] border border-slate-100 bg-white px-6 py-8 text-center text-[13px] text-slate-500">
          Loading team members…
        </div>
      )}

      {!!error && (
        <div
          className="rounded-[8px] px-3 py-2.5 text-[12px] text-red-700"
          style={{ background: '#FEF2F2', border: '1px solid #FECACA' }}
        >
          Failed to load team members.
        </div>
      )}

      {!isLoading && !error && members.length === 0 && (
        <div className="rounded-[12px] border border-dashed border-slate-200 bg-white px-6 py-10 text-center">
          <p className="text-[13px] font-medium text-slate-700">No team members yet</p>
          <p className="mt-1 text-[12px] text-slate-500">
            Invite your first team member to get started.
          </p>
        </div>
      )}

      {!isLoading && !error && members.length > 0 && (
        <ul className="flex flex-col gap-2">
          {members.map((member) => (
            <TeamMemberRow key={member.id} member={member} onEdit={setEditMember} />
          ))}
        </ul>
      )}

      <InviteTeamMemberSheet open={inviteOpen} onOpenChange={setInviteOpen} />
      <EditTeamMemberSheet
        open={!!editMember}
        member={editMember}
        onOpenChange={(next) => {
          if (!next) setEditMember(null);
        }}
      />
    </div>
  );
}

function TeamMemberRow({
  member,
  onEdit,
}: {
  member: TeamMemberResponse;
  onEdit: (member: TeamMemberResponse) => void;
}) {
  const resendMutation = useResendTeamMemberInvite();
  const deactivateMutation = useDeactivateTeamMember();
  const addToast = useUiStore((s) => s.addToast);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmMode, setConfirmMode] = useState<'cancel' | 'deactivate' | null>(null);

  const initials = getInitials(member.fullName ?? member.email);
  const subtitle = [member.department].filter(Boolean).join(' · ');
  const isPending = member.status === 'PENDING';
  const isDeactivated = member.status === 'DEACTIVATED';

  const rowStyle = isPending
    ? 'border-dashed border-amber-200 bg-amber-50/40'
    : isDeactivated
      ? 'border-slate-200 bg-slate-50 opacity-75'
      : 'border-slate-100 bg-white';

  const displayName = member.fullName ?? member.email;

  async function handleResend() {
    await resendMutation.mutateAsync(member.id);
    addToast({
      type: 'success',
      title: 'Invitation resent',
      description: `A new invitation link was sent to ${member.email}.`,
    });
  }

  async function confirmCancelInvitation() {
    await deactivateMutation.mutateAsync(member.id);
    setConfirmMode(null);
    addToast({
      type: 'info',
      title: 'Invitation cancelled',
      description: `${member.email} will no longer be able to accept this invitation.`,
    });
  }

  async function confirmDeactivateMember() {
    await deactivateMutation.mutateAsync(member.id);
    setConfirmMode(null);
    addToast({
      type: 'info',
      title: 'Team member deactivated',
      description: `${displayName} can no longer access the workspace.`,
    });
  }

  return (
    <>
      <li
        className={`flex items-center gap-3 rounded-[12px] border px-4 py-3 transition-colors ${rowStyle}`}
      >
        <div
          className="flex items-center justify-center rounded-full shrink-0 text-[13px] font-semibold text-white"
          style={{
            width: 36,
            height: 36,
            background: isPending
              ? 'linear-gradient(135deg, #FBBF24, #F59E0B)'
              : 'linear-gradient(135deg, #6366F1, #8B5CF6)',
          }}
        >
          {initials}
        </div>

        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-semibold text-slate-800 truncate">
            {member.fullName ?? member.email}
          </div>
          <div className="text-[12px] text-slate-500 truncate">{member.email}</div>
          {subtitle && <div className="text-[12px] text-slate-500 truncate">{subtitle}</div>}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <AccessLevelBadge accessLevel={member.accessLevel} />
          <StatusBadge status={member.status} invitedAt={member.invitedAt} />

          {isPending && (
            <>
              <button
                onClick={handleResend}
                disabled={resendMutation.isPending}
                className="flex items-center gap-1.5 text-[12px] font-medium text-indigo-600 hover:text-indigo-800 px-2 py-1 rounded transition-colors disabled:opacity-60"
              >
                <RefreshCw size={12} />
                {resendMutation.isPending ? 'Resending…' : 'Resend'}
              </button>
              <button
                onClick={() => setConfirmMode('cancel')}
                disabled={deactivateMutation.isPending}
                className="flex items-center gap-1.5 text-[12px] font-medium text-slate-600 hover:text-red-600 px-2 py-1 rounded transition-colors disabled:opacity-60"
              >
                <UserMinus size={12} />
                {deactivateMutation.isPending ? 'Cancelling…' : 'Cancel'}
              </button>
            </>
          )}

          {!isPending && !isDeactivated && (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded transition-colors"
                aria-label="More actions"
              >
                <MoreHorizontal size={16} />
              </button>
              {menuOpen && (
                <div
                  className="absolute right-0 top-8 z-10 rounded-[8px] bg-white shadow-lg py-1"
                  style={{ border: '1px solid #E5E7EB', minWidth: 160 }}
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit(member);
                    }}
                    className="w-full text-left text-[12px] text-slate-700 hover:bg-slate-50 px-3 py-2"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      setConfirmMode('deactivate');
                    }}
                    disabled={deactivateMutation.isPending}
                    className="w-full text-left text-[12px] text-red-600 hover:bg-red-50 px-3 py-2 disabled:opacity-60"
                  >
                    Deactivate
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </li>
      <ConfirmDialog
        open={confirmMode === 'cancel'}
        tone="danger"
        title="Cancel invitation?"
        description={`The invitation link sent to ${member.email} will stop working and will disappear from the Pending list.`}
        confirmLabel="Cancel invitation"
        cancelLabel="Keep invitation"
        isPending={deactivateMutation.isPending}
        onConfirm={confirmCancelInvitation}
        onClose={() => setConfirmMode(null)}
      />
      <ConfirmDialog
        open={confirmMode === 'deactivate'}
        tone="danger"
        title={`Deactivate ${displayName}?`}
        description="They will immediately lose access to the workspace. You can reactivate them later."
        confirmLabel="Deactivate"
        cancelLabel="Cancel"
        isPending={deactivateMutation.isPending}
        onConfirm={confirmDeactivateMember}
        onClose={() => setConfirmMode(null)}
      />
    </>
  );
}

function StatusPill({
  icon,
  label,
  active,
  tone,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  tone: 'emerald' | 'amber' | 'slate';
  onClick: () => void;
}) {
  const toneClass = {
    emerald: active
      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
      : 'bg-emerald-50 text-emerald-700 border-emerald-100',
    amber: active
      ? 'bg-amber-100 text-amber-800 border-amber-300'
      : 'bg-amber-50 text-amber-700 border-amber-100',
    slate: active
      ? 'bg-slate-200 text-slate-800 border-slate-300'
      : 'bg-slate-50 text-slate-700 border-slate-200',
  }[tone];
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 h-7 px-3 rounded-full border text-[12px] font-medium transition-colors ${toneClass}`}
    >
      {icon}
      {label}
    </button>
  );
}

function AccessLevelBadge({ accessLevel }: { accessLevel: TeamMemberResponse['accessLevel'] }) {
  const tone = {
    ADMIN: { bg: '#EDE9FE', fg: '#6D28D9', icon: <Crown size={12} /> },
    HR_MANAGER: { bg: '#FCE7F3', fg: '#BE185D', icon: <Shield size={12} /> },
    RECRUITER: { bg: '#D1FAE5', fg: '#047857', icon: <Users size={12} /> },
    HIRING_MANAGER: { bg: '#DBEAFE', fg: '#1D4ED8', icon: <CheckCircle2 size={12} /> },
  }[accessLevel];
  return (
    <span
      className="inline-flex items-center gap-1 h-5.5 px-2 rounded-full text-[11px] font-semibold"
      style={{ background: tone.bg, color: tone.fg }}
    >
      {tone.icon}
      {ACCESS_LEVEL_LABELS[accessLevel]}
    </span>
  );
}

function StatusBadge({
  status,
  invitedAt,
}: {
  status: TeamMemberResponse['status'];
  invitedAt: string | null;
}) {
  if (status === 'ACTIVE') {
    return (
      <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-600">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Active
      </span>
    );
  }
  if (status === 'PENDING') {
    return (
      <span className="flex items-center gap-1 text-[11px] font-medium text-amber-700">
        <Mail size={11} />
        {invitedAt ? `Invited ${formatShortDate(invitedAt)}` : 'Invitation Pending'}
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
      <UserMinus size={11} />
      Deactivated
    </span>
  );
}

function countByStatus(members: TeamMemberResponse[]): Record<TeamMemberStatus, number> {
  const counts: Record<TeamMemberStatus, number> = { ACTIVE: 0, PENDING: 0, DEACTIVATED: 0 };
  for (const m of members) counts[m.status] += 1;
  return counts;
}

function getInitials(source: string): string {
  const parts = source.trim().split(/\s+/);
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return (parts[0][0]! + parts[1][0]!).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'today';
  if (days === 1) return '1 day ago';
  if (days < 7) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
