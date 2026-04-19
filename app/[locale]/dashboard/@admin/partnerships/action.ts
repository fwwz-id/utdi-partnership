"use server";

import { prisma } from "@/prisma/client";
import { Prisma } from "@/prisma/generated/client";
import {
  DocumentStatus,
  DocumentType,
  PartnershipEditRequestStatus,
  PartnershipStatus,
} from "@/prisma/generated/enums";

export type GetPartnershipsParams = {
  search?: string;
  documentStatus?: DocumentStatus;
  partnershipStatus?: PartnershipStatus;
  editRequestStatus?: PartnershipEditRequestStatus;
  onlyMine?: boolean;
  requestorId?: string;
  /** Partner institution country */
  partnerCountry?: string;
  /** Responsible faculty / unit */
  faculty?: string;
  documentType?: DocumentType;
  sortBy?: "newest" | "oldest" | "expiring";
  page?: number;
  limit?: number;
};

export async function getPartnerships(params: GetPartnershipsParams = {}) {
  const {
    search = "",
    documentStatus,
    partnershipStatus,
    editRequestStatus,
    onlyMine = false,
    requestorId,
    partnerCountry,
    faculty,
    documentType,
    sortBy = "newest",
    page = 1,
    limit = 10,
  } = params;

  const skip = (page - 1) * limit;

  const where: Prisma.PartnershipWhereInput = {
    deletedAt: null,
  };

  // Search filter
  if (search) {
    where.OR = [
      { activityName: { contains: search } },
      { activityFormat: { contains: search } },
      { faculty: { contains: search } },
      { documents: { some: { description: { contains: search } } } },
      {
        documents: {
          some: { officialNumber: { contains: search } },
        },
      },
    ];
  }

  if (partnerCountry && partnerCountry !== "all") {
    where.partner = { country: partnerCountry };
  }

  if (faculty && faculty !== "all") {
    where.faculty = faculty;
  }

  // Document filters (status + type)
  const docSome: Prisma.DocumentWhereInput = {};
  if (documentStatus) docSome.status = documentStatus;
  if (documentType) docSome.type = documentType;
  if (Object.keys(docSome).length > 0) {
    where.documents = { some: docSome };
  }

  // Partnership status filter
  if (partnershipStatus) {
    where.status = partnershipStatus;
  }

  if (editRequestStatus) {
    where.editRequestStatus = editRequestStatus;
  }

  if (onlyMine && requestorId) {
    where.requestorId = requestorId;
  }

  // Sorting
  let orderBy: Prisma.PartnershipOrderByWithRelationInput = {};
  switch (sortBy) {
    case "newest":
      orderBy = { createdAt: "desc" };
      break;
    case "oldest":
      orderBy = { createdAt: "asc" };
      break;
    case "expiring":
      orderBy = { endedAt: "asc" };
      break;
  }

  try {
    const [partnerships, total] = await Promise.all([
      prisma.partnership.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: {
          id: true,
          slug: true,
          activityName: true,
          endedAt: true,
          status: true,
          editRequestStatus: true,
          partner: {
            select: {
              id: true,
              name: true,
              country: true,
            },
          },
          documents: {
            select: {
              id: true,
              type: true,
              status: true,
              description: true,
            },
            orderBy: {
              createdAt: "asc",
            },
          },
          requestor: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.partnership.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    return {
      partnerships,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      },
    };
  } catch (error) {
    console.error("Error fetching partnerships:", error);
    throw error;
  }
}

export async function getPartnershipById(id: string) {
  try {
    const partnership = await prisma.partnership.findUnique({
      where: { id },
      include: {
        partner: {
          select: {
            id: true,
            name: true,
            country: true,
            category: true,
          },
        },
        documents: {
          select: {
            id: true,
            type: true,
            status: true,
            description: true,
          },
          orderBy: {
            createdAt: "asc",
          },
        },
        requestor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        students: {
          select: {
            id: true,
            name: true,
            studentId: true,
            program: true,
            status: true,
          },
        },
      },
    });

    return partnership;
  } catch (error) {
    console.error("Error fetching partnership:", error);
    throw error;
  }
}

export async function getPartnershipDetails(slug: string) {
  const session = await import("@/lib/auth/server").then(m => m.getSessionServer());

  if (!session?.user || !["Admin", "Moderator"].includes(session.user.role)) {
    throw new Error("Unauthorized");
  }

  const partnership = await prisma.partnership.findUnique({
    where: { slug },
    include: {
      partner: true,
      documents: {
        orderBy: {
          createdAt: "asc",
        },
      },
      requestor: true,
      students: true,
    },
  });

  if (!partnership) {
    throw new Error("Partnership not found");
  }

  return partnership;
}


export async function getDocumentAnnotations(documentId: string) {
  const session = await import("@/lib/auth/server").then(m => m.getSessionServer());

  if (!session?.user || !["Admin", "Moderator"].includes(session.user.role)) {
    throw new Error("Unauthorized");
  }

  // Verify document exists
  const document = await prisma.document.findUnique({
    where: { id: documentId },
  });

  if (!document) {
    throw new Error("Document not found");
  }

  const annotations = await prisma.documentAnnotation.findMany({
    where: { documentId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return annotations;
}

export async function getDocumentPresignedUrls(
  documentIds: string[],
): Promise<Record<string, string>> {
  const session = await import("@/lib/auth/server").then(m => m.getSessionServer());

  if (!session?.user || !["Admin", "Moderator"].includes(session.user.role)) {
    throw new Error("Unauthorized");
  }

  const { getPresignedUrl } = await import("@/actions/s3");

  const presignedUrls: Record<string, string> = {};

  for (const docId of documentIds) {
    try {
      const document = await prisma.document.findUnique({
        where: { id: docId },
        select: { path: true },
      });

      if (document && document.path) {
        const url = await getPresignedUrl(document.path);
        presignedUrls[docId] = url;
      }
    } catch (error) {
      console.error(`Failed to generate presigned URL for document ${docId}:`, error);
      // Continue with other documents if one fails
    }
  }

  return presignedUrls;
}
