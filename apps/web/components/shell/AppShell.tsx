/**
 * AppShell — outer wrapper for every authenticated page
 *
 * Renders:
 *   1. Navbar (sticky at top, receives navItems as config)
 *   2. Decorative floating gradient orbs (purely visual)
 *   3. Scrollable main content area (children)
 *
 * The gradient background goes from Slate 50 → Slate 100, matching the
 * prototype. The three orbs float on a 25-second animation loop defined
 * in animations.css (.animate-float).
 *
 * This component is module-agnostic — it receives navItems and moduleName
 * and passes them straight through to Navbar. Each module layout
 * (recruit, HR, payroll) defines its own navigation config.
 */

import Navbar from '@/components/shell/Navbar';
import type { NavItem } from '@/components/shell/Navbar';

export interface AppShellProps {
  children: React.ReactNode;
  /** Navigation links — defined by the module layout, passed to Navbar. */
  navItems: NavItem[];
  /** Module name shown next to the logo (e.g. "Recruit"). */
  moduleName: string;
  /** Where the logo link points — each module defines its own home route. */
  logoHref: string;
}

export default function AppShell({ children, navItems, moduleName, logoHref }: AppShellProps) {
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#F8FAFF] to-[#F1F5F9]">
      {/* ── Decorative floating orbs ──────────────────────────────── */}
      {/* These are purely visual — fixed behind all content.         */}
      {/* Three orbs with different colours, sizes, and positions     */}
      {/* create depth and visual interest on every page.             */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {/* Indigo orb — top right */}
        <div
          className="animate-float absolute -right-32 -top-32 h-[500px] w-[500px] rounded-full opacity-[0.07]"
          style={{ background: 'radial-gradient(circle, var(--color-primary), transparent 70%)' }}
        />
        {/* Violet orb — bottom left */}
        <div
          className="animate-float absolute -bottom-48 -left-48 h-[600px] w-[600px] rounded-full opacity-[0.05]"
          style={{
            background: 'radial-gradient(circle, var(--color-secondary),transparent 70%)',
            animationDelay: '-8s',
          }}
        />
        {/* Blue orb — centre right */}
        <div
          className="animate-float absolute right-1/4 top-1/3 h-[400px] w-[400px] rounded-full opacity-[0.04]"
          style={{
            background: 'radial-gradient(circle, var(--color-info), transparent 70%)',
            animationDelay: '-16s',
          }}
        />
      </div>

      {/* ── Navbar ────────────────────────────────────────────────── */}
      <Navbar navItems={navItems} moduleName={moduleName} logoHref={logoHref} />

      {/* ── Page content ──────────────────────────────────────────── */}
      {/* Max-width matches the navbar (1440px). Padding provides     */}
      {/* breathing room. Content scrolls naturally within the page.  */}
      <main className="relative mx-auto max-w-[1440px] px-6 py-6">{children}</main>
    </div>
  );
}
