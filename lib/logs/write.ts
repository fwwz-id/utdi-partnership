import { prisma } from "@/prisma/client"

type ActivitySeverity = "Info" | "Success" | "Warning" | "Error"

type CreateActivityLogInput = {
  userId: string
  action: string
  endpoint: string
  severity?: ActivitySeverity
  ipAddress?: string | null
}

export function extractClientIp(source?: Headers | null) {
  if (!source) return "unknown"

  const forwardedFor = source.get("x-forwarded-for")
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim()
    if (first) return first
  }

  const realIp = source.get("x-real-ip")?.trim()
  if (realIp) return realIp

  const cfConnectingIp = source.get("cf-connecting-ip")?.trim()
  if (cfConnectingIp) return cfConnectingIp

  return "unknown"
}

export async function createActivityLog(input: CreateActivityLogInput) {
  try {
    await prisma.log.create({
      data: {
        userId: input.userId,
        action: input.action,
        endpoint: input.endpoint,
        severity: input.severity || "Info",
        ipAddress: input.ipAddress || "unknown",
      },
    })
  } catch (error) {
    console.error("Failed to write activity log:", error)
  }
}

export async function clearLogsOlderThan(months: number) {
  const normalizedMonths = Math.min(Math.max(months, 1), 36)
  const cutoff = new Date()
  cutoff.setMonth(cutoff.getMonth() - normalizedMonths)

  const result = await prisma.log.deleteMany({
    where: {
      createdAt: {
        lt: cutoff,
      },
    },
  })

  return {
    deletedCount: result.count,
    cutoff,
    months: normalizedMonths,
  }
}
