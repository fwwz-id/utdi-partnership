import { NextResponse } from "next/server"

import { getSessionServer } from "@/lib/auth/server"
import { createActivityLog, extractClientIp } from "@/lib/logs/write"
import { prisma } from "@/prisma/client"

const LOGIN_DEDUPE_WINDOW_MS = 30 * 60 * 1000

export async function POST(request: Request) {
  const session = await getSessionServer()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const dedupeSince = new Date(Date.now() - LOGIN_DEDUPE_WINDOW_MS)

  const existing = await prisma.log.findFirst({
    where: {
      userId: session.user.id,
      action: "Login",
      endpoint: "/dashboard",
      createdAt: {
        gte: dedupeSince,
      },
    },
    select: { id: true },
  })

  if (existing) {
    return NextResponse.json({ success: true, deduped: true })
  }

  await createActivityLog({
    userId: session.user.id,
    action: "Login",
    endpoint: "/dashboard",
    severity: "Success",
    ipAddress: extractClientIp(request.headers),
  })

  return NextResponse.json({ success: true })
}
