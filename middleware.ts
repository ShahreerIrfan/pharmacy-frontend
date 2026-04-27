import { NextRequest, NextResponse } from 'next/server';

const AUTH_ONLY_PATHS = ['/cart', '/checkout', '/orders', '/prescriptions', '/profile', '/customer'];
const ADMIN_PATHS = ['/admin'];
const PHARMACIST_PATHS = ['/pharmacist'];
const DELIVERY_PATHS = ['/delivery'];

function pathStartsWith(pathname: string, paths: string[]) {
  return paths.some(p => pathname === p || pathname.startsWith(p + '/'));
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static files
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get('access_token')?.value;
  const role = request.cookies.get('user_role')?.value;
  const isAuthed = !!token;

  // Already logged-in users should not see /login or /register
  if (isAuthed && (pathname === '/login' || pathname === '/register')) {
    if (role === 'admin') return NextResponse.redirect(new URL('/admin', request.url));
    if (role === 'pharmacist') return NextResponse.redirect(new URL('/pharmacist', request.url));
    if (role === 'delivery') return NextResponse.redirect(new URL('/delivery', request.url));
    return NextResponse.redirect(new URL('/customer', request.url));
  }

  // Customer-only protected pages
  if (pathStartsWith(pathname, AUTH_ONLY_PATHS) && !isAuthed) {
    return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(pathname)}`, request.url));
  }

  // Admin-only pages
  if (pathStartsWith(pathname, ADMIN_PATHS)) {
    if (!isAuthed) return NextResponse.redirect(new URL('/login', request.url));
    if (role !== 'admin') return NextResponse.redirect(new URL('/', request.url));
  }

  // Pharmacist pages
  if (pathStartsWith(pathname, PHARMACIST_PATHS)) {
    if (!isAuthed) return NextResponse.redirect(new URL('/login', request.url));
    if (role !== 'pharmacist' && role !== 'admin')
      return NextResponse.redirect(new URL('/', request.url));
  }

  // Delivery pages
  if (pathStartsWith(pathname, DELIVERY_PATHS)) {
    if (!isAuthed) return NextResponse.redirect(new URL('/login', request.url));
    if (role !== 'delivery') return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
