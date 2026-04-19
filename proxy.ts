import { NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";
import { getUserRole, hasRoleAccess, isPublicRoute } from "./lib/auth/helper";

const handleI18nRouting = createMiddleware(routing);

function isTrustedApiRequest(request: NextRequest) {
    const { pathname, origin } = request.nextUrl;

    if (pathname === "/api/health" || pathname.startsWith("/api/auth/")) {
        return true;
    }

    const fetchSite = request.headers.get("sec-fetch-site");
    if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "same-site") {
        return false;
    }

    const originHeader = request.headers.get("origin");
    if (originHeader) {
        return originHeader === origin;
    }

    const referer = request.headers.get("referer");
    if (referer) {
        try {
            return new URL(referer).origin === origin;
        } catch {
            return false;
        }
    }

    return false;
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // API routes are only allowed from the same app origin.
    if (pathname.startsWith('/api/')) {
        if (!isTrustedApiRequest(request)) {
            return NextResponse.json(
                { error: "Forbidden" },
                { status: 403 },
            );
        }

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
        '/api/:path*',
        '/((?!api|_next/static|_next/image|images/|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)',
    ], // Specify the routes the middleware applies to
};