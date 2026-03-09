import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Protect /dashboard routes — full auth middleware in [1.4] Auth sprint
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip auth endpoints and SSO callbacks
  if (
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/sso') ||
    pathname === '/login' ||
    pathname === '/signup'
  ) {
    return NextResponse.next()
  }

  // Dashboard routes — will check session in [1.4]
  if (pathname.startsWith('/dashboard')) {
    // TODO: check session cookie and redirect to /login if not authenticated
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
