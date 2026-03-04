import { NextResponse } from "next/server"

import { z } from "zod"
import { getInternationalStudents } from "@/app/[locale]/dashboard/@admin/international-students/action"

const querySchema = z.object({
  search: z.string().optional(),
  program: z.string().optional(),
  status: z.enum(["Active", "Inactive"]).optional(),
  page: z
    .string()
    .transform((v) => parseInt(v, 10))
    .optional(),
  limit: z
    .string()
    .transform((v) => parseInt(v, 10))
    .optional(),
})

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)

  const parsed = querySchema.safeParse(Object.fromEntries(searchParams))

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query parameters" },
      { status: 400 },
    )
  }

  const data = await getInternationalStudents(parsed.data)

  return NextResponse.json(data)
}

