import { NextResponse } from "next/server"

import { prisma } from "@/prisma/client"
import { getSessionServer } from "@/lib/auth/server"
import { UserRole } from "@/prisma/generated/enums"

const INTERNAL = new Set<UserRole>([
  UserRole.Admin,
  UserRole.Moderator,
  UserRole.InternalViewer,
])

export async function GET() {
  const session = await getSessionServer()
  if (!session?.user || !INTERNAL.has(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const rows = await prisma.student.findMany({
    distinct: ["nationality"],
    select: { nationality: true },
    orderBy: { nationality: "asc" },
  })

  return NextResponse.json({
    nationalities: rows.map((r) => r.nationality),
  })
}
