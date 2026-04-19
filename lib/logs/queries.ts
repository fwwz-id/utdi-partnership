import { prisma } from "@/prisma/client"
import { getOrSetCache } from "@/lib/memcache"

const LOGS_TTL_MS = 15_000

export async function listLogs(input: {
  page?: number
  limit?: number
  search?: string
}) {
  const page = input.page && input.page > 0 ? input.page : 1
  const limit = input.limit && input.limit > 0 ? Math.min(input.limit, 100) : 25
  const skip = (page - 1) * limit

  const q = input.search?.trim()
  const where =
    q && q.length > 0
      ? {
          OR: [
            { action: { contains: q } },
            { endpoint: { contains: q } },
            { severity: { contains: q } },
            {
              user: {
                OR: [
                  { email: { contains: q } },
                  { name: { contains: q } },
                ],
              },
            },
          ],
        }
      : {}

  const cacheKey = `logs:list:${page}:${limit}:${q || ""}`

  return getOrSetCache(cacheKey, LOGS_TTL_MS, async () => {
    const [logs, total] = await Promise.all([
      prisma.log.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, email: true } },
        },
      }),
      prisma.log.count({ where }),
    ])

    const totalPages = Math.max(1, Math.ceil(total / limit))

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    }
  })
}
