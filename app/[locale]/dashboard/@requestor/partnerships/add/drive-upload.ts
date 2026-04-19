import { DocumentType } from "@/prisma/generated/enums"
import type gdrive from "@googleapis/drive"
import { isAllowedDocumentMimeType } from "@/lib/document-security"

type UploadDriveDocumentToS3Params = {
  userId: string
  driveFileUrl: string
  documentType: DocumentType
  bucketName: string
  driveClient: ReturnType<typeof gdrive.drive>
  createObject: (input: {
    Bucket: string
    Key: string
    Body: Buffer
    ContentType: string
  }) => Promise<unknown>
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

export async function uploadDriveDocumentToS3({
  userId,
  driveFileUrl,
  documentType,
  bucketName,
  driveClient,
  createObject: createObjectImpl,
  now = Date.now,
}: UploadDriveDocumentToS3Params) {
  const fileId = extractGoogleDriveFileId(driveFileUrl)

  if (!fileId) {
    throw new Error("Invalid Google Drive file URL or file ID")
  }

  // Fetch file metadata using googleapis/drive
  let metadata: { name?: string; mimeType?: string; size?: string | number }
  try {
    const response = await driveClient.files.get(
      {
        fileId,
        fields: "id, name, mimeType, size",
      },
      {
        responseType: "json",
      }
    )
    metadata = response.data as { name?: string; mimeType?: string; size?: string | number }
  } catch (error) {
    console.error("Failed to fetch file metadata from Google Drive:", error)
    throw new Error("Failed to fetch file metadata from Google Drive")
  }

  if (!metadata.name) {
    throw new Error("File name not found in metadata")
  }

  if (!metadata.mimeType || !isAllowedDocumentMimeType(metadata.mimeType)) {
    throw new Error("Only PDF or image files are allowed")
  }

  // Download file using googleapis/drive
  let fileBuffer: Buffer
  try {
    const response = await driveClient.files.get(
      {
        fileId,
        alt: "media",
      },
      {
        responseType: "arraybuffer",
      }
    )
    fileBuffer = Buffer.isBuffer(response.data)
      ? response.data
      : Buffer.from(response.data as ArrayBuffer)
  } catch (error) {
    console.error("Failed to download file from Google Drive:", error)
    throw new Error("Failed to download file from Google Drive")
  }

  const fileSize = metadata.size ? Number(metadata.size) : fileBuffer.byteLength
  const safeFilename = sanitizeFilename(metadata.name)
  const key = `documents/${userId}/${now()}-${documentType}-${fileId}-${safeFilename}`

  await createObjectImpl({
    Bucket: bucketName,
    Key: key,
    Body: fileBuffer,
    ContentType: metadata.mimeType,
  })

  return {
    type: documentType,
    filename: metadata.name,
    mimeType: metadata.mimeType,
    path: key,
    size: fileSize,
  }
}
