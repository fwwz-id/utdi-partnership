"use server";

import gdrive from "@googleapis/drive";
import { prisma } from "@/prisma/client";

import type { PartnershipSubmissionFormSchema } from "./hooks/usePartnershipForm"
import {
  DocumentType,
  PartnershipActivityCategory,
    PartnershipEditRequestStatus,
  PartnershipStatus,
    UserRole,
} from "@/prisma/generated/enums";
import { createObject } from "@/actions/s3";
import env from "@/lib/env";
import { getSessionServer } from "@/lib/auth/server";
import { slugify } from "@/lib/slugify";
import { isAllowedDocumentMimeType } from "@/lib/document-security";
import { uploadDriveDocumentToS3 } from "./drive-upload";
import { createActivityLog, extractClientIp } from "@/lib/logs/write";
import { headers } from "next/headers";

async function getGoogleAccessTokenByUserId(userId: string) {
    const account = await prisma.account.findFirst({
        where: {
            userId,
            providerId: "google",
        },
        orderBy: {
            updatedAt: "desc",
        },
        select: {
            id: true,
            accessToken: true,
            refreshToken: true,
            accessTokenExpiresAt: true,
        },
    })

    if (!account) {
        return null
    }

    // Check if token is expired or about to expire (within 5 minutes)
    const now = new Date()
    const expiresAt = account.accessTokenExpiresAt
    const isExpired = !expiresAt || expiresAt <= new Date(now.getTime() + 5 * 60 * 1000)

    if (isExpired && account.refreshToken) {
        // Refresh the access token
        const oauth2Client = new gdrive.auth.OAuth2(
            env.GOOGLE_CLIENT_ID,
            env.GOOGLE_CLIENT_SECRET
        )

        oauth2Client.setCredentials({
            refresh_token: account.refreshToken,
        })

        try {
            const { credentials } = await oauth2Client.refreshAccessToken()
            
            // Update the database with new token
            await prisma.account.update({
                where: { id: account.id },
                data: {
                    accessToken: credentials.access_token,
                    accessTokenExpiresAt: credentials.expiry_date
                        ? new Date(credentials.expiry_date)
                        : null,
                },
            })

            return credentials.access_token || null
        } catch (error) {
            console.error("Failed to refresh access token:", error)
            return null
        }
    }

    return account.accessToken ?? null
}

function createDriveClient(accessToken: string) {
    const auth = new gdrive.auth.OAuth2()
    auth.setCredentials({
        access_token: accessToken,
    })

    return gdrive.drive({ version: "v3", auth })
}

export async function getGoogleAccessToken() {
    const session = await getSessionServer()
    if (!session?.user?.id) {
        throw new Error("No user session")
    }
    return getGoogleAccessTokenByUserId(session.user.id)
}

