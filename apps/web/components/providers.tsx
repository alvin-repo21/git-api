/**
 * Providers — global context providers
 *
 * Wraps the entire app tree. This is a Client Component because React
 * context requires the client runtime.
 *
 * Provider order matters:
 * 1. AuthProvider (outermost) — restores session on mount, proactive refresh
 * 2. QueryClient (TanStack Query) — data fetching for Client Components
 *
 * Usage: imported in app/layout.tsx and wraps {children}
 */

'use client';

import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NuqsAdapter } from 'nuqs/adapters/next/app';

import { AuthProvider } from '../lib/auth/AuthProvider';

// Create a stable QueryClient instance outside the component so it isn't
// recreated on every render. staleTime and gcTime are set per the spec.
function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000, // Data is fresh for 30 seconds
        gcTime: 300_000, // Unused cache cleared after 5 minutes
        retry: 1, // Retry failed requests once
        refetchOnWindowFocus: true,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

function getQueryClient(): QueryClient {
  if (typeof window === 'undefined') {
    // Server: always create a new client
    return makeQueryClient();
  }
  // Browser: reuse the same client across renders
  if (!browserQueryClient) browserQueryClient = makeQueryClient();
  return browserQueryClient;
}

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const queryClient = getQueryClient();

  return (
    <NuqsAdapter>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </QueryClientProvider>
    </NuqsAdapter>
  );
}
