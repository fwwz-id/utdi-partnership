import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { z } from "zod"

import {
  getDistinctPublicCountries,
  getPublicMouList,
  getPublicMouStats,
} from "@/lib/public/queries"

const querySchema = z.object({
  search: z.string().optional(),
  type: z.string().optional(),
  country: z.string().optional(),
})

export async function GET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams)
  const parsed = querySchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 })
  }

  const type =
    parsed.data.type && parsed.data.type !== "all"
      ? parsed.data.type
      : undefined

  const country =
    parsed.data.country && parsed.data.country !== "all"
      ? parsed.data.country
      : undefined

  const [mous, stats, countries] = await Promise.all([
    getPublicMouList({
      search: parsed.data.search,
      type,
      country,
    }),
    getPublicMouStats(),
    getDistinctPublicCountries(),
  ])

  return NextResponse.json({ mous, stats, countries })
}