export async function submitNewPartnership(input: PartnershipSubmissionFormSchema) {
    const session = await getSessionServer();

    if (!session || !session.user) {
        throw new Error("Unauthorized");
    }

    try {
        const partner = await prisma.partner.findUnique({
            where: {
                slug: input.slug
            }
        });

        if (!partner) {
            throw new Error("Partner not found");
        }

        // Upload all documents to S3 and prepare document records
        const documentRecords = await Promise.all(
            input.documents.map(async (doc) => {
                const officialNumber = doc.officialNumber?.trim() || null

                if (doc.file) {
                    if (!isAllowedDocumentMimeType(doc.file.type)) {
                        throw new Error("Only PDF or image files are allowed")
                    }

                    const pdfBuffer = await doc.file.arrayBuffer();
                    const key = `documents/${session.user.id}/${Date.now()}-${doc.type}-${doc.file.name}`;

                    console.log("PDF Buffer Size:", pdfBuffer.byteLength);
                    console.log("Uploading document to S3 with key:", key);

                    await createObject({
                        Bucket: env.S3_BUCKET_NAME,
                        Key: key,
                        Body: Buffer.from(pdfBuffer),
                        ContentType: doc.file.type
                    });

                    return {
                        type: doc.type as DocumentType,
                        filename: doc.file.name,
                        mimeType: doc.file.type,
                        path: key,
                        size: pdfBuffer.byteLength,
                        officialNumber,
                    };
                }

                if (doc.driveFileUrl) {
                    console.log("Processing Google Drive document with URL:", doc.driveFileUrl);
                    const accessToken = await getGoogleAccessTokenByUserId(session.user.id)
                    if (!accessToken) {
                        throw new Error("Google access token not found")
                    }

                    const driveClient = createDriveClient(accessToken)

                    const uploaded = await uploadDriveDocumentToS3({
                        userId: session.user.id,
                        driveFileUrl: doc.driveFileUrl,
                        documentType: doc.type as DocumentType,
                        bucketName: env.S3_BUCKET_NAME,
                        driveClient,
                        createObject,
                    })
                    return { ...uploaded, officialNumber }
                }

                throw new Error("Document file or Google Drive URL is required")
            })
        );

        const activityCategory =
            input.activityCategory &&
            Object.values(PartnershipActivityCategory).includes(
                input.activityCategory as PartnershipActivityCategory,
            )
                ? (input.activityCategory as PartnershipActivityCategory)
                : null

        // Create partnership with all documents
        const partnership = await prisma.partnership.create({
            data: {
                slug: slugify(input.activityName),
                activityName: input.activityName,
                activityLocation: input.activityLocation,
                activityFormat: input.activityFormat,
                activityOutput: input.activityOutput,
                activityCategory,
                status: PartnershipStatus.Draft,
                startedAt: new Date(input.proposedAt),
                endedAt: new Date(input.endedAt),
                activatedAt: null,
                faculty: input.faculty,
                campusRepresentativeName: input.campusRepresentativeName,
                partnerRepresentativeName: input.partnerRepresentativeName,
                partnerRepresentativePosition: input.partnerRepresentativePosition,
                requestor: {
                    connect: { id: session.user.id }
                },
                partner: {
                    connect: { id: partner.id }
                },
                documents: {
                    createMany: {
                        data: documentRecords
                    }
                }
            },
            select: {
                id: true,
                slug: true,
                documents: {
                    select: { id: true }
                }
            }
        });

        await createActivityLog({
            userId: session.user.id,
            action: "Create Partnership",
            endpoint: "/dashboard/partnerships/add",
            severity: "Success",
            ipAddress: extractClientIp(await headers()),
        })

        return partnership;

    } catch (error) {
        console.error("Failed to submit partnership:", error)
        throw error instanceof Error ? error : new Error("Failed to submit partnership request")
    }
}

type RequestedDocumentPayload = {
    existingDocumentId?: string
    type: DocumentType
    filename: string
    mimeType: string
    path: string
    size: number
    officialNumber?: string | null
}

