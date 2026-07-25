import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Guard /admin and all sub-routes
  if (!pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET || 'oldhobby-development-secret-key-change-me',
  });

  const email = token?.email?.toLowerCase();

  // Case 1: Unauthenticated -> redirect to /login
  if (!email) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const whitelist = (process.env.ADMIN_WHITELIST_EMAILS ?? 'admin@oldhobby.com,partner@oldhobby.com')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  // Case 2: Authenticated but NOT whitelisted -> redirect to /403
  if (!whitelist.includes(email)) {
    return NextResponse.redirect(new URL('/403', request.url));
  }

  // Case 3: Whitelisted admin -> allow
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
