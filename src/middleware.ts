import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;
    const isAuthPage = pathname.startsWith('/signin') || 
                       pathname.startsWith('/signup');
    const isDashboard = pathname.startsWith('/dashboard') ||
                        pathname.startsWith('/profile');
    const isRoot = pathname === '/';

    // Handle root path
    if (isRoot) {
      if (token) {
        // If authenticated, redirect to dashboard
        return NextResponse.redirect(new URL('/dashboard', req.url));
      } else {
        // If not authenticated, redirect to signup
        return NextResponse.redirect(new URL('/signup', req.url));
      }
    }

    // If user is authenticated and tries to access auth pages, redirect to dashboard
    if (token && isAuthPage) {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    // If user is not authenticated and tries to access protected routes, redirect to signup
    if (!token && isDashboard) {
      return NextResponse.redirect(new URL('/signup', req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname;
        const isAuthPage = pathname.startsWith('/signin') || 
                           pathname.startsWith('/signup');
        const isApiAuth = pathname.startsWith('/api/auth');
        const isPublicApi = pathname.startsWith('/api/uploadthing') ||
                           pathname.startsWith('/api/products') ||
                           pathname.startsWith('/api/auth/register');
        const isPublicPage = pathname.startsWith('/welcome') ||
                            pathname.startsWith('/coming-soon') ||
                            pathname.startsWith('/maintenance') ||
                            pathname.startsWith('/not-found') ||
                            pathname.startsWith('/access-denied');
        const isRoot = pathname === '/';

        // Allow access to auth pages, public pages, and API routes without authentication
        if (isAuthPage || isApiAuth || isPublicApi || isPublicPage || isRoot) {
          return true;
        }

        // Require authentication for dashboard and other protected routes
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
