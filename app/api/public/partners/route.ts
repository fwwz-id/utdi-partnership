import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { z } from "zod"

import {
  getDistinctPublicCountries,
  getPublicPartnerStats,
  getPublicPartnersList,
} from "@/lib/public/queries"
import { PartnerCategory } from "@/prisma/generated/enums"

const querySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  country: z.string().optional(),
})

function mapUiCategory(
  raw: string | undefined,
): PartnerCategory | undefined {
  if (!raw || raw === "all") return undefined
  const m: Record<string, PartnerCategory> = {
    university: PartnerCategory.University,
    company: PartnerCategory.Company,
    government: PartnerCategory.Goverment,
    ngo: PartnerCategory.NGO,
  }
  return m[raw]
}

export async function GET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams)
  const parsed = querySchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 })
  }

  const category = mapUiCategory(parsed.data.category)

  const country =
    parsed.data.country && parsed.data.country !== "all"
      ? parsed.data.country
      : undefined

  const [partners, stats, countries] = await Promise.all([
    getPublicPartnersList({
      search: parsed.data.search,
      category,
      country,
    }),
    getPublicPartnerStats(),
    getDistinctPublicCountries(),
  ])

  return NextResponse.json({ partners, stats, countries })
}
