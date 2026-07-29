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

  const whitelist = (process.env.ADMIN_WHITELIST_EMAILS ?? 'jiturewar9@gmail.com,partner@oldhobby.com')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  // Anyone not whitelisted (unauthenticated OR not in whitelist) -> redirect to normal site (/)
  // No error message that reveals an admin panel exists
  if (!email || !whitelist.includes(email)) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Whitelisted admin -> allow
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
