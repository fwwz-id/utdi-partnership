import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { z } from "zod"

import { listUsersForAdminQuery } from "@/app/[locale]/dashboard/@admin/users/list-users-query"
import { getSessionServer } from "@/lib/auth/server"
import { UserRole } from "@/prisma/generated/enums"

const querySchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
})

export async function GET(request: NextRequest) {
  const session = await getSessionServer()
  if (!session?.user || session.user.role !== UserRole.Admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const searchParams = request.nextUrl.searchParams
  const parsed = querySchema.safeParse({
    search: searchParams.get("search") || undefined,
    page: searchParams.get("page") || "1",
    limit: searchParams.get("limit") || "20",
  })

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query parameters" },
      { status: 400 },
    )
  }

  const data = await listUsersForAdminQuery(parsed.data)
  return NextResponse.json(data)
}
