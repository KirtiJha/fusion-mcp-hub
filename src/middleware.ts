import NextAuth from "next-auth";
import authMiddlewareConfig from "./auth.middleware.config";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const { auth } = NextAuth(authMiddlewareConfig);

export async function middleware(request: NextRequest) {
  // Run auth middleware
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const authResponse = await auth(request as any);
  
  // If auth middleware returned a response (redirect), return it
  if (authResponse) {
    return authResponse;
  }

  // Clone the response for adding headers
  const response = NextResponse.next();

  // Prevent back/forward cache issues - don't set Cache-Control to no-store on all pages
  // Instead, let Next.js handle caching appropriately
  
  // For static assets, use strong caching
  if (
    request.nextUrl.pathname.startsWith('/_next/static') ||
    request.nextUrl.pathname.startsWith('/static')
  ) {
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  }

  // Add security headers for performance and security
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'origin-when-cross-origin');
  
  // Enable DNS prefetching
  response.headers.set('X-DNS-Prefetch-Control', 'on');

  return response;
}

export const config = {
  matcher: [
    "/servers/:path*",
    "/admin/:path*",
    "/community/:path*",
    "/composition/:path*",
    "/custom-server/:path*",
    "/workspaces/:path*",
  ],
};
