import { NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";
import { getUserRole, hasRoleAccess, isPublicRoute } from "./lib/auth/helper";

const handleI18nRouting = createMiddleware(routing);

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Skip API routes that start with /api (except auth)
    if (pathname.startsWith('/api/')) {
        // You might want to add API-specific authentication here
        return NextResponse.next();
    }

    // Check if route is public
    if (isPublicRoute(pathname)) {
        return handleI18nRouting(request);
    }

    // Get user role for protected routes
    const userRole = await getUserRole();

    if (!userRole) {
        return handleI18nRouting(request)
    }

    // Check if user has role access to the requested route
    if (!hasRoleAccess(userRole, pathname)) {
        // User doesn't have permission, redirect to dashboard or unauthorized page
        const unauthorizedUrl = new URL('/unauthorized', request.url);
        return NextResponse.redirect(unauthorizedUrl);
    }

    return handleI18nRouting(request)
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|images/|.*\\.png$).*)',
    ], // Specify the routes the middleware applies to
};