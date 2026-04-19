/**
 * This module defines common access role groupings for the application.
 * It must support both server and client components.
 */

import { UserRole } from "@/prisma/generated/enums";

export const ACCESSIBLE_BY = {
    ALL: [
        UserRole.Admin,
        UserRole.Moderator,
        UserRole.InternalViewer,
        UserRole.Requestor],
    INTERNAL: [
        UserRole.Admin,
        UserRole.Moderator,
        UserRole.InternalViewer],
    ADMIN_MODERATOR: [
        UserRole.Admin,
        UserRole.Moderator],
    REQUESTOR: [
        UserRole.Requestor],
    WRITE_ROLES: [
        UserRole.Admin,
        UserRole.Moderator,
        UserRole.Requestor],
    /** Sensitive operations (e.g. role changes) — Admin only */
    ADMIN_ONLY: [UserRole.Admin],
}