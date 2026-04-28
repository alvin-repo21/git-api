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
 *   Right  — search, notifications, avatar, hamburger (mobile)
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
import { Search, Bell, Menu, X, LogOut, Settings as SettingsIcon } from 'lucide-react';

import { useLogout } from '../../features/recruit/hooks/useLogout';
import { useTeamMembers } from '../../features/recruit/hooks/useScheduleInterview';
import { useAuthStore } from '../../features/recruit/stores/authStore';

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

  const currentUser = useMemo(() => {
    const tm = teamMembers?.find((m) => m.id === userId);
    const displayName = tm?.fullName?.trim() || email || '';
    const roleLabel = isCompanyAdmin
      ? 'Company Admin'
      : (activeRole && ROLE_LABELS[activeRole.role]) ?? '';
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
    <nav className="nav-glass sticky top-0 z-50 border-b border-black/[0.06]">
      {/* ── Desktop bar ─────────────────────────────────────────────── */}
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-6 px-6">
        {/* Left — Logo + module badge ─────────────────────────────── */}
        <div className="flex shrink-0 items-center gap-3">
          <Link href={logoHref} className="group flex items-center gap-3">
            {/* Logo circle — gradient matching the brand primary→secondary */}
            <div className="flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-lg font-black text-white transition-transform group-hover:scale-105">
              P
            </div>

            {/* Wordmark + module badge */}
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-2xl font-black text-transparent bg-clip-text bg-gradient-to-b from-primary to-secondary">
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
                className={`
                  relative flex items-center gap-2 rounded-xl px-2.5 py-2 text-[13px] font-semibold transition-all duration-200
                  ${active ? 'bg-primary/[0.08] text-primary' : 'text-muted hover:bg-foreground/[0.04] hover:text-foreground'}                 
                `}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
                {/* Label — hidden at lg (icons only), visible at xl+ */}
                <span className="hidden xl:inline">{item.label}</span>
                {/* Badge — hidden at lg, visible at xl+ */}
                {item.badge != null && (
                  <span
                    className={`
                      hidden xl:inline min-w-[18px] rounded-full px-1.5 py-0.5
                      text-center text-[10px] font-bold
                      ${active ? 'bg-gradient-to-b from-primary to-primary-hover text-white' : 'bg-gradient-to-b from-[#eef2ff] to-[#e0e7ff] text-primary-hover'}
                    `}
                  >
                    {item.badge}
                  </span>
                )}
                {active && (
                  <span
                    className={
                      'absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-gradient-to-b from-primary to-secondary'
                    }
                  ></span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Right — Search, notifications, avatar, hamburger ───────── */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Search */}
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-muted transition-all hover:bg-foreground/[0.04] hover:text-foreground"
            aria-label="Search"
          >
            <Search size={20} strokeWidth={1.8} />
          </button>

          {/* Notifications */}
          <button
            type="button"
            className="relative flex h-11 w-11 items-center justify-center rounded-xl text-muted transition-all hover:bg-foreground/[0.04] hover:text-foreground"
            aria-label="Notifications"
          >
            <Bell size={20} strokeWidth={1.8} />
            {/* Unread indicator — red dot */}
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger ring-2 ring-white" />
          </button>

          {/* Avatar + user menu dropdown */}
          <div ref={userMenuRef} className="relative">
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-sm font-bold text-white transition-transform hover:scale-105"
              aria-label="User menu"
              onClick={() => setUserMenuOpen((prev) => !prev)}
            >
              {currentUser.initials}
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-border bg-surface shadow-card-hover z-50 overflow-hidden">
                {/* Identity block — name, email, role */}
                <div className="px-4 py-3 border-b border-border">
                  <div className="text-sm font-semibold text-foreground truncate">
                    {currentUser.displayName || '—'}
                  </div>
                  {currentUser.email && (
                    <div className="text-xs text-muted truncate mt-0.5">
                      {currentUser.email}
                    </div>
                  )}
                  {currentUser.roleLabel && (
                    <div className="mt-1.5 inline-flex items-center rounded-full bg-primary/[0.08] px-2 py-0.5 text-[11px] font-semibold text-primary">
                      {currentUser.roleLabel}
                    </div>
                  )}
                </div>

                {/* Settings link */}
                <Link
                  href="/recruit/settings"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-foreground hover:bg-subtle transition-colors"
                >
                  <SettingsIcon size={16} strokeWidth={1.8} />
                  Settings
                </Link>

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
            )}
          </div>

          {/* Mobile hamburger (hidden at lg and above) */}
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-muted transition-all hover:bg-foreground/[0.04] lg:hidden"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* ── Mobile dropdown menu ──────────────────────────────────── */}
      {mobileMenuOpen && (
        <div className="border-t border-black/[0.06] bg-white/90 px-4 py-2 backdrop-blur-xl lg:hidden">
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
                      ? 'bg-primary/[0.08] text-primary'
                      : 'text-muted hover:bg-foreground/[0.04] hover:text-foreground'
                  }
                `}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
                {item.label}

                {item.badge != null && (
                  <span
                    className={`
                      ml-auto min-w-[20px] rounded-full px-1.5 py-px text-center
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
