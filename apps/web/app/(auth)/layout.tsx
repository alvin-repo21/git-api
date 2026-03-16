/**
 * Auth Layout — wraps login, forgot-password, reset-password
 *
 * Centred single-column layout with the decorative background.
 * No sidebar, no topbar — users are not authenticated here.
 */

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {children}
    </div>
  );
}
