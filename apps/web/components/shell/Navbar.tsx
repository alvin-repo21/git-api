/**
 * Navbar — top navigation bar (config-driven)
 *
 * This component is domain-agnostic. It knows nothing about Recruit,
 * HR, Payroll, etc. Each module layout passes its own navItems config
 * array — adding a new module link requires one array entry, zero
 * changes to this component.
 *
 * Layout (three zones):
 *   Left   — PayEzy logo + module badge
 *   Centre — navigation links (desktop), hidden on mobile
 *   Right  — notifications, avatar, hamburger (mobile)
 *
 * Specs:
 *   Height:      72px
 *   Max-width:   1440px (centred)
 *   Background:  glass-morphism (.nav-glass in animations.css)
 *   Active link: indigo text + indigo-tinted background
 */

'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, LogOut, Check, ChevronDown } from 'lucide-react';

import { NotificationDropdown } from '../../features/recruit/components/notifications/NotificationDropdown';
import { useLogout } from '../../features/recruit/hooks/useLogout';
import { useTeamMembers } from '../../features/recruit/hooks/useScheduleInterview';
import { useAuthStore } from '../../features/recruit/stores/authStore';
import { useDashboardTeamMembersRef } from '../../features/recruit/hooks/useDashboardTeamMembersRef';
import { useDashboardViewStore } from '../../features/recruit/stores/dashboardViewStore';
import { useAbility } from '../../features/recruit/hooks/useAbility';
import {
  useSortedColleagues,
  colleagueLabel,
} from '../../features/recruit/hooks/useSortedColleagues';

// Module-role → human-readable label. Mirrors the access-level labels in
// `features/recruit/lib/access-level.ts` but keyed by the lowercase module-role
// value carried in `activeRole.role`.
const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  manager: 'HR Manager',
  recruiter: 'Recruiter',
  hiring_manager: 'Hiring Manager',
  viewer: 'Viewer',
};

function getInitials(source: string): string {
  const parts = source.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) {
    const word = parts[0]!;
    return (word.length >= 2 ? word.slice(0, 2) : word).toUpperCase();
  }
  return parts
    .slice(0, 2)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase();
}

// ─── Types ───────────────────────────────────────────────────────────────────

/** A single navigation link. Icon is a Lucide component (or any React component). */
export interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  /** Optional numeric badge (e.g. "3 active jobs"). Null/undefined = no badge. */
  badge?: number | null;
}

