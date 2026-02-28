"use server";

import { auth, drive } from "@googleapis/drive";
import { prisma } from "@/prisma/client";

import type { PartnershipSubmissionFormSchema } from "./hooks/usePartnershipForm"
import { DocumentType, PartnershipStatus } from "@/prisma/generated/enums";
import { createObject } from "@/actions/s3";
import env from "@/lib/env";
import { getSessionServer } from "@/lib/auth/server";
import { slugify } from "@/lib/slugify";
import { uploadDrivePdfToS3 } from "./drive-upload";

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
            accessToken: true,
        },
    })

    return account?.accessToken ?? null
}

function createDriveClient(accessToken: string) {
    const authClient = new auth.OAuth2({
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
    })

    authClient.setCredentials({
        access_token: accessToken,
    })

    return drive({ version: "v3", auth: authClient })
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
                if (doc.file) {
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
                    };
                }

                if (doc.driveFileUrl) {
                    const accessToken = await getGoogleAccessTokenByUserId(session.user.id)
                    if (!accessToken) {
                        throw new Error("Google access token not found")
                    }

                    const driveClient = createDriveClient(accessToken)

                    return uploadDrivePdfToS3({
                        userId: session.user.id,
                        driveFileUrl: doc.driveFileUrl,
                        documentType: doc.type as DocumentType,
                        bucketName: env.S3_BUCKET_NAME,
                        driveClient,
                        createObject,
                    })
                }

                throw new Error("Document file or Google Drive URL is required")
            })
        );

        // Create partnership with all documents
        const partnership = await prisma.partnership.create({
            data: {
                slug: slugify(input.activityName),
                activityName: input.activityName,
                activityLocation: input.activityLocation,
                activityFormat: input.activityFormat,
                activityOutput: input.activityOutput,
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

        return partnership;

    } catch {

    }
}