import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const validRegions = ['de', 'au'];
const defaultRegion = 'de';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const region = pathname.split('/')[1];

  // If the path is for a region-specific login page, let it through.
  if (validRegions.includes(region) && pathname.endsWith('/login')) {
    return NextResponse.next();
  }

  // Check if the pathname already starts with a valid region.
  // We need to ensure that we don't redirect for the new login paths.
  const pathnameHasRegion = validRegions.includes(region);

  if (pathnameHasRegion) {
    // If user is unauthenticated and not on a login page, you might want to redirect them.
    // However, without a reliable way to check auth state in middleware (cookie is gone),
    // this logic is better handled on the client-side, which we've already done.
    return NextResponse.next();
  }

  // If no valid region is present, redirect to the default region.
  // This handles the case for the root path '/'
  if (!validRegions.includes(region)) {
    const newUrl = new URL(`/${defaultRegion}${pathname}`, request.url);
    return NextResponse.redirect(newUrl);
  }

  return NextResponse.next();
}

export const config = {
  /*
   * Match all request paths except for the ones starting with:
   * - api (API routes)
   * - _next/static (static files)
   * - _next/image (image optimization files)
   * - favicon.ico (favicon file)
   * - any other files with extensions (e.g. .png, .svg)
   */
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\..*).*)',
  ],
};
