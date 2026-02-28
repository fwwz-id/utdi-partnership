import { describe, expect, mock, test } from "bun:test"

import { DocumentType } from "@/prisma/generated/enums"
import {
  extractGoogleDriveFileId,
  uploadDrivePdfToS3,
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

describe("uploadDrivePdfToS3", () => {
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

    const result = await uploadDrivePdfToS3({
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
      uploadDrivePdfToS3({
        userId: "user-123",
        driveFileUrl: "https://drive.google.com/file/d/drive-file-id/view",
        documentType: DocumentType.MoU,
        bucketName: "test-bucket",
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        driveClient: mockDriveClient as unknown as any,
        createObject: async () => ({ ETag: "unused" }),
      }),
    ).rejects.toThrow("Only PDF files are allowed")
  })
})
