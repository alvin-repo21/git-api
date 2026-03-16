/**
 * Platform Layout — wraps all authenticated app routes
 *
 * This layout is a Server Component. In production it will:
 *   1. Check for a valid Amplify session
 *   2. Redirect to /login if missing or expired
 *   3. Populate authStore with decoded JWT claims
 *   4. Build CASL ability from the role claim
 *
 * Each module (recruit, HR, payroll) has its own nested layout that
 * renders the AppShell with module-specific navigation config.
 * This layout simply passes children through — the visual shell is
 * handled one level down.
 *
 * TODO: Add Amplify session check when auth is configured.
 */

interface PlatformLayoutProps {
  children: React.ReactNode;
}

export default function PlatformLayout({ children }: PlatformLayoutProps) {
  // TODO: Check Amplify session here, redirect to /login if invalid
  return <>{children}</>;
}
