import { getPresignedUrl } from "@/actions/s3"

/**
 * Generates a presigned URL for accessing a document
 * @param path - Relative S3 path (e.g., "documents/uuid/filename.pdf")
 * @returns Presigned URL valid for 1 hour
 */
export async function getDocumentUrl(path: string): Promise<string> {
  if (!path) return ""

  // If already a full URL, return as-is
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path
  }

  // Generate presigned URL for RustFS/S3
  const presignedUrl = await getPresignedUrl(path)
  return presignedUrl
}
