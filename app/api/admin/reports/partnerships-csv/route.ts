import { NextResponse } from "next/server"

import {
  getPartnershipsForCsv,
  partnershipsToCsv,
} from "@/lib/reports/queries"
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

  const rows = await getPartnershipsForCsv()
  const csv = partnershipsToCsv(rows)

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="partnerships-report.csv"',
    },
  })
}
