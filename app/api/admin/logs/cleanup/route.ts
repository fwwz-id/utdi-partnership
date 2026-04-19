import { NextResponse } from "next/server"
import z4 from "zod/v4"

import { getSessionServer } from "@/lib/auth/server"
import { clearLogsOlderThan, createActivityLog, extractClientIp } from "@/lib/logs/write"
import { UserRole } from "@/prisma/generated/enums"

const bodySchema = z4.object({
  months: z4.coerce.number().int().min(1).max(36).default(6),
})

export async function POST(request: Request) {
  const session = await getSessionServer()
  if (!session?.user || session.user.role !== UserRole.Admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const raw = await request.json().catch(() => ({}))
  const parsed = bodySchema.safeParse(raw)

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const result = await clearLogsOlderThan(parsed.data.months)

  await createActivityLog({
    userId: session.user.id,
    action: "Cleanup Logs",
    endpoint: "/dashboard/logs",
    severity: "Warning",
    ipAddress: extractClientIp(request.headers),
  })

  return NextResponse.json({
    deletedCount: result.deletedCount,
    cutoff: result.cutoff.toISOString(),
    months: result.months,
  })
}
