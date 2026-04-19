import { UserRole } from '@/prisma/generated/enums';
import { getSessionServer } from './server';
import { ACCESSIBLE_BY } from './common';

// Define role-based route access
export const ROLE_ROUTES: Record<string, UserRole[]> = {
    '/:locale/dashboard': ACCESSIBLE_BY.ALL,
    '/:locale/dashboard/reports': ACCESSIBLE_BY.INTERNAL,
    // Dynamic route pattern for partners
    '/:locale/dashboard/partners': ACCESSIBLE_BY.ALL,
    '/:locale/dashboard/partners/add': ACCESSIBLE_BY.WRITE_ROLES,
    '/:locale/dashboard/partners/[id]/edit': ACCESSIBLE_BY.WRITE_ROLES,
    // Dynamic route pattern for partnerships
    '/:locale/dashboard/partnerships': ACCESSIBLE_BY.ALL,
    '/:locale/dashboard/partnerships/add': ACCESSIBLE_BY.WRITE_ROLES,
    '/:locale/dashboard/partnerships/[id]': ACCESSIBLE_BY.ALL,
    '/:locale/dashboard/partnerships/[id]/edit': ACCESSIBLE_BY.WRITE_ROLES,

    // 
    '/:locale/dashboard/mou': ACCESSIBLE_BY.ALL,
    '/:locale/dashboard/activities': ACCESSIBLE_BY.INTERNAL,
    '/:locale/dashboard/international-students': ACCESSIBLE_BY.INTERNAL,
    '/:locale/dashboard/international-students/add': ACCESSIBLE_BY.ADMIN_MODERATOR,
    '/:locale/dashboard/international-students/[id]': ACCESSIBLE_BY.INTERNAL,
    '/:locale/dashboard/announcements': ACCESSIBLE_BY.ADMIN_MODERATOR,
    '/:locale/dashboard/announcements/add': ACCESSIBLE_BY.ADMIN_MODERATOR,
    '/:locale/dashboard/announcements/[id]': ACCESSIBLE_BY.ADMIN_MODERATOR,
    '/:locale/dashboard/announcements/[id]/edit': ACCESSIBLE_BY.ADMIN_MODERATOR,
    '/:locale/dashboard/users': ACCESSIBLE_BY.ADMIN_ONLY,
    '/:locale/dashboard/logs': ACCESSIBLE_BY.ALL,
    '/:locale/dashboard/help': ACCESSIBLE_BY.ALL,
    '/:locale/dashboard/help/[slug]': ACCESSIBLE_BY.ALL,
};

// Public routes that don't require authentication
export const PUBLIC_ROUTES = [
    '/:locale/',
    '/:locale/login',
    '/:locale/register',
    '/:locale/forgot-password',
    '/api/auth',
    '/api/public',
];

// Check if a route matches a pattern (supports dynamic routes)
export function matchesRoute(requestPath: string, routePattern: string): boolean {
    if (routePattern.includes(':')) {
        // Handle dynamic routes like /dashboard/users/[id]
        const patternParts = routePattern.split('/');
        const pathParts = requestPath.split('/');

        if (patternParts.length !== pathParts.length) return false;

        return patternParts.every((part, i) => {
            return (
                part.startsWith(':') ||
                (part.startsWith('[') && part.endsWith(']')) ||
                part === pathParts[i]
            );
        });
    }

    return requestPath.startsWith(routePattern);
}

// Check if user has access to a route based on their role
export function hasRoleAccess(userRole: UserRole | null, requestPath: string): boolean {
    // Find matching route pattern
    const matchedRoute = Object.keys(ROLE_ROUTES).find(routePattern =>
        matchesRoute(requestPath, routePattern)
    );

    // If no route pattern matches, allow access (or you might want to deny)
    if (!matchedRoute) return true;

    // If user has no role, deny access
    if (!userRole) return false;

    // Check if user's role is allowed for this route
    return ROLE_ROUTES[matchedRoute].includes(userRole);
}

// Check if route is public
export function isPublicRoute(requestPath: string): boolean {
    return PUBLIC_ROUTES.some(routePattern =>
        matchesRoute(requestPath, routePattern)
    );
}

// Extract user role from session/token
export async function getUserRole(): Promise<UserRole | null> {
    try {

        const sessionCookie = await getSessionServer();

        if (!sessionCookie) return null;

        return sessionCookie.user.role;
    } catch (error) {
        console.error('Error getting user role:', error);
        return null;
    }
}