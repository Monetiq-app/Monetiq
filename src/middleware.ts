// Protected-route contract that Phase 2's routing builds on:
//   - unauthenticated request to a non-auth route  -> /login
//   - authenticated request to an auth route       -> /dashboard
//
// Phase 1 owns the session behaviour underneath this. The pages themselves
// are Phase 2/3.

import { type NextRequest, NextResponse } from 'next/server';

import {
  isAuthRoute,
  isPublicRoute,
  updateSession,
} from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const { pathname } = request.nextUrl;

  // Preserve refreshed Supabase cookies during redirects.
  function redirectTo(path: string, preserveFrom = false) {
    const url = request.nextUrl.clone();

    url.pathname = path;
    url.search = '';

    if (preserveFrom) {
      url.searchParams.set('redirectedFrom', pathname);
    }

    const redirectResponse = NextResponse.redirect(url);

    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });

    return redirectResponse;
  }

  // Authenticated users go directly to the dashboard.
  if (user && pathname === '/') {
    return redirectTo('/dashboard');
  }

  // Protect private routes from unauthenticated users.
  if (!user && !isPublicRoute(pathname)) {
    return redirectTo('/login', true);
  }

  // Authenticated users skip login and registration.
  if (user && isAuthRoute(pathname)) {
    return redirectTo('/dashboard');
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|manifest\\.webmanifest$|sw\\.js$|ocr/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
