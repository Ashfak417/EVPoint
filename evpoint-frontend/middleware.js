import { NextResponse } from 'next/server';

const AUTH_COOKIE = 'evpoint_auth_token';
const guestOnlyRoutes = new Set(['/login', '/register', '/forgot-password']);

export function middleware(request) {
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const { pathname } = request.nextUrl;
  const isAuthenticated = Boolean(token);

  if (pathname === '/') {
    const url = request.nextUrl.clone();
    url.pathname = isAuthenticated ? '/dashboard' : '/login';
    return NextResponse.redirect(url);
  }

  if (pathname === '/dashboard' && !isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  if (guestOnlyRoutes.has(pathname) && isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/login', '/register', '/forgot-password', '/dashboard'],
};
