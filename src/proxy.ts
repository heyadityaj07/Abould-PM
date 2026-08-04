import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME } from '@/lib/session-cookie';

// Cheap presence-only check: Edge middleware cannot run firebase-admin
// (Node-only). Real cryptographic verification of the session cookie
// happens server-side in src/app/dashboard/layout.tsx via getCurrentUser().
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = req.cookies.has(SESSION_COOKIE_NAME);
  const isLoginRoute = pathname === '/login';
  const isAuthApiRoute = pathname.startsWith('/api/auth/');

  if (!hasSession && !isLoginRoute && !isAuthApiRoute) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (hasSession && isLoginRoute) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)'
  ]
};
