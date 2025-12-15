import { UserRole } from '@/prisma/generated/enums';
import { getSessionServer } from './server';

// Define role-based route access
export const ROLE_ROUTES: Record<string, UserRole[]> = {
    '/:locale/dashboard': [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer, UserRole.Requestor],
    '/:locale/dashboard/reports': [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer],
    '/:locale/dashboard/partners': [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer],
    '/:locale/dashboard/mou': [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer, UserRole.Requestor],
    '/:locale/dashboard/activities': [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer],
    '/:locale/dashboard/international-students': [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer],
    '/:locale/dashboard/announcements': [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer],
    '/:locale/dashboard/users': [UserRole.Admin, UserRole.Moderator],
    '/:locale/dashboard/logs': [UserRole.Admin, UserRole.Moderator, UserRole.InternalViewer, UserRole.Requestor],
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
            return part.startsWith(':') || part === pathParts[i];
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