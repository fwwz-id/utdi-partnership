import { describe, expect, mock, test } from "bun:test"

import { DocumentType } from "@/prisma/generated/enums"
import {
  extractGoogleDriveFileId,
  uploadDriveDocumentToS3,
} from "./drive-upload"

describe("extractGoogleDriveFileId", () => {
  test("extracts id from /file/d/{id} URL", () => {
    const id = extractGoogleDriveFileId(
      "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz123456/view?usp=sharing",
    )

    expect(id).toBe("1AbCdEfGhIjKlMnOpQrStUvWxYz123456")
  })

  test("extracts id from open?id= URL", () => {
    const id = extractGoogleDriveFileId(
      "https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrStUvWxYz123456",
    )

    expect(id).toBe("1AbCdEfGhIjKlMnOpQrStUvWxYz123456")
  })

  test("accepts raw file id", () => {
    const id = extractGoogleDriveFileId("1AbCdEfGhIjKlMnOpQrStUvWxYz123456")

    expect(id).toBe("1AbCdEfGhIjKlMnOpQrStUvWxYz123456")
  })
})

describe("uploadDriveDocumentToS3", () => {
  test("uploads google drive PDF and returns normalized document record", async () => {
    const createObject = mock(async () => ({ ETag: "mock-etag" }))

    const mockDriveClient = {
      files: {
        get: mock(async (params: { fields?: string; alt?: string }) => {
          if (params.fields?.includes("size")) {
            // Metadata request
            return {
              data: {
                id: "drive-file-id",
                name: "MOU-Document.pdf",
                mimeType: "application/pdf",
                size: "2048",
              },
            }
          }
          // File download request
          return {
            data: new Uint8Array([1, 2, 3, 4, 5]),
          }
        }),
      },
    }

    const result = await uploadDriveDocumentToS3({
      userId: "user-123",
      driveFileUrl: "https://drive.google.com/file/d/drive-file-id/view",
      documentType: DocumentType.MoU,
      bucketName: "test-bucket",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      driveClient: mockDriveClient as unknown as any,
      createObject,
      now: () => 1700000000000,
    })

    expect(result.type).toBe(DocumentType.MoU)
    expect(result.filename).toBe("MOU-Document.pdf")
    expect(result.mimeType).toBe("application/pdf")
    expect(result.size).toBe(2048)
    expect(result.path).toContain("documents/user-123/1700000000000-MoU-drive-file-id")
    expect(createObject).toHaveBeenCalledTimes(1)
  })

  test("throws error when drive file is not PDF", async () => {
    const mockDriveClient = {
      files: {
        get: mock(async () => {
          return {
            data: {
              id: "drive-file-id",
              name: "Sheet.xlsx",
              mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
              size: "1234",
            },
          }
        }),
      },
    }

    await expect(
      uploadDriveDocumentToS3({
        userId: "user-123",
        driveFileUrl: "https://drive.google.com/file/d/drive-file-id/view",
        documentType: DocumentType.MoU,
        bucketName: "test-bucket",
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        driveClient: mockDriveClient as unknown as any,
        createObject: async () => ({ ETag: "unused" }),
      }),
    ).rejects.toThrow("Only PDF or image files are allowed")
  })

  test("uploads google drive PNG image and returns normalized document record", async () => {
    const createObject = mock(async () => ({ ETag: "mock-etag" }))

    const mockDriveClient = {
      files: {
        get: mock(async (params: { fields?: string; alt?: string }) => {
          if (params.fields?.includes("size")) {
            return {
              data: {
                id: "drive-file-id",
                name: "Scan.png",
                mimeType: "image/png",
                size: "1024",
              },
            }
          }

          return {
            data: new Uint8Array([1, 2, 3, 4, 5]),
          }
        }),
      },
    }

    const result = await uploadDriveDocumentToS3({
      userId: "user-123",
      driveFileUrl: "https://drive.google.com/file/d/drive-file-id/view",
      documentType: DocumentType.MoU,
      bucketName: "test-bucket",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      driveClient: mockDriveClient as unknown as any,
      createObject,
      now: () => 1700000000000,
    })

    expect(result.type).toBe(DocumentType.MoU)
    expect(result.filename).toBe("Scan.png")
    expect(result.mimeType).toBe("image/png")
    expect(result.size).toBe(1024)
    expect(result.path).toContain("documents/user-123/1700000000000-MoU-drive-file-id")
  })
})