async function buildRequestedDocumentsPayload(params: {
    input: PartnershipSubmissionFormSchema
    userId: string
    partnershipId?: string
}) {
    const { input, userId, partnershipId } = params

    return Promise.all(
        input.documents.map(async (doc) => {
            const officialNumber = doc.officialNumber?.trim() || null

            if (doc.file) {
                if (!isAllowedDocumentMimeType(doc.file.type)) {
                    throw new Error("Only PDF or image files are allowed")
                }

                const fileBuffer = await doc.file.arrayBuffer()
                const key = `documents/${userId}/${Date.now()}-${doc.type}-${doc.file.name}`

                await createObject({
                    Bucket: env.S3_BUCKET_NAME,
                    Key: key,
                    Body: Buffer.from(fileBuffer),
                    ContentType: doc.file.type,
                })

                return {
                    type: doc.type as DocumentType,
                    filename: doc.file.name,
                    mimeType: doc.file.type,
                    path: key,
                    size: fileBuffer.byteLength,
                    officialNumber,
                } satisfies RequestedDocumentPayload
            }

            if (doc.driveFileUrl) {
                const accessToken = await getGoogleAccessTokenByUserId(userId)
                if (!accessToken) {
                    throw new Error("Google access token not found")
                }

                const driveClient = createDriveClient(accessToken)
                const uploaded = await uploadDriveDocumentToS3({
                    userId,
                    driveFileUrl: doc.driveFileUrl,
                    documentType: doc.type as DocumentType,
                    bucketName: env.S3_BUCKET_NAME,
                    driveClient,
                    createObject,
                })

                return {
                    ...uploaded,
                    officialNumber,
                } satisfies RequestedDocumentPayload
            }

            const existingDocumentId =
                "existingDocumentId" in doc && typeof doc.existingDocumentId === "string"
                    ? doc.existingDocumentId
                    : undefined

            if (existingDocumentId && partnershipId) {
                const existing = await prisma.document.findFirst({
                    where: {
                        id: existingDocumentId,
                        partnershipId,
                        deletedAt: null,
                    },
                    select: {
                        id: true,
                        type: true,
                        filename: true,
                        mimeType: true,
                        path: true,
                        size: true,
                        officialNumber: true,
                    },
                })

                if (!existing) {
                    throw new Error("Existing document reference is invalid")
                }

                return {
                    existingDocumentId: existing.id,
                    type: doc.type as DocumentType,
                    filename: existing.filename,
                    mimeType: existing.mimeType,
                    path: existing.path,
                    size: existing.size,
                    officialNumber,
                } satisfies RequestedDocumentPayload
            }

            throw new Error("Document file or Google Drive URL is required")
        }),
    )
}

export async function submitPartnershipEditRequest(
    slug: string,
    input: PartnershipSubmissionFormSchema,
) {
    const session = await getSessionServer()

    if (!session?.user || session.user.role !== UserRole.Requestor) {
        throw new Error("Unauthorized")
    }

    const partnership = await prisma.partnership.findUnique({
        where: { slug },
        select: {
            id: true,
            requestorId: true,
            partner: {
                select: {
                    slug: true,
                },
            },
        },
    })

    if (!partnership) {
        throw new Error("Partnership not found")
    }

    if (partnership.requestorId !== session.user.id) {
        throw new Error("Unauthorized to request edits for this partnership")
    }

    const partner = await prisma.partner.findUnique({
        where: {
            slug: input.slug,
        },
        select: {
            slug: true,
        },
    })

    if (!partner) {
        throw new Error("Partner not found")
    }

    const activityCategory =
        input.activityCategory &&
        Object.values(PartnershipActivityCategory).includes(
            input.activityCategory as PartnershipActivityCategory,
        )
            ? (input.activityCategory as PartnershipActivityCategory)
            : null

    const requestedDocuments = await buildRequestedDocumentsPayload({
        input,
        userId: session.user.id,
        partnershipId: partnership.id,
    })

    const payload = {
        title: input.title,
        description: input.description,
        activityName: input.activityName,
        activityLocation: input.activityLocation,
        activityFormat: input.activityFormat,
        activityOutput: input.activityOutput,
        activityCategory,
        startedAt: new Date(input.proposedAt).toISOString(),
        endedAt: new Date(input.endedAt).toISOString(),
        faculty: input.faculty,
        campusRepresentativeName: input.campusRepresentativeName,
        partnerRepresentativeName: input.partnerRepresentativeName,
        partnerRepresentativePosition: input.partnerRepresentativePosition,
        partnerSlug: partner.slug,
        requestedDocuments,
    }

    const requested = await prisma.partnership.update({
        where: { id: partnership.id },
        data: {
            editRequestStatus: PartnershipEditRequestStatus.Pending,
            editRequestPayload: payload,
            editRequestSubmittedAt: new Date(),
            editRequestedById: session.user.id,
            editRequestReviewedAt: null,
            editReviewedById: null,
            editRequestReviewNote: null,
        },
        select: {
            slug: true,
        },
    })

    await createActivityLog({
        userId: session.user.id,
        action: "Request Full Partnership Edit",
        endpoint: `/dashboard/partnerships/${slug}/edit`,
        severity: "Warning",
        ipAddress: extractClientIp(await headers()),
    })

    return requested
}