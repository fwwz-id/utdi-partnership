import { NextResponse } from "next/server"
import { z } from "zod"

import { createObject } from "@/actions/s3"
import { getSessionServer } from "@/lib/auth/server"
import { isAllowedDocumentMimeType } from "@/lib/document-security"
import env from "@/lib/env"
import { prisma } from "@/prisma/client"
import {
  InternationalStudentDocumentType,
  UserRole,
} from "@/prisma/generated/enums"

const INTERNAL = new Set<UserRole>([
  UserRole.Admin,
  UserRole.Moderator,
  UserRole.InternalViewer,
])

const EDITORS = new Set<UserRole>([UserRole.Admin, UserRole.Moderator])

const MAX_FILE_SIZE = 5 * 1024 * 1024

const REQUIRED_DOCUMENT_TYPES = [
  InternationalStudentDocumentType.Passport,
  InternationalStudentDocumentType.NationalId,
  InternationalStudentDocumentType.HealthCertificate,
  InternationalStudentDocumentType.LetterOfAcceptance,
  InternationalStudentDocumentType.HighSchoolDiploma,
  InternationalStudentDocumentType.ComplianceStatement,
  InternationalStudentDocumentType.FundingStatement,
  InternationalStudentDocumentType.RecentPhoto,
  InternationalStudentDocumentType.BankStatement,
] as const

const metadataSchema = z.object({
  type: z.enum(REQUIRED_DOCUMENT_TYPES),
  description: z.string().max(500).optional(),
})

type Params = {
  params: Promise<{ id: string }>
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120)
}

function getExtension(file: File): string {
  const fromName = file.name.split(".").pop()?.toLowerCase()
  if (fromName) {
    return fromName
  }

  switch (file.type) {
    case "application/pdf":
      return "pdf"
    case "image/jpeg":
      return "jpg"
    case "image/png":
      return "png"
    case "image/webp":
      return "webp"
    default:
      return "bin"
  }
}

export async function GET(_: Request, { params }: Params) {
  const session = await getSessionServer()
  if (!session?.user || !INTERNAL.has(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params

  const student = await prisma.student.findUnique({
    where: { id },
    select: { id: true },
  })

  if (!student) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const documents = await prisma.internationalStudentDocument.findMany({
    where: {
      studentId: id,
      deletedAt: null,
    },
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      type: true,
      filename: true,
      size: true,
      mimeType: true,
      description: true,
      createdAt: true,
      isConfidential: true,
    },
  })

  return NextResponse.json({ documents })
}

export async function POST(request: Request, { params }: Params) {
  const session = await getSessionServer()
  if (!session?.user || !EDITORS.has(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id } = await params

  const student = await prisma.student.findUnique({
    where: { id },
    select: { id: true },
  })

  if (!student) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const formData = await request.formData()
  const file = formData.get("file")

  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { error: "Missing or invalid file (use field 'file')" },
      { status: 400 },
    )
  }

  if (!isAllowedDocumentMimeType(file.type)) {
    return NextResponse.json(
      { error: "Invalid file type. Allowed: PDF, JPEG, PNG, WebP" },
      { status: 400 },
    )
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: "File size must be greater than 0 and less than 5MB" },
      { status: 400 },
    )
  }

  const metadataParsed = metadataSchema.safeParse({
    type: formData.get("type"),
    description: formData.get("description") || undefined,
  })

  if (!metadataParsed.success) {
    return NextResponse.json({ error: "Invalid document metadata" }, { status: 400 })
  }

  const safeName = sanitizeFilename(file.name.replace(/\.[^.]+$/, "") || "document")
  const extension = getExtension(file)
  const key = `international-students/${id}/${metadataParsed.data.type}/${Date.now()}-${safeName}.${extension}`

  const buffer = Buffer.from(await file.arrayBuffer())

  await createObject({
    Bucket: env.S3_BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: file.type,
  })

  const document = await prisma.internationalStudentDocument.create({
    data: {
      studentId: id,
      uploadedById: session.user.id,
      type: metadataParsed.data.type,
      filename: file.name,
      size: file.size,
      mimeType: file.type,
      path: key,
      description:
        metadataParsed.data.description && metadataParsed.data.description.length > 0
          ? metadataParsed.data.description
          : null,
      isConfidential: true,
    },
    select: {
      id: true,
      type: true,
      filename: true,
      size: true,
      mimeType: true,
      description: true,
      createdAt: true,
      isConfidential: true,
    },
  })

  return NextResponse.json({ document }, { status: 201 })
}
