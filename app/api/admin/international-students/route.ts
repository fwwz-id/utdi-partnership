import { NextResponse } from "next/server"

import { z } from "zod"
import {
  createInternationalStudent,
  getInternationalStudents,
} from "@/app/[locale]/dashboard/@admin/international-students/action"
import { getSessionServer } from "@/lib/auth/server"
import { UserRole } from "@/prisma/generated/enums"

const INTERNAL = new Set<UserRole>([
  UserRole.Admin,
  UserRole.Moderator,
  UserRole.InternalViewer,
])

const querySchema = z.object({
  search: z.string().optional(),
  program: z.string().optional(),
  nationality: z.string().optional(),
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

const createSchema = z.object({
  name: z.string().min(1),
  studentId: z.string().min(1),
  nationality: z.string().min(1),
  program: z.string().min(1),
  status: z.enum(["Active", "Inactive"]),
  visaStatus: z.enum(["Approved", "UnderReview", "Empty"]),
})

export async function GET(request: Request) {
  const session = await getSessionServer()
  if (!session?.user || !INTERNAL.has(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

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

export async function POST(request: Request) {
  const session = await getSessionServer()
  if (
    !session?.user ||
    (session.user.role !== UserRole.Admin && session.user.role !== UserRole.Moderator)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await request.json()
  const parsed = createSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const student = await createInternationalStudent(parsed.data)

  return NextResponse.json({ student }, { status: 201 })
}

