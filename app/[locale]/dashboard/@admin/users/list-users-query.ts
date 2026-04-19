import { prisma } from "@/prisma/client"
import type { UserRole } from "@/prisma/generated/enums"

export type AdminUserRow = {
  id: string
  name: string
  email: string
  role: UserRole
  image: string | null
  createdAt: Date
}

export type ListUsersForAdminInput = {
  page?: number
  limit?: number
  search?: string
}

/** Prisma only — caller must enforce Admin auth. */
export async function listUsersForAdminQuery(input: ListUsersForAdminInput) {
  const page = input.page && input.page > 0 ? input.page : 1
  const limit =
    input.limit && input.limit > 0 ? Math.min(input.limit, 100) : 20
  const skip = (page - 1) * limit

  const where =
    input.search && input.search.trim().length > 0
      ? {
          OR: [
            { name: { contains: input.search.trim() } },
            { email: { contains: input.search.trim() } },
          ],
        }
      : {}

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        createdAt: true,
      },
    }),
    prisma.user.count({ where }),
  ])

  const totalPages = Math.max(1, Math.ceil(total / limit))

  return {
    users: users as AdminUserRow[],
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  }
}
