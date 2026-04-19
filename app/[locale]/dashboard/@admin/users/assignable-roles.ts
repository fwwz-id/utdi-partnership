import { UserRole } from "@/prisma/generated/enums"

export const ASSIGNABLE_USER_ROLES = [
  UserRole.Moderator,
  UserRole.InternalViewer,
  UserRole.Requestor,
] as const

export type AssignableUserRole = (typeof ASSIGNABLE_USER_ROLES)[number]