export interface NavbarProps {
  /** The navigation links to render. Defined in the module layout. */
  navItems: NavItem[];
  /** The module identifier shown next to the logo (e.g. "Recruit"). */
  moduleName: string;
  /** Where the logo link points — defined by the module layout, not hardcoded here. */
  logoHref: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Determines if a route is currently active.
 * - Dashboard: exact match only (so /recruit/dashboard doesn't highlight
 *   when you're on /recruit/dashboard/something-else).
 * - Everything else: prefix match (so /recruit/jobs matches /recruit/jobs/123).
 */
function isActive(pathname: string, href: string): boolean {
  if (href.endsWith('/dashboard')) return pathname === href;
  return pathname.startsWith(href);
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function Navbar({ navItems, moduleName, logoHref }: NavbarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [viewingAsOpen, setViewingAsOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const logout = useLogout();

  // Resolve current user identity for the avatar/dropdown. fullName lives in
  // team_members (tenant DB) and isn't in the JWT, so we look it up from the
  // already-cached /recruit/ref/team-members response by matching userId.
  const userId = useAuthStore((s) => s.userId);
  const email = useAuthStore((s) => s.email);
  const activeRole = useAuthStore((s) => s.activeRole);
  const isCompanyAdmin = useAuthStore((s) => s.isCompanyAdmin);
  const { data: teamMembers } = useTeamMembers();

  // PE-303: "Viewing as" picker — only visible to admin / manager.
  const ability = useAbility();
  const canViewTeam = ability.can('view_team', 'Dashboard');
  const { data: refMembers } = useDashboardTeamMembersRef();
  const { scope, viewingUserId, viewingUserName, setView } = useDashboardViewStore();
  // PE-303 follow-up: shared hook (also used by PersonalGreeting). Sorts
  // colleagues A-Z, pushes nameless rows to the bottom, dedupes the fetch
  // via TanStack Query.
  const sortedColleagues = useSortedColleagues();

  // Collapsed-header summary for the "Viewing as" accordion — surfaces the
  // active scope so the current selection is visible without expanding.
  const viewingScopeLabel =
    scope === 'team' ? 'All Team' : viewingUserId ? viewingUserName : 'Me';

  const currentUser = useMemo(() => {
    const tm = teamMembers?.find((m) => m.id === userId);
    const displayName = tm?.fullName?.trim() || email || '';
    const roleLabel = isCompanyAdmin
      ? 'Company Admin'
      : ((activeRole && ROLE_LABELS[activeRole.role]) ?? '');
    return {
      displayName,
      email: email ?? tm?.email ?? '',
      roleLabel,
      initials: getInitials(displayName || email || '?'),
    };
  }, [teamMembers, userId, email, activeRole, isCompanyAdmin]);

  // Close user menu on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="nav-glass sticky top-0 z-50 border-b border-black/6">
      {/* ── Desktop bar ─────────────────────────────────────────────── */}
      <div className="mx-auto flex h-topbar max-w-360 items-center justify-between gap-6 px-6">
        {/* Left — Logo + module badge ─────────────────────────────── */}
        <div className="flex shrink-0 items-center gap-3">
          <Link href={logoHref} className="group flex items-center gap-3">
            {/* Logo circle — gradient matching the brand primary→secondary */}
            <div className="flex h-10.5 w-10.5 items-center justify-center rounded-xl bg-linear-to-br from-primary to-secondary text-lg font-black text-white transition-transform group-hover:scale-105">
              P
            </div>

            {/* Wordmark + module badge */}
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-2xl font-black text-transparent bg-clip-text bg-linear-to-b from-primary to-secondary">
                PayEzy
              </span>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                {moduleName}
              </span>
            </div>
          </Link>
        </div>

        {/* Centre — Navigation links ───────────────────────────────── */}
        {/* lg (1024px): icons only — labels and badges hidden.        */}
        {/* xl (1280px): icons + labels + badges all visible.          */}
        <div className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-2 rounded-xl px-2.5 py-2 text-[13px] font-semibold transition-all duration-200 ${active ? 'bg-primary/8 text-primary' : 'text-muted hover:bg-foreground/4 hover:text-foreground'}`}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
                {/* Label — hidden at lg (icons only), visible at xl+ */}
                <span className="hidden xl:inline">{item.label}</span>
                {/* Badge — hidden at lg, visible at xl+ */}
                {item.badge != null && (
                  <span
                    className={`hidden xl:inline min-w-4.5 rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold ${active ? 'bg-linear-to-b from-primary to-primary-hover text-white' : 'bg-linear-to-b from-[#eef2ff] to-[#e0e7ff] text-primary-hover'}`}
                  >
                    {item.badge}
                  </span>
                )}
                {active && (
                  <span
                    className={
                      'absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-linear-to-b from-primary to-secondary'
                    }
                  ></span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Right — notifications, avatar, hamburger ───────────────── */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Notifications */}
          <NotificationDropdown />

          {/* Avatar + user menu dropdown */}
          <div ref={userMenuRef} className="relative">
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br from-primary to-secondary text-sm font-bold text-white transition-transform hover:scale-105"
              aria-label="User menu"
              onClick={() => {
                // Smart default: on open, expand the picker only when a
                // non-default scope is active so the selection is visible.
                if (!userMenuOpen) {
                  setViewingAsOpen(scope === 'team' || viewingUserId !== null);
                }
                setUserMenuOpen((prev) => !prev);
              }}
            >
              {currentUser.initials}
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 top-full mt-2 flex max-h-[calc(100vh-6rem)] w-64 flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-card-hover z-50">
                {/* Identity block — name, email, role. Pinned (never scrolls). */}
                <div className="shrink-0 px-4 py-3 border-b border-border">
                  <div className="text-sm font-semibold text-foreground truncate">
                    {currentUser.displayName || '—'}
                  </div>
                  {currentUser.email && (
                    <div className="text-xs text-muted truncate mt-0.5">{currentUser.email}</div>
                  )}
                  {currentUser.roleLabel && (
                    <div className="mt-1.5 inline-flex items-center rounded-full bg-primary/8 px-2 py-0.5 text-[11px] font-semibold text-primary">
                      {currentUser.roleLabel}
                    </div>
                  )}
                </div>

                {/* PE-303: "Viewing as" picker — admin / manager only.
                    Gate on `refMembers` too so the section stays hidden until
                    the colleague list has loaded, matching PersonalGreeting's
                    mobile segmented control gate. Prevents a partial-flash
                    where "Me / All Team" appear without colleagues mid-load. */}
                {canViewTeam && refMembers && (
                  <div className="min-h-0 max-h-72 overflow-y-auto">
                    {/* Collapsible trigger — toggles the picker inline (pushes the
                        footer down rather than overlaying). Sticky so the header
                        stays put while a long colleague list scrolls. */}
                    <button
                      type="button"
                      onClick={() => setViewingAsOpen((o) => !o)}
                      aria-expanded={viewingAsOpen}
                      aria-controls="viewing-as-panel"
                      className="sticky top-0 z-10 flex w-full items-center justify-between gap-2 bg-surface px-4 pt-2.5 pb-1.5 text-[11px] font-semibold text-muted uppercase tracking-wider hover:text-foreground transition-colors"
                    >
                      <span className="truncate">
                        Viewing as{' '}
                        <span className="normal-case text-foreground">· {viewingScopeLabel}</span>
                      </span>
                      <ChevronDown
                        size={14}
                        strokeWidth={2}
                        className={`shrink-0 transition-transform duration-200 ${viewingAsOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {/* Collapsible body — height animates via grid-rows (0fr→1fr),
                        no JS measurement and no extra dependency. */}
                    <div
                      id="viewing-as-panel"
                      className={`grid transition-[grid-template-rows] duration-200 ease-out ${viewingAsOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                    >
                      {/* `inert` while collapsed keeps the clipped options out of
                          the tab order and the a11y tree — the grid-rows height
                          still animates. The parent caps height + scrolls. */}
                      <div className="overflow-hidden" inert={!viewingAsOpen}>
                        {/* Me option */}
                        <button
                          type="button"
                          onClick={() => { setView('me'); setUserMenuOpen(false); }}
                          className="flex w-full items-center justify-between gap-2 px-4 py-2 text-sm font-medium text-foreground hover:bg-subtle transition-colors"
                        >
                          <span>Me</span>
                          {scope === 'me' && !viewingUserId && (
                            <Check size={14} className="text-primary shrink-0" />
                          )}
                        </button>
                        {/* Per-colleague options (sorted A-Z) — role chip after name */}
                        {sortedColleagues.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => { setView('me', m.id, colleagueLabel(m)); setUserMenuOpen(false); }}
                            className="flex w-full items-center justify-between gap-2 px-4 py-2 text-sm font-medium text-foreground hover:bg-subtle transition-colors"
                          >
                            <span className="min-w-0 flex-1 truncate text-left">{colleagueLabel(m)}</span>
                            <span className="flex shrink-0 items-center gap-2">
                              {viewingUserId === m.id && (
                                <Check size={14} className="text-primary shrink-0" />
                              )}
                              <span className="inline-flex shrink-0 items-center rounded-full bg-primary/8 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                                {ROLE_LABELS[m.role] ?? m.role}
                              </span>
                            </span>
                          </button>
                        ))}
                        {/* All Team option */}
                        <button
                          type="button"
                          onClick={() => { setView('team'); setUserMenuOpen(false); }}
                          className="flex w-full items-center justify-between gap-2 px-4 py-2 text-sm font-medium text-foreground hover:bg-subtle transition-colors"
                        >
                          <span>All Team</span>
                          {scope === 'team' && (
                            <Check size={14} className="text-primary shrink-0" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Footer actions — pinned (never scroll off-screen, however
                    long the "Viewing as" list grows). */}
                <div className="shrink-0">
                  {/* Sign out */}
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      void logout();
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm font-medium text-danger hover:bg-subtle transition-colors border-t border-border"
                  >
                    <LogOut size={16} strokeWidth={1.8} />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile hamburger (hidden at lg and above) */}
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-muted transition-all hover:bg-foreground/4 lg:hidden"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* ── Mobile dropdown menu ──────────────────────────────────── */}
      {mobileMenuOpen && (
        <div className="border-t border-black/6 bg-white/90 px-4 py-2 backdrop-blur-xl lg:hidden">
          {navItems.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`
                  flex items-center gap-3 rounded-xl px-3 py-2.5
                  text-[14px] font-semibold transition-all
                  ${
                    active
                      ? 'bg-primary/8 text-primary'
                      : 'text-muted hover:bg-foreground/4 hover:text-foreground'
                  }
                `}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
                {item.label}

                {item.badge != null && (
                  <span
                    className={`
                      ml-auto min-w-5 rounded-full px-1.5 py-px text-center
                      text-[11px] font-bold leading-tight
                      ${active ? 'bg-primary/15 text-primary' : 'bg-foreground/[0.07] text-muted'}
                    `}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </nav>
  );
}
