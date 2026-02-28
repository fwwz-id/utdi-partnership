import { DocumentType } from "@/prisma/generated/enums"

type DriveFileMetadata = {
  id: string
  name: string
  mimeType: string
  size?: string
}

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>

type UploadDrivePdfToS3Params = {
  userId: string
  driveFileUrl: string
  documentType: DocumentType
  bucketName: string
  fetchImpl?: FetchLike
  createObject: (input: {
    Bucket: string
    Key: string
    Body: Buffer
    ContentType: string
  }) => Promise<unknown>
  getAccessToken: (userId: string) => Promise<string | null>
  now?: () => number
}

const GOOGLE_DRIVE_ID_PATTERN = /^[A-Za-z0-9_-]{10,}$/

export function extractGoogleDriveFileId(input: string): string | null {
  if (!input) return null

  const value = input.trim()

  if (GOOGLE_DRIVE_ID_PATTERN.test(value)) {
    return value
  }

  try {
    const url = new URL(value)

    const fromQuery = url.searchParams.get("id")
    if (fromQuery && GOOGLE_DRIVE_ID_PATTERN.test(fromQuery)) {
      return fromQuery
    }

    const filePathMatch = url.pathname.match(/\/file\/d\/([A-Za-z0-9_-]+)/)
    if (filePathMatch?.[1]) {
      return filePathMatch[1]
    }

    const docsPathMatch = url.pathname.match(/\/d\/([A-Za-z0-9_-]+)/)
    if (docsPathMatch?.[1]) {
      return docsPathMatch[1]
    }
  } catch {
    return null
  }

  return null
}

function sanitizeFilename(filename: string) {
  return filename.replace(/[^a-zA-Z0-9._-]/g, "-")
}

export async function uploadDrivePdfToS3({
  userId,
  driveFileUrl,
  documentType,
  bucketName,
  fetchImpl = fetch,
  createObject: createObjectImpl,
  getAccessToken,
  now = Date.now,
}: UploadDrivePdfToS3Params) {
  const fileId = extractGoogleDriveFileId(driveFileUrl)

  if (!fileId) {
    throw new Error("Invalid Google Drive file URL or file ID")
  }

  const accessToken = await getAccessToken(userId)

  if (!accessToken) {
    throw new Error("Google access token not found")
  }

  const metadataResponse = await fetchImpl(
    `https://www.googleapis.com/drive/v3/files/${fileId}?fields=id,name,mimeType,size`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    },
  )

  if (!metadataResponse.ok) {
    throw new Error("Failed to fetch file metadata from Google Drive")
  }

  const metadata = (await metadataResponse.json()) as DriveFileMetadata

  if (metadata.mimeType !== "application/pdf") {
    throw new Error("Only PDF files are allowed")
  }

  const fileResponse = await fetchImpl(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    },
  )

  if (!fileResponse.ok) {
    throw new Error("Failed to download file from Google Drive")
  }

  const pdfBuffer = await fileResponse.arrayBuffer()
  const fileSize = Number(metadata.size) || pdfBuffer.byteLength
  const safeFilename = sanitizeFilename(metadata.name || `${fileId}.pdf`)
  const key = `documents/${userId}/${now()}-${documentType}-${fileId}-${safeFilename}`

  await createObjectImpl({
    Bucket: bucketName,
    Key: key,
    Body: Buffer.from(pdfBuffer),
    ContentType: "application/pdf",
  })

  return {
    type: documentType,
    filename: metadata.name || `${fileId}.pdf`,
    mimeType: "application/pdf",
    path: key,
    size: fileSize,
  }
}
