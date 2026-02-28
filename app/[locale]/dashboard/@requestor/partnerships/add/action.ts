"use server";

import { prisma } from "@/prisma/client";

import type { PartnershipSubmissionFormSchema } from "./hooks/usePartnershipForm"
import { DocumentType, PartnershipStatus } from "@/prisma/generated/enums";
import { createObject } from "@/actions/s3";
import env from "@/lib/env";
import { getSessionServer } from "@/lib/auth/server";
import { slugify } from "@/lib/slugify";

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
                if (!doc.file) {
                    throw new Error("Document file is required");
                }

                const pdfBuffer = await doc.file.arrayBuffer();
                const key = `documents/${session.user.id}/${Date.now()}-${doc.type}-${doc.file.name}`;

                console.log("PDF Buffer Size:", pdfBuffer.byteLength);
                console.log("Uploading document to S3 with key:", key);

                // Upload PDF to S3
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