/**
 * Next.js Middleware — runs on every request before page rendering
 *
 * Two responsibilities:
 * 1. Refresh the Cognito JWT if it is close to expiry (keeps users logged in)
 * 2. Protect all routes under (platform)/ — redirect to /login if no session
 *
 * Route groups:
 *   (auth)/    → login, forgot-password, reset-password — NO session check
 *   (public)/  → careers page, public job listings — NO session check
 *   (platform)/ → all app routes — REQUIRES valid session
 *
 * The middleware matcher below restricts execution to only relevant paths,
 * skipping Next.js internals, static files, and API routes that handle
 * their own auth.
 */

import { type NextRequest, NextResponse } from 'next/server';

export async function middleware(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  // Skip auth check for public routes
  if (
    pathname.startsWith('/login') ||
    pathname.startsWith('/forgot-password') ||
    pathname.startsWith('/reset-password') ||
    pathname.startsWith('/careers')
  ) {
    return NextResponse.next();
  }

  // TODO: Replace with Amplify server-side session check
  // import { fetchAuthSession } from 'aws-amplify/auth/server'
  // const session = await fetchAuthSession({ ... })
  // if (!session.tokens) redirect to login

  // Placeholder: allow all requests through during development
  // This will be replaced with real Amplify session validation
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static  (static files)
     * - _next/image   (image optimisation)
     * - favicon.ico   (browser auto-request)
     * - public/       (logo, etc.)
     * - api/          (API routes handle their own auth)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
