/**
 * Next.js Middleware — runs on every request before page rendering
 *
 * Two responsibilities:
 * 1. Detect active sessions via the `has_session` indicator cookie
 * 2. Protect all routes under (platform)/ — redirect to /login if no session
 *
 * Route groups:
 *   (auth)/    → login, forgot-password, reset-password — NO session check
 *   (public)/  → careers page, public job listings — NO session check
 *   (platform)/ → all app routes — REQUIRES valid session indicator
 *
 * Note: The `has_session` cookie is a non-HttpOnly indicator set by auth-service
 * alongside the actual HttpOnly refresh token. The middleware cannot read the
 * refresh token itself, but can detect its presence via this indicator.
 *
 * The actual token validation happens client-side when AuthProvider calls
 * POST /auth/refresh to restore the session.
 */

import { type NextRequest, NextResponse } from 'next/server';

export async function middleware(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  // Skip auth check for public routes
  if (
    pathname.startsWith('/login') ||
    pathname.startsWith('/forgot-password') ||
    pathname.startsWith('/reset-password') ||
    pathname.startsWith('/careers') ||
    pathname.startsWith('/accept-invite')
  ) {
    return NextResponse.next();
  }

  // Check for session indicator cookie on protected routes
  const hasSession = request.cookies.get('has_session');
  if (!hasSession) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('returnTo', pathname);
    return NextResponse.redirect(loginUrl);
  }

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
    '/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
