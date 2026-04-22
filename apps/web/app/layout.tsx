/**
 * Root Layout — wraps the entire application
 *
 * This is the outermost shell. It:
 * - Imports global CSS (design tokens, animations, shadcn variables)
 * - Sets the HTML lang attribute (important for screen readers)
 * - Wraps the app in the TanStack Query provider
 * - Loads the Inter font via next/font (zero layout shift, self-hosted)
 *
 * Everything inside {children} is rendered by the route-specific layouts
 * and pages below this in the tree.
 */

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

import '@payezy/ui/styles';

import { Providers } from '@/components/providers';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: {
    template: '%s | PayEzy Recruit',
    default: 'PayEzy Recruit',
  },
  description: 'Recruitment management for UK businesses',
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
