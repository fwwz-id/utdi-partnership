"use server"

import { prisma } from "@/prisma/client"
import { UserRole } from "@/prisma/generated/enums"
import { getSessionServer } from "@/lib/auth/server"

import {
  ASSIGNABLE_USER_ROLES,
  type AssignableUserRole,
} from "./assignable-roles"

export type UpdateUserRoleResult =
  | { success: true }
  | { success: false; error: string }

export async function updateUserRole(
  userId: string,
  role: AssignableUserRole,
): Promise<UpdateUserRoleResult> {
  const session = await getSessionServer()
  if (!session?.user || session.user.role !== UserRole.Admin) {
    return { success: false, error: "Unauthorized" }
  }

  if (session.user.id === userId) {
    return { success: false, error: "You cannot change your own role." }
  }

  if (!ASSIGNABLE_USER_ROLES.includes(role)) {
    return { success: false, error: "Invalid role." }
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  })

  if (!target) {
    return { success: false, error: "User not found." }
  }

  if (target.role === UserRole.Admin) {
    const adminCount = await prisma.user.count({
      where: { role: UserRole.Admin },
    })
    if (adminCount <= 1) {
      return {
        success: false,
        error: "Cannot change the only administrator in the system.",
      }
    }
  }

  if (target.role === role) {
    return { success: true }
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role },
  })

  return { success: true }
}
