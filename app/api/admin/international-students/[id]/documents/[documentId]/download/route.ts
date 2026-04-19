import { NextResponse } from "next/server"

import { getPresignedUrl } from "@/actions/s3"
import { getSessionServer } from "@/lib/auth/server"
import { prisma } from "@/prisma/client"
import { UserRole } from "@/prisma/generated/enums"

const INTERNAL = new Set<UserRole>([
  UserRole.Admin,
  UserRole.Moderator,
  UserRole.InternalViewer,
])

const DOWNLOAD_EXPIRES_IN_SECONDS = 300

type Params = {
  params: Promise<{ id: string; documentId: string }>
}

export async function GET(_: Request, { params }: Params) {
  const session = await getSessionServer()
  if (!session?.user || !INTERNAL.has(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { id, documentId } = await params

  const document = await prisma.internationalStudentDocument.findFirst({
    where: {
      id: documentId,
      studentId: id,
      deletedAt: null,
      isConfidential: true,
    },
    select: {
      path: true,
    },
  })

  if (!document) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const url = await getPresignedUrl(document.path, DOWNLOAD_EXPIRES_IN_SECONDS)

  return NextResponse.json({
    url,
    expiresIn: DOWNLOAD_EXPIRES_IN_SECONDS,
  })
}
